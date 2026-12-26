import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { LANGUAGES } from './i18n.mjs';
import { humanizeArticleJson } from './humanize_blog.mjs';

const SITE = 'https://toolsmaya.com';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const STATE_FILE = path.resolve('scripts/trending-blogs-state.json');

if (!GEMINI_API_KEY && !GROQ_API_KEY) {
  console.error('Missing GEMINI_API_KEY and GROQ_API_KEY environment variables.');
  process.exit(1);
}

const esc = (v = '') =>
  String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

async function fetchText(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'ToolsMaya-TrendBot/1.0 (+https://toolsmaya.com)' }
    });
    if (!res.ok) return '';
    return await res.text();
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function extractRssTitles(xml) {
  const items = [];
  const regex = /<item>[\s\S]*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>[\s\S]*?<\/item>/gi;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const title = match[1].replace(/<[^>]+>/g, '').trim();
    if (title && !title.toLowerCase().includes('google trends')) {
      items.push(title);
    }
  }
  return items.slice(0, 20);
}

async function gatherTrendSignals() {
  const sources = [
    'https://trends.google.com/trending/rss?geo=US',
    'https://trends.google.com/trending/rss?geo=GB',
    'https://news.google.com/rss/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGRqTVhZU0FtVnVHZ0pWVXlnQVAB?hl=en-US&gl=US&ceid=US:en',
    'https://news.google.com/rss/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGx6TVdZU0FtVnVHZ0pWVXlnQVAB?hl=en-US&gl=US&ceid=US:en'
  ];
  const results = await Promise.all(sources.map((u) => fetchText(u)));
  const signals = results.flatMap(extractRssTitles);
  return [...new Set(signals)].slice(0, 50);
}

