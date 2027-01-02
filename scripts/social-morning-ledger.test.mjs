import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {LEDGER_BRANCH,exactRemoteHead,verifiedLedgerHead,createMorningLedgerStore} from './social-morning-ledger.mjs';
const git=(cmd,args,cwd)=>{
 const r=spawnSync(cmd,args,{cwd,encoding:'utf8',timeout:20000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}});
 if(r.status!==0)throw Error('Local test git operation failed: '+args[0]);return r.stdout;
};
const fixture=()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'morning-ledger-')),remote=path.join(root,'remote.git'),local=path.join(root,'local');
 git('git',['init','--bare',remote],root);fs.mkdirSync(local);git('git',['init','--initial-branch='+LEDGER_BRANCH],local);
 git('git',['config','user.name','Offline fixture'],local);git('git',['config','user.email','fixture@example.invalid'],local);
 fs.writeFileSync(path.join(local,'state.json'),'{"version":2,"slots":{},"quarantine":{}}\n');
 git('git',['add','state.json'],local);git('git',['commit','-m','offline seed'],local);
 git('git',['remote','add','origin',remote],local);git('git',['push','-u','origin',LEDGER_BRANCH],local);
 return {root,remote,local,head:verifiedLedgerHead(git,local)};
};
test('real local bare remote normal-push CAS persists only state.json and reads back every commit',async()=>{
 const f=fixture();
 try {
  const calls=[],run=(c,a,d)=>{calls.push(a);return git(c,a,d)};
  const s=createMorningLedgerStore({ledgerDir:f.local,run,expectedHead:f.head});
  await s.save({version:2,slots:{first:{status:'reserved'}},quarantine:{}});
  s.assertCurrent();let first=verifiedLedgerHead(git,f.local);assert.notEqual(first,f.head);
  await s.save({version:2,slots:{first:{status:'reserved',receipt:{id:'1'}}},quarantine:{}});
  let second=verifiedLedgerHead(git,f.local);assert.notEqual(second,first);
  assert.equal(git('git',['rev-parse','HEAD^'],f.local).trim(),first);
  assert.equal(exactRemoteHead(git,f.local),second);
  assert.equal(calls.filter(a=>a[0]==='push').length,2);assert.ok(calls.filter(a=>a[0]==='push').every(a=>!a.some(x=>x.includes('force'))));
  assert.equal(git('git',['diff-tree','--no-commit-id','--name-only','-r','HEAD'],f.local).trim(),'state.json');
 }finally{fs.rmSync(f.root,{recursive:true,force:true});}
});
test('competing remote mutation and dirty ledger checkout fail before any new reservation/remote write',async()=>{
 const f=fixture();
 try{
  assert.throws(()=>createMorningLedgerStore({ledgerDir:f.local,run:git,expectedHead:'a'.repeat(40)}));
  const store=createMorningLedgerStore({ledgerDir:f.local,run:git,expectedHead:f.head});
  const other=path.join(f.root,'other');git('git',['clone','--branch',LEDGER_BRANCH,f.remote,other],f.root);
  git('git',['config','user.name','Offline competitor'],other);git('git',['config','user.email','other@example.invalid'],other);
  fs.writeFileSync(path.join(other,'state.json'),'{"version":2,"slots":{"other":{}},"quarantine":{}}\n');
  git('git',['add','state.json'],other);git('git',['commit','-m','competing fixture'],other);git('git',['push','origin',LEDGER_BRANCH],other);
  await assert.rejects(store.save({version:2,slots:{mine:{}},quarantine:{}}),/Ledger changed/);
  assert.equal(git('git',['rev-parse','HEAD'],f.local).trim(),f.head);
  assert.notEqual(exactRemoteHead(git,f.local),f.head);
 }finally{fs.rmSync(f.root,{recursive:true,force:true});}
});
