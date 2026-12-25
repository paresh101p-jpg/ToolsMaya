#!/usr/bin/env node
/* Exact deployment evidence, created and verified inside the free GitHub runner.
   Only public commit IDs, slugs and content digests are published. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

const SITE='https://toolsmaya.com',MANIFEST='release-proof.json';
const sha256=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function scope(raw){
  const list=JSON.parse(raw);
  assert.ok(Array.isArray(list)&&list.every(s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s)),'Invalid release scope');
  assert.equal(new Set(list).size,list.length,'Duplicate release scope');
  return list;
}
function paths(slugs){
  const entries=[{file:'index.html',route:'/'}];
  for(const s of slugs)entries.push({file:'index.html',route:'/?tool='+s},{file:'tools/'+s+'.js',route:'/tools/'+s+'.js'},{file:'tools/'+s+'.html',route:'/tools/'+s},{file:'blog/'+s+'.html',route:'/blog/'+s},{file:'stories/'+s+'.html',route:'/stories/'+s});
  return entries;
}
function manifest(sha,slugs){
  assert.match(sha,/^[0-9a-f]{40}$/);
  return {commit:sha,slugs,entries:paths(slugs).map(x=>({route:x.route,sha256:sha256(fs.readFileSync(x.file))}))};
}
async function liveBytes(route,sha){
  const url=new URL(route,SITE);url.searchParams.set('maya_release_verify',sha);
  const r=await fetch(url,{cache:'no-store',redirect:'follow',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
  assert.equal(new URL(r.url).origin,SITE,'Unexpected live domain redirect: '+route);
  assert.ok(r.ok,'HTTP '+r.status+' '+route);
  return Buffer.from(await r.arrayBuffer());
}
async function verify(expected){
  let last;
  for(let attempt=0;attempt<3;attempt++){
    try{
      const observed=JSON.parse((await liveBytes('/'+MANIFEST,expected.commit)).toString('utf8'));
      assert.deepEqual(observed,expected,'Live release manifest does not match exact checked-out deploy commit');
      for(const x of expected.entries){
        const actual=sha256(await liveBytes(x.route,expected.commit));assert.equal(actual,x.sha256,'Live content differs from deployed file: '+x.route);
        console.log('LIVE EXACT PASS '+x.route);
      }
      return;
    }catch(e){last=e;console.warn('Live check '+(attempt+1)+' blocked: '+e.message);if(attempt<2)await wait(10000);}
  }
  throw last;
}
async function liveBrowser(slugs){
  if(!slugs.length){console.log('No managed tool cases in this release scope; exact homepage verified only.');return;}
  const {chromium}=await import('playwright');
  const {runBrowser,validateCases}=await import('./release-gate.mjs');
  const browser=await chromium.launch({headless:true});
  try{
    let count=0;
    for(const slug of slugs){
      const {cases}=await import(pathToFileURL(path.resolve('scripts/release-tests/'+slug+'.mjs')).href);
      validateCases(cases);
      // The complete contract already ran before deployment; recheck the real
      // normal expected-result scenario against the actual live site at both sizes.
      count+=await runBrowser(browser,slug,cases.filter(c=>c.kind==='normal'),SITE);
    }
    console.log('LIVE BROWSER PASS '+count+' primary desktop/mobile cases');
  }finally{await browser.close();}
}
async function main(){
  const args=process.argv.slice(2),val=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
  if(args.includes('--self-test')){
    assert.deepEqual(scope('["example"]'),['example']);assert.throws(()=>scope('["../bad"]'));assert.throws(()=>scope('["a","a"]'));
    assert.equal(paths(['example']).length,6);assert.ok(paths(['example']).some(x=>x.route==='/stories/example'));
    assert.equal(sha256('abc'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    console.log('PASS live release manifest scope, path and hash checks');return;
  }
  const sha=val('--sha'),slugs=scope(val('--scope')??'null');
  const expected=manifest(sha,slugs);
  if(args.includes('--prepare')){fs.writeFileSync(MANIFEST,JSON.stringify(expected,null,2)+'\n');console.log('Prepared public deployment proof '+sha);return;}
  assert.ok(args.includes('--verify'),'Use --prepare before deployment or --verify after deployment');
  assert.deepEqual(JSON.parse(fs.readFileSync(MANIFEST,'utf8')),expected,'Local deployment proof is stale');
  await verify(expected);
  await liveBrowser(slugs);
  console.log('LIVE RELEASE VERIFIED '+sha);
}
main().catch(e=>{console.error('LIVE RELEASE NOT VERIFIED: '+e.message);process.exitCode=1;});