async function callGemini(prompt, responseMimeType = 'application/json') {
  if (GEMINI_API_KEY) {
    const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
    for (const model of models) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType
            }
          })
        });
        if (res.ok) {
          const data = await res.json();
          return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        }
        if (res.status === 503 || res.status === 429) {
          await new Promise((r) => setTimeout(r, attempt * 2000));
          continue;
        }
        if (res.status === 404) break;
      }
    }
  }

  if (GROQ_API_KEY) {
    console.log('Falling back to Groq...');
    let groqModel = 'llama-3.1-8b-instant';
    try {
      const mRes = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${GROQ_API_KEY}` }
      });
      if (mRes.ok) {
        const mData = await mRes.json();
        const available = (mData.data || []).map((m) => m.id).filter((id) => !id.includes('whisper') && !id.includes('guard'));
        const preferred = available.find((id) => id.includes('70b')) || available.find((id) => id.includes('llama')) || available[0];
        if (preferred) groqModel = preferred;
      }
    } catch {}
    console.log(`Using Groq model: ${groqModel}`);
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: groqModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })
    });
    if (res.ok) {
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || '';
    }
    const errText = await res.text();
    throw new Error(`Groq API error ${res.status}: ${errText}`);
  }

  throw new Error('All Gemini models and Groq fallback failed.');
}

function renderBlogHtml({ slug, title, metaDesc, category, date, imageUrl, intro, sections, tools, faqs, langCode = 'en' }) {
  const canonical = langCode === 'en' ? `${SITE}/blog/${slug}` : `${SITE}/${langCode}/blog/${slug}`;
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };
  const fullImageUrl = imageUrl.startsWith('http') ? imageUrl : `${SITE}${imageUrl}`;
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` },
      { '@type': 'ListItem', position: 3, name: title, item: canonical }
    ]
  };
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: metaDesc,
    image: fullImageUrl,
    datePublished: date,
    dateModified: date,
    author: { '@type': 'Person', name: 'Maya', url: SITE },
    publisher: {
      '@type': 'Organization',
      name: 'Tools Maya',
      url: SITE,
      logo: { '@type': 'ImageObject', url: `${SITE}/Logo/logo.png` }
    }
  };

  const toolsHtml = tools
    .map(
      (t) => `<li><a href="${SITE}/?tool=${esc(t.slug)}" style="color:#2563eb;font-weight:600;">${esc(t.name)}</a> — ${esc(t.reason)}</li>`
    )
    .join('\n');

  const sectionsHtml = sections
    .map(
      (s) => `
      <section style="margin-top:28px;">
        <h2 style="font-size:1.45rem;margin-bottom:10px;">${esc(s.heading)}</h2>
        ${s.paragraphs.map((p) => `<p style="line-height:1.75;margin-bottom:14px;">${p}</p>`).join('\n')}
      </section>`
    )
    .join('\n');

  const faqsHtml = faqs
    .map(
      (f) => `
      <div style="border-bottom:1px solid #e5e7eb;padding:14px 0;">
        <h3 style="font-size:1.08rem;margin-bottom:6px;">${esc(f.q)}</h3>
        <p style="line-height:1.65;color:#374151;margin:0;">${esc(f.a)}</p>
      </div>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${langCode === 'en' ? 'en-US' : esc(langCode)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)} | Tools Maya</title>
  <meta name="description" content="${esc(metaDesc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="alternate" type="application/rss+xml" title="Tools Maya RSS Feed" href="/feed.xml" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(metaDesc)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(fullImageUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="stylesheet" href="/styles.css" />
  <script type="application/ld+json">${JSON.stringify(articleSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
  <style>
    @media (max-width: 768px) {
      article, .tool-workspace, main.container {
        overflow-x: hidden !important;
        max-width: 100% !important;
        width: 100% !important;
      }
      img, svg, video, iframe {
        max-width: 100% !important;
        height: auto !important;
      }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="/" class="brand" id="home-link">
        <img src="/assets/og/logo-64.webp" alt="Logo" class="brand-logo" width="32" height="32" />
        <span class="brand-name">Tools Maya</span>
        <span class="badge-local">100% Local</span>
      </a>
      <div class="topbar-actions">
        <a href="/extensions/" class="btn-ghost" style="text-decoration:none;">🧩 Extensions</a>
        <a href="/tools/" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="/?filter=free-ai" class="btn-ghost" style="text-decoration:none;">✨ Free AI Tools</a>
        <a href="/blog/" class="btn-ghost" style="text-decoration:none;">Blog</a>
        <a href="/prompts/" class="btn-ghost" style="text-decoration:none;">🎨 Image Prompt</a>
        <a href="/" class="btn-primary" style="padding:6px 12px;font-size:0.82rem;text-decoration:none;">Install App</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:24px 16px;">
    <article class="tool-workspace" style="display:grid;gap:18px;">
      <div>
        <span class="badge-local">${esc(category)}</span>
        <h1 style="margin:12px 0 6px;font-size:1.8rem;">${esc(title)}</h1>
        <p style="color:var(--muted);font-size:0.9rem;margin-bottom:14px;">By Maya &middot; Published ${esc(date)} &middot; 100% local-first browser utilities</p>
        <figure data-seo-hero style="margin:8px 0;">
          <img src="${esc(imageUrl)}" alt="${esc(title)}" width="1200" height="630" loading="eager" style="width:100%;height:auto;border-radius:12px;display:block;" />
        </figure>
      </div>
      <p style="font-size:1.05rem;line-height:1.75;">${intro}</p>
      <aside style="background:var(--surface, #f8fafc);border:1px solid var(--border-outer, #e2e8f0);border-radius:12px;padding:16px 20px;">
        <strong style="display:block;margin-bottom:8px;">Free Tools Mentioned in This Guide:</strong>
        <ul style="margin:0;padding-left:20px;line-height:1.7;">
          ${toolsHtml}
        </ul>
      </aside>
      ${sectionsHtml}
      <section style="margin-top:16px;">
        <h2 style="font-size:1.45rem;margin-bottom:12px;">Frequently Asked Questions</h2>
        ${faqsHtml}
      </section>
    </article>
  </main>
</body>
</html>`;
}

async function uploadToCatbox(filePath) {
  try {
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    const blob = new Blob([fs.readFileSync(filePath)], { type: 'image/png' });
    form.append('fileToUpload', blob, path.basename(filePath));
    const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form });
    if (!res.ok) return null;
    const url = (await res.text()).trim();
    if (url.startsWith('https://files.catbox.moe/')) return url;
    return null;
  } catch {
    return null;
  }
}

function generateOgImage(slug, title, category) {
  const outPath = `assets/og/blog-${slug}.png`;
  fs.mkdirSync('assets/og', { recursive: true });
  const pyScript = `
from PIL import Image, ImageDraw, ImageFont
import textwrap, sys

img = Image.new("RGB", (1200, 630), (15, 23, 42))
draw = ImageDraw.Draw(img)
draw.rectangle([0, 0, 1200, 12], fill=(37, 99, 235))
draw.rounded_rectangle([60, 60, 1140, 570], radius=24, fill=(30, 41, 59), outline=(59, 130, 246), width=2)

try:
    font_cat = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
    font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 48)
    font_foot = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24)
except Exception:
    font_cat = ImageFont.load_default()
    font_title = ImageFont.load_default()
    font_foot = ImageFont.load_default()

draw.text((100, 105), sys.argv[1].upper(), fill=(96, 165, 250), font=font_cat)
wrapped = textwrap.wrap(sys.argv[2], width=34)[:4]
y = 175
for line in wrapped:
    draw.text((100, y), line, fill=(248, 250, 252), font=font_title)
    y += 64

draw.text((100, 500), "toolsmaya.com  •  Free, Private & Browser-Based", fill=(148, 163, 184), font=font_foot)
img.save(sys.argv[3], "PNG")
`;
  const tmpPy = path.join(process.env.TMPDIR || '/tmp', `og_${Date.now()}.py`);
  fs.writeFileSync(tmpPy, pyScript);
  execSync(`python3 "${tmpPy}" ${JSON.stringify(category)} ${JSON.stringify(title)} ${JSON.stringify(outPath)}`);
  fs.unlinkSync(tmpPy);
  return outPath;
}

