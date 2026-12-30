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

async function queryPage(collectionId, selectFields, options = {}) {
  const res = await fetch(`${FS_BASE}:runQuery?key=${encodeURIComponent(FS_KEY)}`, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        select: { fields: selectFields.map((fieldPath) => ({ fieldPath })) },
        limit: 1500, ...options
      }
    })
  });
  if (!res.ok) {
    throw new Error(`Firestore ${collectionId} HTTP ${res.status}`);
  }
  return res.json();
}

// Follow a stable cursor when the tool catalog outgrows one page.
// Stop on a repeated cursor or an unexpectedly large collection.
async function runQuery(collection, fields, options = {}) {
  const orderBy = [...(options.orderBy || []), {
    field: { fieldPath: '__name__' }, direction: options.orderBy?.[0]?.direction || 'ASCENDING'
  }];
  const rows = [];
  let startAt;
  for (let page = 0; page < 3; page++) {
    const batch = await queryPage(collection, fields, { ...options, orderBy, startAt });
    if (!Array.isArray(batch) || batch.some(r => r.error)) throw new Error('Invalid query result');
    const docs = batch.filter(row => row.document);
    rows.push(...docs);
    if (docs.length < 1500) return rows;
    const last = docs.at(-1).document;
    if (!last.name || last.name === startAt?.values.at(-1).referenceValue) break;
    const values = orderBy.map(({field}) => field.fieldPath === '__name__'
      ? { referenceValue: last.name } : last.fields[field.fieldPath]);
    startAt = { values, before: false };
  }
  throw new Error('Snapshot read budget reached for ' + collection);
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
      if (/^[a-z0-9-]+$/.test(slug || '') && Number.isSafeInteger(views) && views > 0) stats[slug] = views;
    }

    const ratings = {};
    for (const row of ratingRows) {
      const f = row.document && row.document.fields;
      if (!f) continue;
      const slug = (f.slug && f.slug.stringValue) || row.document.name.split('/').pop();
      const sum = Number((f.ratingSum && (f.ratingSum.integerValue || f.ratingSum.doubleValue)) || 0);
      const count = Number((f.ratingCount && (f.ratingCount.integerValue || f.ratingCount.doubleValue)) || 0);
      if (/^[a-z0-9-]+$/.test(slug || '') && Number.isSafeInteger(count) && count > 0 && sum >= count && sum <= 5 * count) ratings[slug] = { sum, count };
    }

    if (!validSnapshot({generatedAt: Date.now(), stats, ratings}) && fs.existsSync(OUT_FILE)) {
      console.log('No valid stats returned; keeping existing assets/stats-snapshot.json');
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


const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8')).tools;
const slugs = new Set(catalog.map(t => t.slug));
const byName = new Map(catalog.map(t => [t.name?.trim().toLowerCase(), t.slug]));
const safeId = id => /^[a-zA-Z0-9_-]{1,160}$/.test(id);
function checkCommunity(snapshot, field) {
  const map = snapshot?.[field];
  if (!Number.isSafeInteger(snapshot?.generatedAt) || snapshot.generatedAt <= 0 ||
      snapshot.generatedAt > Date.now() || !map || typeof map !== 'object' || Array.isArray(map)) return false;
  return Object.entries(map).every(([key, v]) => safeId(key) && (field === 'live'
    ? v?.status === 'live' && /^\/\?tool=[a-z0-9-]*$/.test(v.toolUrl) && Object.keys(v).length === 2
    : Array.isArray(v) && v.every(r => Number.isInteger(r?.rating) && r.rating >= 1 && r.rating <= 5 &&
      typeof r.name === 'string' && typeof r.comment === 'string' && Number.isFinite(Date.parse(r.createdAt)) &&
      Object.keys(r).length === 4)));
}

async function buildReviews(previous) {
  // Reviews are append-only with server timestamps. Overlap the last minute for clock skew.
  const options = { orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }] };
  if (previous) options.where = { fieldFilter: {
    field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL',
    value: { timestampValue: new Date(previous.generatedAt - 60000).toISOString() }
  } };
  const rows = await runQuery('tool_reviews', ['slug','name','rating','comment','createdAt'], options);
  const reviews = Object.assign(Object.create(null), previous?.reviews);
  for (const {document} of rows) {
    const f = document?.fields;
    if (!f) continue;
    const slug = f.slug?.stringValue, rating = Number(f.rating?.integerValue ?? f.rating?.doubleValue);
    const time = Date.parse(f.createdAt?.timestampValue || document.createTime);
    if (!slugs.has(slug) || !Number.isInteger(rating) || rating < 1 || rating > 5 || !Number.isFinite(time)) continue;
    const entry = { rating, name: (f.name?.stringValue || 'Anonymous').slice(0,60),
      comment: (f.comment?.stringValue || '').slice(0,500), createdAt: new Date(time).toISOString() };
    const list = reviews[slug] ||= [];
    if (!list.some(r => r.createdAt === entry.createdAt && r.name === entry.name &&
        r.rating === rating && r.comment === entry.comment)) list.push(entry);
  }
  for (const list of Object.values(reviews)) {
    list.sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    list.splice(15);
  }
  return reviews;
}
async function buildLive(previous) {
  // Only public status and catalog links are exported. Never request message or email.
  const rows = await runQuery('suggestions', ['status','toolUrl','toolName'], {
    where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'live' } } }
  });
  const live = Object.assign(Object.create(null), previous?.live);
  for (const {document} of rows) {
    const f = document?.fields;
    if (f?.status?.stringValue !== 'live') continue;
    const id = document.name.split('/').pop();
    if (!safeId(id)) continue;
    const match = f.toolUrl?.stringValue?.match(/(?:[?&]tool=|\/tools\/)([a-z0-9-]+)/);
    const name = f.toolName?.stringValue?.trim().toLowerCase() || '';
    const normalized = name.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const slug = slugs.has(match?.[1]) ? match[1] : byName.get(name) ||
      (slugs.has(normalized) ? normalized : '');
    live[id] = { status: 'live', toolUrl: '/?tool=' + (slug || '') };
  }
  return live;
}
async function community(file, field, build) {
  const out = path.join('assets', file + '.json');
  let previous;
  try {
    const local = JSON.parse(fs.readFileSync(out, 'utf8'));
    if (checkCommunity(local, field)) previous = local;
  } catch {}
  try {
    const res = await fetch('https://' + FS_PROJECT + '.web.app/' + out, {
      redirect: 'error', signal: AbortSignal.timeout(8000)
    });
    if (res.ok) {
      const hosted = await res.json();
      if (checkCommunity(hosted, field) && (!previous || previous.generatedAt < hosted.generatedAt)) previous = hosted;
    }
  } catch { console.warn(file + ' hosted copy unavailable'); }
  const generatedAt = Date.now();
  let snapshot = previous;
  if (!previous || generatedAt - previous.generatedAt >= 12 * 3600000) {
    try {
      const fresh = { generatedAt, [field]: await build(previous) };
      if (!checkCommunity(fresh, field)) throw new Error('Invalid snapshot');
      snapshot = fresh;
    } catch {
      if (!previous) throw new Error('Cannot publish ' + file + ' without a valid snapshot');
      console.warn(file + ' refresh failed, retaining previous data');
    }
  }
  fs.writeFileSync(out, JSON.stringify({generatedAt: snapshot.generatedAt, [field]: snapshot[field]}));
  console.log(file, snapshot === previous ? 'reused' : 'generated', Object.keys(snapshot[field]).length);
}

await main();
await community('reviews-snapshot', 'reviews', buildReviews);
await community('suggestions-status', 'live', buildLive);
