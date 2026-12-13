import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const ROOT = path.resolve(process.cwd());
const CATALOG_PATH = path.join(ROOT, 'tools_catalog.json');
const STATE_PATH = path.join(ROOT, 'scripts', 'discord_state.json');

const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

if (!WEBHOOK_URL) {
  console.error('❌ DISCORD_WEBHOOK_URL environment variable not set');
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

function buildDiscordMessage(tool) {
  const name = tool.name || tool.title || 'Untitled Tool';
  const desc = tool.description || tool.short_desc || '';
  const url = `https://toolsmaya.com/?tool=${tool.slug || tool.id}`;

  let content = `🛠️ **${name}**\n`;
  if (desc) content += `${desc}\n`;
  content += `🔗 ${url}\n`;
  content += `#ToolsMaya #FreeTools #OnlineTools`;

  // Discord message limit is 2000 chars
  if (content.length > 1950) {
    content = content.slice(0, 1947).trim() + '...';
  }

  return { content };
}

function discordWebhook(message) {
  return new Promise((resolve, reject) => {
    const url = new URL(WEBHOOK_URL);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({ status: res.statusCode, body: data });
      });
    });

    req.on('error', reject);
    req.write(JSON.stringify(message));
    req.end();
  });
}

async function main() {
  console.log('📢 Tools Maya → Discord daily auto-post (1 post max)');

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

  const message = buildDiscordMessage(tool);

  try {
    const result = await discordWebhook(message);

    if (result.status >= 200 && result.status < 300) {
      console.log(`✅ Posted to Discord: "${tool.name || tool.title}"`);
      state.posted = [...(state.posted || []), String(tool.id)];
      saveState(state);
      console.log(`🎉 Posted 1 tool. Total posted: ${state.posted.length}`);
    } else {
      console.error('❌ Discord webhook error:', result.status, result.body);
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Discord request failed:', err.message);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
