/** LOCAL CANDIDATE. Live requires explicit approved workflow activation and master schedule. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { CRONS, executeSlot, plan, slotAt, assertProbe, TemporaryStatus, publicMediaUrl } from './social-slot-engine.mjs';
import { createMetaClient } from './social-meta-client.mjs';
import { prepareSlotInventory } from './social-pages-manifest.mjs';
import { CANARY_SLOT, canaryAuthorized, prepareCanary, verifyLegacyPaused } from './social-canary-guard.mjs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { REEL_SLOT, SOURCE, PINNED_REEL_SHA256, reelAuthorized, prepareReel } from './social-reel-canary-guard.mjs';
import { verifyApprovedJpeg } from './social-jpeg-probe.mjs';
const branch='social-publish-ledger-v2';
const cleanEnv=()=>Object.fromEntries(Object.entries(process.env).filter(([k])=>!['META_ACCESS_TOKEN','GEMINI_API_KEY','GH_TOKEN','GITHUB_TOKEN'].includes(k)));
function run(command,args,cwd=undefined){
 const p=spawnSync(command,args,{cwd,env:{...cleanEnv(),GIT_TERMINAL_PROMPT:'0'},encoding:'utf8',timeout:120000});
 if(p.status!==0||p.error)throw Error(command+' exited unsuccessfully; no publication retry');
 return p.stdout;
}
const json=(p,optional=false)=>{try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch(e){if(optional&&e.code==='ENOENT')return null;throw e;}};
function durableStore(ledgerDir) {
 const root=fs.realpathSync(ledgerDir), state=path.join(root,'state.json');
 if(run('git',['branch','--show-current'],root).trim()!==branch)throw Error('dedicated ledger branch not checked out');
 // No secrets or source code in this file; only item identities and confirmed receipts.
 let prior=run('git',['rev-parse','HEAD'],root).trim();
 return {async save(value){
   if(run('git',['rev-parse','HEAD'],root).trim()!==prior||run('git',['status','--porcelain'],root).trim()!=='')throw Error('unexpected ledger checkout state');
   const temp=path.join(root,'.state-tmp');
   fs.writeFileSync(temp,JSON.stringify(value,null,2)+'\n',{mode:0o600});fs.renameSync(temp,state);
   run('git',['add','--','state.json'],root);
   const diff=run('git',['diff','--cached','--name-only'],root).trim();
   if(diff==='')return; // state already durably committed
   if(diff!=='state.json')throw Error('ledger commit scope mismatch');
   run('git',['-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com','commit','-m','chore: persist social publish receipt [skip ci]'],root);
   // Normal fast-forward only; if the branch changed, fail closed rather than
   // retry or force. Already published stages remain uncertain, never duplicated.
   run('git',['push','--porcelain','origin','HEAD:refs/heads/'+branch],root);
   prior=run('git',['rev-parse','HEAD'],root).trim();
 }};
}
async function boundedFetch(url,max,expectedType){
 if(!publicMediaUrl(url))throw Error('media host not allowed');
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(45000)});
 if(!r.ok)throw Error('Asset temporarily unavailable or needs review, HTTP '+r.status);
 const len=Number(r.headers.get('content-length')||0);
 if(len>max)throw Error('Asset exceeds Meta size limit: retain for review');
 const mime=(r.headers.get('content-type')||'').toLowerCase();
 if(expectedType==='image/jpeg'?mime.split(';')[0].trim()!=='image/jpeg':!/^(video\/mp4|application\/octet-stream)(?:;|$)/.test(mime))throw Error('Asset has unexpected media MIME');
 let n=0;const chunks=[];
 for await (const chunk of r.body){n+=chunk.length;if(n>max)throw Error('Asset exceeds Meta size limit: retain for review');chunks.push(chunk);}
 if(!n||len&&n!==len)throw Error('Asset incomplete; retry preflight later');
 return Buffer.concat(chunks);
}
export function probeReel(buf){
 const kind='reel';
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'toolsmaya-social-probe-'));
 try {
   const file=path.join(d,kind==='reel'?'input.mp4':'input.jpg');fs.writeFileSync(file,buf,{mode:0o600});
   const j=JSON.parse(run('ffprobe',['-v','error','-protocol_whitelist','file,pipe','-show_streams','-show_format','-of','json',file]));
   const v=j.streams?.find(s=>s.codec_type==='video');
   if(!v)throw Error('No video/image stream; retain for review');
   const [a,b]=String(v.avg_frame_rate||'0/1').split('/').map(Number);
   const x={format:v.codec_name==='mjpeg'?'jpeg':j.format?.format_name,width:v.width,height:v.height,codec:v.codec_name,duration:Number(j.format?.duration),fps:a/b,bytes:buf.length};
   if(kind==='reel'){
     assertProbe(x,'reel');
     if(v.pix_fmt!=='yuv420p')throw Error('Reel chroma not verified');
     const audio=j.streams.find(s=>s.codec_type==='audio');
     if(audio&&(audio.codec_name!=='aac'||Number(audio.sample_rate)>48000||audio.channels>2))throw Error('Reel audio codec metadata not supported');
     // No audio extraction or content transformation.
   }else assertProbe(x,'image');
   return x;
 } finally {fs.rmSync(d,{recursive:true,force:true});}
}
async function preflightMedia(item,reelHash=null){
 if(item.type==='reel'){
   const b=await boundedFetch(item.url,100*1024*1024,'video/mp4');const meta=probeReel(b);
   const hash=createHash('sha256').update(b).digest('hex');
   if(reelHash&&hash!==reelHash)throw Error('Exact reel bytes changed; no publication');
   return {...meta,sha256:hash};
 }else{
   for(const [field,hash,ratio,key] of [['feedUrl','feedSha256',[4,5],'feed'],['storyUrl','storySha256',[9,16],'story']]){
     const b=await boundedFetch(item[field],8*1024*1024,'image/jpeg');
     const meta=verifyApprovedJpeg(b,{...item[key],sha256:item[hash]});
     if(meta.width*ratio[1]!==meta.height*ratio[0])throw Error('Approved image aspect ratio invalid');
   }
 }
}
async function main(){
 const mode=process.argv[2]||'--dry-run';
 const repo=path.resolve(process.argv[3]||'.');
 const queue=json(path.join(repo,'social_queue.json'));
 const catalog=new Map(json(path.join(repo,'tools_catalog.json')).tools.filter(t=>t.status==='live').map(t=>[t.slug,t]));
 const ledgerPath=process.env.MAYA_SOCIAL_LEDGER_DIR;
 const ledger=ledgerPath?json(path.join(ledgerPath,'state.json')):{version:2,slots:{},quarantine:{}};
 // Secret-free guard can validate all real approved JPEG variants before any
 // ledger write or Meta access. This branch never constructs a publisher.
 if(mode==='--verify-canary-media'){
   if(!canaryAuthorized(process.env))throw Error('Canary image precheck unauthorized');
   await verifyLegacyPaused({credential:process.env.GITHUB_TOKEN});
   const selected=await prepareCanary({queue,ledger,catalog});
   const image=selected.approvedImages[0];
   const original=await boundedFetch(image.url,8*1024*1024,'image/jpeg');
   verifyApprovedJpeg(original,{...image.original,sha256:image.sha256});
   await preflightMedia(selected.record.item);
   console.log('Exact original/feed/Story JPEG bytes, SHA and dimensions PASS; zero mutation, no Meta credential consulted.');return;
 }
 if(mode==='--verify-reel-source-only'){
   // One bounded GET technical check of the existing user-owned queue asset;
   // no Meta client, ledger access or publication. No retries or other URLs.
   const entries=queue.queue.filter(x=>Object.entries(SOURCE).every(([k,v])=>x[k]===v));
   if(entries.length!==1||!catalog.has(SOURCE.slug)||queue.posted.some(x=>x.url===SOURCE.url||x.file===SOURCE.file))throw Error('Exact unused reel source unavailable');
   try{
    const meta=await preflightMedia({...SOURCE,feedUrl:SOURCE.url,storyUrl:SOURCE.url});
    console.log(JSON.stringify({asset:SOURCE.slug,result:'available',...meta,mutations:0}));
   }catch(e){console.log(JSON.stringify({asset:SOURCE.slug,result:'unavailable',reason:e.message,mutations:0}));}
   return;
 }
 if(mode==='--verify-reel-media'){
   if(!ledgerPath||!reelAuthorized(process.env))throw Error('Evening reel guard unauthorized');
   await verifyLegacyPaused({credential:process.env.GITHUB_TOKEN});
   const selected=prepareReel({queue,ledger,catalog});
   if(!/^[a-f0-9]{64}$/.test(PINNED_REEL_SHA256||''))throw Error('Draft dormant: no separately approved pinned reel SHA');
   const meta=await preflightMedia(selected.record.item,PINNED_REEL_SHA256);
   if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'reel_sha256='+meta.sha256+'\n');
   console.log(JSON.stringify({asset:selected.record.item.slug,...meta,mutations:0}));return;
 }
 const requested=CRONS[process.env.MAYA_SOCIAL_CRON]||process.env.MAYA_SOCIAL_SLOT||'morning';
 const reelCanary=mode==='--reel-canary';
 const canary=mode==='--canary'||reelCanary;
 const authorized=()=>reelCanary?reelAuthorized(process.env):canaryAuthorized(process.env);
 const slot=canary?{key:reelCanary?REEL_SLOT:CANARY_SLOT,eligible:true}:slotAt(new Date(),requested);
 // Do not make any request for an unauthorized live invocation, and do not
 // let an unavailable image host block a real evening reel or a pinned retry.
 if(canary&&(!ledgerPath||!authorized()))throw Error('One-time canary authorization invalid');
 if(mode!=='--dry-run'&&!canary&&(mode!=='--live'||process.env.CI!=='true'||process.env.GITHUB_EVENT_NAME!=='schedule'||process.env.GITHUB_REF!=='refs/heads/master'||
    process.env.MAYA_SOCIAL_V2_ENABLED!=='true'||!CRONS[process.env.MAYA_SOCIAL_CRON]||!ledgerPath))throw Error('Live social activation not authorized');
 if(mode==='--live'&&!slot.eligible){console.log('Skipped delayed run outside its intended IST window');return;}
 const checkLegacy=()=>verifyLegacyPaused({credential:process.env.GITHUB_TOKEN});
 if(canary)await checkLegacy();
 const {generation,approvedImages,snapshot}=reelCanary?prepareReel({queue,ledger,catalog}):canary?await prepareCanary({queue,ledger,catalog}):await prepareSlotInventory({queue,ledger,catalog,slotKey:slot.key,planFn:plan});
 // Persist cumulative catalog identity atomically with any reserved image.
 if(snapshot)ledger.approvedImageCatalog=snapshot;
 if(mode==='--dry-run'){
   const result=plan({queue,approvedImages,ledger,catalog,generation,slotKey:slot.key});
   console.log(JSON.stringify({slot:slot.key,inWindow:slot.eligible,result:result.status,reason:result.reason,
      candidate:result.record?.item?{type:result.record.item.type,slug:result.record.item.slug}:null,mutations:0},null,2));
   return;
 }
 let result;
 const reelHash=process.env.MAYA_SOCIAL_REEL_SHA256;
 if(reelCanary){
   if(!/^[a-f0-9]{64}$/.test(reelHash||'')||reelHash!==PINNED_REEL_SHA256)throw Error('Missing exact separately approved pinned reel hash');
   const selected=prepareReel({queue,ledger,catalog});
   await preflightMedia(selected.record.item,reelHash);
 }
 // Enrich the in-memory queue only: persist the verified hash in the slot ledger, never edit legacy queue.
 if(reelCanary){const exact=prepareReel({queue,ledger,catalog}).record.item; for(const q of queue.queue)if(q.url===exact.url&&q.file===exact.file)q.sha256=reelHash;}
 const store=durableStore(ledgerPath);
 const api=createMetaClient({fetchImpl:fetch,token:process.env.META_ACCESS_TOKEN,pageId:'1569577212896516',igId:'17841457986517414',
   businessConfirmed:process.env.MAYA_SOCIAL_IG_BUSINESS_VERIFIED==='true',scopeEvidenceConfirmed:process.env.MAYA_SOCIAL_SCOPES_VERIFIED==='true'});
 const originalPublish=api.publish,originalPrepare=api.prepare;
 const guardPublicMutation=async()=>{
   if(canary){if(!authorized())throw new TemporaryStatus('Canary window ended; stop');await checkLegacy();}
   else {const now=slotAt(new Date(),requested);if(!now.eligible||now.key!==slot.key)throw new TemporaryStatus('Slot window ended; no external publication attempted');}
 };
 api.publish=async(...args)=>{await guardPublicMutation();return originalPublish(...args);};
 if(canary)api.prepare=async(...args)=>{await guardPublicMutation();return originalPrepare(...args);};
 result=await executeSlot({queue,approvedImages,ledger,catalog,generation,slotKey:slot.key,store,api,
    preflight:async item=>{await api.preflightAccount();if(!reelCanary)await preflightMedia(item);},verifyReceipt:canary?api.verifyReceipt:null});
 console.log(JSON.stringify({slot:slot.key,status:result.status,reason:result.reason,kind:result.record?.item?.type,
    slug:result.record?.item?.slug,confirmed:Object.entries(result.record?.operations||{}).filter(([n,r])=>n.endsWith(canary?':verify':':publish')&&r.status==='done').map(([n,r])=>({name:n,receipt:r.value}))},null,2));
 if(result.status==='blocked'||(canary&&result.status!=='complete'))process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1});
