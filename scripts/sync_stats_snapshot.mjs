#!/usr/bin/env node
/**
 * Fetches tool_stats and tool_rating_stats from Firestore once during build/deploy
 * and writes a static snapshot to assets/stats-snapshot.json so the frontend
 * can load all tool view counts and ratings from Cloudflare CDN with 0 Firestore reads.
 */
import fs from 'node:fs';
import path from 'node:path';

const FS_PROJECT = 'toolsmaya-web-46cb8';
const FS_KEY = 'AIzaSyCMdrcC0VJlAt4TRbcyoHZzpE2uVlmKEDQ';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FS_PROJECT}/databases/(default)/documents`;
const OUT_FILE = path.resolve(process.cwd(), 'assets/stats-snapshot.json');

async function runQuery(collectionId, selectFields) {
  const res = await fetch(`${FS_BASE}:runQuery?key=${encodeURIComponent(FS_KEY)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        select: { fields: selectFields.map((fieldPath) => ({ fieldPath })) },
        limit: 1500
      }
    })
  });
  if (!res.ok) {
    throw new Error(`Firestore ${collectionId} HTTP ${res.status}`);
  }
  return res.json();
}

async function main() {
  try {
    const [statsRows, ratingRows] = await Promise.all([
      runQuery('tool_stats', ['slug', 'views']),
      runQuery('tool_rating_stats', ['slug', 'ratingSum', 'ratingCount'])
    ]);

    const stats = {};
    for (const row of statsRows) {
      const f = row.document && row.document.fields;
      if (!f) continue;
      const slug = (f.slug && f.slug.stringValue) || row.document.name.split('/').pop();
      const views = Number((f.views && (f.views.integerValue || f.views.doubleValue)) || 0);
      if (slug && views > 0) stats[slug] = views;
    }

    const ratings = {};
    for (const row of ratingRows) {
      const f = row.document && row.document.fields;
      if (!f) continue;
      const slug = (f.slug && f.slug.stringValue) || row.document.name.split('/').pop();
      const sum = Number((f.ratingSum && (f.ratingSum.integerValue || f.ratingSum.doubleValue)) || 0);
      const count = Number((f.ratingCount && (f.ratingCount.integerValue || f.ratingCount.doubleValue)) || 0);
      if (slug && count > 0 && sum > 0) ratings[slug] = { sum, count };
    }

    if (Object.keys(stats).length === 0 && fs.existsSync(OUT_FILE)) {
      console.log('No stats returned; keeping existing assets/stats-snapshot.json');
      return;
    }

    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    fs.writeFileSync(
      OUT_FILE,
      JSON.stringify({ generatedAt: Date.now(), stats, ratings })
    );
    console.log(
      `Synced assets/stats-snapshot.json (${Object.keys(stats).length} stats, ${Object.keys(ratings).length} ratings)`
    );
  } catch (err) {
    console.warn('Warning: could not refresh stats snapshot:', err.message);
    if (!fs.existsSync(OUT_FILE)) {
      fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
      fs.writeFileSync(OUT_FILE, JSON.stringify({ generatedAt: Date.now(), stats: {}, ratings: {} }));
    }
  }
}

main();
