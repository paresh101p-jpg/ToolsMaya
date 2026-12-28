#!/usr/bin/env node
// Release blockers for published concrete guide. Complements npm test/SEO/audit.
import fs from 'node:fs';
import {affectedReleaseSlugs} from './release-gate.mjs';
const baseIndex=process.argv.indexOf('--base');
if(baseIndex!==-1&&!affectedReleaseSlugs(process.argv[baseIndex+1]).includes('concrete-calculator')){
  console.log('No concrete calculator changes; its special regression is not applicable. Selected tool editorial contract is checked by release-gate.');
  process.exit(0);
}
const failures = [];
const read = p => { try { return fs.readFileSync(p,'utf8'); } catch { failures.push('Missing: '+p); return ''; } };
const data = read('scripts/editorial/concrete-calculator.json');
const page = read('blog/concrete-calculator.html');
const tool = read('tools/concrete-calculator.js');
let doc;
try { doc = JSON.parse(data); } catch { failures.push('Invalid editorial JSON'); }
if (doc) {
  if (!Array.isArray(doc.sections) || doc.sections.length < 3) failures.push('Insufficient editorial sections');
  if (!Array.isArray(doc.sources) || doc.sources.length < 1) failures.push('Missing editorial sources');
  if (!doc.example?.input || !doc.example?.expected) failures.push('Missing worked example');
  const text = (doc.sections || []).flatMap(s => s.paragraphs || []).join(' ');
  if (/\b(in this updated version|FIELD_DEFS|this release|our latest update)\b/i.test(text)) failures.push('Release-note language in evergreen article');
  if (/footing|post hole/i.test(text) && !/local (building )?code|frost depth|soil conditions/i.test(text)) failures.push('Construction guide missing local-code/soil-depth qualification');
}
if (!page.includes('data-editorial="verified-source"')) failures.push('Rendered guide missing editorial source');
if (!tool.includes('holeDepth')) failures.push('Concrete calculator missing separate holeDepth field');
if (!tool.includes('FIELD_DEFS')) failures.push('Concrete calculator field definitions missing');
if (failures.length) {
  console.error('QUALITY GATE BLOCKED:\n' + failures.map(f=>' - '+f).join('\n'));
  process.exit(1);
}
console.log('Editorial structure and concrete regression static checks passed. Browser and numerical checks must pass separately.');
