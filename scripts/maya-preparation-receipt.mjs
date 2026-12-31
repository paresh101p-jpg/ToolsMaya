// Before creating an owner PR, verify a real trusted-master GitHub run and
// exact prepared-commit receipt. Never forge a local preflight receipt.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {REPO,WORKFLOW_NAME,selectRun,verifyReceipt,assertPrepared,git} from './maya-prepared-contract.mjs';
const gh=(...args)=>execFileSync('gh',[...args,'-R',REPO],{encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024}).trim();
export function readGithubReceipt(input,runId,{prepared=null}={}){
 assert.match(String(runId),/^\d+$/);
 const info=JSON.parse(gh('run','view',String(runId),'--json','databaseId,headSha,headBranch,event,status,conclusion,workflowName,displayTitle,url,jobs'));
 assert.equal(info.workflowName,WORKFLOW_NAME);
 assert.equal(selectRun([info],input)?.databaseId,Number(runId),'Run is not exact trusted master request');
 assert.equal(info.status,'completed');assert.equal(info.conclusion,'success');
 const publish=info.jobs?.find(j=>j.name==='Publish prepared branch');
 assert.ok(publish?.conclusion==='success'&&publish.steps?.some(s=>s.name==='Verify prepared commit and update only exact source branch'&&s.conclusion==='success'),'Trusted branch publication job not passed');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-prepared-receipt-'));
 try{
   gh('run','download',String(runId),'--name','maya-prepared-receipt','--dir',tmp);
   const file=path.join(tmp,'receipt.json');
   assert.ok(fs.lstatSync(file).isFile()&&!fs.lstatSync(file).isSymbolicLink()&&fs.statSync(file).size<32000,'Invalid receipt file');
   const receipt=verifyReceipt(JSON.parse(fs.readFileSync(file,'utf8')),input,runId);
   if(prepared){
     assert.equal(receipt.prepared,prepared,'Exact prepared head moved');
     assertPrepared(input,prepared);
     assert.equal(git('rev-parse','HEAD'),prepared);
   }
   return receipt;
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
}
