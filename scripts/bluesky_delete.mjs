/**
 * scripts/bluesky_delete.mjs
 * ---------------------------
 * Tools Maya: Delete ALL posts from a Bluesky profile.
 *
 * USE ONLY if you want to wipe your profile clean after my script caused duplicates.
 * Reads credentials from .env (BLUESKY_HANDLE, BLUESKY_APP_PASSWORD).
 * Runs locally — nothing sent to Tools Maya servers.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ENV_FILE = path.join(ROOT, '.env');

function loadEnv() {
  if (!fs.existsSync(ENV_FILE)) {
    console.error('❌ .env not found. Copy .env.example to .env first.');
    process.exit(1);
  }
  const lines = fs.readFileSync(ENV_FILE, 'utf8').split('\n');
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

const env = loadEnv();
const BLUESKY_HANDLE = env.BLUESKY_HANDLE;
const BLUESKY_APP_PASSWORD = env.BLUESKY_APP_PASSWORD;

if (!BLUESKY_HANDLE || !BLUESKY_APP_PASSWORD) {
  console.error('❌ BLUESKY_HANDLE / BLUESKY_APP_PASSWORD missing in .env');
  process.exit(1);
}

const BSKY_HOST = 'https://bsky.social';
let accessJwt = '';
let did = '';

async function bskyRequest(method, endpoint, body) {
  const headers = {
    Authorization: `Bearer ${accessJwt}`,
    'Content-Type': 'application/json',
  };
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BSKY_HOST}${endpoint}`, opts);
  const text = await res.text().catch(() => '');
  if (!res.ok) {
    throw new Error(`Bluesky API ${method} ${endpoint} failed (${res.status}): ${text}`);
  }
  if (!text) return null;
  return JSON.parse(text);
}

async function blueskyLogin() {
  const res = await fetch(`${BSKY_HOST}/xrpc/com.atproto.server.createSession`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: BLUESKY_HANDLE,
      password: BLUESKY_APP_PASSWORD,
    }),
  });
  const text = await res.text().catch(() => '');
  if (!res.ok) {
    throw new Error(`Bluesky login failed (${res.status}): ${text}`);
  }
  const data = JSON.parse(text);
  accessJwt = data.accessJwt;
  did = data.did;
  console.log(`✅ Logged in as ${BLUESKY_HANDLE} (DID: ${did})`);
}

async function getAuthorFeed(limit = 100, cursor = null) {
  const params = new URLSearchParams({
    actor: did,
    limit: String(limit),
  });
  if (cursor) params.set('cursor', cursor);
  const res = await bskyRequest('GET', `/xrpc/app.bsky.feed.getAuthorFeed?${params}`);
  return res;
}

async function deletePost(uri, cid) {
  // Extract rkey from URI: at://did/plc/xxx/app.bsky.feed.post/rkey
  const parts = uri.split('/');
  const rkey = parts[parts.length - 1];
  await bskyRequest('POST', '/xrpc/com.atproto.repo.deleteRecord', {
    repo: did,
    collection: 'app.bsky.feed.post',
    rkey,
  });
  console.log(`🗑️  Deleted: ${uri}`);
}

async function main() {
  console.log('🚨 WARNING: This will delete ALL posts from your Bluesky profile.');
  console.log(`   Handle: ${BLUESKY_HANDLE}`);
  console.log('');

  // Confirm via env var so it's not interactive (can't prompt in this env)
  const confirm = env.BLUESKY_DELETE_CONFIRM;
  if (confirm !== 'YES_DELETE_ALL') {
    console.log('❌ Aborted. To confirm deletion, set BLUESKY_DELETE_CONFIRM=YES_DELETE_ALL in .env');
    console.log('   Example: BLUESKY_DELETE_CONFIRM=YES_DELETE_ALL');
    process.exit(0);
  }

  await blueskyLogin();

  let deletedCount = 0;
  let cursor = null;

  while (true) {
    const feed = await getAuthorFeed(100, cursor);
    const posts = feed?.feed || [];
    if (posts.length === 0) break;

    for (const item of posts) {
      const post = item.post;
      if (!post) continue;
      await deletePost(post.uri, post.cid);
      deletedCount++;
      await new Promise((r) => setTimeout(r, 500)); // rate limit safety
    }

    cursor = feed.cursor;
    if (!cursor) break;
  }

  console.log(`\n✅ Done. Deleted ${deletedCount} post(s) from ${BLUESKY_HANDLE}`);
}

main().catch((err) => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
