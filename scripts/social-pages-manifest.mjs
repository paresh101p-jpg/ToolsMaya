/** Strict reader for owner-approved cumulative public social image manifest. */
import { createHash } from 'node:crypto';
export const IMAGE_ORIGIN='https://toolsmaya-social-media.pages.dev';
export const MANIFEST_URL=IMAGE_ORIGIN+'/manifest.json';
export const IMAGE_GENERATION='maya-pages-approved-v1';
const MAX_MANIFEST=2*1024*1024;
const VARIANTS=Object.freeze({original_3x4:[1080,1440],feed_4x5:[1080,1350],story_9x16:[1080,1920]});
const sha=x=>createHash('sha256').update(x).digest('hex');
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const isSlug=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)&&x.length<=150;
const isHash=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
// Parallel arrays keep public integrity digests clearly separate from tool names.
const initialSlugs=[
  "image-compressor",
  "qr-code-generator",
  "strong-password-generator",
  "color-palette-generator",
  "recipe-scaler-unit-converter",
  "wedding-budget-calculator",
  "age-calculator",
  "net-worth-calculator",
  "world-time-converter",
  "us-freelance-invoice-generator",
  "mortgage-calculator",
  "gpa-grade-calculator",
  "unit-converter",
  "pdf-merger",
  "word-counter",
  "image-resizer",
  "trip-fuel-cost-calculator",
  "room-area-square-footage-calculator"
];
const initialDigests=[
  "8743a3eb0fa1e046296af61c325a28e1b9e56201cb5595123354a486fd84a352",
  "6c75e05d17db804431aa51996c62e13fe97c5c679771165e9e02d2a4c66600dd",
  "6c6212332e184b73b6bc4d3ebc932071c06a8786fa5c14128f37f58d53e152cf",
  "56657f5d799f934e72d9b417371d248c3f3861194c55ef05db3b1157016feeb3",
  "8a2610eea1fba7509fcad1fd1fcf6e200c658681d61341f4bb987a7163881d93",
  "e3e66291f7f471babf1845794dffba5de3c6b4e8cb05d25aea03d9cabefed66e",
  "1dfe794309719ad2c3fdf030571d7e5bfb3f98a5a09a455c4307a49a658ec195",
  "299ae44eca83f1a964ede70632c5a7b708356de32f24895eaa99e727c2e2ebb1",
  "2b76d1e863543cb933bd11cffa379a719d0def5bc5c43f8fb65b11b65140f26b",
  "8fa1d20e8338a7ae5fc5d408e187b7d5535b33751cf28a52b2900763487deb34",
  "d41f020e28984cd118b4e159b28df186279c2990f7f30051bbb803cf7ea59991",
  "4a05af75725d9a2dc3ab63b683e5f1c84d60c7dacc7d4dfad3886b4ea3cbd9ee",
  "5558c1963d6276fb8b0e5472ce3959e9ca170357d34509c4f9c2caa5fc1db8cb",
  "a3f887db4766b90ed55006a6a50e295ff009ed8097760b164abd018dc6198481",
  "cae75cdd89f68d606b410b5f516829755d501e81da6735ad8f11e9f91cb310de",
  "90cee2d065e4f707c0bbc3cb82856a412bc4df3d6ef7d847936a072846cba979",
  "7119f7ff28bd726992ab0cda877b83237a819dd664678bb185733720fb7344ea",
  "0868cb23d45126fe7557378d4ed6957b2e957383699b8b1c609b63c9b2ec9b1a"
];
const initial=Object.fromEntries(initialSlugs.map((slug,i)=>[slug,initialDigests[i]]));
export function approvedImageUrl(url){
 try{
  const u=new URL(url);
  return url===u.href&&u.origin===IMAGE_ORIGIN&&!u.search&&!u.hash&&!u.username&&!u.password&&/^\/media\/maya\/[a-z0-9]+(?:-[a-z0-9]+)*\/(?:original_3x4|feed_4x5|story_9x16)-[0-9a-f]{12}\.jpg$/.test(u.pathname)?u.href:null;
 }catch{return null;}
}
export function parseApprovedManifest(raw,catalog,prior={},baseline=initial){
 if(!isObject(raw)||raw.schemaVersion!==1||typeof raw.batch!=='string'||!raw.batch.trim()||raw.batch.length>120||
    !Array.isArray(raw.entries)||raw.entries.length<1||raw.entries.length>2000||!(catalog instanceof Map)||!isObject(prior)||!isObject(baseline))
  throw Error('Approved image manifest shape invalid; retry/review, never mark exhausted');
 const entries=[],snapshot=Object.create(null),hashes=new Set(),paths=new Set();
 for(const e of raw.entries){
  if(!isObject(e)||!isSlug(e.slug)||!catalog.has(e.slug)||Object.hasOwn(snapshot,e.slug)||e.toolUrl!=='https://toolsmaya.com/tools/'+e.slug||
   typeof e.displayTitle!=='string'||!e.displayTitle.trim()||e.displayTitle.length>180||!isObject(e.variants)||Object.keys(e.variants).length!==3)
   throw Error('Duplicate/unknown/malformed approved tool entry; review manifest');
  const variants={};
  for(const [key,[width,height]] of Object.entries(VARIANTS)){
   const a=e.variants[key],expectedPath=a&&'media/maya/'+e.slug+'/'+key+'-'+String(a.sha256).slice(0,12)+'.jpg';
   if(!isObject(a)||!isHash(a.sha256)||a.path!==expectedPath||!approvedImageUrl(IMAGE_ORIGIN+'/'+a.path)||a.width!==width||a.height!==height||
      a.mime!=='image/jpeg'||!Number.isInteger(a.bytes)||a.bytes<1000||a.bytes>8*1024*1024||hashes.has(a.sha256)||paths.has(a.path))
     throw Error('Approved image variant integrity metadata invalid; review manifest');
   hashes.add(a.sha256);paths.add(a.path);variants[key]={...a,url:IMAGE_ORIGIN+'/'+a.path,format:'jpeg'};
  }
  const o=variants.original_3x4,p=variants.feed_4x5,s=variants.story_9x16;
  const identity=sha(JSON.stringify([e.slug,...Object.keys(VARIANTS).flatMap(k=>{const a=variants[k];return [a.path,a.sha256,a.width,a.height,a.bytes,a.mime]})]));
  snapshot[e.slug]=identity;
  entries.push({type:'image',approved:true,generation:IMAGE_GENERATION,slug:e.slug,url:o.url,file:o.path,feedUrl:p.url,storyUrl:s.url,
    sha256:o.sha256,feedSha256:p.sha256,storySha256:s.sha256,original:o,feed:p,story:s});
 }
 for(const expected of [baseline,prior])for(const [slug,hash] of Object.entries(expected)){
  if(!isSlug(slug)||!isHash(hash)||snapshot[slug]!==hash)
   throw Error('Approved image manifest rollback/replacement detected; retain ledger and investigate');
 }
 return {generation:IMAGE_GENERATION,approvedGeneration:true,images:entries,snapshot};
}
export async function fetchApprovedManifest({catalog,prior={},fetchImpl=fetch}){
 const r=await fetchImpl(MANIFEST_URL,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{Accept:'application/json','Accept-Encoding':'identity'}});
 if(!r.ok)throw Error('Approved image manifest unavailable (HTTP '+r.status+'); retry/review, not exhausted');
 if(!/^application\/json(?:\s*;|$)/i.test(r.headers.get('content-type')||''))throw Error('Approved image manifest MIME invalid');
 const len=Number(r.headers.get('content-length')||0);
 if(!Number.isFinite(len)||len<0||len>MAX_MANIFEST)throw Error('Approved image manifest size invalid');
 const chunks=[];let n=0;
 for await(const c of r.body){n+=c.length;if(n>MAX_MANIFEST)throw Error('Approved image manifest size invalid');chunks.push(c);}
 if(!n||(len&&(!r.headers.get('content-encoding')||r.headers.get('content-encoding')==='identity')&&len!==n))throw Error('Approved image manifest partial response');
 let raw;try{raw=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw Error('Approved image manifest invalid JSON');}
 return parseApprovedManifest(raw,catalog,prior);
}

/** A new image slot needs the manifest; a real Reel or pinned retry doesn't. */
export async function prepareSlotInventory({queue,ledger,catalog,slotKey,planFn,fetchManifest=fetchApprovedManifest}){
 const generation=IMAGE_GENERATION;
 const probe=planFn({queue,ledger,catalog,generation,slotKey,approvedImages:[]});
 if(probe.status!=='empty')return {generation,approvedImages:[],snapshot:null};
 const manifest=await fetchManifest({catalog,prior:ledger.approvedImageCatalog||{}});
 if(manifest.generation!==generation||manifest.approvedGeneration!==true||!Array.isArray(manifest.images)||!isObject(manifest.snapshot))
   throw Error('Approved manifest reader returned invalid result');
 return {generation,approvedImages:manifest.images,snapshot:manifest.snapshot};
}
