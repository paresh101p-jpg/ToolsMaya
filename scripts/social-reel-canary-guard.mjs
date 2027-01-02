/** Exact one-off owner-approved Jan 2 evening reel; no schedule, no replay. */
import { plan } from './social-slot-engine.mjs';
import { IMAGE_GENERATION } from './social-pages-manifest.mjs';
import { verifyLegacyPaused } from './social-canary-guard.mjs';
export {verifyLegacyPaused};
export const REEL_SLOT='2027-01-02:evening', REEL_CONFIRM='PUBLISH_URL_ENCODER_REEL_ONCE';
// Explicitly dormant until a separate reviewed exact media SHA patch.
export const PINNED_REEL_SHA256=null;
export const SOURCE=Object.freeze({type:'reel',slug:'url-encoder',file:'Woman_demonstrates_URL_encoder_tool_215c0404.mp4',url:'https://files.catbox.moe/8wx158.mp4'});
export function reelWindow(now=new Date()){
 const t=new Date(+new Date(now)+330*60*1000);
 return Number.isFinite(+t)&&t.toISOString().slice(0,10)==='2027-01-02'&&t.getUTCHours()*60+t.getUTCMinutes()>=18*60+17&&t.getUTCHours()<23;
}
export function reelAuthorized(e,now=new Date()){
 return e.CI==='true'&&e.GITHUB_ACTIONS==='true'&&e.GITHUB_REPOSITORY==='paresh101p-jpg/ToolsMaya'&&e.GITHUB_ACTOR==='paresh101p-jpg'&&
 e.GITHUB_TRIGGERING_ACTOR==='paresh101p-jpg'&&e.GITHUB_EVENT_NAME==='workflow_dispatch'&&e.GITHUB_REF==='refs/heads/master'&&e.GITHUB_RUN_ATTEMPT==='1'&&
 e.GITHUB_WORKFLOW_REF==='paresh101p-jpg/ToolsMaya/.github/workflows/maya-social-v2-reel-canary.yml@refs/heads/master'&&
 e.MAYA_SOCIAL_CANARY_CONFIRMATION===REEL_CONFIRM&&/^[a-f0-9]{40}$/.test(e.MAYA_SOCIAL_CANARY_EXPECTED_SHA||'')&&e.MAYA_SOCIAL_CANARY_EXPECTED_SHA===e.GITHUB_SHA&&
 e.MAYA_SOCIAL_CANARY_ENVIRONMENT==='maya-social-canary'&&e.MAYA_SOCIAL_IG_BUSINESS_VERIFIED==='true'&&e.MAYA_SOCIAL_SCOPES_VERIFIED==='true'&&reelWindow(now);
}
export function prepareReel({queue,ledger,catalog}){
 if(!ledger||ledger.version!==2||!ledger.slots||Object.hasOwn(ledger.slots,REEL_SLOT))throw Error('Evening slot already reserved or ledger invalid; do not replay');
 const prior=ledger.slots['2027-01-02:morning'];
 if(!prior||prior.item?.slug!=='image-compressor'||prior.status!=='complete')throw Error('Morning image not reconciled; do not publish');
 for(const slot of Object.values(ledger.slots)){
   if(slot.status!=='complete'||['igFeed','fbFeed','igStory','fbStory'].some(d=>slot.operations?.[d+':publish']?.status!=='done'||slot.operations?.[d+':verify']?.status!=='done'||slot.operations[d+':verify'].value?.verified!==true))throw Error('Prior slot receipt incomplete; no publication');
 }
 if(queue.queue.filter(x=>Object.entries(SOURCE).every(([k,v])=>x[k]===v)).length!==1)throw Error('Pinned existing reel identity not verified');
 const result=plan({queue,ledger,catalog,generation:IMAGE_GENERATION,slotKey:REEL_SLOT,approvedImages:[]});
 if(result.status!=='planned'||!Object.entries(SOURCE).every(([k,v])=>result.record.item[k]===v))throw Error('Exact first eligible reel unavailable; no fallback or alternate publication');
 return {generation:IMAGE_GENERATION,approvedImages:[],snapshot:null,slotKey:REEL_SLOT,record:result.record};
}
