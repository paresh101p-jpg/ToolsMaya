#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { LANGUAGES, UI_STRINGS } from './i18n.mjs';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const liveTools = (catalog.tools || []).filter((t) => t.status === 'live');
const categories = [...new Set(liveTools.map((t) => t.category).filter(Boolean))];

const STATIC_UI_KEYS = {
  allTools: 'All Tools',
  freeAiTools: 'Free AI Tools',
  blog: 'Blog',
  about: 'About',
  contact: 'Contact',
  installApp: 'Install App',
  theme: 'Theme',
  open: 'Open',
  toolsWord: 'Tools',
  all: 'All',
  latest: 'Latest',
  topTrending: 'Top Trending Tools',
  viewAllCats: 'View All Categories'
};

async function translateBatch(texts, targetLang) {
  if (!texts.length) return [];
  const SEP = ' ||| ';
  const out = [];
  let i = 0;
  while (i < texts.length) {
    let chunk = [];
    let len = 0;
    while (i < texts.length && len + texts[i].length < 1800 && chunk.length < 25) {
      chunk.push(texts[i]);
      len += texts[i].length + SEP.length;
      i++;
    }
    const q = chunk.map((s) => s.replace(/\s+/g, ' ').trim()).join('\n');
    let translated = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(q)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const joined = (data[0] || []).map((x) => x[0]).join('');
        const parts = joined.split('\n');
        if (parts.length === chunk.length) {
          translated = parts.map((s) => s.trim());
          break;
        }
      } catch (e) {
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
    if (!translated) {
      // Fallback: translate one by one
      translated = [];
      for (const item of chunk) {
        try {
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(item)}`;
          const res = await fetch(url);
          const data = await res.json();
          translated.push(((data[0] || []).map((x) => x[0]).join('') || item).trim());
        } catch {
          translated.push(item);
        }
        await new Promise((r) => setTimeout(r, 80));
      }
    }
    out.push(...translated);
    await new Promise((r) => setTimeout(r, 120));
  }
  return out;
}

fs.mkdirSync('i18n', { recursive: true });

const staticVals = Object.values(STATIC_UI_KEYS);
const staticKeys = Object.keys(STATIC_UI_KEYS);
const toolNames = liveTools.map((t) => t.name);
const toolDescs = liveTools.map((t) => t.description || '');

for (const lang of LANGUAGES) {
  const outPath = path.join('i18n', `${lang.code}.json`);
  let existing = { lang: lang.code, ui: {}, categories: {}, tools: {} };
  if (fs.existsSync(outPath)) {
    try { existing = JSON.parse(fs.readFileSync(outPath, 'utf8')); } catch {}
  }
  const missingCats = categories.filter((c) => !existing.categories?.[c]);
  const missingTools = liveTools.filter((t) => !existing.tools?.[t.slug]?.name);
  const missingStatic = staticKeys.filter((k) => !existing.ui?.[k]);

  if (!missingCats.length && !missingTools.length && !missingStatic.length) {
    console.log(`Up to date: ${lang.code}`);
    continue;
  }

  console.log(`Updating ${lang.code} (${lang.nativeName}): +${missingTools.length} tools, +${missingCats.length} cats...`);
  const tl = lang.code === 'zh' ? 'zh-CN' : lang.code;
  const [trStatic, trCats, trNames, trDescs] = await Promise.all([
    translateBatch(missingStatic.map((k) => STATIC_UI_KEYS[k]), tl),
    translateBatch(missingCats, tl),
    translateBatch(missingTools.map((t) => t.name), tl),
    translateBatch(missingTools.map((t) => t.description || ''), tl)
  ]);

  const ui = { ...(existing.ui || {}), ...(UI_STRINGS[lang.code] || {}) };
  missingStatic.forEach((k, idx) => {
    ui[k] = trStatic[idx] || STATIC_UI_KEYS[k];
  });

  const catMap = { ...(existing.categories || {}) };
  missingCats.forEach((c, idx) => {
    catMap[c] = trCats[idx] || c;
  });

  const tools = { ...(existing.tools || {}) };
  missingTools.forEach((t, idx) => {
    tools[t.slug] = {
      name: trNames[idx] || t.name,
      description: trDescs[idx] || t.description
    };
  });

  fs.writeFileSync(outPath, JSON.stringify({ lang: lang.code, ui, categories: catMap, tools }), 'utf8');
  console.log(`Saved ${outPath}`);
}

console.log('Done translating all 15 languages!');
