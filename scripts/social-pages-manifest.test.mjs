import test from 'node:test';
import assert from 'node:assert/strict';
import { parseApprovedManifest, approvedImageUrl, fetchApprovedManifest, prepareSlotInventory, IMAGE_ORIGIN, MANIFEST_URL, IMAGE_GENERATION } from './social-pages-manifest.mjs';
import { plan } from './social-slot-engine.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const mk=(slug,n)=>({slug,displayTitle:'Tool '+slug,toolUrl:'https://toolsmaya.com/tools/'+slug,
 variants:Object.fromEntries([['original_3x4',1080,1440],['feed_4x5',1080,1350],['story_9x16',1080,1920]].map(([k,width,height],i)=>{
  const sha256=(n*10+i).toString(16).padStart(12,'0')+'a'.repeat(52);
  return [k,{path:'media/maya/'+slug+'/'+k+'-'+sha256.slice(0,12)+'.jpg',sha256,width,height,bytes:10001+i,mime:'image/jpeg'}];
 }))});
const catalog=new Map(['age-calculator','unit-converter','word-counter'].map(s=>[s,{name:s,description:'Tool',features:[]}]));
const raw={schemaVersion:1,batch:'reviewed-test',entries:[mk('age-calculator',1),mk('unit-converter',2)]};
const parse=(r=raw,prior={})=>parseApprovedManifest(r,catalog,prior,{});
test('exact 3:4 original and independently hashed 4:5 feed/9:16 Story on dedicated Pages host',()=>{
 const m=parse();
 assert.equal(m.generation,IMAGE_GENERATION);assert.equal(m.approvedGeneration,true);assert.equal(m.images.length,2);
 for(const x of m.images){assert.ok(x.approved);assert.ok(x.url.startsWith(IMAGE_ORIGIN));assert.equal(x.feed.width,1080);assert.equal(x.feed.height,1350);assert.equal(x.story.height,1920);assert.notEqual(x.feedSha256,x.storySha256);}
 assert.throws(()=>parseApprovedManifest(raw,catalog),/rollback/); // real pinned baseline enforced by default
});
test('reject unknown slug, duplicates, path traversal, foreign origin, wrong hashes/ratios/MIME and invalid bytes',()=>{
 const cases=[
  r=>{r.schemaVersion=2},r=>{r.entries[0].slug='unknown'},r=>{r.entries.push(clone(r.entries[0]))},
  r=>{r.entries[0].toolUrl='https://evil.invalid/tools/age-calculator'},r=>{r.entries[0].variants.feed_4x5.path='../x.jpg'},
  r=>{r.entries[0].variants.story_9x16.path='https://evil.invalid/a.jpg'},r=>{r.entries[0].variants.feed_4x5.sha256='a'.repeat(64)},
  r=>{r.entries[0].variants.feed_4x5.height=1440},r=>{r.entries[0].variants.story_9x16.mime='text/html'},
  r=>{r.entries[0].variants.story_9x16.bytes=9*1024*1024},r=>{r.entries[0].variants.story_9x16.bytes=-1},
  r=>{const a=r.entries[0].variants.feed_4x5,b=r.entries[1].variants.feed_4x5;b.sha256=a.sha256;b.path=b.path.replace(/[0-9a-f]{12}\.jpg$/,a.sha256.slice(0,12)+'.jpg')},
  r=>{r.entries[0].variants.original_3x4.path+='?query=1'},
 ];
 for(const mutate of cases){const r=clone(raw);mutate(r);assert.throws(()=>parse(r));}
 for(const url of [IMAGE_ORIGIN+'/media/maya/age-calculator/../age-calculator/feed_4x5-00000000000a.jpg',IMAGE_ORIGIN+'/media/maya/age-calculator/feed_4x5-00000000000a.jpg?x=1','https://files.catbox.moe/a.jpg',IMAGE_ORIGIN+'@evil.invalid/media/maya/age-calculator/feed_4x5-00000000000a.jpg'])assert.equal(approvedImageUrl(url),null);
});
test('append-only manifest: same approved batch accepts new item, rejects replacement or rollback',()=>{
 const prior=parse().snapshot;
 const grown=clone(raw);grown.batch='new-batch';grown.entries.unshift(mk('word-counter',3));assert.equal(parse(grown,prior).images.length,3);
 const removed=clone(grown);removed.entries.pop();assert.throws(()=>parse(removed,prior),/rollback/);
 const replaced=clone(raw);replaced.entries[0]=mk('age-calculator',8);assert.throws(()=>parse(replaced,prior),/rollback/);
});
test('append/reorder never resets used slug or reservation; morning picks approved image, evening true exhaustion only',()=>{
 const m=parse();const ledger={version:2,slots:{},approvedImageCatalog:m.snapshot};
 const q={queue:[],posted:[]};const f={queue:q,ledger,catalog,generation:m.generation,approvedImages:m.images,slotKey:'2027-01-02:morning'};
 const a=plan(f);ledger.slots[f.slotKey]=a.record;
 const grown=clone(raw);grown.entries.unshift(mk('word-counter',3));grown.batch='changed';const next=parse(grown,m.snapshot);
 f.approvedImages=next.images;
 f.slotKey='2027-01-03:morning';const b=plan(f);assert.notEqual(a.record.item.slug,b.record.item.slug);ledger.slots[f.slotKey]=b.record;
 f.slotKey='2027-01-03:evening';const c=plan(f);assert.equal(c.reason,'reels exhausted');ledger.slots[f.slotKey]=c.record;
 assert.equal(new Set([a,b,c].map(x=>x.record.item.slug)).size,3);
 f.slotKey='2027-01-04:morning';assert.equal(plan(f).status,'empty');
 f.slotKey='2027-01-04:evening';q.queue=[{type:'reel',url:'https://files.catbox.moe/reel.mp4',file:'old.mp4',slug:'unknown'}];
 assert.equal(plan(f).status,'blocked');
});
test('network, status, MIME, partial body and invalid JSON are errors, never empty inventory',async()=>{
 const options=[];
 const response=(status,mime,body,len)=>({ok:status===200,status,headers:new Headers({'content-type':mime,'content-length':String(len)}),body:(async function*(){yield Buffer.from(body);})()});
 for(const r of [response(503,'application/json','{}',2),response(200,'text/html','<html>',6),response(200,'application/json','{}',8),response(200,'application/json','{',1),response(200,'application/json','{}',3*1024*1024)])
  await assert.rejects(fetchApprovedManifest({catalog,fetchImpl:async(url,o)=>{assert.equal(url,MANIFEST_URL);assert.equal(o.redirect,'error');options.push(o);return r}}));
 await assert.rejects(fetchApprovedManifest({catalog,fetchImpl:async()=>{throw Error('offline')}}));
 assert.equal(options.length,5);
});

