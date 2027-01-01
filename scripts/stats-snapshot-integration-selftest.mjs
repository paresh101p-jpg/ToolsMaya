import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {generateKeyPairSync} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('./sync_stats_snapshot.mjs',import.meta.url));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'maya-snapshot-fixture-'));
const start=Date.parse('2026-12-31T00:00:00Z'),six=6*3600000;
try{
  fs.mkdirSync(path.join(dir,'assets'));
  fs.writeFileSync(path.join(dir,'tools_catalog.json'),JSON.stringify({tools:[{slug:'alpha',name:'Alpha'},{slug:'beta',name:'Beta'}]}));
  const write=(name,value)=>fs.writeFileSync(path.join(dir,'assets',name+'.json'),JSON.stringify(value));
  const read=name=>JSON.parse(fs.readFileSync(path.join(dir,'assets',name+'.json'),'utf8'));
  const mock=path.join(dir,'mock.mjs');
  fs.writeFileSync(mock,`
import assert from 'node:assert/strict';
import fs from 'node:fs';
const now=Number(process.env.FIXTURE_NOW), mode=process.env.FIXTURE_MODE;
Date.now=()=>now;
const readTime=new Date(now).toISOString();
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}});
const doc=(slug,fields)=>({document:{name:'projects/toolsmaya-web-46cb8/databases/(default)/documents/x/'+slug,fields:{slug:{stringValue:slug},updatedAt:{timestampValue:readTime},...fields}},readTime});
const views=(s,n)=>doc(s,{views:{integerValue:String(n)}});
globalThis.fetch=async (raw,opts={})=>{
  const url=String(raw);
  if(url.startsWith('https://toolsmaya.com/')||url.startsWith('https://toolsmaya-web-46cb8.web.app/'))return json({},404);
  if(url==='https://oauth2.googleapis.com/token'){
    assert.ok(mode==='oauth-success'||mode==='oauth-error');
    const assertion=opts.body.get('assertion');
    assert.equal(assertion.split('.').length,3);
    if(mode==='oauth-error')return json({},403);
    return json({access_token:'fixture-only-token'});
  }
  if(mode==='oauth-success'){
    assert.equal(opts.headers.Authorization,'Bearer fixture-only-token');
    assert.ok(!url.includes('?key='));
  }
  assert.notEqual(mode,'oauth-error','OAuth error must not make any Firestore request');
  if(!url.includes('firestore.googleapis.com/')||!url.includes(':runQuery'))throw Error('Unexpected fixture network '+url);
  const q=JSON.parse(opts.body);
  fs.appendFileSync('queries.ndjson',JSON.stringify(q)+'\\n');
  assert.notEqual(mode,'cooldown','Cooldown made Firestore request');
  assert.notEqual(mode,'auth-required','Authentication-required made Firestore request');
  const coll=q.structuredQuery.from[0].collectionId;
  if(q.structuredQuery.limit===1){assert.equal(coll,'tool_stats');return json([views('alpha',10)]);}
  assert.equal(q.readTime,readTime);
  if(mode==='failure'&&coll==='tool_rating_stats')return json({},429);
  if(mode==='bootstrap'){
    assert.equal(q.structuredQuery.where,undefined);
    return json(coll==='tool_stats'?[views('alpha',11),views('beta',20)]:[doc('alpha',{ratingSum:{integerValue:'6'},ratingCount:{integerValue:'2'}})]);
  }
  assert.ok(q.structuredQuery.where.fieldFilter.field.fieldPath==='updatedAt');
  assert.equal(q.structuredQuery.orderBy[0].field.fieldPath,'updatedAt');
  assert.equal(q.structuredQuery.orderBy[1].field.fieldPath,'__name__');
  return json(coll==='tool_stats'?[views('alpha',12)]:[]);
};
`);
  const run=(mode,now,extra={})=>{
    // Keep unrelated community fixture fresh and avoid any real network.
    write('reviews-snapshot',{generatedAt:now,reviews:{}});
    write('suggestions-status',{generatedAt:now,live:{}});
    fs.writeFileSync(path.join(dir,'queries.ndjson'),'');
    const p=spawnSync(process.execPath,['--import',mock,script],{cwd:dir,env:{...process.env,FIRESTORE_SNAPSHOT_SERVICE_ACCOUNT_JSON:'',FIRESTORE_SNAPSHOT_AUTH_REQUIRED:'false',FIXTURE_NOW:String(now),FIXTURE_MODE:mode,...extra},encoding:'utf8'});
    assert.equal(p.status,0,p.stderr+'\n'+p.stdout);
    return fs.readFileSync(path.join(dir,'queries.ndjson'),'utf8').split('\n').filter(Boolean).map(JSON.parse);
  };
  write('stats-snapshot',{generatedAt:start-six-1000,stats:{alpha:10,beta:20},ratings:{alpha:{sum:6,count:2}}});
  assert.equal(run('bootstrap',start).length,3);
  const first=read('stats-snapshot');assert.equal(first.schema,2);assert.equal(first.stats.alpha,11);
  assert.equal(run('delta',start+six+1000).length,3);
  const second=read('stats-snapshot');assert.deepEqual(second.stats,{alpha:12,beta:20});
  assert.equal(second.lastFullAt,first.lastFullAt);
  assert.equal(run('failure',start+2*six+2000).length,3);
  assert.deepEqual(read('stats-snapshot'),second);
  assert.equal(run('cooldown',start+2*six+3000).length,0);
  assert.deepEqual(read('stats-snapshot'),second);
  assert.equal(run('auth-required',start+3*six+4000,{FIRESTORE_SNAPSHOT_AUTH_REQUIRED:'true'}).length,0);
  assert.deepEqual(read('stats-snapshot'),second);
  const key=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({type:'pkcs8',format:'pem'});
  const account=JSON.stringify({project_id:'toolsmaya-web-46cb8',client_email:'fixture@example.invalid',private_key:key});
  const auth={FIRESTORE_SNAPSHOT_SERVICE_ACCOUNT_JSON:account,FIRESTORE_SNAPSHOT_AUTH_REQUIRED:'true'};
  assert.equal(run('oauth-error',start+4*six+5000,auth).length,0);
  assert.deepEqual(read('stats-snapshot'),second);
  assert.equal(run('oauth-success',start+5*six+6000,auth).length,3);
  assert.equal(read('stats-snapshot').generatedAt,start+5*six+6000);
  console.log('PASS actual snapshot command with mocked bootstrap, delta, pinned server time, 429, durable cooldown and OAuth success/denial and auth-required no-public-fallback');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
