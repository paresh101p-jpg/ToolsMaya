import { publicMediaUrl, TemporaryStatus } from './social-slot-engine.mjs';
import { verifyMetaCapabilities } from './maya-meta-permission-check.mjs';
const GRAPH = 'https://graph.facebook.com/v27.0'; // verify locked version before activating
const validId = data => /^\d+$/.test(String(data||''));
const reqPostId=v=>{if(!/^\d+(?:_\d+)?$/.test(String(v||'')))throw Error('Meta did not supply post ID');return String(v);};
const reqId = v => { if(!validId(v))throw Error('Meta did not supply numeric ID'); return String(v); };
const sleepDefault = ms=>new Promise(r=>setTimeout(r,ms));
const allowedDests = new Set(['igFeed','fbFeed','igStory','fbStory']);
export function createMetaClient({fetchImpl,token,pageId,igId,sleep=sleepDefault,businessConfirmed=false,scopeEvidenceConfirmed=false}) {
  // No default global fetch: tests must supply an explicit fake transport; real
  // authorized CLI after review may supply fetch only on the trusted master.
  if(typeof fetchImpl!=='function'||!token||!validId(pageId)||!validId(igId)) throw Error('invalid Meta transport/account');
  let pageToken,igToken;
  const pathFor=(id,suffix='')=>'/'+reqId(id)+(suffix?'/'+suffix:'');
  async function request(method,url,{body,auth=token,headers={},fileUrl}={}) {
    const u=new URL(url);
    if(u.protocol!=='https:'||!['graph.facebook.com','rupload.facebook.com'].includes(u.hostname)||u.port||u.username||u.password)throw Error('untrusted Meta endpoint');
    const isUpload=u.hostname==='rupload.facebook.com';
    let r;try{r=await fetchImpl(url,{method,redirect:'error',
      headers:{Authorization:(isUpload?'OAuth ':'Bearer ')+auth,...(body?{'Content-Type':'application/json'}:{}),...headers,...(fileUrl?{file_url:fileUrl}:{})},
      body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(30000)});}catch{throw Error('Meta transport failed; no credential details');}
    const j=await r.json().catch(()=>null);
    if(!r.ok||!j||j.error){throw Error('Meta request failed HTTP '+r.status+' code '+(Number(j?.error?.code)||'unknown'));}
    return j;
  }
  const graph=(method,path,opts)=>request(method,GRAPH+path,opts);
  const metaPage=(method,path,body)=>graph(method,path,{body,auth:pageToken});
  const readyUpload=(u,id)=>{
    const parsed=new URL(u);
    if(parsed.protocol!=='https:'||parsed.hostname!=='rupload.facebook.com'||parsed.username||parsed.password||parsed.port||parsed.search||parsed.hash||!new RegExp('^/video-upload/(?:v27\\.0/)?'+id+'$').test(parsed.pathname))throw Error('untrusted Meta upload URL');
    return parsed.href;
  };
  async function preflightAccount() {
    pageToken=undefined;igToken=undefined;
    if(!businessConfirmed||!scopeEvidenceConfirmed)throw Error('IG Business type and Page publishing permissions must be independently confirmed before Stories');
    const report=await verifyMetaCapabilities({fetchImpl,token,pageId,igId});
    if(!report.diagnosticPass)throw Error('Existing Meta account/transport capabilities not verified');
    if(report.actor==='expected-page'){
      // Original Page credential is already bound to the exact Page. The
      // Facebook Login publishing guide lists Page tokens for Instagram.
      pageToken=token;igToken=token;
    }else if(report.actor==='user-with-expected-page-task'){
      // Publisher runtime only, after all existing User scope/task checks and
      // separate rollout approval. Read the already-authorized exact Page
      // credential in memory; no token exchange, new scope or other pages.
      const p=await graph('GET',pathFor(pageId)+'?fields=id,access_token');
      if(String(p.id)!==String(pageId)||typeof p.access_token!=='string'||!p.access_token.trim())throw Error('Existing Page credential could not be verified');
      const me=await graph('GET','/me?fields=id',{auth:p.access_token});
      if(String(me.id)!==String(pageId))throw Error('Derived Page credential identity mismatch');
      const stories=await graph('GET',pathFor(pageId,'stories')+'?limit=1',{auth:p.access_token});
      if(!Array.isArray(stories.data))throw Error('Facebook Story access not verified');
      pageToken=p.access_token;igToken=token;
    }else throw Error('Unexpected Meta credential type');
    return {verified:true};
  }
  async function prepare(dest,item){
    if(!allowedDests.has(dest)||!pageToken||!igToken)throw Error('invalid destination/preflight');
    const isStory=dest.endsWith('Story'),reel=item.type==='reel';
    const url=publicMediaUrl(isStory?item.storyUrl:item.feedUrl);
    if(!url)throw Error('asset URL invalid');
    if(dest.startsWith('ig')){
      const body={...(reel?{video_url:url}:{image_url:url}),...(isStory?{media_type:'STORIES'}:reel?{media_type:'REELS',share_to_feed:true}:{}),...(!isStory?{caption:item.caption}:{}),is_ai_generated:true};
      const out=await graph('POST',pathFor(igId,'media'),{body,auth:igToken});
      return {id:reqId(out.id)};
    }
    if(reel){
      const suffix=isStory?'video_stories':'video_reels';
      const session=await metaPage('POST',pathFor(pageId,suffix),{upload_phase:'start'});
      const id=reqId(session.video_id),u=readyUpload(session.upload_url,id);
      const up=await request('POST',u,{auth:pageToken,fileUrl:url});
      if(up.success!==true)throw Error('Meta upload not confirmed');
      return {id,suffix};
    }
    if(isStory){
      // New unpublished photo dedicated to story; never re-use feed photo ID.
      const photo=await metaPage('POST',pathFor(pageId,'photos'),{url,published:false});
      return {id:reqId(photo.id),suffix:'photo_stories'};
    }
    // FB image feed creates photo atomically during publish, not during prepare.
    return {url,suffix:'photos'};
  }
  async function waitReady(dest,handle){
    if(dest.startsWith('ig')){
      for(let i=0;i<=5;i++){
        const x=await graph('GET',pathFor(handle.id)+'?fields=status_code',{auth:igToken});
        if(['FINISHED','PUBLISHED'].includes(x.status_code))return;
        if(['ERROR','EXPIRED'].includes(x.status_code))throw Error('IG container '+x.status_code);
        if(i<5)await sleep(60000);
      }
      throw new TemporaryStatus('IG container is still processing; never published on timeout');
    }
    if(['video_stories','video_reels'].includes(handle.suffix)){
      for(let i=0;i<5;i++){
        const x=await metaPage('GET',pathFor(handle.id)+'?fields=status');
        const s=x.status;
        if(['complete','completed'].includes(s?.uploading_phase?.status)||s?.publishing_phase?.publish_status==='published')return;
        if(s?.uploading_phase?.status==='error'||s?.video_status==='error')throw Error('FB upload failed');
        if(i<4)await sleep(15000);
      }
      throw new TemporaryStatus('FB upload is still processing');
    }
  }
  async function publish(dest,handle,item){
    if(dest.startsWith('ig')){
      const out=await graph('POST',pathFor(igId,'media_publish'),{body:{creation_id:handle.id},auth:igToken});
      return {id:reqId(out.id),confirmed:'response'};
    }
    if(handle.suffix==='photos'){
      const out=await metaPage('POST',pathFor(pageId,'photos'),{url:handle.url,message:item.caption,published:true});
      return {id:reqPostId(out.post_id||out.id),...(out.post_id?{postId:reqPostId(out.post_id)}:{}),confirmed:'response'};
    }
    if(handle.suffix==='photo_stories'){
      const out=await metaPage('POST',pathFor(pageId,'photo_stories'),{photo_id:handle.id});
      if(out.success!==true)throw Error('FB Story publish not confirmed');
      return {id:reqPostId(out.post_id),confirmed:'response',acceptedAt:Date.now()};
    }
    const out=await metaPage('POST',pathFor(pageId,handle.suffix),{video_id:handle.id,upload_phase:'finish',is_ai_generated:true,
      ...(handle.suffix==='video_reels'?{video_state:'PUBLISHED',description:item.caption}:{})});
    if(out.success!==true)throw Error('FB video finish not confirmed');
    // Store successful finish immediately; GET verification is a different
    // durable stage. A readback miss must never erase the provider receipt.
    return {id:out.post_id?reqPostId(out.post_id):reqId(handle.id),videoId:reqId(handle.id),confirmed:'response',acceptedAt:Date.now()};
  }
  async function reconcile(dest,handle){
    if(dest.startsWith('ig')){
      const out=await graph('GET',pathFor(handle.id)+'?fields=status_code',{auth:igToken});
      // Meta's published status is authoritative; ID here is the container,
      // not the media ID. Never call publish again when it is PUBLISHED.
      return out.status_code==='PUBLISHED'?{containerId:handle.id,confirmed:'IG container PUBLISHED'}:null;
    }
    if(handle.suffix==='photo_stories'||handle.suffix==='video_stories'){
      const out=await metaPage('GET',pathFor(pageId,'stories'));
      const story=(out.data||[]).find(s=>String(s.media_id)===String(handle.id)&&s.status==='PUBLISHED'&&/^\d+(?:_\d+)?$/.test(String(s.post_id||'')));
      return story?{id:String(story.post_id),confirmed:'FB stories readback'}:null;
    }
    if(handle.suffix==='video_reels'){
      const out=await metaPage('GET',pathFor(handle.id)+'?fields=status');
      return out.status?.publishing_phase?.publish_status==='published'?{videoId:handle.id,confirmed:'FB video published readback'}:null;
    }
    // FB direct feed photo publication without a returned ID has no
    // reliable dedupe key from Meta. Fail closed; owner reconciles manually.
    return null;
  }

  // Canary-only authoritative readback. Public receipt already persisted by
  // the coordinator before this function runs; a miss never re-publishes.
  async function verifyReceipt(dest,handle,receipt,item){
    if(!['image','reel'].includes(item.type)||!allowedDests.has(dest)||!pageToken||!igToken)throw Error('Invalid canary receipt verification');
    const reel=item.type==='reel';
    if(dest==='fbFeed'&&!reel&&!receipt.postId)throw Error('FB photo returned without Page post ID; reconcile, do not retry');
    for(let i=0;i<5;i++){
      let match=false;
      try{if(dest==='igFeed'){
        const x=await graph('GET',pathFor(receipt.id)+'?fields=id,media_type,caption,permalink',{auth:igToken});
        match=String(x.id)===String(receipt.id)&&x.media_type===(reel?'VIDEO':'IMAGE')&&x.caption===item.caption&&typeof x.permalink==='string';
      }else if(dest==='fbFeed'&&reel){
        const [x,list]=await Promise.all([metaPage('GET',pathFor(handle.id)+'?fields=status'),metaPage('GET',pathFor(pageId,'video_reels')+'?limit=100')]);
        match=String(receipt.videoId)===String(handle.id)&&x.status?.publishing_phase?.publish_status==='published'&&Array.isArray(list.data)&&list.data.some(z=>String(z.id)===String(handle.id));
      }else if(dest==='fbFeed'){
        // A bare photo ID cannot prove a public Page post.
        const x=await metaPage('GET','/'+reqPostId(receipt.postId)+'?fields=id,message,is_published,permalink_url');
        match=String(x.id)===String(receipt.postId)&&x.is_published===true&&x.message===item.caption&&typeof x.permalink_url==='string';
      }else if(dest==='igStory'){
        const x=await graph('GET',pathFor(igId,'stories')+'?fields=id,media_type&limit=100',{auth:igToken});
        match=Array.isArray(x.data)&&x.data.some(z=>String(z.id)===String(receipt.id)&&z.media_type===(reel?'VIDEO':'IMAGE'));
      }else{
        const x=await metaPage('GET',pathFor(pageId,'stories')+'?limit=100');
        // Meta Stories API documents media_id as the uploaded photo/video,
        // and post_id as the separate published story post identifier. The
        // real image canary proved these IDs can differ from the finish receipt.
        // Require unique exact uploaded-media match, published status, expected
        // type and recent creation time; record BOTH IDs, no equality guess.
        const matchRows=Array.isArray(x.data)?x.data.filter(z=>String(z.media_id)===String(handle.id)&&z.status==='PUBLISHED'&&z.media_type===(reel?'video':'photo')&&/^\d+(?:_\d+)?$/.test(String(z.post_id||''))&&Number.isFinite(Number(z.creation_time))&&Number.isFinite(receipt.acceptedAt)&&Math.abs(Number(z.creation_time)*1000-receipt.acceptedAt)<=5*60*1000):[];
        if(matchRows.length===1)return {verified:true,id:receipt.id,publishedPostId:String(matchRows[0].post_id),mediaId:String(handle.id),evidence:'exact uploaded media ID on Page Stories edge'};
        match=false;
      }}catch{/* A bounded read-only retry; never repeat a publication. */}
      if(match)return {verified:true,id:receipt.id};
      if(i<4)await sleep(15000);
    }
    throw new TemporaryStatus('Publication receipt exists, but exact public readback is not yet visible; stop and reconcile');
  }
  return {preflightAccount,prepare,waitReady,publish,reconcile,verifyReceipt,verifyImageReceipt:verifyReceipt};
}
