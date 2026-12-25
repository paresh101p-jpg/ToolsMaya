#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { LANGUAGES, UI_STRINGS } from './i18n.mjs';

const SITE = 'https://toolsmaya.com';
const ROLLOUT_START_MS = Date.parse('2027-01-24T00:00:00Z');
const ROLLOUT_STEP_DAYS = 10;
const LANG_PRIORITY = [
  'hi', 'es', 'pt', 'fr', 'de', 'ar', 'id', 'ja',
  'ru', 'ko', 'tr', 'vi', 'it', 'pl', 'nl', 'th',
  'zh', 'sv', 'da', 'no', 'fi', 'he', 'cs', 'el'
];
const daysSinceStart = Math.max(0, Math.floor((Date.now() - ROLLOUT_START_MS) / 86400000));
const unlockedLangs = new Set(LANG_PRIORITY.slice(0, Math.floor(daysSinceStart / ROLLOUT_STEP_DAYS)));
const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const toolsList = Array.isArray(catalog) ? catalog : (catalog.tools || []);
const liveTools = toolsList.filter((t) => t.status === 'live');
const today = new Date().toISOString().slice(0, 10);

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHreflangs(relPath) {
  const links = [
    `<link rel="alternate" hreflang="x-default" href="${SITE}/${relPath}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE}/${relPath}" />`
  ];
  for (const lang of LANGUAGES) {
    links.push(`<link rel="alternate" hreflang="${lang.code}" href="${SITE}/${lang.code}/${relPath}" />`);
  }
  return links.join('\n  ');
}

function buildLangSwitcher(currentLang, relPath) {
  const options = [
    `<option value="/${relPath}"${currentLang === 'en' ? ' selected' : ''}>English</option>`,
    ...LANGUAGES.map(
      (l) => `<option value="/${l.code}/${relPath}"${currentLang === l.code ? ' selected' : ''}>${esc(l.nativeName)}</option>`
    )
  ];
  return `<select aria-label="Language" data-lang-switcher="1" style="padding:6px 10px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#f8fafc;font-size:14px;">${options.join('')}</select>`;
}

const baseIndexHtml = fs.readFileSync('index.html', 'utf8');
const newSitemapUrls = [];

