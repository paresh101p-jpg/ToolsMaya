
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {generateKeyPairSync,createSign} from 'node:crypto';
const require=createRequire(path.join(process.env.COMMUNITY_EMULATOR_DIR||process.cwd(),'package.json'));
const {Miniflare,Response,convertV4MiniflareOptions}=require('miniflare'),{build}=require('esbuild');
const bundle=await build({entryPoints:[fileURLToPath(new URL('./worker.mjs',import.meta.url))],bundle:true,format:'esm',platform:'browser',target:'es2022',write:false});
const store=fs.mkdtempSync(path.join(os.tmpdir(),'community-worker-emulator-'));
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),kid:'local-emulator-fixture',alg:'RS256',use:'sig'};
const secret=crypto.randomUUID()+crypto.randomUUID(),challengeFixture=crypto.randomUUID();
const used=new Set();let intercepted=0,catalogFetches=0;
const catalog=JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../tools_catalog_lite.json',import.meta.url)),'utf8')),future='isolated-future-tool-fixture';
const outboundService=async request=>{
 intercepted++;
 if(request.url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
  const p=await request.json();assert.equal(p.secret,challengeFixture);const [action,id]=p.response.split(':');
  if(!id||used.has(id))return Response.json({success:false,'error-codes':['timeout-or-duplicate']});
  used.add(id);return Response.json({success:true,hostname:'staging.invalid',action});
 }
 if(request.url==='https://staging.invalid/tools_catalog_lite.json'){catalogFetches++;return Response.json({...catalog,tools:[...catalog.tools,{slug:future,status:'live'}]});}
 if(request.url==='https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')return Response.json({keys:[jwk]},{headers:{'cache-control':'max-age=300'}});
 throw Error('Unexpected outbound request blocked: '+request.url);
};
const opts={workers:[{name:'community-local-only',modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-12-31',bindings:{COMMUNITY_MODE:'staging',COMMUNITY_ORIGIN:'https://staging.invalid',COMMUNITY_SESSION_SECRET:secret,COMMUNITY_SNAPSHOT_SECRET:secret,TURNSTILE_SECRET:challengeFixture},durableObjects:{COMMUNITY_STATE:{className:'CommunityState',useSQLite:true}},outboundService}],resourcePersistencePath:store,telemetry:{enabled:false}};
let mf=new Miniflare(convertV4MiniflareOptions(opts));
const request=(p,data,headers={},method=data?'POST':'GET')=>mf.dispatchFetch('https://staging.invalid/api/community/'+p,{method,headers:{origin:'https://staging.invalid','content-type':'application/json','cf-connecting-ip':'192.0.2.1',...headers},...(data?{body:JSON.stringify(data)}:{})});
const jwt=(email='paresh10p@gmail.com')=>{const now=Math.floor(Date.now()/1000),enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),body=enc({alg:'RS256',kid:jwk.kid})+'.'+enc({iss:'https://securetoken.google.com/toolsmaya-web-46cb8',aud:'toolsmaya-web-46cb8',email,email_verified:true,sub:'fixture-owner',user_id:'fixture-owner',iat:now,auth_time:now,exp:now+1800,firebase:{sign_in_provider:'google.com'}});return body+'.'+createSign('RSA-SHA256').update(body).sign(privateKey).toString('base64url');};
try{
 await mf.ready;
 const challenge='community-session:'+crypto.randomUUID();
 const session=await request('session',{challenge});assert.equal(session.status,200,await session.clone().text());
 const cookie=session.headers.get('set-cookie').split(';')[0];
 assert.match(session.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict/);
 assert.equal((await request('session',{challenge})).status,403);
 const slug=catalog.tools[0].slug,other=catalog.tools[1].slug;
 const event={event:crypto.randomUUID(),kind:'view',slug};
 const duplicates=await Promise.all(Array.from({length:8},()=>request('event',{event,challenge:''},{cookie})));
 assert.equal(duplicates.filter(r=>r.status===201).length,1);
 assert.equal(duplicates.filter(r=>r.status===200).length,7);
 assert.equal((await request('event',{event:{...event,event:crypto.randomUUID()},challenge:''},{cookie})).status,429);
 const futureEvent={event:crypto.randomUUID(),kind:'view',slug:future};assert.equal((await request('event',{event:futureEvent,challenge:''},{cookie})).status,201);
 assert.equal((await request('event',{event:{event:crypto.randomUUID(),kind:'view',slug:'noncatalog-fixture'},challenge:''},{cookie})).status,400);assert.equal(catalogFetches,1);
 const review={event:crypto.randomUUID(),kind:'rating',slug,rating:4,name:'test@example.invalid',comment:'good'};
 assert.equal((await request('event',{event:review,challenge:'community-rating:'+crypto.randomUUID()},{cookie})).status,201);
 const suggestion={event:crypto.randomUUID(),kind:'suggestion',toolName:'Fixture',type:'this',email:'private@example.invalid',message:'private fixture'};
 assert.equal((await request('event',{event:suggestion,challenge:'community-suggestion:'+crypto.randomUUID()},{cookie})).status,201);
 assert.equal((await request('owner/pending',null,{authorization:'Bearer '+jwt('wrong@example.invalid')})).status,403);
 assert.equal((await request('owner/pending',null,{authorization:'Bearer '+jwt()})).status,200);
 const inbox=await(await request('owner/pending',null,{authorization:'Bearer '+jwt()})).json();assert.equal(inbox.pending[0].type,'update');
 assert.equal((await request('owner/decide',{id:suggestion.event,slug,status:'live'},{authorization:'Bearer '+jwt()})).status,200);
 const exportHeaders={authorization:'Bearer '+secret};let snap=await(await request('snapshot',null,exportHeaders)).json();
 assert.equal(snap.stats[slug],1);assert.equal(snap.ratings[slug].count,1);assert.ok(!JSON.stringify(snap).includes('private@example.invalid'));
 assert.equal(snap.live['gw_'+suggestion.event].status,'live');
 await mf.dispose();
 mf=new Miniflare(convertV4MiniflareOptions(opts));await mf.ready;
 snap=await(await request('snapshot',null,exportHeaders)).json();assert.equal(snap.stats[slug],1);assert.equal(snap.stats[future],1);
 assert.equal((await request('event',{event,challenge:''},{cookie})).status,200);
 assert.equal((await request('event',{event:{event:crypto.randomUUID(),kind:'view',slug:other},challenge:''},{cookie})).status,201);
 assert.equal((await request('snapshot')).status,403);
 console.log(JSON.stringify({provider:'local Cloudflare workerd/Miniflare',actualSQLiteDO:true,concurrentRetryCount:8,oneAccepted:true,persistedAcrossRestart:true,actualRS256OwnerVerification:true,catalogRefreshAndPersistence:true,catalogRefreshRequests:catalogFetches,syntheticSiteverifyAndJWKSIntercepts:intercepted,productionNetworkCalls:0,productionWrites:0,pass:true}));
}finally{await mf.dispose();fs.rmSync(store,{recursive:true,force:true});}
