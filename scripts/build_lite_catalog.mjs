import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcPath = path.join(root, 'tools_catalog.json');
const dstPath = path.join(root, 'tools_catalog_lite.json');

const data = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
const lite = {
  version: data.version,
  targetCount: data.targetCount,
  categories: data.categories,
  tools: (data.tools || []).map((t) => {
    const { features, ...rest } = t;
    return rest;
  }),
};

// Keep the directory lightweight and fetch only the requested feature group.
const groups = new Map();
for (const { slug, features } of data.tools) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Invalid tool slug');
  const key = slug[0];
  if (!groups.has(key)) groups.set(key, Object.create(null));
  groups.get(key)[slug] = Array.isArray(features) ? features.filter(Boolean).slice(0, 6) : [];
}
const dir = path.join(root, 'assets', 'tool-features');
fs.mkdirSync(dir, { recursive: true });
lite.featureVersions = {};
for (const [key, items] of groups) {
  const body = JSON.stringify(items);
  lite.featureVersions[key] = createHash('sha256').update(body).digest('hex').slice(0, 16);
  fs.writeFileSync(path.join(dir, key + '.json'), body);
}
fs.writeFileSync(dstPath, JSON.stringify(lite), 'utf8');
console.log(`Generated tools_catalog_lite.json (${lite.tools.length} tools)`);
