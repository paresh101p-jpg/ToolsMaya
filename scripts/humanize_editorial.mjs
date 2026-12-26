#!/usr/bin/env node
// Rewrites & syncs editorial guides (scripts/editorial/<slug>.json -> blog/<slug>.html)
// while preserving screenshots, FAQPage JSON-LD schema, sourceSha256, and release-gate validity.
// Usage:
//   node scripts/humanize_editorial.mjs --slug=age-calculator
//   node scripts/humanize_editorial.mjs --all

import fs from 'node:fs';
import path from 'node:path';
import { readEditorial, renderEditorialBody, validateEditorial } from './editorial-content.mjs';
import { humanizeEditorialJson, scoreHumanization } from './humanize_blog.mjs';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

export async function callEditorialModel(prompt, responseMimeType = 'application/json') {
  if (GEMINI_API_KEY) {
    for (const model of ['gemini-2.5-flash', 'gemini-2.5-flash-lite']) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType, temperature: 0.65 }
            })
          }
        );
        if (res.ok) {
          const j = await res.json();
          const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) return txt;
        }
      } catch {}
    }
  }
  if (GROQ_API_KEY) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GROQ_API_KEY}` },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.65,
        response_format: responseMimeType === 'application/json' ? { type: 'json_object' } : undefined
      })
    });
    if (res.ok) {
      const j = await res.json();
      const txt = j?.choices?.[0]?.message?.content;
      if (txt) return txt;
    }
  }
  throw new Error('Missing GEMINI_API_KEY and GROQ_API_KEY (or API request failed)');
}

export function syncEditorialBlogHtml(slug, editorialObj) {
  const blogPath = path.resolve('blog', `${slug}.html`);
  if (!fs.existsSync(blogPath)) {
    throw new Error(`Missing blog file: ${blogPath}`);
  }
  let html = fs.readFileSync(blogPath, 'utf8');
  const body = renderEditorialBody(editorialObj);
  const toolLabel = (editorialObj.title || slug).replace(/\s+Guide$/i, '').trim();
  const storyCard = `<section style="margin-top:20px;padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(14,165,233,0.15));border:1px solid rgba(125,211,252,0.35);display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
        <div>
          <strong style="font-size:1.05rem;display:block;margin-bottom:4px;">📱 View Interactive Web Story</strong>
          <span style="font-size:0.9rem;opacity:0.85;">Explore a visual walkthrough of ${toolLabel}.</span>
        </div>
        <a href="/stories/${slug}" style="padding:10px 18px;border-radius:999px;background:#3b82f6;color:#fff;font-weight:700;text-decoration:none;white-space:nowrap;">Open Web Story →</a>
      </section>`;

  if (/<div data-editorial="verified-source">[\s\S]*?<\/section><\/div>/.test(html)) {
    html = html.replace(/<div data-editorial="verified-source">[\s\S]*?<\/section><\/div>/, body);
  } else if (/<div data-editorial-body="true">[\s\S]*?<\/section><\/div>/.test(html)) {
    html = html.replace(/<div data-editorial-body="true">[\s\S]*?<\/section><\/div>/, body);
  } else {
    html = html.replace(/(<\/figure>\s*)[\s\S]*?(<\/article>)/, `$1\n  ${body}\n  ${storyCard}\n  $2`);
  }

  // Normalize any plain/ghost Web Story link to the standard promo card
  html = html.replace(
    new RegExp(`<p[^>]*>\\s*<a[^>]*href="/stories/${slug}"[^>]*>[\\s\\S]*?Web Story[\\s\\S]*?</a>\\s*</p>`, 'i'),
    storyCard
  );

  // Sync FAQPage JSON-LD schema so release-gate.mjs deepEqual passes 100%
  if (Array.isArray(editorialObj.faqs) && editorialObj.faqs.length > 0) {
    html = html.replace(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g, (full, jsonStr) => {
      try {
        const obj = JSON.parse(jsonStr);
        if (obj && obj['@type'] === 'Article' && editorialObj.updated) {
          obj.dateModified = editorialObj.updated;
          return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
        }
        if (obj && obj['@type'] === 'FAQPage') {
          obj.mainEntity = editorialObj.faqs.map(([q, ans]) => ({
            '@type': 'Question',
            name: q,
            acceptedAnswer: { '@type': 'Answer', text: ans }
          }));
          return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
        }
      } catch {}
      return full;
    });
  }

  fs.writeFileSync(blogPath, html, 'utf8');
  return blogPath;
}

export async function processEditorialSlug(slug, { force = false, syncOnly = false } = {}) {
  const edPath = path.resolve('scripts', 'editorial', `${slug}.json`);
  const ed = readEditorial(slug, { required: true });
  if (syncOnly) {
    syncEditorialBlogHtml(slug, ed);
    console.log(`[Editorial] ${slug}: synced HTML & FAQ schema.`);
    return { slug, score: scoreHumanization(ed).score, changed: true };
  }
  const before = scoreHumanization(ed);

  if (!force && before.score >= 95 && before.foundBans.length === 0 && before.emDashCount === 0) {
    console.log(`[Editorial] ${slug}: already ${before.score}% humanized (emDash=0, contractions=${before.contractions}).`);
    return { slug, score: before.score, changed: false };
  }

  if (!GEMINI_API_KEY && !GROQ_API_KEY) {
    console.log(`[Editorial] ${slug}: skipped AI rewrite (no API key set); current score=${before.score}%.`);
    return { slug, score: before.score, changed: false };
  }

  const { editorial: rewritten, report } = await humanizeEditorialJson(ed, callEditorialModel);
  validateEditorial(rewritten);
  fs.writeFileSync(edPath, JSON.stringify(rewritten, null, 2) + '\n', 'utf8');
  syncEditorialBlogHtml(slug, rewritten);
  console.log(`[Editorial] ${slug}: saved & synced (${before.score}% -> ${report.score}%).`);
  return { slug, score: report.score, changed: true };
}

const isCli = import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('humanize_editorial.mjs');
if (isCli) {
  const slugArg = process.argv.find((a) => a.startsWith('--slug='));
  const allFlag = process.argv.includes('--all');
  const forceFlag = process.argv.includes('--force');
  const syncOnlyFlag = process.argv.includes('--sync-only');

  let slugs = [];
  if (slugArg) {
    slugs = [slugArg.slice('--slug='.length)];
  } else if (allFlag) {
    const dir = path.resolve('scripts', 'editorial');
    if (fs.existsSync(dir)) {
      slugs = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
    }
  } else {
    console.error('Usage: node scripts/humanize_editorial.mjs --slug=<slug> | --all [--force]');
    process.exit(1);
  }

  for (const s of slugs) {
    await processEditorialSlug(s, { force: forceFlag, syncOnly: syncOnlyFlag });
  }
}
