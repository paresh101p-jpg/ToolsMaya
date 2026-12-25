#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const BLOG_DIR = path.resolve('blog');

const BANNED_PHRASES = [
  "in today's fast-paced",
  'delve into',
  'unlock the power',
  'game-changer',
  'streamline your workflow',
  'testament to',
  'tapestry',
  'moreover,',
  'furthermore,',
  'additionally,',
];

const TEMPLATE_SNIPPETS = [
  'Students and teachers checking numbers and dates quickly',
  'Office workers who need a clean answer without opening a spreadsheet',
  'First-time buyers comparing two or three mortgage or loan offers',
  'Anyone who wants the result now, on the phone already in their hand',
  'Anyone who wants a second opinion before signing a lender document',
];

function checkFile(filePath) {
  const html = fs.readFileSync(filePath, 'utf8');
  const lower = html.toLowerCase();
  const issues = [];

  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) {
      issues.push(`AI cliché: "${phrase}"`);
    }
  }
  for (const snippet of TEMPLATE_SNIPPETS) {
    if (html.includes(snippet)) {
      issues.push(`Template copy-paste: "${snippet.slice(0, 50)}..."`);
    }
  }
  if (!html.includes('By Maya')) {
    issues.push('Missing "By Maya" byline');
  }

  return issues;
}

const args = process.argv.slice(2);

if (args[0] === '--list-flagged') {
  const limit = Number(args[1] || 5);
  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.html') && f !== 'index.html')
    .sort();

  const flagged = [];
  for (const f of files) {
    const full = path.join(BLOG_DIR, f);
    const issues = checkFile(full);
    if (issues.length > 0) {
      flagged.push({ file: `blog/${f}`, count: issues.length, issues });
    }
  }

  console.log(`Flagged blogs needing Maya human review: ${flagged.length} / ${files.length}`);
  for (const item of flagged.slice(0, limit)) {
    console.log(`- ${item.file} (${item.count} issues): ${item.issues[0]}`);
  }
  process.exit(0);
}

const targets =
  args.length > 0
    ? args
    : fs
        .readdirSync(BLOG_DIR)
        .filter((f) => f.endsWith('.html') && f !== 'index.html')
        .map((f) => path.join('blog', f));

let failed = 0;
for (const file of targets) {
  if (!fs.existsSync(file)) continue;
  const issues = checkFile(file);
  if (issues.length > 0) {
    failed++;
    console.log(`FAIL ${file}`);
    for (const i of issues) console.log(`  - ${i}`);
  } else {
    console.log(`PASS ${file}`);
  }
}

if (args.length > 0 && failed > 0) {
  process.exit(1);
}
