import assert from 'node:assert/strict';
import {checkEditorialVariety,checkEditorialSimilarity} from './editorial-variety.mjs';
const section = (heading, ...paragraphs) => ({heading, paragraphs});
const base = {
  sections: [
    section('Start with the question', 'Find the term you need before you open the editor.'),
    section('What changes the output', 'The setting controls spacing.', 'Check the preview after you change the setting.'),
    section('Avoid this common mistake', 'Some inputs need an explicit separator.')
  ],
  faqs: [['Can I export it?', 'Copy the result to another editor.']],
  example: {input:'Values 15,000, 45,000, 12,000 and 8,000',expected:'61,000'}
};
checkEditorialVariety(base);
assert.throws(() => checkEditorialVariety({...base,sections:[
  ...base.sections,section('Repeated calculation','First enter 15000 and 45000.','Then add 12,000 and 8,000.')
]}), /Worked example inputs repeated/);
assert.throws(() => checkEditorialVariety({...base,sections:Array.from({length:5},(_,i)=>section('Topic '+i,'First thought '+i,'Second thought '+i))}),/Uniform article rhythm/);
assert.throws(() => checkEditorialVariety({...base,sections:[section('Opening','In this comprehensive guide we will take you through something you can do.'),...base.sections]}),/Generic opening/);
const duplicate = 'The export file keeps the original column order and field names so the next program can open it without changes.';
assert.throws(() => checkEditorialVariety({...base,sections:[section('Output',duplicate),...base.sections],faqs:[['What happens?',duplicate]]}),/Repeated explanation/);
const old = {...base,sections:[
  section('Previous opening','Before sending your spreadsheet to the office make sure the export matches every expected column.'),
  section('Previous output',duplicate),
  section('Previous limits','This reader needs another format.')
]};
checkEditorialSimilarity(base,old,'prior.json');
assert.throws(() => checkEditorialSimilarity({...base,sections:[section('New angle',old.sections[0].paragraphs[0]+' This is a different tool.'),...base.sections]},old,'prior.json'),/Reused article opening/);
assert.throws(() => checkEditorialSimilarity({...base,sections:[...base.sections,section('Export behavior',duplicate)]},old,'prior.json'),/Near-copy/);
assert.throws(() => checkEditorialSimilarity(base,{sections:base.sections.map(s=>section(s.heading,'Different copy.'))},'prior.json'),/Reused article headings/);
console.log('PASS editorial variety: distributed example repetition, FAQ duplication, uniform template, generic lead and cross-guide copies; distinct guide accepted');
