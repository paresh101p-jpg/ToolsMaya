#!/usr/bin/env node
// One approved Maya handoff: create/resume exact owner PR; wait for real checks.
// No ChatGPT, API model, manual merge, direct master push or deployment.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
import {requirePreflightReceipt} from './maya-preflight.mjs';
import {readGithubReceipt} from './maya-preparation-receipt.mjs';
import {prepBranchFor} from './maya-prepared-contract.mjs';
import {publishedProvider,hasPublishAttempt,FIREBASE,PAGES} from './hosting-release-policy.mjs';

const REPO='paresh101p-jpg/ToolsMaya',OWNER='paresh101p-jpg';
const workflow='firebase-deploy.yml';
const git=(...args)=>command('git',args);
function command(bin,args,timeout=90000){
  const r=spawnSync(bin,args,{encoding:'utf8',timeout,maxBuffer:8*1024*1024});
  if(r.error||r.status!==0)throw Error(bin+' '+args[0]+' failed: '+(r.error?.message||r.stderr||r.stdout||r.status).slice(-1500));
  return r.stdout.trim();
}
const api=(endpoint)=>JSON.parse(command('gh',['api',endpoint]));
const shaOK=x=>/^[0-9a-f]{40}$/.test(x??'');
const eligible=(p,branch,sha)=>p?.base?.ref==='master'&&p?.base?.repo?.full_name===REPO&&p?.head?.repo?.full_name===REPO&&p?.head?.ref===branch&&p?.head?.sha===sha&&p?.user?.login===OWNER&&!p.draft;
const exactRun=(runs,sha,branch,event)=>runs.filter(r=>r.head_sha===sha&&r.head_branch===branch&&r.event===event).sort((a,b)=>b.id-a.id)[0];
function finalDeployment(jobs){const deploy=jobs.find(j=>j.name==='deploy');return deploy?.conclusion==='success'&&deploy.steps?.some(s=>s.name==='Verify live release'&&s.conclusion==='success')?publishedProvider(jobs):null;}
function selfTest(){
  const sha='a'.repeat(40),branch='maya/test';
  const p={base:{ref:'master',repo:{full_name:REPO}},head:{ref:branch,sha,repo:{full_name:REPO}},user:{login:OWNER},draft:false};
  assert.ok(eligible(p,branch,sha));assert.ok(!eligible({...p,draft:true},branch,sha));assert.ok(!eligible(p,branch,'b'.repeat(40)));assert.ok(!eligible({...p,user:{login:'other'}},branch,sha));
  const r={id:1,head_sha:sha,head_branch:branch,event:'pull_request'};
  assert.equal(exactRun([r,{...r,id:2,head_sha:'b'.repeat(40)}],sha,branch,'pull_request'),r);
  assert.equal(exactRun([r,{...r,id:3}],sha,branch,'pull_request').id,3);
  assert.ok(!finalDeployment([{name:'deploy',conclusion:'success',steps:[]}]));
  assert.ok(!finalDeployment([{name:'deploy',conclusion:'success',steps:[{name:'Verify live release',conclusion:'success'}]}]));
  const stepsFor=name=>[{name:'deploy',conclusion:'success',steps:['Prepare public release proof',name,'Verify live release'].map(name=>({name,conclusion:'success'}))}];
  assert.equal(finalDeployment(stepsFor('Deploy to Firebase Hosting')),FIREBASE);assert.equal(finalDeployment(stepsFor('Deploy to Cloudflare Pages')),PAGES);
  console.log('PASS exact owner PR, stale SHA rejection, exact CI run, verified deployment requirement');
}
function failed(run,deploymentJobs=[]){
  try{const logs=command('gh',['run','view',String(run.id),'--log-failed','-R',REPO],120000);fs.writeFileSync(git('rev-parse','--git-path','maya-failed-'+run.id+'.log'),logs+'\n');
    const findings=logs.split('\n').filter(l=>/FAIL|BLOCKED|AssertionError|error|missing|mismatch/i.test(l)&&!/download|install|warning:|set -euo/i.test(l));
    console.error('FAILED CHECKS (all jobs):\n'+findings.slice(-150).join('\n')+'\nFull failed logs saved in Git metadata.\n'+logs.slice(-6000));}catch(e){console.error('GH log retrieval unavailable: '+e.message);}
  if(publishedProvider(deploymentJobs)||hasPublishAttempt(deploymentJobs,FIREBASE)||hasPublishAttempt(deploymentJobs,PAGES))throw Error('Hosting upload already attempted; verify outcome without redeploy. '+run.html_url);
  throw Error('Required CI failed before Hosting upload; repair verified cause on same branch. '+run.html_url);
}
async function main(){
  const args=process.argv.slice(2),val=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
  if(args.includes('--self-test'))return selfTest();
  const slug=val('--slug'),title=val('--title'),body=val('--body-file');
  assert.match(slug??'',/^[a-z0-9-]+$/);
  process.chdir(git('rev-parse','--show-toplevel'));
  assert.ok(['https://github.com/'+REPO,'https://github.com/'+REPO+'.git','git@github.com:'+REPO+'.git'].includes(git('remote','get-url','origin')),'Unexpected origin');
  const branch=git('branch','--show-current'),sha=git('rev-parse','HEAD');
  assert.match(branch,/^maya\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/);assert.ok(shaOK(sha));
  assert.equal(git('status','--porcelain'),'','Use the clean committed release worktree');
  assert.equal(api('user').login,OWNER,'Use existing authorized repository owner login');
  const editorial=JSON.parse(fs.readFileSync('scripts/editorial/'+slug+'.json','utf8'));
  assert.equal(editorial.research?.selection?.chosenSlug,slug);
  assert.equal(editorial.research?.selection?.approval,'approved','Actual scoped approval must already exist; never fabricate');
  assert.ok(fs.existsSync('scripts/release-tests/'+slug+'.mjs'),'Required browser contract missing');
  // Do not require a new receipt when merely reading an already merged release.
  // A new/open PR must have the exact pre-push local gates.
  assert.equal(git('ls-remote','origin','refs/heads/'+branch).split(/\s+/)[0],sha,'Push the exact committed candidate on its isolated branch first');
  const endpoint='repos/'+REPO;
  const listPR=()=>api(endpoint+'/pulls?state=all&base=master&head='+encodeURIComponent(OWNER+':'+branch)+'&per_page=30');
  const byNumber=n=>api(endpoint+'/pulls/'+n);
  const prs=listPR();
  let pr=prs.find(p=>eligible(p,branch,sha));
  if(!pr||pr.state==='open'){
    git('fetch','origin','master');
    const base=git('rev-parse','origin/master'),prepareRun=val('--prepare-run-id');
    if(prepareRun)readGithubReceipt({slug,branch:prepBranchFor(branch),base,source:val('--source-sha'),name:val('--case-name')},prepareRun,{prepared:sha});
    else requirePreflightReceipt(sha,base,slug);
  }
  if(pr&&pr.state==='closed'&&!pr.merged_at)throw Error('Release was closed unmerged; do not restart without authorization');
  if(!pr){
    assert.ok(!prs.some(p=>p.state==='open'),'Existing PR head changed or is ineligible; inspect before proceeding');
    assert.ok(!prs.some(p=>p.state==='closed'&&!p.merged_at&&p.head?.ref===branch),'Previously cancelled PR on this branch; do not reopen automatically');
    assert.ok(title?.trim()&&body&&fs.existsSync(body),'Supply --title and --body-file with approved scope and real evidence for a new non-draft PR');
    git('fetch','origin','master');
    git('merge-base','--is-ancestor','FETCH_HEAD','HEAD'); // stale candidate fails closed
    command('gh',['pr','create','--repo',REPO,'--base','master','--head',branch,'--title',title,'--body-file',body]);
    for(let i=0;i<12&&!pr;i++){await wait(3000);pr=listPR().find(p=>eligible(p,branch,sha));}
  }
  assert.ok(pr,'Exact owner PR not found');
  console.log('Tracking approved PR #'+pr.number+' '+pr.html_url+' SHA '+sha+'; no more routine user input required.');
  const until=Date.now()+45*60*1000;
  const runs=(branch,sha,event)=>api(endpoint+'/actions/workflows/'+workflow+'/runs?branch='+encodeURIComponent(branch)+'&head_sha='+sha+'&event='+event+'&per_page=30').workflow_runs??[];
  const jobs=id=>api(endpoint+'/actions/runs/'+id+'/jobs?per_page=100').jobs;
  if(args.includes('--handoff')&&pr.state==='open'){
    const existing=exactRun(runs(branch,sha,'pull_request'),sha,branch,'pull_request');
    if(existing?.status==='completed'&&existing.conclusion!=='success')failed(existing);
    console.log(JSON.stringify({status:'RELEASE_QUEUED',pr:pr.html_url,headSha:sha,note:'GitHub continues exact CI, auto-merge, deploy and live checks without the phone. Not a verified release yet.'},null,2));return;
  }
  let last='';
  const progress=msg=>{if(msg!==last){console.log(msg);last=msg;}};
  while(Date.now()<until){
    pr=byNumber(pr.number);
    assert.ok(eligible(pr,branch,sha),'PR became stale, changed, draft or ineligible; inspect before continuing');
    if(pr.state==='closed'){
      assert.ok(pr.merged===true&&shaOK(pr.merge_commit_sha),'PR closed without approved merge; stop');
      const deployment=exactRun(runs('master',pr.merge_commit_sha,'workflow_dispatch'),pr.merge_commit_sha,'master','workflow_dispatch');
      if(!deployment){progress('Merged '+pr.merge_commit_sha+'; waiting for its master deployment');await wait(12000);continue;}
      progress('Master deploy '+deployment.html_url+' '+deployment.status+' '+(deployment.conclusion||''));
      if(deployment.status==='completed'){
        const deploymentJobs=jobs(deployment.id);if(deployment.conclusion!=='success')failed(deployment,deploymentJobs);
        const provider=finalDeployment(deploymentJobs);assert.ok(provider,'Exactly one actual publish and successful live verification required');
        console.log(JSON.stringify({status:'RELEASE_PASS',provider,pr:pr.html_url,headSha:sha,mergeSha:pr.merge_commit_sha,run:deployment.html_url,liveRoutes:['https://toolsmaya.com/?tool='+slug,'https://toolsmaya.com/blog/'+slug,'https://toolsmaya.com/stories/'+slug]},null,2));return;
      }
    }else{
      const run=exactRun(runs(branch,sha,'pull_request'),sha,branch,'pull_request');
      if(run){
        progress('PR validation '+run.html_url+' '+run.status+' '+(run.conclusion||''));
        if(run.status==='completed'){
          if(run.conclusion!=='success')failed(run);
          assert.ok(jobs(run.id).some(j=>j.name==='ToolsMaya release validation'&&j.conclusion==='success'),'Required validation job not successful');
          progress('Exact CI passed; waiting for trusted GitHub auto-merge');
        }
      }else progress('Waiting for exact SHA GitHub validation run');
    }
    await wait(12000);
  }
  throw Error('Timed out waiting for exact release status; persist PR/SHA and resume the same helper, never call it PASS.');
}
main().catch(e=>{console.error('RELEASE_BLOCKED: '+e.message);process.exitCode=1;});
