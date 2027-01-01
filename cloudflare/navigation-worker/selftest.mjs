import assert from 'node:assert/strict';
import worker,{validateConfig,webpDimensions,verifyOwner,projectCalendar} from './worker.mjs';
const origin='https://toolsmaya.com',project='toolsmaya-web-46cb8',keyId='demo';
const now=Date.now(),sec=Math.floor(now/1000);
const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk={...await crypto.subtle.exportKey('jwk',keys.publicKey),kid:keyId,kty:'RSA',alg:'RS256',use:'sig'};
const oldFetch=globalThis.fetch; let keyFetches=0;
globalThis.fetch=async u=>{assert.equal(u,'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');keyFetches++;return new Response(JSON.stringify({keys:[jwk]}),{headers:{'cache-control':'public,max-age=300'}});};
const b64=x=>Buffer.from(typeof x==='object'?JSON.stringify(x):x).toString('base64url');
async function token(patch={},head={}){
 const header=b64({alg:'RS256',kid:keyId,...head}),payload=b64({iss:'https://securetoken.google.com/'+project,aud:project,sub:'owner-uid',user_id:'owner-uid',email:'paresh10p@gmail.com',email_verified:true,iat:sec,auth_time:sec,exp:sec+3600,firebase:{sign_in_provider:'google.com'},...patch});
 const data=header+'.'+payload,signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(data));
 return data+'.'+Buffer.from(signature).toString('base64url');
}
const good=await token();
assert.equal(await verifyOwner(good),'owner-uid');
for(const bad of [{email:'wrong@example.test'},{email_verified:false},{aud:'wrong'},{iss:'wrong'},{exp:sec-1},{sub:''},{user_id:'wrong'},{iat:sec+300},{firebase:{sign_in_provider:'anonymous'}}])await assert.rejects(verifyOwner(await token(bad)),/owner authorization/);
await assert.rejects(verifyOwner(await token({}, {alg:'none'})),/owner authorization/);
await assert.rejects(verifyOwner(good.slice(0,-10)+'aaaaaaaaaa'),/owner authorization/);
assert.equal(keyFetches,1,'JWKS cached');
const store=new Map();let writes=0,reads=0;
const env={NAVIGATION_KV:{
 async get(k){reads++;return store.get(k)?.value??null;},
 async getWithMetadata(k,opts){reads++;const v=store.get(k);if(!v)return {value:null,metadata:null};return {value:opts.type==='stream'?new ReadableStream({start(c){c.enqueue(new Uint8Array(v.value));c.close();}}):v.value,metadata:v.metadata};},
 async put(k,value,{metadata}={}){writes++;store.set(k,{value:typeof value==='string'?value:Uint8Array.from(value).buffer,metadata});}
}};
const req=(path,method='GET',body,headers={})=>worker.fetch(new Request(origin+path,{method,body,headers}),env);
const put=(path,body,h={})=>req(path,'PUT',body,{Origin:origin,Authorization:'Bearer '+good,'Content-Type':'application/json',...h});
const cfg={version:1,updatedAtMs:now,festival:{version:1,updatedAtMs:now,rotationIntervalSeconds:120,schedules:[{id:'demo_1',festivalId:'diwali',startMs:now-1000,endMs:now+10000,enabled:true,effectStyle:'DIYA_LANTERNS',palette:['#CC3300']}]},media:null};
validateConfig(cfg);
assert.equal((await req('/api/navigation-config')).status,404);
assert.equal((await req('/assets/festival-nav.json')).status,404);
assert.equal((await req('/api/navigation-config','PUT',JSON.stringify(cfg),{'Content-Type':'application/json'})).status,400);
assert.equal((await put('/api/navigation-config',JSON.stringify(cfg),{Authorization:'Bearer invalid'})).status,403);
assert.equal((await put('/api/navigation-config',JSON.stringify(cfg),{Origin:'https://wrong.example'})).status,400);
assert.equal((await put('/api/navigation-config',JSON.stringify(cfg))).status,412);
assert.equal(writes,0);
const bytes=Buffer.from('UklGRmAAAABXRUJQVlA4IFQAAADQBACdASpgAGAAPm02mUmkIyKhIOgAgA2JaQB2AAAO7Kr5e4095N9OnTp06dOm+AD+8JtD//6gz/yDP/IM/VS//q7E+FDtu0rFpRlAxMIAAAAAAAA=','base64');
assert.deepEqual(webpDimensions(bytes),{width:96,height:96});
assert.throws(()=>webpDimensions(Buffer.from('<svg onload="alert(1)">')),/WebP/);
const sha=Buffer.from(await crypto.subtle.digest('SHA-256',bytes)).toString('hex'),path=role=>'/api/navigation-media/demo/'+sha.slice(0,32)+'/'+role+'.webp';
const badUpload=await put(path('walk'),Buffer.from('<svg>'),{'Content-Type':'image/webp'});assert.equal(badUpload.status,400);
assert.equal((await put(path('walk').replace(sha.slice(0,32),'0'.repeat(32)),bytes,{'Content-Type':'image/webp'})).status,400);
assert.equal((await put(path('walk'),bytes,{'Content-Type':'image/svg+xml'})).status,400);
for(const role of ['walk','wave']){
 const r=await put(path(role),bytes,{'Content-Type':'image/webp'});assert.equal(r.status,201);const m=await r.json();assert.equal(m.sha256,sha);assert.equal(m.width,96);
}
assert.equal(writes,2);
assert.equal((await put(path('walk'),bytes,{'Content-Type':'image/webp'})).status,200);assert.equal(writes,2);
const get=await req(path('walk'));assert.equal(get.status,200);assert.match(get.headers.get('cache-control'),/immutable/);assert.deepEqual(Buffer.from(await get.arrayBuffer()),bytes);
const clip=role=>({url:path(role),sha256:sha,mime:'image/webp',bytes:bytes.length,width:96,height:96,durationMs:1000,facing:'right'});
cfg.media={version:1,updatedAtMs:now,defaultCharacter:'demo',characters:{demo:{label:'Demo',clips:{walk:clip('walk'),wave:clip('wave')}}},presets:{diwali:{characterId:'demo',actions:['walk','wave'],pace:'festive'}}};
validateConfig(cfg);
for(const mut of [c=>c.media.characters.demo.clips.walk.url='https://evil.example/x.webp',c=>c.media.characters.demo.clips.walk.bytes=2000001,c=>c.media.presets.diwali.actions=['fall1'],c=>c.festival.schedules[0].endMs=1,c=>c.festival.schedules.push(c.festival.schedules[0]),c=>c.media.characters.demo.clips.walk.width=2000]){
 const c=structuredClone(cfg);mut(c);assert.throws(()=>validateConfig(c));
}
const invalid=structuredClone(cfg);invalid.media.characters.demo.clips.walk.width=97;assert.equal((await put('/api/navigation-config',JSON.stringify(invalid),{'If-None-Match':'*'})).status,400);assert.equal(writes,2);
const result=await put('/api/navigation-config',JSON.stringify(cfg),{'If-None-Match':'*'});assert.equal(result.status,200);const receipt=await result.json();assert.ok(receipt.accepted&&receipt.etag);assert.equal(writes,3);
const published=await req('/api/navigation-config');assert.equal(published.status,200);assert.equal(published.headers.get('etag'),receipt.etag);const config=await published.json();assert.equal(config.media.characters.demo.clips.walk.sha256,sha);assert.equal(config.festival.updatedAtMs,receipt.updatedAtMs);
assert.equal((await req('/api/navigation-config','GET',undefined,{'If-None-Match':receipt.etag})).status,304);
assert.equal((await put('/api/navigation-config',JSON.stringify(cfg),{'If-Match':'"stale"'})).status,412);
assert.equal((await put('/api/navigation-config',JSON.stringify(cfg),{'If-Match':receipt.etag})).status,429);
assert.equal(writes,3,'No duplicate write, failed auth, stale or rapid mutation');
// Private raw owner read, one-time legacy migration and deterministic v1
// projection. The same KV key retains exact prior media and manual entries.
const ownerHeaders={Origin:origin,Authorization:'Bearer '+good};
const rawBefore=store.get('navigation-config-v1').value,readBefore=reads;
assert.equal((await req('/api/navigation-config','POST')).status,400);
assert.equal((await req('/api/navigation-config','POST',undefined,{Origin:origin,Authorization:'Bearer invalid'})).status,403);
assert.equal(reads,readBefore,'Unauthenticated owner POST never reads KV');
const ownerRead=await req('/api/navigation-config','POST',undefined,ownerHeaders);assert.equal(ownerRead.status,200);
assert.match(ownerRead.headers.get('cache-control'),/no-store/);
const migration=await ownerRead.json();assert.equal(migration.mode,'legacy');assert.equal(migration.revision,receipt.etag);
assert.equal(migration.details.length,118);assert.deepEqual(migration.draft.overrides,config.festival.schedules);assert.deepEqual(migration.draft.media,config.media);
assert.deepEqual(migration.published,config);assert.equal(store.get('navigation-config-v1').value,rawBefore);assert.equal(writes,3);
// Simulate a different owner update: the stale raw ETag can never overwrite.
assert.equal((await put('/api/navigation-config',JSON.stringify(migration.draft),{'If-Match':'"stale"'})).status,412);
const oldNow=Date.now;Date.now=()=>now+2000;
try{
 const activation=await put('/api/navigation-config',JSON.stringify(migration.draft),{'If-Match':migration.revision});assert.equal(activation.status,200,await activation.clone().text());const activated=await activation.json();assert.equal(writes,4);
 const stored=JSON.parse(store.get('navigation-config-v1').value);assert.equal(stored.version,2);assert.deepEqual(stored.media,config.media,'exact latest published media retained including timestamp');
 assert.deepEqual(stored.overrides,config.festival.schedules);
 const rb=reads,wb=writes,app=await req('/api/navigation-config');assert.equal(app.status,200);const appTag=app.headers.get('etag'),appBytes=await app.text();const publicApp=JSON.parse(appBytes);
 assert.equal(reads,rb+1);assert.equal(writes,wb);assert.equal(publicApp.version,1);assert.deepEqual(Object.keys(publicApp).sort(),['festival','media','updatedAtMs','version']);assert.deepEqual(publicApp.media,config.media);
 assert.ok(publicApp.festival.schedules.length<=128);assert.equal(new Set(publicApp.festival.schedules.map(x=>x.festivalId)).size,publicApp.festival.schedules.length);
 assert.equal(publicApp.festival.schedules.find(s=>s.festivalId==='diwali').id,'demo_1');assert.notEqual(appTag,activated.etag,'public projection and private raw revision distinct');
 const cond=await req('/api/navigation-config','GET',undefined,{'If-None-Match':appTag});assert.equal(cond.status,304);assert.equal(reads,rb+2);assert.equal(writes,wb);
 const unchanged=await put('/api/navigation-config',JSON.stringify({...stored,updatedAtMs:Date.now()}),{'If-Match':activated.etag});assert.equal(unchanged.status,200);assert.equal((await unchanged.json()).unchanged,true);assert.equal(writes,wb);
 assert.equal((await put('/api/navigation-config',JSON.stringify(cfg),{'If-Match':activated.etag})).status,409,'legacy UI cannot overwrite active automatic calendar');
 const oldPublic=await req('/api/navigation-config','POST',undefined,ownerHeaders);assert.equal((await oldPublic.json()).revision,activated.etag);
 // Expiry moves a manual override back to audited recurrence with stable timestamp.
 Date.now=()=>now+11000;
 const rolled=await req('/api/navigation-config','GET',undefined,{'If-None-Match':appTag});assert.equal(rolled.status,200);const rolledTag=rolled.headers.get('etag'),rolledValue=await rolled.json();assert.notEqual(rolledTag,appTag);assert.notEqual(rolledValue.festival.schedules.find(s=>s.festivalId==='diwali').id,'demo_1');assert.ok(rolledValue.updatedAtMs>=publicApp.updatedAtMs);assert.equal(writes,wb);
 Date.now=()=>now+12000;assert.equal((await req('/api/navigation-config','GET',undefined,{'If-None-Match':rolledTag})).status,304);
 const newDraft={...stored,updatedAtMs:Date.now(),disabledFestivalIds:['diwali']};
 const off=await put('/api/navigation-config',JSON.stringify(newDraft),{'If-Match':activated.etag});assert.equal(off.status,200);const offR=await off.json();assert.equal(writes,wb+1);assert.ok(!(await (await req('/api/navigation-config')).json()).festival.schedules.some(x=>x.festivalId==='diwali'));
 assert.equal((await put('/api/navigation-config',JSON.stringify(stored),{'If-Match':activated.etag})).status,412);assert.equal(writes,wb+1);
 // 118 catalog IDs + at most ten explicit new IDs, never silently truncate.
 const extra=Array.from({length:11},(_,i)=>({id:'extra_'+i,festivalId:'extra_'+i,startMs:Date.now()+86400000,endMs:Date.now()+172800000,enabled:true}));
 assert.equal((await put('/api/navigation-config',JSON.stringify({...newDraft,overrides:extra,updatedAtMs:Date.now()}),{'If-Match':offR.etag})).status,400);
 const base={...stored,updatedAtMs:Date.parse('2027-01-01T00:00:00Z'),overrides:[],media:null,disabledFestivalIds:[]};
 const at=s=>Date.parse(s+'T12:00:00+05:30'),project=(d,when)=>projectCalendar(d,at(when),{includeDetails:true});
 const jan=project(base,'2027-01-01');assert.equal(jan.details.length,118);assert.equal(jan.value.festival.schedules.length,118);
 assert.ok(Buffer.byteLength(JSON.stringify(jan.value))<192*1024);assert.equal(jan.details.find(x=>x.id==='ugadi_gudi').automatic.eventStart,'2027-04-07');
 assert.equal(jan.details.find(x=>x.id==='loy_krathong').automatic.eventStart,'2027-11-13');
 const feb=project(base,'2027-02-20');assert.ok(!feb.value.festival.schedules.some(x=>x.festivalId==='super_bowl'),'TBA after prior event expires');
 const y28=project(base,'2028-01-01');assert.equal(y28.details.find(x=>x.id==='new_year_2027').automatic.year,2028);assert.match(y28.details.find(x=>x.id==='new_year_2027').automatic.schedule.customBadgeText,/2028/);
 assert.equal(y28.details.find(x=>x.id==='kwanzaa').automatic.year,2027,'cross-year current occurrence first');
 const later=project(base,'2029-01-02');assert.equal(later.details.find(x=>x.id==='thanksgiving').automatic.eventStart,'2029-11-22');assert.equal(later.details.find(x=>x.id==='diwali').automatic,null);assert.ok(!later.value.festival.schedules.some(x=>x.festivalId==='super_bowl'));
 const same=projectCalendar(base,at('2027-01-02')+1000),same2=projectCalendar(base,at('2027-01-02')+2000);assert.deepEqual(same.value,same2.value);
 const ten=projectCalendar({...base,overrides:extra.slice(0,10)},now);assert.ok(ten.value.festival.schedules.length<=128);
 console.log('PASS automatic calendar: 118 source IDs, one KV GET/no writes, exact v1 App shape, separate raw CAS, owner POST protection, legacy/media-preserving migration, expiry/304/monotonic dates, OFF, TBA, 2029 safe rules and 128 limit');
}finally{Date.now=oldNow;}
globalThis.fetch=oldFetch;
console.log('PASS isolated worker owner JWT RS256 and claims, private origin, immutable WebP upload/dimensions/hash, no duplicate writes, validated combined config, KV stale/rate guards, ETag 304 and no Firebase calls; KV reads '+reads+', writes '+writes+' (synthetic only)');
