// One pinned Vale configuration for GitHub preparation and PR validation.
// Match added-line review semantics without linting unrelated old articles.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024});
const blogPath=/^blog\/[a-z0-9-]+\.html$/;
const slugOK=s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s)&&s!=='index';
export function addedRanges(diff){
  return [...diff.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)]
    .map(m=>[Number(m[1]),m[2]===undefined?1:Number(m[2])])
    .filter(([,count])=>count>0)
    .map(([start,count])=>[start,start+count-1]);
}
function lint(file,ranges){
  // Executing the real HTML linter catches labels, FAQs, and other rendered
  // content not covered by the paragraph-only grammar gate.
  assert.ok(fs.lstatSync(file).isFile(),'Only regular blog files may be linted');
  const raw=execFileSync('vale',['--config=.vale.ini','--output=JSON','--no-exit',file],{encoding:'utf8',maxBuffer:8*1024*1024,timeout:60000});
  const output=JSON.parse(raw);
  assert.ok(output&&typeof output==='object'&&!Array.isArray(output),'Unexpected Vale output for '+file);
  const keys=Object.keys(output);
  // Vale 3.12 returns {} for a fully clean file. The real diagnostic
  // self-test in CI ensures this is not a missing or misconfigured linter.
  if(keys.length===0)return [];
  assert.deepEqual(keys,[file],'Unexpected Vale output for '+file);
  const alerts=output[file];
  assert.ok(Array.isArray(alerts),'Missing Vale result for '+file);
  return alerts.filter(a=>{
    assert.ok(Number.isInteger(a.Line)&&a.Line>0&&typeof a.Check==='string'&&typeof a.Message==='string','Invalid Vale diagnostic');
    return ranges===null||ranges.some(([start,end])=>a.Line>=start&&a.Line<=end);
  });
}
export function runScopedVale({base,slug}={}){
  assert.ok(!slug||slugOK(slug),'Invalid selected slug');
  if(base){
    assert.match(base,/^[a-f0-9]{40}$/,'Expected exact base SHA');
    git('cat-file','-e',base+'^{commit}');
  }else assert.ok(slug,'Use exact base or an explicit manual article slug');
  const files=base?git('diff','--name-only','--no-renames','--diff-filter=ACM','-z',base,'HEAD').split('\0').filter(p=>blogPath.test(p)):[`blog/${slug}.html`];
  if(base&&slug)assert.ok(files.every(f=>f===`blog/${slug}.html`||f==='blog/index.html'),'Unrelated blog changed during preparation');
  let failures=0;
  for(const file of files){
    // Lint identical committed bytes in both paths; no clean-check bypass.
    git('diff','--quiet','HEAD','--',file);
    const ranges=base?addedRanges(git('diff','--no-ext-diff','--no-color','--no-renames','--text','--unified=0',base,'HEAD','--',file)):null;
    if(ranges&&ranges.length===0)continue;
    for(const a of lint(file,ranges)){
      console.error(`${file}:${a.Line}: ${a.Check}: ${a.Message}`);
      failures++;
    }
  }
  if(failures)throw Error(`VALE BLOCKED: ${failures} new prose finding(s); correct the selected article before publishing`);
  console.log(`SCOPED VALE PASS (${files.length} changed/selected blog file(s), all configured severities)`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const args=process.argv.slice(2);
  const val=key=>args.find(x=>x.startsWith(key+'='))?.slice(key.length+1);
  try{runScopedVale({base:val('--base'),slug:val('--slug')});}
  catch(error){console.error(error.message);process.exitCode=1;}
}
