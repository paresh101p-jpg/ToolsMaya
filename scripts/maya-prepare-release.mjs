#!/usr/bin/env node
// Trusted GitHub preparation command. Generated commit stays off master.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {checkSource,hydrateMedia,assertPrepared,sourcePath,outputPath,verifyReceipt,validateInputs,git} from './maya-prepared-contract.mjs';
const args=process.argv.slice(2),val=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
const input={slug:val('--slug'),source:val('--source'),base:val('--base'),branch:val('--branch'),name:val('--case')};
const runId=val('--run-id'),out=path.resolve(val('--output')??'.');
const node=process.execPath,python=process.env.PYTHON||'python3';
const run=(bin,argv,timeout=180000)=>execFileSync(bin,argv,{stdio:'inherit',timeout,maxBuffer:64*1024*1024});
const js=(file,...argv)=>run(node,['scripts/'+file,...argv]);
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function remote(ref){return git('ls-remote','origin','refs/heads/'+ref).split(/\s+/)[0];}
function exactRemote(){assert.equal(remote('master'),input.base,'Master changed; refresh approved candidate');assert.equal(remote(input.branch),input.source,'Source branch changed; do not overwrite');}
function validateOut(){
 assert.ok(out!==process.cwd()&&!out.startsWith(process.cwd()+path.sep),'Keep artifacts outside checkout');
 fs.mkdirSync(out,{recursive:true});
 assert.match(String(runId),/^\d+$/,'Exact GitHub run id required');
}
async function prepare(){
 validateOut();exactRemote();
 const a=await checkSource(input,{deep:true});
 assert.equal(git('branch','--show-current'),input.branch,'Expected isolated source branch');
 const {slug}=input,metaFile=path.join(out,'capture-meta.json'),ed='scripts/editorial/'+slug+'.json';
 js('build_lite_catalog.mjs');
 const capture=execFileSync(node,['scripts/capture-tool-media.mjs','--slug='+slug,'--case='+input.name,'--label=result'],{encoding:'utf8',timeout:300000,maxBuffer:8*1024*1024});
 fs.writeFileSync(metaFile,capture);console.log(capture.trim());
 run(python,['scripts/maya-prepare-media.py','--slug='+slug,'--meta='+metaFile]);
 const meta=json(metaFile);
 const names=new Set([...meta.images.map(i=>path.posix.basename(i.src)),'poster-portrait.png']);
 hydrateMedia(slug,a,names);
 fs.writeFileSync(ed,JSON.stringify(a,null,2)+'\n');
 js('update_home_seo.mjs');
 const ogArgs=['scripts/make_og_images.py','--slug='+slug,'--screenshot=assets/story/'+slug+'/result-1280.png','--force'];
 if(args.includes('--local-only'))ogArgs.push('--local-only');
 run(python,ogArgs);
 const ogFile='assets/og/tool-'+slug+'.webp',manifestFile='assets/image-cdn-manifest.json',ogMapFile='assets/og_cdn_map.json';
 if(args.includes('--local-only')){
   const manifest=fs.existsSync(manifestFile)?json(manifestFile):{},og=fs.existsSync(ogMapFile)?json(ogMapFile):{};
   manifest[ogFile]={version:2,sha256:createHash('sha256').update(fs.readFileSync(ogFile)).digest('hex'),url:'/'+ogFile,fallback:'/'+ogFile,status:'local-fallback'};
   delete og[ogFile];fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync(ogMapFile,JSON.stringify(og,null,2)+'\n');
 }
 const record=json(manifestFile)[ogFile];
 // If the optional CDN refused the first selected OG, do not try additional
 // image uploads during this preparation; record precise local fallbacks.
 js('publish-story-media.mjs','--slug='+slug,'--capture-meta='+metaFile,...(record?.status!=='catbox'?['--local-only']:[]));
 js('generate_stories.mjs','--slug='+slug);
 js('generate_blogs.mjs','--slug='+slug,'--force','--no-humanize');
 js('update_home_seo.mjs');js('split_sitemap.mjs');
 git('add','-A');
 const staged=git('diff','--cached','--name-only','-z').split('\0').filter(Boolean);
 assert.ok(staged.every(f=>outputPath(f,slug)),'Unexpected generated paths: '+staged.filter(f=>!outputPath(f,slug)).join(', '));
 git('diff','--cached','--check');git('config','user.name','github-actions[bot]');git('config','user.email','41898282+github-actions[bot]@users.noreply.github.com');
 git('commit','--allow-empty','-m','Prepare verified assets and pages for '+slug);
 const prepared=git('rev-parse','HEAD');
 assertPrepared(input,prepared);
 // Same HTML/added-line Vale gate as PR CI, before any branch publication.
 js('vale-selected.mjs','--base='+input.base,'--slug='+slug);
 // Existing independent mobile preflight, now on GitHub. Browser verification
 // also runs here so the branch is not published before the selected gate passes.
 run(node,['scripts/maya-preflight.mjs','--base','origin/master','--slug',slug],600000);
 run(node,['scripts/release-gate.mjs','--base',input.base],900000);
 assert.equal(git('status','--porcelain'),'','Preparation checks changed tracked or untracked files');
 exactRemote();
 const receipt={...input,prepared,runId:String(runId),status:'PREPARATION_PASS'};
 fs.writeFileSync(path.join(out,'receipt.json'),JSON.stringify(receipt,null,2)+'\n');
 git('bundle','create',path.join(out,'candidate.bundle'),'refs/heads/'+input.branch,'^'+input.source);
 console.log('PREPARATION_PASS '+prepared+' — no PR or deployment yet');
}
function publish(){
 validateOut();
 const receipt=verifyReceipt(json(path.join(out,'receipt.json')),input,runId);
 assert.equal(git('rev-parse','HEAD'),input.source,'Publisher must initially checkout exact source');
 assert.equal(git('status','--porcelain'),'','Publisher checkout unexpectedly dirty');
 assert.equal(remote('master'),input.base,'Master moved; reconcile before publishing');
 const before=remote(input.branch);
 assert.ok(before===input.source||before===receipt.prepared,'Candidate branch moved; no overwrite');
 // This job runs the script from trusted master, and never executes candidate
 // files. Bundle is untrusted until commit parent, paths, modes and editorial
 // scope are independently checked. No master push, no force, no deploy.
 git('bundle','verify',path.join(out,'candidate.bundle'));
 git('fetch',path.join(out,'candidate.bundle'),'refs/heads/'+input.branch+':refs/heads/maya-prepared-verified');
 assert.equal(git('rev-parse','refs/heads/maya-prepared-verified'),receipt.prepared,'Bundle receipt differs from commit');
 assertPrepared(input,receipt.prepared);
 assert.ok(git('diff','--name-only',input.base,input.source).split('\n').filter(Boolean).every(f=>sourcePath(f,input.slug)||outputPath(f,input.slug)),'Source paths not allowed');
 if(before===input.source){
   assert.equal(remote('master'),input.base,'Master moved while verifying bundle');
   git('push','origin',receipt.prepared+':refs/heads/'+input.branch);
 }
 assert.equal(remote(input.branch),receipt.prepared,'Published branch does not match prepared commit');
 console.log('PREPARED_BRANCH_PASS '+receipt.prepared);
}
try{validateInputs(input);if(args.includes('--prepare'))await prepare();else if(args.includes('--publish'))publish();else throw Error('Use --prepare or --publish');}
catch(e){console.error('PREPARATION_BLOCKED: '+e.message);process.exitCode=1;}
