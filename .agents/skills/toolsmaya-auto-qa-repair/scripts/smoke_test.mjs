#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/qa-config.json'), 'utf8'));

export async function runLiveSmokeTest(baseUrl = config.websiteUrl) {
  const checks = [
    { name: 'Homepage', url: `${baseUrl}/`, expectType: 'text/html' },
    { name: 'Lite Catalog', url: `${baseUrl}/tools_catalog_lite.json`, expectType: 'application/json' },
    { name: 'Sample Tool Route', url: `${baseUrl}/?tool=qr-code-generator`, expectType: 'text/html' }
  ];

  const results = [];
  for (const c of checks) {
    try {
      const res = await fetch(c.url, { redirect: 'follow' });
      const ok = res.status === 200;
      results.push({ name: c.name, url: c.url, status: res.status, ok });
    } catch (err) {
      results.push({ name: c.name, url: c.url, status: 0, ok: false, error: err.message });
    }
  }

  const allOk = results.every(r => r.ok);
  return { ok: allOk, checkedAt: new Date().toISOString(), results };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await runLiveSmokeTest();
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.ok ? 0 : 1);
}
