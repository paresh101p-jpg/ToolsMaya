#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CATALOG_PATH = path.join(ROOT, 'tools_catalog.json');
const STORIES_DIR = path.join(ROOT, 'stories');

const THEMES = [
  { name: 'indigo', c1: '#4f46e5', c2: '#0ea5e9', accent: '#38bdf8', bg: '#090d1a' },
  { name: 'emerald', c1: '#059669', c2: '#0d9488', accent: '#34d399', bg: '#051410' },
  { name: 'amber', c1: '#d97706', c2: '#dc2626', accent: '#fbbf24', bg: '#160d05' },
  { name: 'rose', c1: '#e11d48', c2: '#9333ea', accent: '#fb7185', bg: '#160710' },
  { name: 'cyan', c1: '#0284c7', c2: '#2563eb', accent: '#7dd3fc', bg: '#071220' },
  { name: 'violet', c1: '#7c3aed', c2: '#db2777', accent: '#c084fc', bg: '#12081c' },
];

const ICONS = [
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
  '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  '<svg viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
];

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildStoryHtml(tool) {
  const h = hashStr(tool.slug);
  const theme = THEMES[h % THEMES.length];
  const ico1 = ICONS[h % ICONS.length];
  const ico2 = ICONS[(h + 1) % ICONS.length];
  const ico3 = ICONS[(h + 2) % ICONS.length];
  const features = Array.isArray(tool.features) && tool.features.length
    ? tool.features
    : ['100% client-side & private', 'Zero sign-up or ads', 'Instant mobile-friendly results'];

  const bgSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 700"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${theme.c1}"/><stop offset="60%" stop-color="${theme.c2}"/><stop offset="100%" stop-color="${theme.bg}"/></linearGradient></defs><rect width="400" height="700" fill="url(#g)"/><circle cx="${80 + (h % 240)}" cy="140" r="80" fill="${theme.accent}" opacity="0.35"/><circle cx="${320 - (h % 180)}" cy="540" r="110" fill="${theme.c1}" opacity="0.3"/></svg>`
  );

  return `<!doctype html>
<html amp lang="en">
<head>
  <meta charset="utf-8">
  <title>${esc(tool.name)} — Web Story | Tools Maya</title>
  <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
  <link rel="canonical" href="https://toolsmaya.com/stories/${esc(tool.slug)}.html">
  <meta name="description" content="${esc(tool.description)}">
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
  <script async custom-element="amp-analytics" src="https://cdn.ampproject.org/v0/amp-analytics-0.1.js"></script>
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style>
  <noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  <style amp-custom>
    amp-story { font-family: system-ui, -apple-system, sans-serif; color: #f8fafc; }
    .layer-bg { background-color: ${theme.bg}; background-image: url("data:image/svg+xml,${bgSvg}"); background-size: cover; }
    .card { background: rgba(10,15,30,0.78); border: 1px solid ${theme.accent}; border-radius: 24px; padding: 26px 22px; }
    .card-accent { background: rgba(10,15,30,0.84); border-left: 7px solid ${theme.accent}; border-radius: 18px; padding: 26px 22px; }
    .tag { display: inline-block; background: ${theme.c1}; color: #fff; font-weight: 800; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; padding: 6px 14px; border-radius: 999px; margin-bottom: 14px; }
    h1 { font-size: 30px; line-height: 1.15; margin: 0 0 12px; font-weight: 900; }
    h2 { font-size: 26px; line-height: 1.2; margin: 0 0 12px; font-weight: 800; color: ${theme.accent}; }
    p { font-size: 18px; line-height: 1.48; margin: 0; color: #e2e8f0; }
    .big { font-size: 56px; font-weight: 900; color: ${theme.accent}; margin: 8px 0; }
    .ico { width: 56px; height: 56px; border-radius: 16px; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; margin-bottom: 14px; }
    .ico svg { width: 32px; height: 32px; stroke: ${theme.accent}; fill: none; stroke-width: 2.2; }
    .cta { display: inline-block; margin-top: 18px; background: #22c55e; color: #052e16; font-weight: 900; font-size: 17px; padding: 14px 24px; border-radius: 999px; text-decoration: none; }
  </style>
</head>
<body>
  <amp-story standalone
    title="${esc(tool.name)}"
    publisher="Tools Maya"
    publisher-logo-src="https://toolsmaya.com/assets/icon-192.png"
    poster-portrait-src="https://toolsmaya.com/assets/og-default.png">

    <amp-story-page id="s1" class="layer-bg" auto-advance-after="5s">
      <amp-story-grid-layer template="vertical" style="align-content:end;padding:22px;">
        <div class="card"><div class="ico">${ico1}</div><span class="tag">${esc(tool.category)}</span><h1>${esc(tool.name)}</h1><p>${esc(tool.description)}</p></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-story-page id="s2" class="layer-bg" auto-advance-after="5s">
      <amp-story-grid-layer template="vertical" style="align-content:center;padding:22px;text-align:center;">
        <div class="card"><span class="tag">100% Private</span><div class="big">0 KB</div><h2>Uploaded to Servers</h2><p>Everything runs locally inside your browser for maximum speed and privacy.</p></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-story-page id="s3" class="layer-bg" auto-advance-after="5s">
      <amp-story-grid-layer template="vertical" style="align-content:center;padding:22px;">
        <div class="card-accent"><div class="ico">${ico2}</div><span class="tag">Feature 1</span><h2>Built for Speed</h2><p>${esc(features[0])}</p></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-story-page id="s4" class="layer-bg" auto-advance-after="5s">
      <amp-story-grid-layer template="vertical" style="align-content:start;padding:42px 22px;">
        <div class="card"><span class="tag">Feature 2</span><h2>No Sign-Up Needed</h2><p>${esc(features[1] || 'Instant browser-based calculation with zero ads.')}</p></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-story-page id="s5" class="layer-bg" auto-advance-after="5s">
      <amp-story-grid-layer template="vertical" style="align-content:center;padding:22px;">
        <div class="card"><div class="ico">${ico3}</div><span class="tag">Feature 3</span><h2>Mobile &amp; Desktop Ready</h2><p>${esc(features[2] || 'Works smoothly on any phone, tablet, or desktop.')}</p></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-story-page id="s6" class="layer-bg" auto-advance-after="5s">
      <amp-story-grid-layer template="vertical" style="align-content:center;padding:22px;">
        <div class="card-accent"><span class="tag">Why Tools Maya?</span><h2>Clean &amp; Ad-Free</h2><p>Skip bloated websites and popups. Get instant, accurate results in one tap.</p></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-story-page id="s7" class="layer-bg" auto-advance-after="5s">
      <amp-story-grid-layer template="vertical" style="align-content:center;padding:22px;">
        <div class="card"><span class="tag">Pro Tip</span><h2>Bookmark &amp; Share</h2><p>Install Tools Maya as a PWA to use your favorite calculators even offline.</p></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-story-page id="s8" class="layer-bg">
      <amp-story-grid-layer template="vertical" style="align-content:center;padding:22px;text-align:center;">
        <div class="card"><span class="tag">Try It Free</span><h2>Open ${esc(tool.name)}</h2><p>100% free, private, and instant.</p><a class="cta" href="https://toolsmaya.com/?tool=${esc(tool.slug)}">Open Free Tool →</a></div>
      </amp-story-grid-layer>
    </amp-story-page>

    <amp-analytics type="gtag" data-credentials="include">
      <script type="application/json">{"vars":{"gtag_id":"G-LGFWSSTLJ3","config":{"G-LGFWSSTLJ3":{"groups":"default"}}}}</script>
    </amp-analytics>
  </amp-story>
</body>
</html>`;
}

function main() {
  const args = process.argv.slice(2);
  const slugArg = args.find((a) => a.startsWith('--slug='))?.split('=')[1];
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const tools = (catalog.tools || []).filter((t) => t.status === 'live');

  fs.mkdirSync(STORIES_DIR, { recursive: true });

  const targets = slugArg ? tools.filter((t) => t.slug === slugArg) : tools;
  for (const t of targets) {
    fs.writeFileSync(path.join(STORIES_DIR, `${t.slug}.html`), buildStoryHtml(t), 'utf8');
  }

  const indexCards = tools
    .map((t) => {
      const h = hashStr(t.slug);
      const th = THEMES[h % THEMES.length];
      const ic = ICONS[h % ICONS.length];
      return `<a class="card" href="/stories/${esc(t.slug)}.html" style="background:linear-gradient(160deg,${th.c1} 0%,${th.c2} 55%,${th.bg} 100%);">
        <div class="ico" style="color:${th.accent}">${ic}</div>
        <div class="meta"><span class="pill">${esc(t.category)}</span><strong>${esc(t.name)}</strong></div>
      </a>`;
    })
    .join('\n');

  const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Web Stories — Tools Maya</title>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="canonical" href="https://toolsmaya.com/stories/">
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #070b14; color: #f8fafc; margin: 0; padding: 24px 16px; }
    h1 { text-align: center; margin: 0 0 8px; font-size: 1.8rem; }
    .sub { text-align: center; color: #94a3b8; margin: 0 0 24px; font-size: 0.95rem; }
    .grid { max-width: 1140px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 16px; }
    .card { position: relative; aspect-ratio: 9 / 14; border-radius: 18px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; text-decoration: none; color: #fff; border: 1px solid rgba(255,255,255,0.18); overflow: hidden; box-shadow: 0 12px 28px rgba(0,0,0,0.4); transition: transform 0.2s; }
    .card:hover { transform: translateY(-4px); }
    .ico { width: 44px; height: 44px; border-radius: 12px; background: rgba(15,23,42,0.55); display: flex; align-items: center; justify-content: center; }
    .ico svg { width: 24px; height: 24px; stroke: currentColor; fill: none; stroke-width: 2.2; }
    .meta { display: grid; gap: 8px; background: rgba(10,15,30,0.68); backdrop-filter: blur(8px); padding: 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.12); }
    .pill { display: inline-block; width: fit-content; font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; padding: 3px 8px; border-radius: 999px; background: rgba(255,255,255,0.16); color: #e2e8f0; }
    .meta strong { font-size: 0.92rem; line-height: 1.3; }
  </style>
</head>
<body>
  <h1>Tools Maya Web Stories (${tools.length})</h1>
  <p class="sub">Tap any story card for an interactive 8-slide visual guide</p>
  <div class="grid">${indexCards}</div>
</body>
</html>`;
  fs.writeFileSync(path.join(STORIES_DIR, 'index.html'), indexHtml, 'utf8');
  console.log(`Generated ${targets.length} Web Stories in stories/ (index: ${tools.length} total)`);
}

main();
