import assert from 'node:assert/strict';
import {releaseBranch,parseMarker,receiptMarker,exactPrepRun,requirePrepJobs,verifyAppPR} from './maya-auto-handoff.mjs';
const repo='paresh101p-jpg/ToolsMaya',owner='paresh101p-jpg',appSlug='toolsmaya-release-handoff';
const artifact={status:'PREPARATION_PASS',runId:17,slug:'demo',base:'a'.repeat(40),source:'b'.repeat(40),prepared:'c'.repeat(40),branch:'maya/prep/demo',name:'normal'};
const pr={head:{ref:'maya/demo',sha:artifact.prepared,repo:{full_name:repo}},base:{ref:'master',sha:artifact.base,repo:{full_name:repo}},draft:false,user:{login:appSlug+'[bot]'},body:receiptMarker(artifact)};
const prepRun={workflow_id:12,event:'workflow_dispatch',head_branch:'master',head_sha:artifact.base,actor:{login:owner},display_title:'Maya prepare demo '+artifact.source,status:'completed',conclusion:'success'};
const jobs=[
 ['Prepare selected tool on GitHub',['Verify source before running candidate tests','Capture, generate and run exact selected release gates']],
 ['Publish prepared branch',['Verify prepared commit and update only exact source branch','Upload trusted preparation receipt']],
 ['Open verified prepared PR on GitHub',['Open or resume exact prepared PR']]
].map(([name,steps])=>({name,conclusion:'success',steps:steps.map(name=>({name,conclusion:'success'}))}));
assert.equal(releaseBranch(artifact),'maya/demo');
assert.throws(()=>releaseBranch({...artifact,branch:'maya/prep/prep/demo'}));
assert.throws(()=>parseMarker('not an approved PR'));
assert.throws(()=>parseMarker(pr.body+'\n'+pr.body));
assert.equal(parseMarker(pr.body).prepared,artifact.prepared);
exactPrepRun(prepRun,parseMarker(pr.body),12);
assert.throws(()=>exactPrepRun({...prepRun,actor:{login:'other'}},parseMarker(pr.body),12));
assert.throws(()=>exactPrepRun({...prepRun,head_sha:artifact.source},parseMarker(pr.body),12));
assert.throws(()=>exactPrepRun({...prepRun,workflow_id:13},parseMarker(pr.body),12));
requirePrepJobs(jobs);
assert.throws(()=>requirePrepJobs(jobs.slice(0,2)));
const github={rest:{actions:{getWorkflow:async()=>({data:{id:12}}),getWorkflowRun:async()=>({data:prepRun}),listJobsForWorkflowRun:async()=>({data:{jobs}})},git:{getCommit:async()=>({data:{parents:[{sha:artifact.source}]}})}}};
const opts={github,pr,owner,repo:'ToolsMaya',appSlug,download:async()=>artifact};
assert.deepEqual(await verifyAppPR(opts),parseMarker(pr.body));
await assert.rejects(verifyAppPR({...opts,pr:{...pr,user:{login:'untrusted-app[bot]'}}}));
await assert.rejects(verifyAppPR({...opts,pr:{...pr,head:{...pr.head,sha:'d'.repeat(40)}}}));
await assert.rejects(verifyAppPR({...opts,pr:{...pr,base:{...pr.base,sha:'f'.repeat(40)}}}));
await assert.rejects(verifyAppPR({...opts,download:async()=>({...artifact,prepared:'d'.repeat(40)})}));
await assert.rejects(verifyAppPR({...opts,download:async()=>({...artifact,branch:'maya/prep/other'})}));
await assert.rejects(verifyAppPR({...opts,github:{rest:{...github.rest,git:{getCommit:async()=>({data:{parents:[{sha:'e'.repeat(40)}]}})}}}}));
console.log('PASS trusted exact App PR proof: wrong actor, stale base/head, forged receipt, duplicate marker, unrelated source and missing jobs blocked');

// Real Git fixture: a mock of GitHub's API is sufficient to verify ref/PR
// orchestration, but the commits, ancestry, allowed paths and receipt are real.
const fs=await import('node:fs'), os=await import('node:os'), path=await import('node:path'), {execFileSync}=await import('node:child_process');
const {openPreparedPR}=await import('./maya-auto-handoff.mjs');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-app-handoff-')),cwd=process.cwd();
const g=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
try{
 process.chdir(temp);g('init','-q','-b','master');g('config','user.name','Fixture');g('config','user.email','fixture@example.invalid');
 const put=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
 put('README.md','baseline');g('add','.');g('commit','-qm','base');const base=g('rev-parse','HEAD');
 g('switch','-qc','maya/prep/demo');
 put('scripts/editorial/demo.json',JSON.stringify({headline:'approved',story:{poster:{src:'poster.png'},pages:[]}}));
 put('tools/demo.js','export const fixture=1;');g('add','.');g('commit','-qm','source');const source=g('rev-parse','HEAD');
 for(const p of ['stories/demo.html','blog/demo.html','tools/demo.html'])put(p,'prepared');
 g('add','.');g('commit','-qm','prepared');const prepared=g('rev-parse','HEAD');
 g('remote','add','origin',temp);g('switch','master');
 const receipt={...artifact,base,source,prepared},refs={master:base,'maya/prep/demo':prepared};
 let opened=[],writes=0;
 const fake={paginate:async()=>opened,rest:{git:{
  getRef:async({ref})=>{const sha=refs[ref.slice(6)];if(!sha)throw Object.assign(Error('missing'),{status:404});return {data:{object:{sha}}};},
  createRef:async({ref,sha})=>{refs[ref.slice(11)]=sha;writes++;return {data:{}};}
 },pulls:{list:()=>{},create:async({body,head,draft})=>{writes++;const p={user:{login:appSlug+'[bot]'},head:{sha:refs[head]},body,draft,state:'open',html_url:'https://github.com/example/fixture/pull/1'};opened.push(p);return {data:p};}}}};
 const core={info:()=>{},summary:{addHeading(){return this;},addLink(){return this;},async write(){}}};
 const context={repo:{owner,repo:'ToolsMaya'},ref:'refs/heads/master',sha:base,actor:owner,eventName:'workflow_dispatch',runId:17};
 const params={github:fake,context,core,record:receipt,expected:{slug:'demo',name:'normal',source,base,branch:'maya/prep/demo'},appSlug};
 await openPreparedPR(params);assert.equal(writes,2);assert.equal(opened.length,1);assert.equal(refs['maya/demo'],prepared);
 await openPreparedPR(params);assert.equal(writes,2,'resume must not create a duplicate PR');
 await assert.rejects(openPreparedPR({...params,context:{...context,actor:'other'}}));
 refs.master='d'.repeat(40);await assert.rejects(openPreparedPR(params),/Master moved/);
 assert.equal(writes,2,'stale base or unauthorized actor must not change refs or PRs');
 console.log('PASS real Git prepared ancestry, one PR, idempotent resume and stale/wrong actor refusal');
}finally{process.chdir(cwd);fs.rmSync(temp,{recursive:true,force:true});}
