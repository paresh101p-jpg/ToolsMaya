#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const FB_PAGE_ID = '1569577212896516';
const IG_USER_ID = '17841457986517414';
const TOKEN = process.env.META_ACCESS_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const QUEUE_FILE = 'social_queue.json';
const CATALOG_FILE = 'tools_catalog.json';

if (!TOKEN) {
  console.error('Missing META_ACCESS_TOKEN env var.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));
if (!data.queue || !data.queue.length) {
  console.log('Queue is empty. Nothing to post today.');
  process.exit(0);
}

const catalogTools = fs.existsSync(CATALOG_FILE)
  ? (JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8')).tools || []).filter((t) => t.status === 'live')
  : [];

function findMatchingTool(hintText) {
  const q = String(hintText || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!q || !catalogTools.length) return null;
  let best = null;
  let bestScore = 0;
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  for (const t of catalogTools) {
    const hay = `${t.slug} ${t.name} ${t.category}`.toLowerCase();
    let score = 0;
    if (hay.includes(q)) score += 10;
    for (const w of words) {
      if (hay.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return bestScore >= 2 ? best : null;
}

async function generateVisionCaptionFromUrl(imageUrl, fallbackHint) {
  const imgRes = await fetch(imageUrl);
  if (!imgRes.ok) throw new Error(`Image fetch failed: HTTP ${imgRes.status}`);
  const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
  const mimeType = contentType.split(';')[0].trim();
  const buf = Buffer.from(await imgRes.arrayBuffer());
  const b64 = buf.toString('base64');

  const prompt = `You are a social media growth & SEO expert for ToolsMaya.com (500+ free, 100% client-side, privacy-first browser tools).
Carefully inspect this image. Read any tool name, category, features, or UI shown in the image.
Return ONLY valid JSON (no markdown fences) with these exact keys:
{
  "title": "Exact tool name shown in image",
  "category": "Tool category",
  "keywords": ["6 to 10 best high-intent SEO keywords for this exact tool"],
  "hashtags": "#ToolsMaya #FreeTools ... (12 to 15 targeted Instagram/Facebook hashtags matching the tool & visual)",
  "caption": "Engaging, punchy Instagram & Facebook caption (hook line + 2-3 short benefit bullets + '100% Free & Local in Browser — No Uploads' + CTA 'Try it free on ToolsMaya.com'). Do NOT include hashtags inside caption; we will append them."
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: b64 } }
          ]
        }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.5 }
      })
    }
  );
  if (!res.ok) {
    throw new Error(`Gemini Vision HTTP ${res.status}: ${await res.text()}`);
  }
  const gJson = await res.json();
  const rawText = gJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = JSON.parse(rawText);
  const matched = findMatchingTool(`${parsed.title || ''} ${fallbackHint || ''}`);
  const toolUrl = matched ? `https://toolsmaya.com/tools/${matched.slug}` : 'https://toolsmaya.com/';
  const fullCaption = `${(parsed.caption || '').trim()}\n\n👉 Try Free: ${toolUrl}\n\n${(parsed.hashtags || '').trim()}`.trim();

  return {
    title: parsed.title || (matched ? matched.name : fallbackHint),
    slug: matched ? matched.slug : '',
    keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
    hashtags: parsed.hashtags || '',
    caption: fullCaption
  };
}

const item = data.queue[0];
let finalTitle = item.title || 'Free Online Browser Tool';
let finalSlug = item.slug || '';
let finalKeywords = item.keywords || [];
let finalHashtags = item.hashtags || '#ToolsMaya #FreeTools #Productivity #WebTools #AI #Tech';
let caption = item.caption || '';

if (!item.aiGenerated && GEMINI_API_KEY) {
  try {
    console.log('Inspecting image from Catbox URL with Gemini Vision AI...');
    const aiMeta = await generateVisionCaptionFromUrl(item.url, item.file || item.title);
    finalTitle = aiMeta.title;
    finalSlug = aiMeta.slug || finalSlug;
    finalKeywords = aiMeta.keywords;
    finalHashtags = aiMeta.hashtags || finalHashtags;
    caption = aiMeta.caption;
    console.log('AI Caption generated for:', finalTitle, '| Slug:', finalSlug || 'homepage');
  } catch (err) {
    console.warn('Gemini Vision fallback used:', err.message);
  }
}

if (!caption) {
  const matched = findMatchingTool(`${finalTitle} ${item.file || ''}`);
  const slug = finalSlug || (matched ? matched.slug : '');
  const toolLink = slug ? `https://toolsmaya.com/tools/${slug}` : 'https://toolsmaya.com/';
  const desc = matched ? matched.description : '100% Local & Private — No Uploads, No Sign-Up!';
  caption = `✨ ${matched ? matched.name : finalTitle}\n\n${desc}\n\n🔒 100% Local & Private — Try 500+ Free Tools now 👉 ${toolLink}\n\n${finalHashtags}`;
}

async function postFacebook(imageUrl, message) {
  const res = await fetch(`https://graph.facebook.com/v21.0/${FB_PAGE_ID}/photos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: imageUrl, message, access_token: TOKEN })
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error('FB Error: ' + JSON.stringify(json));
  return json.id;
}

async function postInstagram(imageUrl, captionText) {
  const cRes = await fetch(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_url: imageUrl, caption: captionText, access_token: TOKEN })
  });
  const cJson = await cRes.json();
  if (!cRes.ok || !cJson.id) throw new Error('IG Container Error: ' + JSON.stringify(cJson));

  await new Promise((r) => setTimeout(r, 5000));
  const pRes = await fetch(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ creation_id: cJson.id, access_token: TOKEN })
  });
  const pJson = await pRes.json();
  if (!pRes.ok || !pJson.id) throw new Error('IG Publish Error: ' + JSON.stringify(pJson));
  return pJson.id;
}

const fbId = await postFacebook(item.url, caption);
console.log('Posted to Facebook:', fbId);

const igId = await postInstagram(item.url, caption);
console.log('Posted to Instagram:', igId);

data.queue.shift();
data.posted.push({
  ...item,
  title: finalTitle,
  slug: finalSlug,
  keywords: finalKeywords,
  hashtags: finalHashtags,
  caption,
  fbId,
  igId,
  postedAt: new Date().toISOString()
});
fs.writeFileSync(QUEUE_FILE, JSON.stringify(data, null, 2));
