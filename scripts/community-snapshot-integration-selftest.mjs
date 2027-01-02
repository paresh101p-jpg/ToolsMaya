
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'community-overlay-fixture-')),script=fileURLToPath(new URL('../cloudflare/community-worker/staging-sync-stats-snapshot.mjs',import.meta.url)),start=Date.parse('2027-01-01T00:00:00Z');
const write=(p,x)=>{const file=path.join(dir,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(x));};
const read=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'));
const fixtureToken=crypto.randomUUID()+crypto.randomUUID();
const names=['stats-snapshot','reviews-snapshot','suggestions-status','festival-nav'];
const fixtureLive='gw_10000000-0000-4000-8000-000000000001';
function fresh(t,views=10){write('assets/stats-snapshot.json',{schema:2,generatedAt:t,lastFullAt:t,watermark:new Date(t).toISOString(),stats:{alpha:views},ratings:{alpha:{sum:4,count:1}}});write('assets/reviews-snapshot.json',{generatedAt:t,reviews:{}});write('assets/suggestions-status.json',{generatedAt:t,live:{}});write('assets/festival-nav.json',{version:1,updatedAtMs:t,rotationIntervalSeconds:120,schedules:[]});}
function hosted(){for(const name of names)write('hosted/'+name+'.json',read('assets/'+name+'.json'));}
function run(now,mode='ok',extra={}){fs.writeFileSync(path.join(dir,'requests.ndjson'),'');const p=spawnSync(process.execPath,['--import',path.join(dir,'mock.mjs'),script],{cwd:dir,encoding:'utf8',env:{...process.env,MAYA_HOSTING_PROVIDER:'cloudflare-pages',FIRESTORE_SNAPSHOT_AUTH_REQUIRED:'true',FIRESTORE_SNAPSHOT_SERVICE_ACCOUNT_JSON:'',FIRESTORE_EXISTING_SERVICE_ACCOUNT_JSON:'',MAYA_COMMUNITY_SNAPSHOT_ENABLED:'true',MAYA_COMMUNITY_SNAPSHOT_SECRET:fixtureToken,FIXTURE_EXPORT_TOKEN:fixtureToken,COMMUNITY_STAGING_FIXTURE:'true',FIREBASE_API_KEY:'',FIXTURE_NOW:String(now),FIXTURE_MODE:mode,...extra}});assert.equal(p.status,0,p.stdout+'\n'+p.stderr);return fs.readFileSync(path.join(dir,'requests.ndjson'),'utf8').trim().split('\n').filter(Boolean);}
try{
 write('tools_catalog.json',{tools:[{slug:'alpha',name:'Alpha',status:'live'}]});
 write('gateway.json',{schema:1,generatedAt:start,stats:{alpha:3},ratings:{alpha:{sum:5,count:1}},reviews:{alpha:[{rating:5,name:'Public',comment:'Fixture',createdAt:new Date(start).toISOString()}]},live:{[fixtureLive]:{status:'live',toolUrl:'/?tool=alpha'}}});
 fs.writeFileSync(path.join(dir,'mock.mjs'),"\nimport assert from \"node:assert/strict\";\nimport fs from \"node:fs\";\nDate.now=()=>Number(process.env.FIXTURE_NOW);\nglobalThis.__communityFixtureNetwork=true;globalThis.fetch=async (url,opts={})=>{\n url=String(url);fs.appendFileSync(\"requests.ndjson\",url+\"\\n\");\n if(url===\"https://staging.invalid/api/community/snapshot\"){\n  assert.equal(opts.headers.Authorization,\"Bearer \"+process.env.FIXTURE_EXPORT_TOKEN);\n  return process.env.FIXTURE_MODE===\"outage\"?new Response(\"\",{status:503}):Response.json(JSON.parse(fs.readFileSync(\"gateway.json\",\"utf8\")));\n }\n if(url.startsWith(\"https://staging.invalid/assets/\")){\n  const file=\"hosted/\"+url.split(\"/\").at(-1);\n  return fs.existsSync(file)?Response.json(JSON.parse(fs.readFileSync(file,\"utf8\"))):new Response(\"\",{status:404});\n }\n throw Error(\"Unexpected Firestore or external network request: \"+url);\n};");
 fresh(start);write('scripts/.snapshot-state/state.json',{festival:{snapshot:read('assets/festival-nav.json'),attemptedAt:start}});
 const first=run(start);assert.equal(first.filter(x=>x.endsWith('/api/community/snapshot')).length,1);
 let s=read('assets/stats-snapshot.json');assert.equal(s.stats.alpha,13);assert.deepEqual(s.ratings.alpha,{sum:9,count:2});assert.equal(s.sources.firebase.stats.alpha,10);assert.ok(read('assets/suggestions-status.json').live[fixtureLive]);
 hosted();
 const repeat=run(start+1000);assert.equal(repeat.some(x=>x.endsWith('/api/community/snapshot')),false);assert.equal(read('assets/stats-snapshot.json').stats.alpha,13);
 // CI cache lost: recover verified public source components from hosted snapshots.
 fresh(start);write('scripts/.snapshot-state/state.json',{festival:{snapshot:read('assets/festival-nav.json'),attemptedAt:start+1500}});
 const recovery=run(start+1500);assert.equal(recovery.some(x=>x.endsWith('/api/community/snapshot')),false);assert.equal(read('assets/stats-snapshot.json').stats.alpha,13);
 // New Firebase-only total plus failed gateway refresh must retain previous overlay.
 const later=start+6*3600000+5000;fresh(later,11);write('scripts/.snapshot-state/state.json',{festival:{snapshot:read('assets/festival-nav.json'),attemptedAt:later}});
 const outage=run(later,'outage');assert.equal(outage.filter(x=>x.endsWith('/api/community/snapshot')).length,1);s=read('assets/stats-snapshot.json');assert.equal(s.stats.alpha,14);assert.equal(s.sources.firebase.stats.alpha,11);assert.ok(read('assets/suggestions-status.json').live[fixtureLive]);
 console.log('PASS real snapshot command: overlay first publication, cooldown, cache-loss recovery without double count, gateway outage retains prior contributions; no Firestore/network calls');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
