#!/usr/bin/env node
// Mobile-safe, fail-closed, independent checks. One local diagnostic report
// before a publishable feature push, without Chromium or AI/network calls.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

function git(...args){
 const r=spawnSync('git',args,{encoding:'utf8',timeout:90000});
 if(r.error||r.status!==0)throw Error('git '+args[0]+': '+(r.error?.message||r.stderr||r.status));
 return r.stdout.trim();
}
const receiptPath=()=>path.resolve(git('rev-parse','--git-path','maya-preflight.json'));
export function requirePreflightReceipt(sha,base){
 let record;try{record=JSON.parse(fs.readFileSync(receiptPath(),'utf8'));}catch{}
 assert.ok(record?.status==='PASS'&&record.sha===sha&&record.base===base,
  'Run node scripts/maya-preflight.mjs --base origin/master --push on the exact clean candidate first (local static/functional/SEO gates).');
}
function runSuite(specs,run=(bin,args,timeout)=>spawnSync(bin,args,{stdio:'inherit',timeout})){
 const failed=[];
 for(const [label,bin,args,timeout] of specs){
  console.log('\nPREFLIGHT: '+label);
  const r=run(bin,args,timeout);
  if(r.error||r.status!==0){failed.push(label+': '+(r.error?.message||'exit '+r.status));console.error('FAIL '+label);}
  else console.log('PASS '+label);
 }
 return failed;
}
function selfTest(){
 const seen=[];
 const failed=runSuite([['first','node',[],1],['second','node',[],1],['third','node',[],1]],(_,__,___)=>{seen.push(1);return {status:seen.length===2?0:1};});
 assert.equal(seen.length,3,'Must run independent checks even after failure');
 assert.equal(failed.length,2,'Collect all failures, not just first');
 console.log('PASS preflight aggregates independent failures');
}
function main(){
 const args=process.argv.slice(2);
 if(args.includes('--self-test'))return selfTest();
 const i=args.indexOf('--base'),baseRef=i<0?'origin/master':args[i+1];
 assert.ok(baseRef,'Specify --base origin/master');
 process.chdir(git('rev-parse','--show-toplevel'));
 const branch=git('branch','--show-current'),sha=git('rev-parse','HEAD');
 assert.match(branch,/^maya\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/,'Only isolated Maya feature branches');
 assert.ok(['https://github.com/paresh101p-jpg/ToolsMaya','https://github.com/paresh101p-jpg/ToolsMaya.git','git@github.com:paresh101p-jpg/ToolsMaya.git'].includes(git('remote','get-url','origin')),'Unexpected Git remote');
 assert.equal(git('status','--porcelain'),'','Commit the candidate locally first; do not push');
 const receipt=receiptPath();fs.rmSync(receipt,{force:true});
 git('fetch','origin','master');
 const base=git('rev-parse',baseRef);
 assert.equal(base,git('rev-parse','origin/master'),'Use latest master as trusted baseline');
 git('merge-base','--is-ancestor',base,sha);
 const node=process.execPath;
 const specs=[
  ['Git diff whitespace','git',['diff','--check',base,sha],30000],
  ['All catalog functional regressions',node,['scripts/run_tool_tests.mjs'],180000],
  ['All managed static contracts and affected tool(s)',node,['scripts/release-gate.mjs','--base',base,'--managed','--static-only'],180000],
  ['Full SEO verification',node,['scripts/verify_seo.mjs'],120000],
  ['Legacy site inventory',node,['scripts/legacy-quality-audit.mjs'],120000],
  ['Static quality and concrete regression',node,['scripts/quality_gate.mjs'],60000]
 ];
 const failures=runSuite(specs);
 if(failures.length)throw Error('PRE-PUSH BLOCKED. Fix ALL reported issues before another candidate upload:\n - '+failures.join('\n - '));
 assert.equal(git('status','--porcelain'),'','Preflight unexpectedly changed files');
 assert.equal(git('rev-parse','HEAD'),sha,'Candidate changed during preflight');
 fs.writeFileSync(receipt,JSON.stringify({status:'PASS',sha,base,checkedAt:new Date().toISOString()})+'\n');
 console.log('LOCAL PREFLIGHT PASS: '+sha+' (static, functional and SEO tests; real browser CI still required)');
 if(args.includes('--push')){
  // Recheck upstream before uploading. No force, no master push, no deploy.
  git('fetch','origin','master');
  assert.equal(git('rev-parse','origin/master'),base,'Master moved; reconcile and rerun preflight');
  git('push','-u','origin','HEAD:refs/heads/'+branch);
  console.log('Candidate uploaded for GitHub-only validation: '+branch);
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)try{main();}catch(e){console.error(e.message);process.exitCode=1;}
