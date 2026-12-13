import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const ROOT = path.resolve(process.cwd());
const CATALOG_PATH = path.join(ROOT, 'tools_catalog.json');
const STATE_PATH = path.join(ROOT, 'scripts', 'mastodon_state.json');

const MASTODON_INSTANCE = process.env.MASTODON_INSTANCE; // e.g. https://mastodon.social
const MASTODON_ACCESS_TOKEN = process.env.MASTODON_ACCESS_TOKEN;

if (!MASTODON_INSTANCE) {
  console.error('❌ MASTODON_INSTANCE environment variable not set');
  process.exit(1);
}
if (!MASTODON_ACCESS_TOKEN) {
  console.error('❌ MASTODON_ACCESS_TOKEN environment variable not set');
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

function buildMastodonStatus(tool) {
  const name = tool.name || tool.title || 'Untitled Tool';
  const desc = tool.description || tool.short_desc || '';
  const url = `https://toolsmaya.com/?tool=${tool.slug || tool.id}`;

  let status = `${name}\n`;
  if (desc) status += `${desc}\n`;
  status += `${url}\n#ToolsMaya #FreeTools #OnlineTools`;

  // Mastodon limit is 500 chars
  if (status.length > 480) {
    status = status.slice(0, 477).trim() + '...';
  }

  return status;
}

function mastodonRequest(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, MASTODON_INSTANCE);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname + url.search,
      method,
      headers: {
        Authorization: `Bearer ${MASTODON_ACCESS_TOKEN}`,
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
  console.log('🐘 Tools Maya → Mastodon daily auto-post (1 post max)');

  const tools = loadCatalog();
  const state = loadState();
  const postedSet = new Set(state.posted || []);

  const unposted = tools.filter((t) => !postedSet.has(String(t.id)));
  if (unposted.length === 0) {
    console.log('✅ All tools already posted. No post today.');
    process.exit(0);
  }

  // Oldest first (lowest id)
  unposted.sort((a, b) => (a.id || 0) - (b.id || 0));
  const tool = unposted[0];

  console.log(`🎯 Posting: "${tool.name || tool.title}" (id: ${tool.id})`);

  const status = buildMastodonStatus(tool);

  try {
    const result = await mastodonRequest('POST', '/api/v1/statuses', {
      status,
      visibility: 'public',
    });

    if (result.status >= 200 && result.status < 300) {
      console.log(`✅ Posted to Mastodon: "${tool.name || tool.title}"`);
      state.posted = [...(state.posted || []), String(tool.id)];
      saveState(state);
      console.log(`🎉 Posted 1 tool. Total posted: ${state.posted.length}`);
    } else {
      console.error('❌ Mastodon API error:', result.status, JSON.stringify(result.body));
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Mastodon request failed:', err.message);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
