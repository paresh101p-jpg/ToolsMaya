#!/usr/bin/env node
// Lightweight mobile handoff: validate the source contract, push exact source,
// dispatch trusted-master preparation; GitHub App opens verified PR when enabled. No local
// Chromium, Python, npm install, screenshot download, rendering or heavy tests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
import {checkSource,git,REPO,WORKFLOW,WORKFLOW_NAME,titleFor,validateInputs,selectRun,prepBranchFor} from './maya-prepared-contract.mjs';
import {readGithubReceipt} from './maya-preparation-receipt.mjs';
const gh=(...argv)=>execFileSync('gh',[...argv,'-R',REPO],{encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024}).trim();
const args=process.argv.slice(2),val=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
const fields='databaseId,headSha,headBranch,event,status,conclusion,workflowName,displayTitle,url';
const remote=branch=>git('ls-remote','origin','refs/heads/'+branch).split(/\s+/)[0];
async function main(){
 const slug=val('--slug'),name=val('--case');
 assert.match(slug??'',/^[a-z0-9-]+$/);assert.ok(name?.trim());
 process.chdir(git('rev-parse','--show-toplevel'));
 assert.ok(['https://github.com/'+REPO,'https://github.com/'+REPO+'.git','git@github.com:'+REPO+'.git'].includes(git('remote','get-url','origin')),'Unexpected repository');
 const actor=JSON.parse(execFileSync('gh',['api','user'],{encoding:'utf8',timeout:60000})).login;assert.equal(actor,'paresh101p-jpg','Use authorized owner login');
 assert.equal(git('status','--porcelain'),'','Commit approved source files first');
 const releaseBranch=git('branch','--show-current'),branch=prepBranchFor(releaseBranch),head=git('rev-parse','HEAD');
 const stateFile=path.resolve(git('rev-parse','--git-path','maya-github-preparation.json'));
 let state;try{state=JSON.parse(fs.readFileSync(stateFile,'utf8'));}catch{}
 const resumed=state?.slug===slug&&state.branch===branch&&state.releaseBranch===releaseBranch&&state.name===name&&[state.source,state.prepared].includes(head);
 const save=()=>fs.writeFileSync(stateFile,JSON.stringify(state)+'\n');
 git('fetch','origin','master');
 const base=git('rev-parse','origin/master');
 if(!resumed){
   const input={slug,branch,base,source:head,name};
   validateInputs(input);await checkSource(input);
   git('diff','--check',base,head);
   const variables=JSON.parse(gh('variable','list','--json','name,value'));
   const automatic=variables.some(v=>v.name==='MAYA_RELEASE_AUTOMATION_ENABLED'&&v.value==='true');
   state={...input,releaseBranch,automatic,dispatchRequested:false,runId:null,prepared:null};
   save();
   // Push source only to separate staging (never an open PR branch).
   if(remote(branch)!==head)git('push','-u','origin','HEAD:refs/heads/'+branch);
 }else{
   assert.equal(base,state.base,'Master moved; reconcile approved source before resuming');
   validateInputs(state);
   if(!state.dispatchRequested&&!state.runId&&remote(branch)!==state.source){
     assert.equal(head,state.source);git('push','-u','origin','HEAD:refs/heads/'+branch);
   }
 }
 const input={slug:state.slug,branch:state.branch,base:state.base,source:state.source,name:state.name};
 const list=()=>JSON.parse(gh('run','list','--workflow',WORKFLOW,'--branch','master','--event','workflow_dispatch','--limit','100','--json',fields));
 let selected=selectRun(list(),input);
 if(state.runId){
   const saved=JSON.parse(gh('run','view',String(state.runId),'--json',fields));
   assert.ok(selectRun([saved],input),'Saved run does not match exact source');
   if(selected)assert.equal(selected.databaseId,saved.databaseId,'Unexpected duplicate preparation');
   selected=saved;
 }
 if(!selected&&!state.dispatchRequested){
   assert.equal(remote(branch),input.source,'Source branch differs before dispatch');
   assert.equal(remote('master'),input.base,'Master moved before dispatch');
   state.dispatchRequested=true;save();
   gh('workflow','run',WORKFLOW,'--ref','master','-f','slug='+slug,'-f','case_name='+name,'-f','branch='+branch,'-f','candidate_sha='+input.source,'-f','base_sha='+input.base);
 }
 let deadline=Date.now()+40*60*1000;
 while(!selected&&Date.now()<deadline){await wait(8000);selected=selectRun(list(),input);}
 assert.ok(selected,'Exact preparation run did not appear; inspect the existing dispatch, do not start another');
 state.runId=selected.databaseId;save();
 console.log('GitHub preparing '+slug+' '+selected.url+'; resume this same command if host stops');
 // The authorized App job on trusted master owns every remaining step.
 // Return only after GitHub acknowledges the exact dispatch. No local polling,
 // receipt download, branch changes or duplicate owner PR in automatic mode.
 if(state.automatic&&(selected.status!=='completed'||selected.conclusion==='success')){
   console.log(JSON.stringify({status:'PREPARATION_QUEUED',slug,source:input.source,run:selected.url,note:'GitHub will prepare, open its verified PR, run checks, merge and deploy after all required gates PASS. This is not a verified release.'},null,2));
   return;
 }
 let last='';
 while(Date.now()<deadline){
   selected=JSON.parse(gh('run','view',String(state.runId),'--json',fields));
   assert.ok(selectRun([selected],input),'Preparation run no longer matches source');
   const status=selected.status+' '+(selected.conclusion??'');
   if(status!==last){console.log('PREPARE '+status);last=status;}
   if(selected.status==='completed')break;
   await wait(12000);
 }
 assert.equal(selected.status,'completed','Preparation still running; resume same run, do not redispatch');
 if(selected.conclusion!=='success'){
   try{const log=gh('run','view',String(state.runId),'--log-failed');fs.writeFileSync(git('rev-parse','--git-path','maya-failed-'+state.runId+'.log'),log+'\n');console.error(log.split('\n').filter(l=>/BLOCKED|AssertionError|Error:|FAIL/i.test(l)).slice(-80).join('\n'));}catch{}
   throw Error('PREPARATION_BLOCKED: '+selected.url+'; repair the cause in approved source and commit, then resume. Do not deploy.');
 }
 const receipt=readGithubReceipt(input,state.runId);
 state.prepared=receipt.prepared;save();
 assert.equal(remote(branch),receipt.prepared,'Published candidate moved');
 assert.equal(remote('master'),input.base,'Master moved; do not open stale PR');
 git('fetch','origin',branch);
 const local=git('rev-parse','HEAD');
 assert.ok(local===input.source||local===receipt.prepared,'Local work changed; no overwrite');
 if(local!==receipt.prepared)git('merge','--ff-only',receipt.prepared);
 readGithubReceipt(input,state.runId,{prepared:receipt.prepared});
 // Owner pushes only the verified prepared commit to the PR branch. This
 // makes a repair trigger exactly one synchronize CI, not a raw source push
 // or a bot push whose PR event GitHub suppresses.
 assert.equal(remote('master'),input.base,'Master moved before final owner handoff');
 if(remote(releaseBranch)!==receipt.prepared)git('push','-u','origin','HEAD:refs/heads/'+releaseBranch);
 assert.equal(remote(releaseBranch),receipt.prepared,'Final PR branch moved');
 console.log('GitHub prepared and checked all outputs. Opening approved owner PR.');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-pr-'));
 try{
   const body=path.join(tmp,'body.md');
   fs.writeFileSync(body,'Approved selected tool: '+slug+'\n\nTrusted GitHub preparation: '+selected.url+'\nSource '+input.source+'\nPrepared '+receipt.prepared+'\nExact selected static, screenshot, browser, Story/AMP and SEO gates passed in preparation. Required PR CI and final exact live verification on the owner-selected Hosting provider still required.\n');
   execFileSync(process.execPath,['scripts/maya-release-ci.mjs','--slug='+slug,'--title=Upgrade '+slug+' using verified GitHub preparation','--body-file='+body,'--prepare-run-id='+state.runId,'--source-sha='+input.source,'--case-name='+name,'--handoff'],{stdio:'inherit',timeout:180000});
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
if(args.includes('--self-test')){
  assert.equal(titleFor('demo','a'.repeat(40)),'Maya prepare demo '+'a'.repeat(40));
  assert.equal(WORKFLOW_NAME,'Maya Prepare Release (Non-Deploying)');
  console.log('PASS GitHub handoff command contract');
}else main().catch(e=>{console.error('GITHUB_RELEASE_BLOCKED: '+e.message);process.exitCode=1;});
