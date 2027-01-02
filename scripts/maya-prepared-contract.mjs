import {validateFeatureCoverage} from './tool-feature-coverage.mjs';
// Shared source/receipt contract. No browser, AI, secrets or network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {readEditorial} from './editorial-content.mjs';
import {validateCases,affectedReleaseSlugs} from './release-gate.mjs';
import {checkAdvancedReview,checkQuality} from './release-quality.mjs';
import {pngSize,validateStory} from './story-content.mjs';
export const REPO='paresh101p-jpg/ToolsMaya',WORKFLOW='maya-prepare-release.yml',WORKFLOW_NAME='Maya Prepare Release (Non-Deploying)';
export const shaOK=s=>/^[a-f0-9]{40}$/.test(s??'');
export const slugOK=s=>/^[a-z0-9-]+$/.test(s??'');
export const branchOK=s=>/^maya\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(s??'')&&!s.includes('..')&&!s.endsWith('/')&&!s.includes('//');
export function prepBranchFor(releaseBranch){
 assert.ok(branchOK(releaseBranch)&&!releaseBranch.startsWith('maya/prep/'),'Use a normal isolated maya release branch');
 return 'maya/prep/'+releaseBranch.slice('maya/'.length);
}
export const titleFor=(slug,sha)=>'Maya prepare '+slug+' '+sha;
export const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
export function validateInputs({slug,source,base,branch,name}){
 assert.ok(slugOK(slug)&&shaOK(source)&&shaOK(base)&&branchOK(branch)&&branch.startsWith('maya/prep/'),'Invalid preparation scope')
 assert.ok(typeof name==='string'&&name.trim()===name&&name.length>0&&name.length<=180,'Exact case name required');
}
export const sourcePath=(p,s)=>['tools/'+s+'.js','scripts/editorial/'+s+'.json','scripts/release-tests/'+s+'.mjs','tools_catalog.json'].includes(p);
export function outputPath(p,s){
 return ['scripts/editorial/'+s+'.json','tools/'+s+'.html','blog/'+s+'.html','stories/'+s+'.html','assets/og/tool-'+s+'.webp','assets/og/'+s+'.webp','assets/image-cdn-manifest.json','assets/og_cdn_map.json','tools_catalog_lite.json','assets/tool-features/'+s[0]+'.json','index.html','blog/index.html','tools/index.html','stories/index.html','sitemap.xml','sitemap.html','feed.xml','feed.json','llms.txt','llms-full.txt'].includes(p)||
  /^blog\/page\/[1-9][0-9]*\/index\.html$/.test(p)||/^sitemap-[1-9][0-9]*\.xml$/.test(p)||
  (p.startsWith('assets/story/'+s+'/')&&/^[a-z0-9-]+\.(?:png|json)$/.test(p.slice(('assets/story/'+s+'/').length)));
}
export function changedPaths(from,to){return git('diff','--name-only','--no-renames','-z',from,to).split('\0').filter(Boolean);}
export function assertRegularTreeChanges(from,to,allow){
 const files=changedPaths(from,to);
 assert.ok(files.length>0&&files.length<=80,'Unexpected empty or oversized diff');
 for(const f of files){
  assert.ok(allow(f),'Unexpected changed path: '+f);
  const entry=git('ls-tree',to,'--',f);
  assert.match(entry,/^100(?:644|755) blob [a-f0-9]{40}\t/,'No deletion, symlink or non-file change: '+f);
 }
 return files;
}
export function assertCaseContract(cases,name){
 validateCases(cases);
 assert.ok(cases.length>=6&&cases.filter(c=>c.kind==='invalid').length>=2,'Need six cases including two invalid/recovery cases');
 assert.equal(cases.filter(c=>c.name===name).length,1,'Exact capture case name missing or ambiguous');
}
export async function checkSource(input,{deep=false}={}){
 validateInputs(input);
 const {slug,base,source,name}=input;
 assert.equal(git('rev-parse','HEAD'),source,'Wrong source SHA');
 assert.equal(git('status','--porcelain'),'','Source must be committed and clean');
 git('merge-base','--is-ancestor',base,source);
 assertRegularTreeChanges(base,source,p=>sourcePath(p,slug)||outputPath(p,slug));
 assert.deepEqual(affectedReleaseSlugs(base),[slug],'Only the approved slug may change');
 const a=readEditorial(slug,{required:true});
 assert.equal(a.research?.selection?.chosenSlug,slug);
 assert.equal(a.research?.selection?.approval,'approved','Missing actual one-tool approval');
 const spec=await import(pathToFileURL(path.resolve('scripts/release-tests/'+slug+'.mjs')).href);
 assertCaseContract(spec.cases,name);
 validateFeatureCoverage(spec.featureCoverage,spec.cases);
 checkAdvancedReview(a,spec.cases);
 assert.equal(a.story?.presentationVersion,3,'Use the approved eight-slide Story format');
 assert.deepEqual(a.story.pages?.map(p=>p.kind),['hook','step','step','result','tip','step','step','next']);
 assert.equal(a.story.pages[2]?.image?.src,'/assets/story/'+slug+'/input-390.png');
 assert.equal(a.story.pages[3]?.image?.src,'/assets/story/'+slug+'/result-390.png');
 assert.equal(a.story.poster?.src,'/assets/story/'+slug+'/poster-portrait.png');
 if(deep)checkQuality(slug,a);
 console.log('SOURCE CONTRACT PASS '+slug+' '+source);
 return a;
}
export function hydrateMedia(slug,a,actualNames){
 const prefix='/assets/story/'+slug+'/';
 const images=[a.story.poster,...a.story.pages.flatMap(p=>[p.image,p.storyVisual].filter(Boolean))];
 for(const image of images){
  assert.ok(image.src.startsWith(prefix)&&/^[a-z0-9-]+\.png$/.test(image.src.slice(prefix.length)),'Use local verified story media');
  assert.ok(actualNames.has(image.src.slice(prefix.length)),'Not captured in this run: '+image.src);
  Object.assign(image,pngSize(image.src.slice(1)));
 }
 validateStory(slug,a,{requireEight:true});
 return a;
}
const eraseDims=a=>{
 const x=structuredClone(a);
 for(const im of [x.story?.poster,...(x.story?.pages??[]).flatMap(p=>[p.image,p.storyVisual])].filter(Boolean)){delete im.width;delete im.height;}
 return x;
};
export function assertPrepared(input,prepared){
 validateInputs(input);
 assert.ok(shaOK(prepared),'Invalid prepared SHA');
 assert.deepEqual(git('rev-list','--parents','-n','1',prepared).split(' '),[prepared,input.source],'Prepared commit must be direct child of approved source');
 const files=changedPaths(input.source,prepared);
 if(files.length)assertRegularTreeChanges(input.source,prepared,p=>outputPath(p,input.slug));
 const ed='scripts/editorial/'+input.slug+'.json';
 assert.deepEqual(eraseDims(JSON.parse(git('show',input.source+':'+ed))),eraseDims(JSON.parse(git('show',prepared+':'+ed))),'Prepared job may hydrate image dimensions only, never rewrite approved editorial/approval');
 for(const file of ['stories/'+input.slug+'.html','blog/'+input.slug+'.html','tools/'+input.slug+'.html'])assert.ok(git('ls-tree',prepared,'--',file),'Prepared commit missing selected output '+file);
 return files;
}
export function verifyReceipt(record,input,runId){
 validateInputs(input);
 assert.equal(record.status,'PREPARATION_PASS');
 for(const k of ['slug','branch','base','source','name'])assert.equal(record[k],input[k],'Receipt mismatch '+k);
 assert.equal(String(record.runId),String(runId),'Wrong preparation run');
 assert.ok(shaOK(record.prepared)&&record.prepared!==record.source,'Missing prepared commit');
 return record;
}
export function selectRun(runs,input){
 const matches=runs.filter(r=>r.workflowName===WORKFLOW_NAME&&r.event==='workflow_dispatch'&&r.headBranch==='master'&&r.headSha===input.base&&r.displayTitle===titleFor(input.slug,input.source));
 assert.ok(matches.length<=1,'Duplicate preparation runs; inspect without redispatching');
 return matches[0];
}
export function selfTest(){
 const x={slug:'demo',branch:'maya/prep/demo',base:'a'.repeat(40),source:'b'.repeat(40),name:'normal'};
 validateInputs(x);assert.equal(prepBranchFor('maya/demo'),x.branch);assert.throws(()=>prepBranchFor('maya/prep/demo'));assert.throws(()=>validateInputs({...x,branch:'master'}));assert.throws(()=>validateInputs({...x,slug:'../bad'}));
 assert.ok(sourcePath('tools/demo.js','demo'));assert.ok(!sourcePath('.github/workflows/firebase-deploy.yml','demo'));assert.ok(!sourcePath('tools/other.js','demo'));
 assert.ok(outputPath('assets/story/demo/input-390.png','demo'));assert.ok(outputPath('blog/page/2/index.html','demo'));
 for(const p of ['tools/demo.js','stories/other.html','scripts/maya-prepare-release.mjs','firebase.json','assets/story/other/input-390.png','assets/story/demo/../x.png'])assert.ok(!outputPath(p,'demo'),p);
 const cases=['normal','invalid','boundary','repeat','invalid','normal'].map((kind,i)=>({kind,name:kind+'-'+i,async run(){}}));
 assertCaseContract(cases,'normal-0');assert.throws(()=>assertCaseContract(undefined,'normal'));assert.throws(()=>assertCaseContract(cases,'missing'));
 const run={workflowName:WORKFLOW_NAME,event:'workflow_dispatch',headBranch:'master',headSha:x.base,displayTitle:titleFor(x.slug,x.source),databaseId:1};
 assert.equal(selectRun([run],x),run);assert.equal(selectRun([{...run,headSha:x.source}],x),undefined);assert.throws(()=>selectRun([run,{...run,databaseId:2}],x));
 const receipt={...x,status:'PREPARATION_PASS',runId:1,prepared:'c'.repeat(40)};
 assert.equal(verifyReceipt(receipt,x,1),receipt);assert.throws(()=>verifyReceipt(receipt,x,2));assert.throws(()=>verifyReceipt({...receipt,source:'d'.repeat(40)},x,1));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'maya-prepared-test-')),cwd=process.cwd();
 try{
  process.chdir(dir);git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');
  const put=(p,v)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,v);};
  const ed='scripts/editorial/demo.json',article={headline:'Approved',story:{poster:{src:'poster.png'},pages:[{image:{src:'input.png'}}]}};
  put(ed,JSON.stringify(article));git('add','.');git('commit','-qm','approved source');
  const source=git('rev-parse','HEAD'),input={...x,source,base:source};
  const hydrated=structuredClone(article);Object.assign(hydrated.story.poster,{width:720,height:960});
  put(ed,JSON.stringify(hydrated));for(const f of ['stories/demo.html','blog/demo.html','tools/demo.html'])put(f,'generated');
  git('add','.');git('commit','-qm','verified prepared');const prepared=git('rev-parse','HEAD');
  assertPrepared(input,prepared);
  git('reset','--hard',source);put(ed,JSON.stringify({...hydrated,headline:'Unapproved rewrite'}));put('stories/demo.html','generated');git('add','.');git('commit','-qm','bad editorial');
  assert.throws(()=>assertPrepared(input,git('rev-parse','HEAD')),/hydrate image dimensions/);
  git('reset','--hard',source);put('scripts/evil.mjs','not allowed');git('add','.');git('commit','-qm','bad path');
  assert.throws(()=>assertPrepared(input,git('rev-parse','HEAD')),/Unexpected changed path/);
 }finally{process.chdir(cwd);fs.rmSync(dir,{recursive:true,force:true});}
 console.log('PASS source and output path scope, case contract, exact run and receipt rejection, real Git prepared-parent and editorial boundary');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const args=process.argv.slice(2),val=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
 if(args.includes('--self-test'))selfTest();
 else if(args.includes('--check-source'))await checkSource({slug:val('--slug'),source:val('--source'),base:val('--base'),branch:val('--branch'),name:val('--case')});
}