async function main() {
  const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
  const liveTools = catalog.tools.filter((t) => t.status === 'live');
  const state = fs.existsSync(STATE_FILE)
    ? JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
    : { publishedSlugs: [] };

  const todayIso = new Date().toISOString().split('T')[0];
  if (state.lastRun === todayIso && process.env.FORCE_RUN !== '1') {
    console.log(`⏭️ Daily trending blog already published today (${todayIso}). Skipping.`);
    return;
  }

  const signals = (await gatherTrendSignals()).slice(0, 20);
  const shuffledTools = [...liveTools].sort(() => 0.5 - Math.random()).slice(0, 50);
  const toolSummary = shuffledTools.map((t) => `${t.slug} (${t.category}): ${t.name}`).join('\n');

  const prompt = `You are Maya, the human founder of Tools Maya (toolsmaya.com), a 100% free, privacy-first browser tools website.
Target audience: Global/World first, then US.
Here are today's rising/upcoming trend signals:
${signals.join('\n')}

Here are our live tools:
${toolSummary}

Already published trending blog slugs (DO NOT repeat): ${state.publishedSlugs.join(', ')}

TASK:
1. Pick ONE topic that is either:
   - An EVERGREEN high-demand topic (prioritize evergreen if it's a top match so the blog stays useful long-term), OR
   - An upcoming/rising trend (3-5 days ahead of peak) that directly matches our tools.
2. Pick EXACTLY 3 matching tools from the live tools list above.
3. Write a 2000+ word, 100% human-sounding, practical, conversational article as Maya (NO AI clichés like "In today's fast-paced world", "delve into", "unlock the power", "game-changer"). Include 6-8 detailed sections with real-world examples, actionable steps, and deep insights so the total word count is at least 2000 words.
4. Naturally link all 3 tools inside the article paragraphs using HTML <a href="https://toolsmaya.com/?tool=SLUG">Tool Name</a>.
5. Include 5-7 helpful FAQs.

Return strict JSON:
{
  "slug": "url-friendly-slug",
  "title": "50-60 char catchy human title",
  "metaDesc": "140-160 char meta description",
  "category": "Matching Category",
  "intro": "2-3 sentence human intro",
  "tools": [
    { "slug": "tool-slug-1", "name": "Tool Name 1", "reason": "1-sentence why it helps" },
    { "slug": "tool-slug-2", "name": "Tool Name 2", "reason": "1-sentence why it helps" },
    { "slug": "tool-slug-3", "name": "Tool Name 3", "reason": "1-sentence why it helps" }
  ],
  "sections": [
    { "heading": "Section Heading", "paragraphs": ["Paragraph 1...", "Paragraph 2..."] }
  ],
  "faqs": [
    { "q": "Question?", "a": "Clear human answer." }
  ]
}`;

  const raw = await callGemini(prompt, 'application/json');
  let article = JSON.parse(raw);

  // Pass 2 & 3: Dedicated 95% Humanizer Rewrite + Score Gate
  const { article: humanizedArticle, report: humanReport } = await humanizeArticleJson(article, callGemini);
  article = humanizedArticle;
  console.log(`[Humanizer] Final trending blog score: ${humanReport.score}%`);
  const today = new Date().toISOString().split('T')[0];
  const localImage = generateOgImage(article.slug, article.title, article.category);
  const catboxUrl = await uploadToCatbox(localImage);
  const imageUrl = catboxUrl || `/${localImage}`;
  if (catboxUrl) {
    fs.unlinkSync(localImage);
    console.log(`Uploaded OG image to Catbox: ${catboxUrl}`);
  } else {
    console.log(`Catbox upload failed, using Firebase local image: ${imageUrl}`);
  }

  // 1. Write English blog
  fs.mkdirSync('blog', { recursive: true });
  const enHtml = renderBlogHtml({ ...article, date: today, imageUrl, langCode: 'en' });
  fs.writeFileSync(`blog/${article.slug}.html`, enHtml);

  // 2. Update state
  state.publishedSlugs.push(article.slug);
  state.lastRun = today;
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));

  console.log(`Published trending blog: ${article.slug}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
