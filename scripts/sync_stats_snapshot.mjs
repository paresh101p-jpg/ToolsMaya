#!/usr/bin/env node
/**
 * Fetches tool_stats and tool_rating_stats from Firestore once during build/deploy
 * and writes a static snapshot to assets/stats-snapshot.json so the frontend
 * can load all tool view counts and ratings from Cloudflare CDN with 0 Firestore reads.
 */
import fs from 'node:fs';
import path from 'node:path';

const FS_PROJECT = 'toolsmaya-web-46cb8';
const FS_KEY = process.env.FIREBASE_API_KEY || '';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FS_PROJECT}/databases/(default)/documents`;
const OUT_FILE = path.resolve(process.cwd(), 'assets/stats-snapshot.json');

async function runQuery(collectionId, selectFields) {
  const res = await fetch(`${FS_BASE}:runQuery?key=${encodeURIComponent(FS_KEY)}`, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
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

const REFRESH_MS = 6 * 60 * 60 * 1000;

function validSnapshot(data) {
  return Number.isSafeInteger(data?.generatedAt) && data.generatedAt > 0 && data.generatedAt <= Date.now()
    && data.stats && !Array.isArray(data.stats) && typeof data.stats === 'object'
    && Object.keys(data.stats).length > 0
    && Object.entries(data.stats).every(([k,v]) => /^[a-z0-9-]+$/.test(k) && Number.isSafeInteger(v) && v >= 0)
    && data.ratings && typeof data.ratings === 'object' && !Array.isArray(data.ratings)
    && Object.entries(data.ratings).every(([k,v]) => /^[a-z0-9-]+$/.test(k) && Number.isFinite(v?.sum) && Number.isSafeInteger(v?.count) && v.count > 0 && v.sum >= v.count && v.sum <= 5 * v.count);
}

async function reuseSnapshot() {
  let previous;
  try {
    const local = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
    if (validSnapshot(local)) previous = local;
  } catch {}
  // CI checkouts do not contain the snapshot produced by the previous deployment.
  try {
    const res = await fetch('https://' + FS_PROJECT + '.web.app/assets/stats-snapshot.json', {
      redirect: 'error', signal: AbortSignal.timeout(8000)
    });
    if (res.ok) {
      const live = await res.json();
      if (validSnapshot(live) && (!previous || live.generatedAt > previous.generatedAt)) {
        previous = live;
        fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
        fs.writeFileSync(OUT_FILE, JSON.stringify({ generatedAt: live.generatedAt, stats: live.stats, ratings: live.ratings }));
      }
    }
  } catch {
    console.warn('Hosted snapshot unavailable, checking local snapshot');
  }
  return previous && Date.now() - previous.generatedAt < REFRESH_MS;
}

async function main() {
  try {
    if (await reuseSnapshot()) {
      console.log('Reused recent stats snapshot without Firestore queries');
      return;
    }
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
