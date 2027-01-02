/** Scheduled morning images ONLY. No video or fallback; partials stay locked. */
import {createHash} from 'node:crypto';
import {plan} from './social-slot-engine.mjs';
import {fetchApprovedManifest,IMAGE_GENERATION} from './social-pages-manifest.mjs';
export const MORNING_CRONS=Object.freeze(['47 2 * * *','47 4 * * *']); // 08:17 and 10:17 IST
export const DESTINATIONS=Object.freeze(['igFeed','fbFeed','igStory','fbStory']);
const ID=/^\d+(?:_\d+)?$/;
export function morningWindow(now=new Date()){
 const t=new Date(+new Date(now)+330*60*1000);
 if(!Number.isFinite(+t))throw Error('Invalid IST clock');
 return {key:t.toISOString().slice(0,10)+':morning',eligible:t.getUTCHours()*60+t.getUTCMinutes()>=8*60+17&&t.getUTCHours()<12};
}
export function morningAuthorized(e,now=new Date()){
 return e.CI==='true'&&e.GITHUB_ACTIONS==='true'&&e.GITHUB_REPOSITORY==='paresh101p-jpg/ToolsMaya'&&e.GITHUB_EVENT_NAME==='schedule'&&e.GITHUB_ACTOR==='paresh101p-jpg'&&e.GITHUB_TRIGGERING_ACTOR==='paresh101p-jpg'&&
 e.GITHUB_REF==='refs/heads/master'&&e.GITHUB_RUN_ATTEMPT==='1'&&e.GITHUB_WORKFLOW_REF==='paresh101p-jpg/ToolsMaya/.github/workflows/maya-social-morning.yml@refs/heads/master'&&
 e.MAYA_SOCIAL_MORNING_ENABLED==='true'&&MORNING_CRONS.includes(e.MAYA_SOCIAL_CRON)&&
 /^[a-f0-9]{40}$/.test(e.GITHUB_SHA||'')&&e.MAYA_SOCIAL_MORNING_ENVIRONMENT==='maya-social-canary'&&
 e.MAYA_SOCIAL_IG_BUSINESS_VERIFIED==='true'&&e.MAYA_SOCIAL_SCOPES_VERIFIED==='true'&&morningWindow(now).eligible;
}
export function assertCompleteSlot(r,k){
 if(!r||r.slotKey!==k||r.status!=='complete'||!r.item?.slug||!r.operations)throw Error('Unreconciled prior social reservation: no posting');
 for(const d of DESTINATIONS){
  const p=r.operations[d+':publish'],v=r.operations[d+':verify'];
  if(p?.status!=='done'||!ID.test(String(p.value?.id||''))||v?.status!=='done'||v.value?.verified!==true||String(v.value.id)!==String(p.value.id))throw Error('Incomplete or mismatched destination receipt: no posting');
 }
 return true;
}
export function priorGate(ledger,slotKey){
 if(!ledger||ledger.version!==2||!ledger.slots||typeof ledger.slots!=='object'||Array.isArray(ledger.slots)||!ledger.quarantine||!/^\d{4}-\d{2}-\d{2}:morning$/.test(slotKey))throw Error('Invalid social ledger');
 for(const [k,r] of Object.entries(ledger.slots)){
  if(!/^\d{4}-\d{2}-\d{2}:(morning|evening)$/.test(k)||k.split(':')[0]>slotKey.split(':')[0])throw Error('Invalid or future social ledger slot');
  assertCompleteSlot(r,k);
 }
 return Object.hasOwn(ledger.slots,slotKey)?'already-complete':'available';
}
export async function prepareMorning({queue,ledger,catalog,slotKey,fetchManifest=fetchApprovedManifest}){
 const state=priorGate(ledger,slotKey);
 if(state==='already-complete')return {status:state};
 if(!Array.isArray(queue.queue)||!Array.isArray(queue.posted)||queue.queue.some(x=>x.metaCheckpoint))throw Error('Legacy queue unresolved; no posting');
 const m=await fetchManifest({catalog,prior:ledger.approvedImageCatalog||{}});
 if(m.generation!==IMAGE_GENERATION||m.approvedGeneration!==true||!Array.isArray(m.images)||!m.snapshot)throw Error('Approved image manifest unverified');
 const result=plan({queue,ledger,catalog,generation:IMAGE_GENERATION,slotKey,approvedImages:m.images});
 if(result.status==='empty')return {status:'empty'};
 if(result.status!=='planned'||result.record.item.type!=='image')throw Error('Morning image not verified; no posting');
 const image=m.images.find(x=>x.slug===result.record.item.slug);
 if(!image||image.sha256!==result.record.item.sha256)throw Error('Selected exact image identity not verified');
 return {status:'planned',generation:IMAGE_GENERATION,approvedImages:m.images,snapshot:m.snapshot,record:result.record,image};
}
export function morningPlanDigest(selection,ledgerHead){
 if(selection.status!=='planned'||!/^[a-f0-9]{40}$/.test(ledgerHead||''))throw Error('Invalid morning selection or ledger head');
 return createHash('sha256').update(JSON.stringify([selection.record.slotKey,ledgerHead,selection.record.item,selection.image.original,selection.snapshot])).digest('hex');
}