test('evening Reel, existing reservation and unresolved inventory avoid manifest network; failed new image lookup leaves ledger unchanged',async()=>{
 const m=parse();const ledger={version:2,slots:{},approvedImageCatalog:m.snapshot};
 const q={queue:[{type:'reel',url:'https://files.catbox.moe/reel.mp4',file:'r.mp4',slug:'age-calculator'}],posted:[]};
 const f={queue:q,ledger,catalog,slotKey:'2027-01-01:evening',planFn:plan};let calls=0;
 const fetchManifest=async()=>{calls++;throw Error('temporary manifest outage');};
 const a=await prepareSlotInventory({...f,fetchManifest});assert.equal(calls,0);assert.equal(a.approvedImages.length,0);
 q.queue[0].slug='unknown';await prepareSlotInventory({...f,fetchManifest});assert.equal(calls,0);
 f.slotKey='2027-01-02:morning';const prev=clone(ledger);
 await assert.rejects(prepareSlotInventory({...f,fetchManifest}),/temporary/);assert.equal(calls,1);assert.deepEqual(clone(ledger),prev);
 const imageSlot=plan({...f,approvedImages:m.images,generation:m.generation});ledger.slots[f.slotKey]=imageSlot.record;
 await prepareSlotInventory({...f,fetchManifest});assert.equal(calls,1);
 f.slotKey='2027-01-03:morning';const grown=clone(raw);grown.entries.push(mk('word-counter',3));
 const b=await prepareSlotInventory({...f,fetchManifest:async({prior})=>parse(grown,prior)});assert.equal(b.approvedImages.length,3);
});
