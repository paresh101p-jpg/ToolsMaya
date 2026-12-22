#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const SRC_DIR = path.resolve('Auto Insta FB Post');
const QUEUE_FILE = path.resolve('social_queue.json');
const CATALOG_FILE = path.resolve('tools_catalog.json');

// Load .env if present (for local GEMINI_API_KEY)
if (!process.env.GEMINI_API_KEY && fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/);
    if (m) {
      process.env.GEMINI_API_KEY = m[1].trim();
      break;
    }
  }
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

fs.mkdirSync(SRC_DIR, { recursive: true });
const qData = fs.existsSync(QUEUE_FILE)
  ? JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'))
  : { queue: [], posted: [] };

const catalogTools = fs.existsSync(CATALOG_FILE)
  ? (JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8')).tools || []).filter((t) => t.status === 'live')
  : [];

const files = fs.readdirSync(SRC_DIR).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
if (!files.length) {
  console.log('No new images in Auto Insta FB Post folder.');
  process.exit(0);
}

function getMimeType(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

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

function buildFallbackMeta(fileName, matchedTool) {
  const fallbackTitle = path.parse(fileName).name.replace(/[-_]+/g, ' ').trim();
  const title = matchedTool ? matchedTool.name : fallbackTitle;
  const slug = matchedTool ? matchedTool.slug : '';
  const desc = matchedTool ? matchedTool.description : '100% Free, Local & Private Browser Tool — No Uploads, No Sign-Up!';
  const cat = matchedTool ? matchedTool.category : 'Free Online Tools';
  const feats = matchedTool && Array.isArray(matchedTool.features) ? matchedTool.features.slice(0, 3) : [];
  const toolUrl = slug ? `https://toolsmaya.com/tools/${slug}` : 'https://toolsmaya.com/';

  const catTag = '#' + cat.replace(/[^a-zA-Z0-9]+/g, '');
  const titleTag = '#' + title.replace(/[^a-zA-Z0-9]+/g, '').slice(0, 28);
  const keywords = [title, cat, 'free online tool', 'privacy-first', 'browser tool', 'Tools Maya'];
  const hashtags = [
    '#ToolsMaya', titleTag, catTag, '#FreeOnlineTools', '#NoUpload',
    '#PrivacyFirst', '#WebTools', '#Productivity', '#TechTools', '#FreeTools'
  ].filter((v, i, a) => v.length > 1 && a.indexOf(v) === i).join(' ');

  const bulletBlock = feats.length ? '\n\n' + feats.map((f) => `✅ ${f}`).join('\n') : '';
  const caption = `✨ ${title}\n\n${desc}${bulletBlock}\n\n🔒 100% Local & Private — Runs in your browser, zero uploads!\n👉 Try Free Now: ${toolUrl}\n\n${hashtags}`;

  return { title, slug, caption, keywords, hashtags };
}

async function analyzeImageWithGemini(buf, fileName) {
  if (!GEMINI_API_KEY) return null;
  const mimeType = getMimeType(fileName);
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
        generationConfig: { responseMimeType: 'application/json', temperature: 0.5 }
      })
    }
  );
  if (!res.ok) {
    throw new Error(`Gemini Vision HTTP ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = JSON.parse(rawText);
  const matched = findMatchingTool(`${parsed.title || ''} ${fileName}`);
  const toolUrl = matched ? `https://toolsmaya.com/tools/${matched.slug}` : 'https://toolsmaya.com/';
  const fullCaption = `${parsed.caption.trim()}\n\n👉 ${toolUrl}\n\n${(parsed.hashtags || '').trim()}`.trim();

  return {
    title: parsed.title || (matched ? matched.name : path.parse(fileName).name),
    slug: matched ? matched.slug : '',
    caption: fullCaption,
    keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
    hashtags: parsed.hashtags || ''
  };
}

async function uploadCatbox(filePath, fileName) {
  const buf = fs.readFileSync(filePath);
  const form = new FormData();
  form.append('reqtype', 'fileupload');
  form.append('fileToUpload', new Blob([buf]), fileName);
  const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form });
  const text = (await res.text()).trim();
  if (!res.ok || !text.startsWith('https://')) throw new Error('Catbox failed: ' + text);
  return text;
}

let added = 0;
const existingFiles = new Set([
  ...(qData.queue || []).map((x) => x.file).filter(Boolean),
  ...(qData.posted || []).map((x) => x.file).filter(Boolean),
]);
for (const f of files) {
  const full = path.join(SRC_DIR, f);
  if (existingFiles.has(f)) {
    console.log('Skipping duplicate already queued/posted:', f);
    fs.unlinkSync(full);
    continue;
  }
  try {
    console.log('Processing:', f);
    const buf = fs.readFileSync(full);
    let meta = null;
    if (GEMINI_API_KEY) {
      try {
        console.log('  -> Inspecting image with Gemini Vision AI...');
        meta = await analyzeImageWithGemini(buf, f);
      } catch (aiErr) {
        console.warn('  -> Gemini Vision fallback:', aiErr.message);
      }
    }
    if (!meta) {
      const matched = findMatchingTool(path.parse(f).name);
      meta = buildFallbackMeta(f, matched);
      console.log('  -> Using catalog-matched caption:', meta.title);
    }

    const url = await uploadCatbox(full, f);
    qData.queue.push({
      url,
      title: meta.title,
      slug: meta.slug,
      caption: meta.caption,
      keywords: meta.keywords,
      hashtags: meta.hashtags,
      file: f,
      addedAt: new Date().toISOString()
    });
    fs.unlinkSync(full);
    console.log('  -> Uploaded to Catbox & deleted from PC:', url);
    added++;
  } catch (e) {
    console.error('Failed:', f, e.message);
  }
}

if (added > 0) {
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(qData, null, 2));
  execSync('git add social_queue.json && git commit -m "chore: add AI-captioned social images to queue" && git pull --rebase --autostash origin master && git push origin master', { stdio: 'inherit' });
}
console.log(`Done. Added ${added} images.`);
