#!/usr/bin/env node
import fs from 'fs';

let failed = 0;

function check(label, ok, detail = '') {
  if (ok) {
    console.log(`PASS ${label}`);
  } else {
    failed++;
    console.error(`FAIL ${label}${detail ? ': ' + detail : ''}`);
  }
}

// 1. sitemap.xml must contain zero .html URLs
if (fs.existsSync('sitemap.xml')) {
  const xml = fs.readFileSync('sitemap.xml', 'utf8');
  const htmlLocs = xml.match(/<loc>[^<]*\.html<\/loc>/gi) || [];
  check('sitemap.xml has 0 .html URLs', htmlLocs.length === 0, `${htmlLocs.length} found`);
}

// 2. feed.xml <link> tags must contain zero .html URLs
if (fs.existsSync('feed.xml')) {
  const feed = fs.readFileSync('feed.xml', 'utf8');
  const htmlLinks = feed.match(/<link>[^<]*\.html<\/link>/gi) || [];
  check('feed.xml has 0 .html <link> URLs', htmlLinks.length === 0, `${htmlLinks.length} found`);
}

// 3. No stale /tools/<slug>.html links in sitemap.xml
if (fs.existsSync('sitemap.xml')) {
  const xml = fs.readFileSync('sitemap.xml', 'utf8');
  const oldTools = xml.match(/<loc>https:\/\/toolsmaya\.com\/[a-z]{2}\/tools\/[^<]*\.html<\/loc>/gi) || [];
  check('sitemap.xml has 0 i18n .html tool URLs', oldTools.length === 0, `${oldTools.length} found`);
}

process.exit(failed > 0 ? 1 : 0);
