#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readEditorial} from './editorial-content.mjs';
import {buildEditorialStory} from './story-content.mjs';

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

function main() {
  const args = process.argv.slice(2);
  const slugArg = args.find((a) => a.startsWith('--slug='))?.split('=')[1];
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const tools = (catalog.tools || []).filter((t) => t.status === 'live');

  fs.mkdirSync(STORIES_DIR, { recursive: true });

  const targets = slugArg ? tools.filter((t) => t.slug === slugArg) : []; // Without explicit selection, rebuild only the archive index.
  if (slugArg && !targets.length) throw Error('Unknown live tool '+slugArg);
  for (const t of targets) {
    const file=path.join(STORIES_DIR, t.slug+'.html');
    const editorial=readEditorial(t.slug);
    if(!editorial) throw Error('Selected story needs tool-specific editorial source: '+t.slug);
    execFileSync(process.env.PYTHON||'python3',[fileURLToPath(new URL('./make_story_discover_assets.py',import.meta.url)),'--slug='+t.slug],{stdio:'inherit'});
    fs.writeFileSync(file,buildEditorialStory(t.slug,editorial),'utf8');
    // Legacy stories remain untouched until their tool is selected for upgrade.
  }

  const indexCards = tools
    .map((t) => {
      const h = hashStr(t.slug);
      const th = THEMES[h % THEMES.length];
      const ic = ICONS[h % ICONS.length];
      return `<a class="card" href="/stories/${esc(t.slug)}" style="background:linear-gradient(160deg,${th.c1} 0%,${th.c2} 55%,${th.bg} 100%);">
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
  <p class="sub">Explore visual guides and practical examples for Tools Maya utilities</p>
  <div class="grid">${indexCards}</div>
</body>
</html>`;
  fs.writeFileSync(path.join(STORIES_DIR, 'index.html'), indexHtml, 'utf8');
  console.log(`Generated ${targets.length} Web Stories in stories/ (index: ${tools.length} total)`);
}

main();
