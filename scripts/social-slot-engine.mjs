/**
 * ToolsMaya v2 social candidate. Deterministic planner and resumable, fail-closed
 * coordinator. Dependency injected store/API/validator. No credentials/network
 * by default. This is a local staging candidate, not a deployed workflow.
 */
import { createHash } from 'node:crypto';
import { approvedImageUrl } from './social-pages-manifest.mjs';
export const CRONS = Object.freeze({
  '47 2 * * *':'morning', '47 4 * * *':'morning',
  '47 12 * * *':'evening', '47 14 * * *':'evening'
}); // 08:17/10:17 IST, 18:17/20:17 IST
const sha = x => createHash('sha256').update(String(x)).digest('hex');
const clone = x => JSON.parse(JSON.stringify(x));
export const MEDIA_HOST = 'files.catbox.moe';
export function publicMediaUrl(raw) {
  const approvedImage=approvedImageUrl(raw);
  if(approvedImage)return approvedImage;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && u.hostname === MEDIA_HOST &&
      u.port === '' && !u.username && !u.password && !u.search && !u.hash &&
      /^\/[a-z0-9]+\.mp4$/i.test(u.pathname) ? u.href : null;
  } catch { return null; }
}
export function slotAt(now, requestedSlot) {
  const dt = new Date(now);
  if (!Number.isFinite(+dt) || !['morning','evening'].includes(requestedSlot)) throw Error('invalid schedule slot');
  const local = new Date(+dt + 330*60*1000);
  const hour = local.getUTCHours(), minute = local.getUTCMinutes();
  const eligible = requestedSlot==='morning' ?
    hour*60+minute >= 8*60 && hour < 12 :
    hour*60+minute >= 18*60 && hour < 23;
  return { key:local.toISOString().slice(0,10)+':'+requestedSlot, eligible, slot:requestedSlot };
}
export function itemKind(x) {
  if (x.type==='reel' || /\.mp4$/i.test(x.url || x.file || '')) return 'reel';
  return 'image';
}
function assetIdentity(item) { return [item.url,item.file,item.sha256,item.feedUrl,item.storyUrl,item.feedSha256,item.storySha256].filter(Boolean).map(String); }
function usedAssets(queue, ledger) {
  const used = new Set((queue.posted||[]).flatMap(assetIdentity));
  // Even an incomplete or uncertain publication reserves its source identity.
  for (const r of Object.values(ledger.slots||{})) for(const id of assetIdentity(r.item||{})) used.add(id);
  return used;
}
function confirmedQuarantine(x,ledger) {
  const q=ledger.quarantine?.[x.url];
  // The dedicated ledger may retain a one-time owner-confirmed, evidenced
  // permanent exclusion, never an automatically generated transient failure.
  return !!q&&q.approvedByOwner===true&&q.file===x.file&&
    ['invalid-media-confirmed','unmapped-after-visual-review','rights-not-authorized'].includes(q.reason)&&
    typeof q.evidence==='string'&&q.evidence.trim().length>=12&&
    typeof q.reviewedAt==='string'&&Number.isFinite(Date.parse(q.reviewedAt));
}
function validNewImage(x, catalog, generation) {
  if (x.type!=='image' || x.generation!==generation || x.approved!==true || !catalog.has(x.slug)) return false;
  if (![x.sha256,x.feedSha256,x.storySha256].every(h=>/^[0-9a-f]{64}$/.test(h||''))) return false;
  if (![x.url,x.feedUrl,x.storyUrl].every(approvedImageUrl)) return false;
  if (![x.url,x.feedUrl,x.storyUrl].every((u,i)=>u.endsWith([x.sha256,x.feedSha256,x.storySha256][i].slice(0,12)+'.jpg'))) return false;
  if (!/\.jpe?g$/i.test(x.feedUrl)||!/\.jpe?g$/i.test(x.storyUrl)) return false;
  if (x.original?.width*4!==x.original?.height*3) return false;
  if (x.feed?.width*5!==x.feed?.height*4||x.story?.width*16!==x.story?.height*9) return false;
  for(const m of [x.original,x.feed,x.story]) if(!Number.isInteger(m?.width)||m.width<320||m.width>4096||
    !Number.isInteger(m?.height)||m.height<320||m.height>4096||
    !Number.isInteger(m?.bytes)||m.bytes<1000||m.bytes>8*1024*1024) return false;
  return x.feed.width<=1440 && x.feed.format==='jpeg'&&x.story.format==='jpeg';
}
function validReel(x, catalog) {
  return x.type==='reel' && publicMediaUrl(x.url) && /\.mp4$/i.test(x.url) && catalog.has(x.slug);
}
function chooseStable(items,key) { return [...items].sort((a,b)=>sha(key+'|'+a.url).localeCompare(sha(key+'|'+b.url)))[0]; }
export function plan({queue,approvedImages,ledger,catalog,generation,slotKey}) {
  if (!ledger || ledger.version!==2 || !ledger.slots || !Array.isArray(queue.queue) || !Array.isArray(queue.posted)
      || !Array.isArray(approvedImages) || !(catalog instanceof Map) || !generation) throw Error('invalid inputs');
  if (Object.hasOwn(ledger.slots,slotKey)) return {status:'resume',record:clone(ledger.slots[slotKey])};
  if(queue.queue.some(x=>x.metaCheckpoint)) return {status:'blocked',reason:'legacy partial checkpoint needs reconciliation'};
  const slot = slotKey.endsWith(':morning')?'morning':slotKey.endsWith(':evening')?'evening':null;
  if(!slot)throw Error('invalid slot key');
  const used=usedAssets(queue,ledger);
  const isUsed=x=>assetIdentity(x).some(y=>used.has(y));
  const unusedImages=approvedImages.filter(x=>x.generation===generation && x.approved===true && !isUsed(x));
  // A manifest update never resets the used poster slugs, including reservations.
  const slugsUsed=new Set(Object.values(ledger.slots).filter(x=>x.item?.type==='image').map(x=>x.item.slug));
  const images=unusedImages.filter(x=>!slugsUsed.has(x.slug));
  const unusedReels=queue.queue.filter(x=>itemKind(x)==='reel'&&!isUsed(x)&&!confirmedQuarantine(x,ledger));
  const pendingReels=Object.values(ledger.slots).filter(x=>x.item?.type==='reel'&&x.status!=='complete');
  let selected,kind,reason;
  if(slot==='evening'&&unusedReels.length) {
    const eligible=unusedReels.filter(x=>validReel(x,catalog));
    if(!eligible.length)return {status:'blocked',reason:'unused reels still exist but metadata/tool mapping requires review'};
    selected=eligible[0];kind='reel';
  } else if(slot==='evening'&&pendingReels.length) {
    return {status:'blocked',reason:'unfinished reel publication must be reconciled; do not fall back to image'};
  } else {
    const eligible=images.filter(x=>validNewImage(x,catalog,generation));
    if(!eligible.length)return {status:images.length?'blocked':'empty',reason:images.length?'approved images require format or integrity repair':'no unused approved image'};
    selected=chooseStable(eligible,slotKey);kind='image';reason=slot==='evening'?'reels exhausted':'morning image';
  }
  const tool=catalog.get(selected.slug);
  let caption=[tool.name,tool.description,...(Array.isArray(tool.features)?tool.features.slice(0,3).map(x=>'✓ '+x):[]),
    'Try it: https://toolsmaya.com/tools/'+selected.slug,'AI-generated Maya visual.','#ToolsMaya #FreeTools'].filter(Boolean).join('\n\n');
  if (caption.length>2150)caption=tool.name+'\n\nTry it: https://toolsmaya.com/tools/'+selected.slug+'\n\nAI-generated Maya visual. #ToolsMaya #FreeTools';
  let item={type:kind,url:selected.url,slug:selected.slug,file:selected.file||'',sha256:selected.sha256||'',feedSha256:selected.feedSha256||'',storySha256:selected.storySha256||'',generation:selected.generation||'legacy-reel',caption,feedUrl:selected.feedUrl||selected.url,storyUrl:selected.storyUrl||selected.url};
  if(kind==='image') { item.feed={width:selected.feed.width,height:selected.feed.height,bytes:selected.feed.bytes};item.story={width:selected.story.width,height:selected.story.height,bytes:selected.story.bytes}; }
  return {status:'planned',reason,record:{slotKey,status:'reserved',item,operations:{}}};
}
export function assertProbe(meta,kind) {
  if (kind==='reel') {
    if(!meta || !Number.isFinite(meta.duration)||meta.duration<3||meta.duration>60||
       !Number.isFinite(meta.fps)||meta.fps<24||meta.fps>60||meta.width<540||meta.height<960||
       meta.width*16!==meta.height*9||!['h264','hevc'].includes(meta.codec)||meta.bytes>100*1024*1024||
       !Number.isInteger(meta.bytes)||meta.bytes<=0) throw Error('reel/story format is not verified');
  } else {
    if(!meta || meta.format!=='jpeg'||!Number.isInteger(meta.bytes)||meta.bytes<1000||meta.bytes>8*1024*1024)throw Error('image format is not verified');
  }
}
export class AmbiguousPublish extends Error { constructor(stage){super('Publication checkpoint needs authoritative reconciliation: '+stage);this.stage=stage;} }
export class TemporaryStatus extends Error {}
/**
  Every public mutation is persisted BEFORE call (inflight) and after its actual
  returned ID. Restart never blindly repeats an uncertain mutation. Preparation
  steps are also journaled; API adapter can reconcile existing IDs using GET.
  Store must durably persist to an isolated branch before any real calls.
 */
