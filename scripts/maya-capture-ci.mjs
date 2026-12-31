#!/usr/bin/env node
// Mobile-friendly capture handoff. No browser installation, merge or deploy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import {validateCases} from './release-gate.mjs';

const REPO = 'paresh101p-jpg/ToolsMaya';
const WORKFLOW = 'capture-tool-media.yml';
const WORKFLOW_NAME = 'Capture Tool Media (Non-Deploying)';
const fields = 'databaseId,headSha,headBranch,event,status,conclusion,workflowName,url';
function run(bin, args, timeout = 60000) {
  const r = spawnSync(bin, args, {encoding:'utf8', timeout, maxBuffer:8*1024*1024});
  if (r.error || r.status !== 0) throw new Error(bin + ' ' + args[0] + ' failed: ' + (r.error?.message || r.stderr || r.stdout || r.status));
  return r.stdout.trim();
}
const gh = (...args) => run('gh', [...args, '-R', REPO], 120000);
const git = (...args) => run('git', args);
function matchRun(r, sha, branch) {
  return r.headSha === sha && r.headBranch === branch && r.event === 'workflow_dispatch' && r.workflowName === WORKFLOW_NAME;
}
function freshRun(runs, prior, sha, branch) {
  const found = runs.filter(r => !prior.has(r.databaseId) && matchRun(r,sha,branch));
  assert.ok(found.length <= 1, 'More than one matching new run; resume using the exact --run-id');
  return found[0];
}
function validateCaptureContract(spec, name) {
  validateCases(spec.cases);
  assert.ok(spec.cases.length>=6,'New/updated capture contract requires at least six browser cases');
  assert.ok(spec.cases.filter(c=>c.kind==='invalid').length>=2,'Capture contract requires two distinct invalid/recovery cases');
  const matches=spec.cases.filter(c=>c.name===name);
  assert.equal(matches.length,1,'Capture case must match one exported release-test case name: '+name);
  return matches[0];
}
async function readCaptureContract(slug,name) {
  const file=path.resolve('scripts','release-tests',slug+'.mjs');
  assert.ok(fs.existsSync(file),'Missing release-test contract: '+file);
  const spec=await import(pathToFileURL(file).href);
  validateCaptureContract(spec,name);
}
function validateMeta(meta, slug, name) {
  assert.equal(meta.slug, slug);
  assert.equal(meta.case, name);
  assert.ok(Array.isArray(meta.images) && meta.images.length >= 3, 'Capture at least three real images, with input/result stages');
  const names = new Map();
  for (const image of meta.images) {
    const base = path.posix.basename(image.src ?? '');
    assert.match(base, /^[a-z0-9-]+-(390|1280)\.png$/);
    assert.equal(image.src, '/assets/story/' + slug + '/' + base);
    assert.equal(image.case, name);
    assert.ok(Number.isInteger(image.checks) && image.checks > 0, 'No real expected-output assertion');
    assert.ok([390,1280].includes(image.viewport) && base.endsWith('-'+image.viewport+'.png'));
    assert.ok(Number.isInteger(image.width) && image.width > 0 && Number.isInteger(image.height) && image.height > 0);
    assert.ok(!names.has(base), 'Duplicate capture filename');
    names.set(base,image);
  }
  for (const v of [390,1280]) assert.ok(names.has('result-'+v+'.png'), 'Add an explicit result capture at both viewports');
  return names;
}
function findFiles(dir, base, found = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
    const p = path.join(dir,e.name);
    assert.ok(!e.isSymbolicLink(), 'Artifact contains a symlink');
    if (e.isDirectory()) findFiles(p,base,found);
    else if (e.isFile() && e.name === base) found.push(p);
  }
  return found;
}
function uniqueFile(dir, name) {
  const files = findFiles(dir,name);
  assert.equal(files.length,1,'Missing or ambiguous artifact file: '+name);
  return files[0];
}
function sizePNG(file) {
  const b = fs.readFileSync(file);
  assert.ok(b.length >= 24 && b.length <= 2*1024*1024, 'PNG missing or exceeds 2 MB: '+file);
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(b.subarray(12,16).toString(),'IHDR');
  return {width:b.readUInt32BE(16),height:b.readUInt32BE(20)};
}
function selfTest() {
  const sha='a'.repeat(40), branch='maya/example';
  let r={databaseId:42,headSha:sha,headBranch:branch,event:'workflow_dispatch',workflowName:WORKFLOW_NAME};
  assert.equal(freshRun([r],new Set(),sha,branch),r);
  assert.equal(freshRun([r],new Set([42]),sha,branch),undefined);
  assert.equal(freshRun([{...r,headSha:'b'.repeat(40)}],new Set(),sha,branch),undefined);
  assert.throws(()=>freshRun([r,{...r,databaseId:43}],new Set(),sha,branch));
  let meta = {slug:'example',case:'real check',images:['result-390','result-1280','input-390'].map(s=>({src:'/assets/story/example/'+s+'.png',case:'real check',checks:2,viewport:Number(s.split('-').at(-1)),width:100,height:100}))};
  assert.equal(validateMeta(meta,'example','real check').size,3);
  assert.throws(()=>validateMeta(meta,'other','real check'));
  assert.throws(()=>validateMeta({...meta, images:meta.images.map(x=>({...x,checks:0}))},'example','real check'));
  assert.throws(()=>validateMeta({...meta, images:meta.images.slice(0,2)},'example','real check'));
  const fixture={cases:['normal','invalid','boundary','repeat','invalid','normal'].map((kind,index)=>({kind,name:kind+'-'+index,async run(){}}))};
  assert.equal(validateCaptureContract(fixture,'normal-0').name,'normal-0');
  assert.throws(()=>validateCaptureContract({run:async()=>{}},'normal'),/at least 4 cases/);
  assert.throws(()=>validateCaptureContract(fixture,'wrong case'),/match one exported/);
  assert.throws(()=>validateCaptureContract({cases:fixture.cases.slice(0,4)},'normal-0'),/at least six/);
  assert.throws(()=>validateCaptureContract({cases:fixture.cases.map((c,i)=>i===4?{...c,kind:'normal'}:c)},'normal-0'),/two distinct invalid/);
  console.log('PASS: exact run selection, stale/ambiguous run rejection, validated capture metadata and local contract');
}
async function main() {
  const args=process.argv.slice(2);
  if (args.includes('--self-test')) return selfTest();
  const val = k=>args.find(a=>a.startsWith(k+'='))?.slice(k.length+1);
  const slug=val('--slug'), name=val('--case'), resume=val('--run-id');
  assert.match(slug??'',/^[a-z0-9-]+$/);
  assert.ok(name?.trim(),'Supply --case="exact release-test case name"');
  if(resume) assert.match(resume,/^\d+$/);
  process.chdir(git('rev-parse','--show-toplevel'));
  // Syntax, export, required kinds and exact case name: reject locally
  // before any GitHub workflow dispatch (and before capture-only push
  // when invoked with --check-contract).
  await readCaptureContract(slug,name);
  if(args.includes('--check-contract')){
    console.log('CAPTURE CONTRACT PASS '+slug+' — '+name);
    return;
  }
  const origin=git('remote','get-url','origin');
  assert.ok(['https://github.com/'+REPO,'https://github.com/'+REPO+'.git','git@github.com:'+REPO+'.git'].includes(origin),'Unexpected origin');
  const branch=git('branch','--show-current'), sha=git('rev-parse','HEAD');
  assert.match(branch,/^maya\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/);
  assert.match(sha,/^[0-9a-f]{40}$/);
  assert.equal(git('status','--porcelain'),'','Capture requires a clean isolated, committed candidate');
  const remoteHead=()=>git('ls-remote','origin','refs/heads/'+branch).split(/\s+/)[0];
  assert.equal(remoteHead(),sha,'Push the exact committed candidate branch before capture');
  const list=()=>JSON.parse(gh('run','list','--workflow',WORKFLOW,'--branch',branch,'--commit',sha,'--event','workflow_dispatch','--limit','100','--json',fields));
  const view=id=>JSON.parse(gh('run','view',String(id),'--json',fields));
  const deadline=Date.now()+28*60*1000;
  let selected;
  if(resume) {
    selected=view(resume);
    assert.ok(matchRun(selected,sha,branch),'Resume run does not match this exact branch/SHA/workflow');
  } else {
    const prior=new Set(list().map(r=>r.databaseId));
    gh('workflow','run',WORKFLOW,'--ref',branch,'-f','slug='+slug,'-f','case_name='+name);
    while(Date.now()<deadline && !selected) {
      selected=freshRun(list(),prior,sha,branch);
      if(!selected) await wait(6000);
    }
  }
  assert.ok(selected,'Capture run did not appear before timeout');
  const id=selected.databaseId;
  console.log('Capture run '+id+' '+selected.url+' for '+sha+'; resume with --run-id='+id);
  while(Date.now()<deadline) {
    selected=view(id);
    assert.ok(matchRun(selected,sha,branch),'Capture run no longer matches candidate');
    if(selected.status==='completed') break;
    await wait(10000);
  }
  assert.equal(selected.status,'completed','Capture timed out; resume with --run-id='+id);
  assert.equal(selected.conclusion,'success','Capture failed: '+selected.url);
  assert.equal(remoteHead(),sha,'Candidate changed while capture ran');
  assert.equal(git('rev-parse','HEAD'),sha,'Local candidate changed while capture ran');
  assert.equal(git('status','--porcelain'),'','Local candidate changed while capture ran');
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-capture-'));
  try {
    gh('run','download',String(id),'--name','tool-media-'+slug,'--dir',tmp);
    const meta=JSON.parse(fs.readFileSync(uniqueFile(tmp,'capture-meta.json'),'utf8'));
    const images=validateMeta(meta,slug,name);
    const checked=[];
    for(const [base,image] of images) {
      const file=uniqueFile(tmp,base);
      assert.deepEqual(sizePNG(file),{width:image.width,height:image.height});
      checked.push([base,file]);
    }
    const poster=uniqueFile(tmp,'poster-portrait.png');
    const size=sizePNG(poster);
    assert.ok(size.width>=640 && size.height>=853 && size.width*4===size.height*3,'Invalid portrait poster');
    checked.push(['poster-portrait.png',poster]);
    const dir=path.resolve('assets','story',slug);
    fs.mkdirSync(dir,{recursive:true});
    assert.equal(fs.realpathSync(dir),dir,'Destination must not contain symlinks');
    for(const [base] of checked) {
      const target=path.join(dir,base);
      if(fs.existsSync(target)) assert.ok(fs.lstatSync(target).isFile()&&!fs.lstatSync(target).isSymbolicLink(),'Unsafe destination: '+base);
    }
    for(const [base,file] of checked) fs.copyFileSync(file,path.join(dir,base));
    console.log(JSON.stringify({status:'CAPTURE_PASS',runId:id,headSha:sha,url:selected.url,meta,poster:size},null,2));
    console.log('NEXT: substantiate editorial claims with real results, inspect PNGs, generate OG/blog/story/sitemap, commit and open gated PR. Capture alone is not a release.');
  } finally {fs.rmSync(tmp,{recursive:true,force:true});}
}
main().catch(e=>{console.error('CAPTURE_BLOCKED: '+e.message);process.exitCode=1;});
