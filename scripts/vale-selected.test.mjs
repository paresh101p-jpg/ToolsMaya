import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync,spawnSync} from 'node:child_process';
import {addedRanges} from './vale-selected.mjs';
import {referenceDisplayLabel,renderEditorialBody} from './editorial-content.mjs';

const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const script=path.join(project,'scripts','vale-selected.mjs');
test('added lines include insertion/replacement, not deletion or context',()=>{
  assert.deepEqual(addedRanges('@@ -1,2 +1,0 @@\n@@ -4 +3 @@\n@@ -8,0 +9,2 @@\n'),[[3,3],[9,10]]);
});
test('normalize only the public reference display, retaining approved source and example',()=>{
  const source={label:'CFPB — Closing Disclosure',url:'https://example.org/guide?a=1&b=2'};
  const article={sections:[],faqs:[],sources:[source],example:{input:'Keep — literal',expected:'Keep — result'}};
  const before=JSON.stringify(article),html=renderEditorialBody(article);
  assert.equal(referenceDisplayLabel('CFPB—Closing Disclosure'),'CFPB: Closing Disclosure');
  assert.match(html,/CFPB: Closing Disclosure<\/a>/);
  assert.match(html,/https:\/\/example\.org\/guide\?a=1&amp;b=2/);
  assert.match(html,/Keep — literal/);
  assert.equal(JSON.stringify(article),before);
});
test('real Vale: detects new source-label suggestion before PR, ignores unrelated legacy, passes fixed selected file',()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-vale-test-'));
  const git=(...args)=>execFileSync('git',args,{cwd:tmp,encoding:'utf8'}).trim();
  const put=(p,s)=>fs.writeFileSync(path.join(tmp,p),s);
  const run=(...args)=>spawnSync(process.execPath,[script,...args],{cwd:tmp,encoding:'utf8',timeout:10000});
  try{
    fs.mkdirSync(path.join(tmp,'blog'));fs.cpSync(path.join(project,'styles'),path.join(tmp,'styles'),{recursive:true});fs.copyFileSync(path.join(project,'.vale.ini'),path.join(tmp,'.vale.ini'));
    git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');
    const old='<html><body>\n<p>Old — punctuation.</p>\n<p>Reference label.</p>\n</body></html>\n';
    const bad='<html><body>\n<p>Old — punctuation.</p>\n<p><a href="https://example.org">CFPB — Closing Disclosure</a></p>\n</body></html>\n';
    put('blog/selected.html',old);put('blog/unrelated.html','<html><body><p>Old — issue.</p></body></html>');git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
    put('blog/selected.html',bad);git('add','.');git('commit','-qm','new source label');
    const prep=run('--base='+base,'--slug=selected'),pr=run('--base='+base);
    for(const result of [prep,pr]){assert.equal(result.status,1,result.stderr);assert.match(result.stderr,/blog\/selected.html:3: ToolsMaya.NoEmDash/);assert.doesNotMatch(result.stderr,/unrelated|selected.html:2:/);}
    put('blog/selected.html',bad.replace('CFPB — Closing Disclosure','CFPB: Closing Disclosure'));git('add','.');git('commit','-qm','fixed source label');
    for(const result of [run('--base='+base,'--slug=selected'),run('--base='+base)]){assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/SCOPED VALE PASS/);}
    // A brand-new clean article has no configured alerts, and must still pass.
    put('blog/new.html','<html><body><p>Read the guide.</p></body></html>');git('add','.');git('commit','-qm','new article');
    const clean=run('--slug=new');assert.equal(clean.status,0,clean.stderr);
    assert.equal(run('--base='+base,'--slug=selected').status,1,'Preparation rejects unrelated changed blog files');
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
