#!/usr/bin/env node
/**
 * Auto-splits sitemap.xml into sitemap-1.xml, sitemap-2.xml, ...
 * whenever total URLs exceed 45,000 (safe margin under Google's 50,000 limit).
 * If <= 45,000 URLs, leaves sitemap.xml untouched.
 */
import fs from 'fs';

const SITE = 'https://toolsmaya.com';
const CHUNK_SIZE = 45000;

if (!fs.existsSync('sitemap.xml')) process.exit(0);

const raw = fs.readFileSync('sitemap.xml', 'utf8');
if (raw.includes('<sitemapindex')) {
  // Already a sitemap index
  process.exit(0);
}

const urlBlocks = raw.match(/<url>[\s\S]*?<\/url>/g) || [];
if (urlBlocks.length <= CHUNK_SIZE) {
  console.log(`sitemap.xml has ${urlBlocks.length} URLs (<= ${CHUNK_SIZE}) — no split needed.`);
  process.exit(0);
}

const today = new Date().toISOString().slice(0, 10);
const indexEntries = [];

for (let i = 0; i < urlBlocks.length; i += CHUNK_SIZE) {
  const partNum = Math.floor(i / CHUNK_SIZE) + 1;
  const fileName = `sitemap-${partNum}.xml`;
  const chunk = urlBlocks.slice(i, i + CHUNK_SIZE).join('\n');
  const partXml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    `${chunk}\n</urlset>\n`;
  fs.writeFileSync(fileName, partXml);
  indexEntries.push(`  <sitemap>\n    <loc>${SITE}/${fileName}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`);
}

const indexXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  `${indexEntries.join('\n')}\n</sitemapindex>\n`;

fs.writeFileSync('sitemap.xml', indexXml);
console.log(`Split ${urlBlocks.length} URLs into ${indexEntries.length} sitemaps.`);
