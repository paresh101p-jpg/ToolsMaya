/**
 * scripts/social_post.mjs
 * -----------------------
 * Tools Maya → Bluesky auto-post (DAILY, 1 POST ONLY).
 *
 * Posts exactly ONE tool per run — the oldest (lowest id) unposted tool.
 * Reads credentials from environment variables (GitHub Secrets).
 * State saved in scripts/social_state.json.
 *
 * Environment variables required:
 *   BLUESKY_HANDLE      — e.g. toolsmaya.bsky.social
 *   BLUESKY_APP_PASSWORD — Bluesky app password
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ENV_FILE = path.join(ROOT, '.env');
const CATALOG_FILE = path.join(ROOT, 'tools_catalog.json');
const STATE_FILE = path.join(ROOT, 'scripts', 'social_state.json');
const OG_DIR = path.join(ROOT, 'assets', 'og');

// ---------------------------------------------------------------------------
// 1. Load env (from .env locally, or process.env on GitHub Actions)
// ---------------------------------------------------------------------------
function loadEnv() {
  const env = {};
  if (fs.existsSync(ENV_FILE)) {
    const lines = fs.readFileSync(ENV_FILE, 'utf8').split('\n');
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
  }
  // Process.env overrides .env (GitHub Actions secrets)
  for (const k of ['BLUESKY_HANDLE', 'BLUESKY_APP_PASSWORD']) {
    if (process.env[k]) env[k] = process.env[k];
  }
  return env;
}

const env = loadEnv();
const BLUESKY_HANDLE = env.BLUESKY_HANDLE;
const BLUESKY_APP_PASSWORD = env.BLUESKY_APP_PASSWORD;

if (!BLUESKY_HANDLE || !BLUESKY_APP_PASSWORD) {
  console.warn('⚠️  BLUESKY_HANDLE / BLUESKY_APP_PASSWORD not set — skipping.');
  process.exit(0);
}

const BSKY_HOST = 'https://bsky.social';
let accessJwt = '';
let did = '';

// ---------------------------------------------------------------------------
// 2. Bluesky AT Protocol TID generator (valid record key)
// ---------------------------------------------------------------------------
const TID_ALPHABET = '234567abcdefghijklmnopqrstuvwxyz';

function generateTid() {
  const tsMs = Date.now();
  const randomBits = Math.floor(Math.random() * 4096);
  const value = (tsMs << 12) | randomBits;
  let tid = '';
  let v = value;
  for (let i = 0; i < 13; i++) {
    tid = TID_ALPHABET[v & 31] + tid;
    v >>>= 5;
  }
  return tid;
}

// ---------------------------------------------------------------------------
// 3. Bluesky auth
// ---------------------------------------------------------------------------
async function blueskyLogin() {
  const res = await fetch(`${BSKY_HOST}/xrpc/com.atproto.server.createSession`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: BLUESKY_HANDLE,
      password: BLUESKY_APP_PASSWORD,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Bluesky login failed (${res.status}): ${text}`);
  }
  const data = await res.json();
  accessJwt = data.accessJwt;
  did = data.did;
  console.log(`✅ Logged in to Bluesky as ${BLUESKY_HANDLE}`);
}

async function bskyRequest(method, endpoint, body) {
  const headers = {
    Authorization: `Bearer ${accessJwt}`,
    'Content-Type': 'application/json',
  };
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BSKY_HOST}${endpoint}`, opts);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Bluesky API ${method} ${endpoint} failed (${res.status}): ${text}`);
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// 4. State management
// ---------------------------------------------------------------------------
function loadState() {
  if (!fs.existsSync(STATE_FILE)) return { posted: [] };
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return { posted: [] };
  }
}

function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + '\n');
}

// ---------------------------------------------------------------------------
// 5. Build post text (under 300 graphemes for Bluesky)
// ---------------------------------------------------------------------------
function buildPostText(tool) {
  const desc = tool.description || '';
  const url = `https://toolsmaya.com/?tool=${tool.slug}`;
  const hashtags = '\n#ToolsMaya #FreeTools';
  const descBudget = 140;
  let shortDesc = desc.length > descBudget ? desc.slice(0, descBudget).trim() + '…' : desc;
  let text = `${tool.name}\n\n${shortDesc}\n\n${url}${hashtags}`;
  if (text.length > 280) {
    shortDesc = desc.slice(0, 80).trim() + '…';
    text = `${tool.name}\n\n${shortDesc}\n\n${url}${hashtags}`;
  }
  return text;
}

function findOgImage(slug) {
  const candidates = [
    path.join(OG_DIR, `tool-${slug}.webp`),
    path.join(OG_DIR, `tool-${slug}.jpg`),
    path.join(OG_DIR, `blog-${slug}.png`),
    path.join(OG_DIR, `blog-${slug}.jpg`),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

// ---------------------------------------------------------------------------
// 6. Post to Bluesky (with optional image)
// ---------------------------------------------------------------------------
async function postToBluesky(text, imagePath) {
  let embed = null;
  if (imagePath && fs.existsSync(imagePath)) {
    const imageBytes = fs.readFileSync(imagePath);
    const mime = imagePath.endsWith('.jpg') ? 'image/jpeg' : 'image/png';

    const uploadRes = await fetch(`${BSKY_HOST}/xrpc/com.atproto.repo.uploadBlob`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessJwt}`,
        'Content-Type': mime,
        'Content-Length': String(imageBytes.length),
      },
      body: imageBytes,
    });
    if (!uploadRes.ok) {
      const textErr = await uploadRes.text().catch(() => '');
      throw new Error(`Image upload failed (${uploadRes.status}): ${textErr}`);
    }
    const uploadData = await uploadRes.json();
    embed = {
      $type: 'app.bsky.embed.images',
      images: [{ image: uploadData.blob, alt: 'Tools Maya tool preview' }],
    };
  }

  const rkey = generateTid();
  const record = {
    $type: 'app.bsky.feed.post',
    text,
    createdAt: new Date().toISOString(),
    ...(embed ? { embed } : {}),
  };

  const data = await bskyRequest('POST', '/xrpc/com.atproto.repo.createRecord', {
    repo: did,
    collection: 'app.bsky.feed.post',
    rkey,
    record,
  });
  console.log(`✅ Posted: ${text.slice(0, 60)}… (uri: ${data.uri})`);
  return data;
}

// ---------------------------------------------------------------------------
// 7. Main — post exactly ONE oldest unposted tool
// ---------------------------------------------------------------------------
async function main() {
  console.log('🚀 Tools Maya → Bluesky daily auto-post (1 post max)');

  await blueskyLogin();

  if (!fs.existsSync(CATALOG_FILE)) {
    console.error('❌ tools_catalog.json not found');
    process.exit(1);
  }
  const catalog = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
  const state = loadState();
  const postedSet = new Set(state.posted || []);

  const tools = (catalog.tools || [])
    .filter((t) => t.status === 'live')
    .filter((t) => !postedSet.has(String(t.id)))
    .sort((a, b) => (a.id || 0) - (b.id || 0)); // oldest (lowest id) first

  if (tools.length === 0) {
    console.log('ℹ️  No unposted tools — skipping post today.');
    process.exit(0);
  }

  const tool = tools[0]; // only the oldest unposted
  const text = buildPostText(tool);
  const imagePath = findOgImage(tool.slug);

  try {
    await postToBluesky(text, imagePath);
    postedSet.add(String(tool.id));
    state.posted = Array.from(postedSet);
    saveState(state);
    console.log(`🎉 Posted 1 tool: "${tool.name}" (id: ${tool.id})`);
  } catch (err) {
    console.error(`❌ Failed to post "${tool.name}":`, err.message);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
