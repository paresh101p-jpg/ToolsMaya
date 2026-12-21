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

fs.writeFileSync(dstPath, JSON.stringify(lite), 'utf8');
console.log(`Generated tools_catalog_lite.json (${lite.tools.length} tools)`);