export async function executeSlot({queue,approvedImages,ledger,catalog,generation,slotKey,store,api,preflight,verifyReceipt=null}) {
  const planned=plan({queue,approvedImages,ledger,catalog,generation,slotKey});
  if(!['planned','resume'].includes(planned.status))return planned;
  const rec=planned.record;
  if(rec.status==='complete')return {status:'already-complete',record:rec};
  const durable=async()=>{ledger.slots[slotKey]=clone(rec);await store.save(clone(ledger));};
  if(planned.status==='planned') await durable();
  // Credentials/account eligibility and both media variants checked BEFORE any public post.
  await preflight(rec.item);
  async function stage(name,action,{reconcile=null,canRetry=false}={}) {
    let state=rec.operations[name];
    if(state?.status==='done')return state.value;
    if(state?.status==='inflight'||state?.status==='uncertain'){
      if(!reconcile)throw new AmbiguousPublish(name);
      const value=await reconcile(state);
      if(value!=null){rec.operations[name]={status:'done',value};await durable();return value;}
      if(!canRetry)throw new AmbiguousPublish(name);
    }
    rec.operations[name]={status:'inflight'};await durable();
    try {
      const value=await action();
      if(value==null)throw new AmbiguousPublish(name);
      rec.operations[name]={status:'done',value};await durable();return value;
    }catch(err){
      // A preparation GET timeout does not consume inventory or select another item.
      if(err instanceof TemporaryStatus) delete rec.operations[name];
      else rec.operations[name]={status:'uncertain'};
      await durable();throw err;
    }
  }
  // Each platform and Story has its own separate container/upload, and checkpoint.
  for(const destination of ['igFeed','fbFeed','igStory','fbStory']){
    if(rec.operations[destination+':publish']?.status==='done'){
      if(verifyReceipt&&rec.operations[destination+':verify']?.status!=='done')await stage(destination+':verify',()=>verifyReceipt(destination,rec.operations[destination+':prepare'].value,rec.operations[destination+':publish'].value,rec.item),{reconcile:async()=>null,canRetry:true});
      continue;
    }
    const handle=await stage(destination+':prepare',()=>api.prepare(destination,rec.item),{
      // Prep may create orphan unpublished containers but can't publish.
      reconcile:async()=>null,canRetry:true
    });
    if(!['inflight','uncertain'].includes(rec.operations[destination+':publish']?.status))
      await api.waitReady(destination,handle); // bounded read-only poll before a new publish only
    const receipt=await stage(destination+':publish',()=>api.publish(destination,handle,rec.item),{
      reconcile:()=>api.reconcile(destination,handle,rec.item),canRetry:false
    });
    if(verifyReceipt)await stage(destination+':verify',()=>verifyReceipt(destination,handle,receipt,rec.item),{reconcile:async()=>null,canRetry:true});
  }
  rec.status='complete';await durable();
  return {status:'complete',record:rec};
}
