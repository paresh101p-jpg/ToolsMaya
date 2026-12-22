#!/usr/bin/env node
import fs from 'fs';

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
data.queue = Array.isArray(data.queue) ? data.queue : [];
data.posted = Array.isArray(data.posted) ? data.posted : [];

if (!data.queue.length) {
  console.log('Queue is empty. Nothing to post today.');
  process.exit(0);
}

const catalogTools = fs.existsSync(CATALOG_FILE)
  ? (JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8')).tools || []).filter((t) => t.status === 'live')
  : [];

const postedUrls = new Set(data.posted.map((p) => p.url).filter(Boolean));
const postedFiles = new Set(data.posted.map((p) => p.file).filter(Boolean));
const postedSlugs = new Set(data.posted.map((p) => p.slug).filter(Boolean));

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

  const preMatch = findMatchingTool(fallbackHint);
  const websiteContext = preMatch
    ? `Possible matching website tool: Name="${preMatch.name}", Category="${preMatch.category}", Description="${preMatch.description}", Features="${(preMatch.features || []).slice(0, 4).join(' | ')}".`
    : '';

  const prompt = `You are a social media growth & SEO expert for ToolsMaya.com (500+ free, 100% client-side, privacy-first browser tools).
Carefully inspect this image. Read the tool name, category, features, and details shown in the image.
${websiteContext}
Return ONLY valid JSON (no markdown fences) with these exact keys:
{
  "title": "Exact tool name shown in image",
  "category": "Tool category",
  "keywords": ["6 to 10 best high-intent SEO keywords for this exact tool"],
  "hashtags": "#ToolsMaya #FreeTools ... (12 to 15 targeted Instagram/Facebook hashtags matching the tool & visual)",
  "caption": "Engaging, punchy Instagram & Facebook caption (hook line + 2-3 short benefit bullets + '100% Free & Local in Browser — No Uploads' + CTA). Do NOT include hashtags or URL inside caption; we will append them."
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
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
        generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
      })
    }
  );
  if (!res.ok) {
    throw new Error(`Gemini Vision HTTP ${res.status}: ${await res.text()}`);
  }
  const gJson = await res.json();
  const rawText = gJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = JSON.parse(rawText);
  const matched = findMatchingTool(`${parsed.title || ''} ${fallbackHint || ''}`) || preMatch;
  const toolUrl = matched ? `https://toolsmaya.com/tools/${matched.slug}` : 'https://toolsmaya.com/';
  const fullCaption = `${(parsed.caption || '').trim()}\n\n👉 Try Free: ${toolUrl}\n\n${(parsed.hashtags || '').trim()}`.trim();

  return {
    title: matched ? matched.name : (parsed.title || fallbackHint),
    slug: matched ? matched.slug : '',
    caption: fullCaption
  };
}

// Pick next non-duplicate item from queue (cleanly discard any duplicate already in posted)
let item = null;
let droppedDupes = 0;
while (data.queue.length > 0) {
  const candidate = data.queue.shift();
  const isDupUrl = candidate.url && postedUrls.has(candidate.url);
  const isDupFile = candidate.file && postedFiles.has(candidate.file);
  const isDupSlug = candidate.slug && postedSlugs.has(candidate.slug);
  if (isDupUrl || isDupFile || isDupSlug) {
    droppedDupes++;
    console.log('Skipping duplicate already posted:', candidate.file || candidate.url);
    continue;
  }
  item = candidate;
  break;
}

if (!item) {
  if (droppedDupes > 0) {
    fs.writeFileSync(QUEUE_FILE, JSON.stringify(data, null, 2));
  }
  console.log('No new non-duplicate items left in queue.');
  process.exit(0);
}

let finalTitle = item.title || 'Free Online Browser Tool';
let finalSlug = item.slug || '';
let caption = '';

if (GEMINI_API_KEY) {
  try {
    console.log('Inspecting image from Catbox URL with Gemini Vision AI...');
    const aiMeta = await generateVisionCaptionFromUrl(item.url, `${item.title || ''} ${item.file || ''}`);
    finalTitle = aiMeta.title;
    finalSlug = aiMeta.slug || finalSlug;
    caption = aiMeta.caption;
    console.log('AI Caption generated for:', finalTitle, '| Slug:', finalSlug || 'homepage');
  } catch (err) {
    console.warn('Gemini Vision fallback used:', err.message);
  }
}

if (!caption) {
  const matched = findMatchingTool(`${finalTitle} ${item.file || ''}`);
  const slug = finalSlug || (matched ? matched.slug : '');
  finalSlug = slug;
  const toolLink = slug ? `https://toolsmaya.com/tools/${slug}` : 'https://toolsmaya.com/';
  const title = matched ? matched.name : finalTitle;
  const desc = matched ? matched.description : '100% Local & Private — No Uploads, No Sign-Up!';
  const feats = matched && Array.isArray(matched.features) ? matched.features.slice(0, 3) : [];
  const bullets = feats.length ? '\n\n' + feats.map((f) => `✅ ${f}`).join('\n') : '';
  const catTag = matched && matched.category ? '#' + matched.category.replace(/[^a-zA-Z0-9]+/g, '') : '';
  const hashtags = [
    '#ToolsMaya', catTag, '#FreeOnlineTools', '#NoUpload', '#PrivacyFirst', '#WebTools', '#Productivity', '#TechTools'
  ].filter((v, i, a) => v && v.length > 1 && a.indexOf(v) === i).join(' ');
  caption = `✨ ${title}\n\n${desc}${bullets}\n\n🔒 100% Local & Private — Try 500+ Free Tools now 👉 ${toolLink}\n\n${hashtags}`;
}

async function getPageAccessToken() {
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${FB_PAGE_ID}?fields=access_token&access_token=${encodeURIComponent(TOKEN)}`);
    const json = await res.json();
    if (res.ok && json.access_token) return json.access_token;
  } catch (_) {}
  return TOKEN;
}

async function postFacebook(imageUrl, message) {
  const pageToken = await getPageAccessToken();
  const res = await fetch(`https://graph.facebook.com/v21.0/${FB_PAGE_ID}/photos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: imageUrl, message, access_token: pageToken })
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

// Store only minimal dedup record — zero caption/bloat stored!
data.posted.push({
  url: item.url,
  file: item.file || '',
  slug: finalSlug || '',
  fbId,
  igId,
  postedAt: new Date().toISOString()
});
fs.writeFileSync(QUEUE_FILE, JSON.stringify(data, null, 2));
