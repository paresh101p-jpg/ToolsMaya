import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const ROOT = path.resolve(process.cwd());
const CATALOG_PATH = path.join(ROOT, 'tools_catalog.json');
const STATE_PATH = path.join(ROOT, 'scripts', 'pinterest_state.json');
const OG_DIR = path.join(ROOT, 'assets', 'og');

const ACCESS_TOKEN = process.env.PINTEREST_ACCESS_TOKEN;
const BOARD_ID = process.env.PINTEREST_BOARD_ID;

if (!ACCESS_TOKEN) {
  console.error('❌ PINTEREST_ACCESS_TOKEN environment variable not set');
  process.exit(1);
}
if (!BOARD_ID) {
  console.error('❌ PINTEREST_BOARD_ID environment variable not set');
  process.exit(1);
}

function loadCatalog() {
  const raw = fs.readFileSync(CATALOG_PATH, 'utf8');
  const catalog = JSON.parse(raw);
  const tools = Array.isArray(catalog) ? catalog : (catalog.tools || []);
  return tools.filter((t) => !t.status || t.status === 'live');
}

function loadState() {
  try {
    const raw = fs.readFileSync(STATE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { posted: [] };
  }
}

function saveState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
}

function findOgImage(slug) {
  const candidates = [
    path.join(OG_DIR, `tool-${slug}.png`),
    path.join(OG_DIR, `${slug}.png`),
    path.join(OG_DIR, `tool-${slug}.jpg`),
    path.join(OG_DIR, `${slug}.jpg`),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function buildPinText(tool) {
  const name = tool.name || tool.title || 'Untitled Tool';
  const desc = tool.description || tool.short_desc || '';
  const url = `https://toolsmaya.com/?tool=${tool.slug || tool.id}`;
  const hashtags = '#ToolsMaya #FreeTools #OnlineTools';

  let text = `${name}\n`;
  if (desc) text += `${desc}\n`;
  text += `${url}\n${hashtags}`;

  // Pinterest pin description limit ~500 chars
  if (text.length > 480) {
    text = text.slice(0, 477).trim() + '...';
  }
  return text;
}

function pinterestRequest(method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.pinterest.com',
      port: 443,
      path: urlPath,
      method,
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: { raw: data } });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  console.log('📌 Tools Maya → Pinterest daily auto-pin (1 pin max)');

  const tools = loadCatalog();
  const state = loadState();
  const postedSet = new Set(state.posted || []);

  const unposted = tools.filter((t) => !postedSet.has(String(t.id)));
  if (unposted.length === 0) {
    console.log('✅ All tools already pinned. No pin today.');
    process.exit(0);
  }

  // Oldest first (lowest id)
  unposted.sort((a, b) => (a.id || 0) - (b.id || 0));
  const tool = unposted[0];

  console.log(`🎯 Pinning: "${tool.name || tool.title}" (id: ${tool.id})`);

  const pinText = buildPinText(tool);
  const ogImage = findOgImage(tool.slug || tool.id);

  // Create pin via Pinterest API
  const pinBody = {
    board_id: BOARD_ID,
    title: tool.name || tool.title || 'Tool',
    description: pinText,
    link: `https://toolsmaya.com/?tool=${tool.slug || tool.id}`,
  };

  let pinResult;
  if (ogImage && fs.existsSync(ogImage)) {
    // Pinterest API requires media upload via /media/ then pin create.
    // For simplicity, try direct pin with image_url if publicly hosted.
    // OG images are local files; Pinterest needs a public URL.
    // Fallback: pin without image (text + link only).
    console.log(`🖼️  OG image found locally (${ogImage}) but Pinterest needs public URL — pinning without image.`);
  }

  try {
    pinResult = await pinterestRequest('POST', '/v5/pins', pinBody);
  } catch (err) {
    console.error('❌ Pin request failed:', err.message);
    process.exit(1);
  }

  if (pinResult.status >= 200 && pinResult.status < 300) {
    const pinId = pinResult.body?.pin_id || pinResult.body?.id || 'unknown';
    console.log(`✅ Pinned: "${tool.name || tool.title}" (pin_id: ${pinId})`);
    state.posted = [...(state.posted || []), String(tool.id)];
    saveState(state);
    console.log(`🎉 Pinned 1 tool. Total pinned: ${state.posted.length}`);
  } else {
    console.error('❌ Pinterest API error:', pinResult.status, JSON.stringify(pinResult.body));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
