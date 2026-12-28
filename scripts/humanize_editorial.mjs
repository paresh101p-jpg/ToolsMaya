#!/usr/bin/env node
// Rewrites & syncs editorial guides (scripts/editorial/<slug>.json -> blog/<slug>.html)
// while preserving screenshots, FAQPage JSON-LD schema, sourceSha256, and release-gate validity.
// Usage:
//   node scripts/humanize_editorial.mjs --slug=age-calculator
//   node scripts/humanize_editorial.mjs --all

import fs from 'node:fs';
import path from 'node:path';
import { readEditorial, validateEditorial } from './editorial-content.mjs';
import {renderApprovedGuide} from './render-approved-guide.mjs';
import {imageChoices} from './og-resolver.mjs';
import { callHumanizerModel, humanizeEditorialJson, scoreHumanization } from './humanize_blog.mjs';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
export { callHumanizerModel as callEditorialModel };

export function syncEditorialBlogHtml(slug, editorialObj) {
  const blogPath = path.resolve('blog', `${slug}.html`);
  if (!fs.existsSync(blogPath)) {
    throw new Error(`Missing blog file: ${blogPath}`);
  }
  const catalog=JSON.parse(fs.readFileSync('tools_catalog.json','utf8'));
  const tool=catalog.tools.find(t=>t.slug===slug&&t.status==='live');
  if(!tool)throw Error('Missing live catalog entry '+slug);
  const html=renderApprovedGuide(fs.readFileSync(blogPath,'utf8'),slug,editorialObj,tool,imageChoices(slug,tool.imageUrl));
  fs.writeFileSync(blogPath,html,'utf8');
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

  if (!GEMINI_API_KEY && !GROQ_API_KEY && !process.env.OPENROUTER_API_KEY && !process.env.MAYA_OLLAMA_MODEL) {
    console.log(`[Editorial] ${slug}: skipped AI rewrite (no API key set); current score=${before.score}%.`);
    return { slug, score: before.score, changed: false };
  }

  const { editorial: rewritten, report } = await humanizeEditorialJson(ed, callHumanizerModel);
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
