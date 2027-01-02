/** One owner-authorized, single-day Image Compressor canary. No default action. */
import { plan } from './social-slot-engine.mjs';
import { fetchApprovedManifest, IMAGE_GENERATION } from './social-pages-manifest.mjs';
export const CANARY_DATE='2027-01-02';
export const CANARY_SLUG='image-compressor';
export const CANARY_SLOT=CANARY_DATE+':morning';
export const CANARY_CONFIRM='PUBLISH_IMAGE_COMPRESSOR_ONCE';
const pinned=Object.freeze(["edc46e053f098809032512a22cc6b2c8e9944718a7f877e8866e8054e78fba93","d89348977825518009badfd553bf69f87d5fa2971013a23299d8e6550503aaa1","1cda8bcb7dae21023f470f2bc934886101211d3c04834ef29c58332cbae5e57e"]);
const LEGACY_ID=456345302;
const REPO='paresh101p-jpg/ToolsMaya';
export function canaryWindow(now=new Date()){
 const t=new Date(+new Date(now)+330*60*1000);
 return Number.isFinite(+t)&&t.toISOString().slice(0,10)===CANARY_DATE&&t.getUTCHours()*60+t.getUTCMinutes()>=17*60+24&&t.getUTCHours()<23;
}
export function canaryAuthorized(e,now=new Date()){
 return e.CI==='true'&&e.GITHUB_ACTIONS==='true'&&e.GITHUB_REPOSITORY===REPO&&e.GITHUB_ACTOR==='paresh101p-jpg'&&
 e.GITHUB_TRIGGERING_ACTOR==='paresh101p-jpg'&&e.GITHUB_EVENT_NAME==='workflow_dispatch'&&e.GITHUB_REF==='refs/heads/master'&&e.GITHUB_RUN_ATTEMPT==='1'&&
 e.GITHUB_WORKFLOW_REF===REPO+'/.github/workflows/maya-social-v2-canary.yml@refs/heads/master'&&e.MAYA_SOCIAL_CANARY_CONFIRMATION===CANARY_CONFIRM&&
 /^[a-f0-9]{40}$/.test(e.MAYA_SOCIAL_CANARY_EXPECTED_SHA||'')&&e.MAYA_SOCIAL_CANARY_EXPECTED_SHA===e.GITHUB_SHA&&
 e.MAYA_SOCIAL_CANARY_ENVIRONMENT==='maya-social-canary'&&e.MAYA_SOCIAL_IG_BUSINESS_VERIFIED==='true'&&
 e.MAYA_SOCIAL_SCOPES_VERIFIED==='true'&&canaryWindow(now);
}
export async function verifyLegacyPaused({fetchImpl=fetch,credential}){
 if(typeof credential!=='string'||!credential.trim())throw Error('Missing GitHub workflow-state read credential');
 const base='https://api.github.com/repos/'+REPO+'/actions/workflows/'+LEGACY_ID;
 const get=async suffix=>{
  let j;try{const r=await fetchImpl(base+suffix,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+credential,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();j=await r.json();}catch{throw Error('Cannot verify legacy workflow state; no publication');}
  return j;
 };
 const w=await get('');
 if(w.id!==LEGACY_ID||w.path!=='.github/workflows/daily-insta-fb.yml'||w.state!=='disabled_manually')throw Error('Legacy publisher not manually paused; no publication');
 for(const status of ['queued','in_progress','waiting','requested','pending']){
  const r=await get('/runs?status='+status+'&per_page=1');
  if(r.total_count!==0||!Array.isArray(r.workflow_runs)||r.workflow_runs.length)throw Error('Legacy publisher has unfinished or unverified runs; no publication');
 }
 return true;
}
export async function prepareCanary({queue,ledger,catalog,fetchManifest=fetchApprovedManifest}){
 if(!ledger||ledger.version!==2||!ledger.slots||Object.hasOwn(ledger.slots,CANARY_SLOT))throw Error('Canary slot already reserved or ledger invalid; do not replay');
 const m=await fetchManifest({catalog,prior:ledger.approvedImageCatalog||{}});
 const image=m.images.find(x=>x.slug===CANARY_SLUG);
 if(!image||image.generation!==IMAGE_GENERATION||!m.approvedGeneration||[image.sha256,image.feedSha256,image.storySha256].some((x,i)=>x!==pinned[i]))
  throw Error('Approved canary exact immutable hashes not verified');
 const result=plan({queue,ledger,catalog,generation:IMAGE_GENERATION,slotKey:CANARY_SLOT,approvedImages:[image]});
 if(result.status!=='planned'||result.record.item.slug!==CANARY_SLUG||result.record.item.type!=='image')throw Error('Canary source already used or unavailable; do not replace/replay');
 return {generation:IMAGE_GENERATION,approvedImages:[image],snapshot:m.snapshot,slotKey:CANARY_SLOT,record:result.record};
}
