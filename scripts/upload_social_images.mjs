#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const SRC_DIR = path.resolve('Auto Insta FB Post');
const DONE_DIR = path.join(SRC_DIR, 'uploaded');
const QUEUE_FILE = path.resolve('social_queue.json');

fs.mkdirSync(DONE_DIR, { recursive: true });
const qData = fs.existsSync(QUEUE_FILE)
  ? JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'))
  : { queue: [], posted: [] };

const files = fs.readdirSync(SRC_DIR).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
if (!files.length) {
  console.log('No new images in Auto Insta FB Post folder.');
  process.exit(0);
}

async function uploadCatbox(filePath, fileName) {
  const buf = fs.readFileSync(filePath);
  const form = new FormData();
  form.append('reqtype', 'fileupload');
  form.append('fileToUpload', new Blob([buf]), fileName);
  const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form });
  const text = (await res.text()).trim();
  if (!res.ok || !text.startsWith('https://')) throw new Error('Catbox failed: ' + text);
  return text;
}

let added = 0;
for (const f of files) {
  const full = path.join(SRC_DIR, f);
  try {
    console.log('Uploading:', f);
    const url = await uploadCatbox(full, f);
    const title = path.parse(f).name.replace(/[-_]+/g, ' ').trim();
    qData.queue.push({ url, title, file: f, addedAt: new Date().toISOString() });
    fs.renameSync(full, path.join(DONE_DIR, f));
    console.log('Uploaded ->', url);
    added++;
  } catch (e) {
    console.error('Failed:', f, e.message);
  }
}

if (added > 0) {
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(qData, null, 2));
  execSync('git add social_queue.json && git commit -m "chore: add social images to queue" && git pull --rebase --autostash origin master && git push origin master', { stdio: 'inherit' });
}
console.log(`Done. Added ${added} images.`);
