#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/qa-config.json'), 'utf8'));

export function sha256File(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').slice(0, 16);
}

export function computeSharedDepFingerprint(rootDir) {
  const hashes = {};
  for (const rel of config.sharedDependencies) {
    if (rel === 'tools_catalog.json') continue; // catalog changes per-tool, hashed per-entry
    hashes[rel] = sha256File(path.join(rootDir, rel));
  }
  return crypto.createHash('sha256').update(JSON.stringify(hashes)).digest('hex').slice(0, 16);
}

export function discoverTools(rootDir = process.cwd()) {
  const catalogPath = path.join(rootDir, config.catalogFile);
  const toolsDir = path.join(rootDir, config.toolsDir);
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const catalogTools = catalog.tools || [];
  const depFingerprint = computeSharedDepFingerprint(rootDir);

  const bySlug = new Map();

  for (const entry of catalogTools) {
    const slug = entry.slug;
    const jsPath = path.join(toolsDir, `${slug}.js`);
    const exists = fs.existsSync(jsPath);
    const entryHash = crypto.createHash('sha256').update(JSON.stringify({
      name: entry.name,
      category: entry.category,
      status: entry.status,
      features: entry.features
    })).digest('hex').slice(0, 8);
    const fileHash = exists ? sha256File(jsPath) : 'missing';

    bySlug.set(slug, {
      id: entry.id ?? slug,
      slug,
      name: entry.name || slug,
      category: entry.category || 'General Utilities',
      status: entry.status || 'live',
      route: `/?tool=${slug}`,
      sourceFile: exists ? `${config.toolsDir}/${slug}.js` : null,
      sourceFingerprint: `${fileHash}:${entryHash}`,
      dependencyFingerprint: depFingerprint,
      inCatalog: true
    });
  }

  // Also discover any orphan .js files in tools/ not in catalog (skipping internal helpers)
  const INTERNAL_HELPERS = new Set(['_gemini-helper', 'index', 'label-crop-engine']);
  if (fs.existsSync(toolsDir)) {
    for (const file of fs.readdirSync(toolsDir)) {
      if (!file.endsWith('.js')) continue;
      const slug = file.replace(/\.js$/, '');
      if (INTERNAL_HELPERS.has(slug)) continue;
      if (!bySlug.has(slug)) {
        const jsPath = path.join(toolsDir, file);
        bySlug.set(slug, {
          id: slug,
          slug,
          name: slug,
          category: 'Unregistered',
          status: 'orphan',
          route: `/?tool=${slug}`,
          sourceFile: `${config.toolsDir}/${file}`,
          sourceFingerprint: `${sha256File(jsPath)}:orphan`,
          dependencyFingerprint: depFingerprint,
          inCatalog: false
        });
      }
    }
  }

  return Array.from(bySlug.values());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tools = discoverTools();
  const missingSource = tools.filter(t => !t.sourceFile).length;
  const orphans = tools.filter(t => !t.inCatalog).length;
  console.log(JSON.stringify({
    totalDiscovered: tools.length,
    inCatalog: tools.filter(t => t.inCatalog).length,
    orphans,
    missingSource,
    sample: tools.slice(0, 3)
  }, null, 2));
}
