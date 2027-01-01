import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';import {generateKeyPairSync} from 'node:crypto';import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('./sync_stats_snapshot.mjs',import.meta.url)),dir=fs.mkdtempSync(path.join(os.tmpdir(),'maya-pages-festival-')),start=Date.parse('2027-01-01T00:00:00Z'),six=21600000;
try{
 fs.mkdirSync(path.join(dir,'assets'));fs.writeFileSync(path.join(dir,'tools_catalog.json'),JSON.stringify({tools:[{slug:'alpha',name:'Alpha'}]}));
 const write=(n,v)=>fs.writeFileSync(path.join(dir,'assets',n+'.json'),JSON.stringify(v)),read=n=>JSON.parse(fs.readFileSync(path.join(dir,'assets',n+'.json'),'utf8'));
 const key=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({type:'pkcs8',format:'pem'}),service=JSON.stringify({project_id:'toolsmaya-web-46cb8',client_email:'fixture@example.invalid',private_key:key});
 write('festival-nav',{version:1,rotationIntervalSeconds:120,updatedAtMs:start-1000,schedules:[]});
 const mock=path.join(dir,'mock.mjs');fs.writeFileSync(mock,`
import assert from 'node:assert/strict';import fs from 'node:fs';const now=Number(process.env.FIXTURE_NOW),mode=process.env.FIXTURE_MODE;Date.now=()=>now;
const json=(v,status=200)=>new Response(JSON.stringify(v),{status});
globalThis.fetch=async(raw,opts={})=>{const url=String(raw);fs.appendFileSync('calls.ndjson',JSON.stringify(url)+'\\n');if(url.startsWith('https://toolsmaya.com/'))return json({},404);assert.ok(!url.includes('.web.app/'));
if(url==='https://oauth2.googleapis.com/token')return json({access_token:'fixture-only'});
assert.equal(opts.headers.Authorization,'Bearer fixture-only');
if(mode==='probe'){assert.ok(url.endsWith(':runQuery'));assert.equal(JSON.parse(opts.body).structuredQuery.limit,1);return json([{readTime:new Date(now).toISOString()}]);}
assert.ok(url.endsWith('/app_config/festival_nav'));if(mode==='failure')return json({},429);
const payload={version:1,rotationIntervalSeconds:120,updatedAtMs:now,schedules:[]};if(mode==='malformed')payload.privateField='must not publish';return json({fields:{payloadJson:{stringValue:JSON.stringify(payload)}}});};
`);
 const run=(mode,now,auth=service,args=[],fallback='',expectedStatus=0)=>{write('stats-snapshot',{generatedAt:now,stats:{alpha:1},ratings:{}});write('reviews-snapshot',{generatedAt:now,reviews:{}});write('suggestions-status',{generatedAt:now,live:{}});fs.writeFileSync(path.join(dir,'calls.ndjson'),'');const p=spawnSync(process.execPath,['--import',mock,script,...args],{cwd:dir,env:{...process.env,MAYA_HOSTING_PROVIDER:'cloudflare-pages',FIRESTORE_SNAPSHOT_AUTH_REQUIRED:'true',FIRESTORE_SNAPSHOT_SERVICE_ACCOUNT_JSON:auth,FIRESTORE_EXISTING_SERVICE_ACCOUNT_JSON:fallback,FIXTURE_NOW:String(now),FIXTURE_MODE:mode},encoding:'utf8'});assert.equal(p.status,expectedStatus,p.stderr+p.stdout);return fs.readFileSync(path.join(dir,'calls.ndjson'),'utf8').split('\n').filter(Boolean).map(JSON.parse);};
 const count=c=>c.filter(u=>u.startsWith('https://firestore.googleapis.com/')).length;
 assert.equal(count(run('success',start)),1);const good=read('festival-nav');assert.equal(good.updatedAtMs,start);assert.equal(run('success',start+1000).length,0);assert.equal(count(run('failure',start+six+1000)),1);assert.deepEqual(read('festival-nav'),good);assert.equal(run('failure',start+six+2000).length,0);assert.equal(count(run('malformed',start+2*six+2000)),1);assert.deepEqual(read('festival-nav'),good);assert.equal(count(run('success',start+3*six+3000,'')),0);assert.equal(count(run('probe',start+4*six,service,['--auth-check-only'])),1);assert.deepEqual(read('festival-nav'),good);assert.equal(count(run('probe',start+4*six+1000,'',['--auth-check-only'],service)),1);
 assert.equal(count(run('probe',start+4*six+2000,'not-json',['--auth-check-only'],service,1)),0);
 console.log('PASS one authenticated festival document, cooldown, retention and bootstrap probe with dedicated or verified existing service-account credential');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