for (const lang of LANGUAGES) {
  if (!unlockedLangs.has(lang.code)) continue;
  const ui = UI_STRINGS[lang.code];
  const langDir = path.join(lang.code);
  const toolsDir = path.join(lang.code, 'tools');
  fs.mkdirSync(toolsDir, { recursive: true });

  // 1. Generate /<lang>/index.html using exact main index.html UI
  const homeHtml = baseIndexHtml
    .replace(/<html[^>]*>/i, `<html lang="${lang.code}" dir="${lang.dir}">`)
    .replace(/<head>/i, `<head>\n  <base href="/" />`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(ui.homeTitle)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${esc(ui.homeDesc)}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${SITE}/${lang.code}/" />\n  ${buildHreflangs('')}`);

  fs.writeFileSync(path.join(langDir, 'index.html'), homeHtml);
  newSitemapUrls.push({ loc: `${SITE}/${lang.code}/`, lastmod: today, image: 'https://files.catbox.moe/sgz04i.webp' });

  // 2. Generate /<lang>/tools/<slug>.html
  for (const t of liveTools) {
    const relToolPath = `tools/${t.slug}`;
    const toolUrl = `${SITE}/${lang.code}/${relToolPath}`;
    const featuresHtml = (t.features || [])
      .map((f) => `<li style="margin-bottom:6px;">${esc(f)}</li>`)
      .join('');

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: t.name,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      inLanguage: lang.code,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      url: toolUrl
    });

    const toolHtml = `<!DOCTYPE html>
<html lang="${lang.code}" dir="${lang.dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(t.name)} — ${esc(ui.freeBadge)} | Tools Maya</title>
  <meta name="description" content="${esc(t.description)} ${esc(ui.privacyNote)}" />
  <link rel="canonical" href="${toolUrl}" />
  ${buildHreflangs(relToolPath)}
  <meta property="og:title" content="${esc(t.name)} | Tools Maya" />
  <meta property="og:description" content="${esc(t.description)}" />
  <meta property="og:url" content="${toolUrl}" />
  <meta property="og:locale" content="${lang.ogLocale}" />
  <meta property="og:type" content="website" />
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#0f172a;color:#f8fafc;">
  <header style="max-width:860px;margin:0 auto;padding:20px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
    <a href="/${lang.code}/" style="font-size:20px;font-weight:800;color:#38bdf8;text-decoration:none;">← Tools Maya</a>
    ${buildLangSwitcher(lang.code, relToolPath)}
  </header>
  <main style="max-width:860px;margin:0 auto;padding:12px 20px 48px;">
    <p style="display:inline-block;padding:6px 12px;border-radius:999px;background:#1e293b;color:#38bdf8;font-size:13px;margin:0 0 12px;">${esc(ui.freeBadge)}</p>
    <h1 style="font-size:30px;margin:0 0 12px;">${esc(t.name)}</h1>
    <p style="color:#cbd5e1;font-size:17px;line-height:1.6;margin:0 0 24px;">${esc(t.description)}</p>
    <a href="/?tool=${esc(t.slug)}&lang=${lang.code}" style="display:inline-block;padding:14px 24px;border-radius:10px;background:#38bdf8;color:#0f172a;font-weight:700;text-decoration:none;font-size:16px;margin-bottom:28px;">${esc(ui.openTool)}</a>
    <section style="padding:20px;border-radius:12px;background:#1e293b;border:1px solid #334155;margin-bottom:20px;">
      <h2 style="font-size:18px;margin:0 0 12px;">${esc(ui.featuresTitle)}</h2>
      <ul style="margin:0;padding-inline-start:20px;color:#cbd5e1;line-height:1.6;">${featuresHtml}</ul>
    </section>
    <p style="color:#94a3b8;font-size:14px;">${esc(ui.privacyNote)}</p>
  </main>
  <script src="/assets/js/lang-switcher.js"></script>
</body>
</html>`;

    fs.writeFileSync(path.join(toolsDir, `${t.slug}.html`), toolHtml);
    const ogImgRel = `assets/og/tool-${t.slug}.webp`;
    const cdnMap = (() => {
      try {
        return fs.existsSync('assets/og_cdn_map.json')
          ? JSON.parse(fs.readFileSync('assets/og_cdn_map.json', 'utf8'))
          : {};
      } catch (e) {
        return {};
      }
    })();
    const ogImgUrl = t.imageUrl || cdnMap[ogImgRel] || (fs.existsSync(ogImgRel) ? `${SITE}/${ogImgRel}` : 'https://files.catbox.moe/sgz04i.webp');
    newSitemapUrls.push({ loc: toolUrl, lastmod: t.updatedAt || today, image: ogImgUrl });
  }

  // 2b. Generate /<lang>/<static>.html for 6 core static pages
  const staticPages = ['about.html', 'contact.html', 'faq.html', 'privacy-policy.html', 'terms.html', 'disclaimer.html'];
  for (const sp of staticPages) {
    if (!fs.existsSync(sp)) continue;
    const cleanSp = sp.replace(/\.html$/i, '');
    const rawSp = fs.readFileSync(sp, 'utf8');
    const spHtml = rawSp
      .replace(/<html[^>]*>/i, `<html lang="${lang.code}" dir="${lang.dir}">`)
      .replace(/<head>/i, `<head>\n  <base href="/" />`)
      .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${SITE}/${lang.code}/${cleanSp}" />\n  ${buildHreflangs(cleanSp)}`);
    fs.writeFileSync(path.join(langDir, sp), spHtml);
    newSitemapUrls.push({ loc: `${SITE}/${lang.code}/${cleanSp}`, lastmod: today, image: 'https://files.catbox.moe/sgz04i.webp' });
  }
}

// 3. Merge unlocked i18n URLs into sitemap.xml (1 new language every 5 days; all languages after rollout)
const activeSitemapUrls = unlockedLangs.size >= LANGUAGES.length
  ? newSitemapUrls
  : newSitemapUrls.filter((u) => [...unlockedLangs].some((c) => u.loc.startsWith(`${SITE}/${c}/`)));

if (fs.existsSync('sitemap.xml')) {
  let sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  const existingLocs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  const toAdd = activeSitemapUrls
    .filter((u) => !existingLocs.has(u.loc))
    .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <image:image><image:loc>${u.image}</image:loc></image:image>\n  </url>`)
    .join('\n');

  if (toAdd) {
    sitemap = sitemap.replace('</urlset>', `${toAdd}\n</urlset>`);
    fs.writeFileSync('sitemap.xml', sitemap);
  }
}

console.log(`Generated i18n pages for ${LANGUAGES.length} languages (${newSitemapUrls.length} URLs; ${unlockedLangs.size}/${LANGUAGES.length} languages unlocked in sitemap.xml).`);
