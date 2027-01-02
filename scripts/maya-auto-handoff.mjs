// Trusted master only: app-authenticated handoff of the verified prepared commit.
// Never run candidate tool code, source hooks, dependencies or PR scripts here.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import {validateInputs,verifyReceipt,assertPrepared,git,REPO,titleFor} from './maya-prepared-contract.mjs';
const OWNER='paresh101p-jpg';
export function releaseBranch(input){
  validateInputs(input);
  const branch='maya/'+input.branch.slice('maya/prep/'.length);
  assert.ok(!branch.startsWith('maya/prep/'),'Reserved preparation branch cannot be release PR');
  return branch;
}
export function receiptMarker(record){
  return 'Maya-Preparation: '+[record.runId,record.slug,record.base,record.source,record.prepared].join(' ');
}
export function parseMarker(body){
  const m=[...String(body??'').matchAll(/^Maya-Preparation: (\d+) ([a-z0-9-]+) ([a-f0-9]{40}) ([a-f0-9]{40}) ([a-f0-9]{40})$/gm)];
  assert.equal(m.length,1,'Missing or ambiguous exact preparation marker');
  return {runId:Number(m[0][1]),slug:m[0][2],base:m[0][3],source:m[0][4],prepared:m[0][5]};
}
export function exactPrepRun(run,proof,workflowId){
  assert.equal(run.workflow_id,workflowId,'Wrong trusted preparation workflow');
  assert.equal(run.event,'workflow_dispatch');
  assert.equal(run.head_branch,'master');
  assert.equal(run.head_sha,proof.base);
  assert.equal(run.actor?.login,OWNER,'Preparation was not dispatched by owner');
  assert.equal(run.display_title,titleFor(proof.slug,proof.source));
  assert.equal(run.status,'completed');
  assert.equal(run.conclusion,'success');
}
export function requirePrepJobs(jobs){
  for(const [name,steps] of [
    ['Prepare selected tool on GitHub',['Verify source before running candidate tests','Capture, generate and run exact selected release gates']],
    ['Publish prepared branch',['Verify prepared commit and update only exact source branch','Upload trusted preparation receipt']],
    ['Open verified prepared PR on GitHub',['Open or resume exact prepared PR']]
  ]){
    const job=jobs.find(j=>j.name===name);
    assert.equal(job?.conclusion,'success','Missing trusted successful job: '+name);
    for(const step of steps)assert.ok(job.steps?.some(s=>s.name===step&&s.conclusion==='success'),'Missing trusted successful step: '+step);
  }
}
const readReceipt=file=>{
  const stat=fs.lstatSync(file);
  assert.ok(stat.isFile()&&!stat.isSymbolicLink()&&stat.size<32000,'Invalid receipt');
  return JSON.parse(fs.readFileSync(file,'utf8'));
};
export async function openPreparedPR({github,context,core,record,expected,appSlug}){
  assert.equal(context.repo.owner+'/'+context.repo.repo,REPO);
  assert.equal(context.actor,OWNER);
  assert.equal(context.ref,'refs/heads/master');
  assert.equal(context.sha,expected.base);
  assert.equal(context.eventName,'workflow_dispatch');
  assert.ok(/^[a-z0-9-]+$/.test(appSlug??''),'Missing configured app identity');
  verifyReceipt(record,expected,context.runId);
  // Verify exact bytes using trusted code, not the prepared worktree itself.
  git('fetch','--no-tags','origin',record.branch,'master');
  assertPrepared(expected,record.prepared);
  const {owner,repo}=context.repo, branch=releaseBranch(expected),bot=appSlug+'[bot]';
  const ref=async name=>(await github.rest.git.getRef({owner,repo,ref:'heads/'+name})).data.object.sha;
  assert.equal(await ref('master'),record.base,'Master moved before handoff');
  assert.equal(await ref(record.branch),record.prepared,'Prepared branch moved');
  const list=()=>github.paginate(github.rest.pulls.list,{owner,repo,head:owner+':'+branch,base:'master',state:'all',per_page:100});
  let prs=await list();
  assert.ok(!prs.some(p=>p.state==='closed'&&!p.merged_at),'Cancelled PR; do not restart');
  const existing=prs.find(p=>p.state==='open');
  const body='Approved selected tool: '+record.slug+'\n\n'+receiptMarker(record)+'\n\nTrusted GitHub preparation: https://github.com/'+REPO+'/actions/runs/'+record.runId+'\n\nExact preparation passed. Required PR CI, merge and final live verification still pending.';
  // Resume the same exact PR; a repair may only fast-forward a failed CI head.
  if(existing){
    assert.equal(existing.user?.login,bot,'Existing non-app PR');
    assert.equal(existing.draft,false);
    const old=parseMarker(existing.body);
    if(existing.head.sha===record.prepared){
      assert.equal(receiptMarker(record),receiptMarker(old),'Existing PR receipt differs');
      core.info('Existing exact PR '+existing.html_url);
      return existing;
    }
    assert.equal(old.prepared,existing.head.sha,'Existing PR proof differs from head');
    assert.equal(old.slug,record.slug,'Never change approved tool');
    assert.equal(old.base,record.base,'Master changed; reconcile separately');
    const {data:previous}=await github.rest.actions.listWorkflowRuns({owner,repo,workflow_id:'firebase-deploy.yml',branch,head_sha:existing.head.sha,event:'pull_request',per_page:30});
    const exact=previous.workflow_runs.filter(r=>r.head_sha===existing.head.sha&&r.head_branch===branch);
    assert.ok(exact.length&&exact.every(r=>r.status==='completed')&&exact[0].conclusion==='failure','Repair waits for exact failed PR CI, no parallel or duplicate run');
    git('merge-base','--is-ancestor',existing.head.sha,record.prepared);
    assert.equal(await ref(branch),existing.head.sha,'Repair head changed');
    await github.rest.pulls.update({owner,repo,pull_number:existing.number,body});
    await github.rest.git.updateRef({owner,repo,ref:'heads/'+branch,sha:record.prepared,force:false});
    assert.equal(await ref(branch),record.prepared);
    core.info('RELEASE_QUEUED '+existing.html_url+' repaired exact prepared head');
    return existing;
  }
  assert.ok(!prs.some(p=>p.merged_at),'Previously merged branch; never redeploy');
  try{assert.equal(await ref(branch),record.prepared,'Release branch already exists with different SHA');}
  catch(e){
    if(e.status!==404)throw e;
    await github.rest.git.createRef({owner,repo,ref:'refs/heads/'+branch,sha:record.prepared});
  }
  assert.equal(await ref(branch),record.prepared);
  assert.equal(await ref('master'),record.base);
  assert.equal(await ref(record.branch),record.prepared);
  const {data:pr}=await github.rest.pulls.create({owner,repo,base:'master',head:branch,title:'Upgrade '+record.slug+' using verified GitHub preparation',body,draft:false});
  assert.equal(pr.user?.login,bot,'PR author not configured app');
  assert.equal(pr.head.sha,record.prepared,'PR has unexpected prepared SHA');
  core.info('RELEASE_QUEUED '+pr.html_url);
  await core.summary.addHeading('Release queued').addLink('Open prepared PR',pr.html_url).write();
  return pr;
}

