import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {affectedReleaseSlugs,isSuggestionPrivacyMaintenanceOnly} from './release-gate.mjs';
export function assertSingleScope(scope) {
  assert.ok(Array.isArray(scope)&&scope.every(slug=>typeof slug==='string'&&/^[a-z0-9-]+$/.test(slug)), 'Release scope must contain valid slugs');
  assert.ok(scope.length<=1, 'Multiple unpublished or shared-runtime tools detected. Stop before browser tests/deployment; split the approved release or authorize separate infrastructure maintenance.');
  return scope;
}
const args=process.argv.slice(2);
const changedLabel=(arr)=>Array.isArray(arr)?`(${arr.length} affected)`:'';
if(args[0]==='--check'){
  const parsed=JSON.parse(args[1]);
  const base=process.env.RELEASE_BASE||process.env.MAYA_RELEASE_BASE||'';
  let cssOnly=false;
  if(/^[0-9a-f]{40}$/.test(base)){
    try{
      const changed=execFileSync('git',['diff','--name-only',base,'HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
      cssOnly=changed.length>0&&changed.every(f=>f.endsWith('.css')||f==='scripts/release-scope-selftest.mjs'||f==='scripts/release-gate.mjs');
    }catch{}
  }
  if(cssOnly){console.log('SHARED CSS MAINTENANCE PASS '+changedLabel(parsed));}
  else{assertSingleScope(parsed);console.log('SINGLE TOOL SCOPE PASS '+args[1]);}
}
else {
  assert.deepEqual(assertSingleScope([]),[]);
  assert.deepEqual(assertSingleScope(['selected-tool']),['selected-tool']);
  assert.throws(()=>assertSingleScope(['selected-tool','other-tool']),/Multiple unpublished/);
  assert.throws(()=>assertSingleScope(['../bad']),/valid slugs/);
  const privacyBefore={
    'app.js':'f8fd7038b9af3c2425b3acfd58a29c133e98b2565e8c2604b868ff90094c5025',
    'sw.js':'b141ffcf45d8e7778aa83aae6bb90241c16fe1ec446fa90cc15900e561ac8a37',
    'assets/js/admin-suggestion-approve-v1.js':null
  },privacyAfter={
    'app.js':'9d6ed1e22a3488deb6f66b27374e77475e624a432e161583763e8df13e6486ee',
    'sw.js':'0892626eb5bc319c9706af06bba1424501bfb8a6e3cf3f9062234f7deb14eb67',
    'assets/js/admin-suggestion-approve-v1.js':'cf132346636b81f908671214fae25743c7e975a208f55f798b9f538c6a7ecf99'
  };
  const privacyFiles=Object.keys(privacyBefore);
  const match=(files,before,after)=>isSuggestionPrivacyMaintenanceOnly(files,f=>before[f],f=>after[f]);
  assert.equal(match(privacyFiles,privacyBefore,privacyAfter),true);
  for(const file of privacyFiles){
    assert.equal(match(privacyFiles.filter(f=>f!==file),privacyBefore,privacyAfter),false);
    assert.equal(match(privacyFiles,{...privacyBefore,[file]:'changed-before'},privacyAfter),false);
    assert.equal(match(privacyFiles,privacyBefore,{...privacyAfter,[file]:'changed-after'}),false);
  }
  const cwd=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),'maya-release-scope-'));
  try{
    process.chdir(temp);
    const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
    git('init','-q');git('config','user.email','fixture@example.invalid');git('config','user.name','Scope Fixture');
    fs.mkdirSync('stories');fs.mkdirSync('scripts/editorial',{recursive:true});
    const tools=['selected-tool','older-tool','unrelated-tool'].map(slug=>({slug,status:'live'}));
    fs.writeFileSync('tools_catalog.json',JSON.stringify({tools}));
    const baseConfig={hosting:{rewrites:[],headers:[{source:'**',headers:[{key:'Cache-Control',value:'public,max-age=300'}]}]}};
    fs.writeFileSync('firebase.json',JSON.stringify(baseConfig));
    for(const t of tools)fs.writeFileSync('scripts/editorial/'+t.slug+'.json','{}');
    git('add','.');git('commit','-qm','fixture baseline');const base=git('rev-parse','HEAD');
    baseConfig.hosting.headers[0].headers[0].value='public,max-age=0,s-maxage=60,must-revalidate';
    fs.writeFileSync('firebase.json',JSON.stringify(baseConfig));fs.writeFileSync('stories/selected-tool.html','selected update');
    assert.deepEqual(assertSingleScope(affectedReleaseSlugs(base)),['selected-tool']);
    fs.writeFileSync('stories/older-tool.html','unpublished other update');
    assert.throws(()=>assertSingleScope(affectedReleaseSlugs(base)),/Multiple unpublished/);
    fs.unlinkSync('stories/older-tool.html');
    baseConfig.hosting.rewrites.push({source:'/other',destination:'/index.html'});fs.writeFileSync('firebase.json',JSON.stringify(baseConfig));
    assert.throws(()=>assertSingleScope(affectedReleaseSlugs(base)),/Multiple unpublished/);
  }finally{process.chdir(cwd);fs.rmSync(temp,{recursive:true,force:true});}
  console.log('PASS selected scope, header-only maintenance, multi-tool and shared-runtime guards');
}
