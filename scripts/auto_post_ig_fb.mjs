#!/usr/bin/env node
import fs from 'fs';

const FB_PAGE_ID = '1569577212896516';
const IG_USER_ID = '17841457986517414';
const TOKEN = process.env.META_ACCESS_TOKEN;
const QUEUE_FILE = 'social_queue.json';

if (!TOKEN) {
  console.error('Missing META_ACCESS_TOKEN env var.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));
if (!data.queue || !data.queue.length) {
  console.log('Queue is empty. Nothing to post today.');
  process.exit(0);
}

const item = data.queue[0];
const toolLink = item.slug ? `https://toolsmaya.com/tools/${item.slug}` : 'https://toolsmaya.com/';
const caption = item.caption
  ? item.caption
  : `✨ ${item.title || 'Free Online Browser Tool'}\n\n100% Local & Private — No Uploads, No Sign-Up!\nTry 500+ Free Tools now 👉 ${toolLink}\n\n${item.hashtags || '#ToolsMaya #FreeTools #Productivity #WebTools #AI #Tech'}`;

async function postFacebook(imageUrl, message) {
  const res = await fetch(`https://graph.facebook.com/v21.0/${FB_PAGE_ID}/photos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: imageUrl, message, access_token: TOKEN })
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error('FB Error: ' + JSON.stringify(json));
  return json.id;
}

async function postInstagram(imageUrl, captionText) {
  const cRes = await fetch(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_url: imageUrl, caption: captionText, access_token: TOKEN })
  });
  const cJson = await cRes.json();
  if (!cRes.ok || !cJson.id) throw new Error('IG Container Error: ' + JSON.stringify(cJson));

  await new Promise((r) => setTimeout(r, 5000));
  const pRes = await fetch(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ creation_id: cJson.id, access_token: TOKEN })
  });
  const pJson = await pRes.json();
  if (!pRes.ok || !pJson.id) throw new Error('IG Publish Error: ' + JSON.stringify(pJson));
  return pJson.id;
}

const fbId = await postFacebook(item.url, caption);
console.log('Posted to Facebook:', fbId);

const igId = await postInstagram(item.url, caption);
console.log('Posted to Instagram:', igId);

data.queue.shift();
data.posted.push({ ...item, fbId, igId, postedAt: new Date().toISOString() });
fs.writeFileSync(QUEUE_FILE, JSON.stringify(data, null, 2));
