/** Dedicated morning ledger normal-push CAS. No force/update API, no secret logging. */
import fs from 'node:fs';
import path from 'node:path';
export const LEDGER_BRANCH='social-publish-ledger-v2';
const REF='refs/heads/'+LEDGER_BRANCH, SHA=/^[0-9a-f]{40}$/;
export function exactRemoteHead(run,root){
 const raw=run('git',['ls-remote','--exit-code','origin',REF],root).trim();
 const parts=raw.split(/\s+/);
 if(parts.length!==2||!SHA.test(parts[0])||parts[1]!==REF)throw Error('Remote social ledger head unavailable or ambiguous');
 return parts[0];
}
export function verifiedLedgerHead(run,root){
 if(run('git',['branch','--show-current'],root).trim()!==LEDGER_BRANCH)throw Error('Wrong dedicated ledger branch');
 const local=run('git',['rev-parse','HEAD'],root).trim();
 if(!SHA.test(local)||run('git',['status','--porcelain'],root).trim()!==''||exactRemoteHead(run,root)!==local)throw Error('Ledger changed or checkout not clean; no publication');
 return local;
}
export function createMorningLedgerStore({ledgerDir,run,expectedHead}){
 const root=fs.realpathSync(ledgerDir),state=path.join(root,'state.json');
 if(!fs.lstatSync(state).isFile())throw Error('Dedicated ledger state is not a regular file');
 let prior=verifiedLedgerHead(run,root);
 if(prior!==expectedHead)throw Error('Ledger differs from verified guard head');
 function assertCurrent(){
  if(verifiedLedgerHead(run,root)!==prior)throw Error('Ledger advanced unexpectedly; no publication');
 }
 return {assertCurrent,async save(value){
  assertCurrent();
  const tmp=path.join(root,'.state-tmp');
  fs.writeFileSync(tmp,JSON.stringify(value,null,2)+'\n',{mode:0o600});fs.renameSync(tmp,state);
  run('git',['add','--','state.json'],root);
  const diff=run('git',['diff','--cached','--name-only'],root).trim();
  if(diff===''){assertCurrent();return;}
  if(diff!=='state.json')throw Error('Ledger commit scope mismatch');
  run('git',['-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com','commit','-m','chore: persist morning social receipt [skip ci]'],root);
  const next=run('git',['rev-parse','HEAD'],root).trim();
  if(!SHA.test(next)||run('git',['rev-parse','HEAD^'],root).trim()!==prior||run('git',['status','--porcelain'],root).trim()!=='')throw Error('Ledger commit ancestry invalid');
  if(exactRemoteHead(run,root)!==prior)throw Error('Ledger remote changed before normal push');
  run('git',['push','--porcelain','origin','HEAD:'+REF],root);
  if(exactRemoteHead(run,root)!==next)throw Error('Ledger push not independently verified');
  prior=next;
 }};
}