export async function verifyAppPR({github,pr,owner,repo,appSlug,download=downloadReceipt}){
  assert.equal(owner+'/'+repo,REPO);
  assert.ok(/^[a-z0-9-]+$/.test(appSlug??''));
  assert.equal(pr.user?.login,appSlug+'[bot]');
  assert.equal(pr.head.repo?.full_name,REPO);
  assert.equal(pr.base.repo?.full_name,REPO);
  assert.equal(pr.base.ref,'master');
  assert.ok(pr.head.ref?.startsWith('maya/')&&!pr.draft);
  const proof=parseMarker(pr.body);
  assert.equal(pr.head.sha,proof.prepared,'Wrong PR prepared SHA');
  assert.equal(pr.base.sha,proof.base,'Master moved since approved preparation');
  const {data:w}=await github.rest.actions.getWorkflow({owner,repo,workflow_id:'maya-prepare-release.yml'});
  const {data:run}=await github.rest.actions.getWorkflowRun({owner,repo,run_id:proof.runId});
  exactPrepRun(run,proof,w.id);
  const {data:jobs}=await github.rest.actions.listJobsForWorkflowRun({owner,repo,run_id:proof.runId,per_page:100});
  requirePrepJobs(jobs.jobs);
  const receipt=await download(proof.runId);
  const input={slug:proof.slug,base:proof.base,source:proof.source,branch:'maya/prep/'+pr.head.ref.slice('maya/'.length),name:receipt.name};
  assert.equal(releaseBranch(input),pr.head.ref);
  verifyReceipt(receipt,input,proof.runId);
  assert.equal(receipt.prepared,proof.prepared);
  const {data:commit}=await github.rest.git.getCommit({owner,repo,commit_sha:proof.prepared});
  assert.deepEqual(commit.parents.map(p=>p.sha),[proof.source],'Prepared commit must be a direct child of approved source');
  return proof;
}
async function downloadReceipt(runId){
  assert.ok(Number.isSafeInteger(runId)&&runId>0);
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-verified-receipt-'));
  try{
    execFileSync('gh',['run','download',String(runId),'--repo',REPO,'--name','maya-prepared-receipt','--dir',temp],{stdio:'ignore',timeout:60000});
    return readReceipt(path.join(temp,'receipt.json'));
  } finally{fs.rmSync(temp,{recursive:true,force:true});}
}
export {readReceipt};
