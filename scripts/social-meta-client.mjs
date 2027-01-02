import { publicMediaUrl, TemporaryStatus } from './social-slot-engine.mjs';
const GRAPH = 'https://graph.facebook.com/v27.0'; // verify locked version before activating
const validId = data => /^\d+$/.test(String(data||''));
const reqPostId=v=>{if(!/^\d+(?:_\d+)?$/.test(String(v||'')))throw Error('Meta did not supply post ID');return String(v);};
const reqId = v => { if(!validId(v))throw Error('Meta did not supply numeric ID'); return String(v); };
const sleepDefault = ms=>new Promise(r=>setTimeout(r,ms));
const allowedDests = new Set(['igFeed','fbFeed','igStory','fbStory']);
export function createMetaClient({fetchImpl,token,pageId,igId,sleep=sleepDefault,businessConfirmed=false}) {
  // No default global fetch: tests must supply an explicit fake transport; real
  // authorized CLI after review may supply fetch only on the trusted master.
  if(typeof fetchImpl!=='function'||!token||!validId(pageId)||!validId(igId)) throw Error('invalid Meta transport/account');
  let pageToken;
  const pathFor=(id,suffix='')=>'/'+reqId(id)+(suffix?'/'+suffix:'');
  async function request(method,url,{body,auth=token,headers={},fileUrl}={}) {
    const u=new URL(url);
    if(u.protocol!=='https:'||!['graph.facebook.com','rupload.facebook.com'].includes(u.hostname)||u.port||u.username||u.password)throw Error('untrusted Meta endpoint');
    const isUpload=u.hostname==='rupload.facebook.com';
    const r=await fetchImpl(url,{method,redirect:'error',
      headers:{Authorization:(isUpload?'OAuth ':'Bearer ')+auth,...(body?{'Content-Type':'application/json'}:{}),...headers,...(fileUrl?{file_url:fileUrl}:{})},
      body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(30000)});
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
    if(!businessConfirmed)throw Error('IG Business (not creator) and Page permissions must be confirmed before Stories');
    const p=await graph('GET',pathFor(pageId)+'?fields=id,access_token,instagram_business_account');
    if(String(p.id)!==String(pageId)||String(p.instagram_business_account?.id)!==String(igId)||!p.access_token)throw Error('existing Meta Page/token mapping not verified');
    pageToken=p.access_token;
    // Confirm Instagram account and publishing quota with current supported version.
    const ig=await graph('GET',pathFor(igId)+'?fields=id,username',{auth:pageToken});
    if(String(ig.id)!==String(igId)||!ig.username)throw Error('IG mismatch');
    const limit=await graph('GET',pathFor(igId,'content_publishing_limit')+'?fields=quota_usage,config',{auth:pageToken});
    const quota=limit.data?.[0];
    if(!Number.isInteger(quota?.quota_usage)||!(quota?.config?.quota_total>quota?.quota_usage+3))throw Error('Instagram publishing quota not verified');
    return {verified:true};
  }
  async function prepare(dest,item){
    if(!allowedDests.has(dest)||!pageToken)throw Error('invalid destination/preflight');
    const isStory=dest.endsWith('Story'),reel=item.type==='reel';
    const url=publicMediaUrl(isStory?item.storyUrl:item.feedUrl);
    if(!url)throw Error('asset URL invalid');
    if(dest.startsWith('ig')){
      const body={...(reel?{video_url:url}:{image_url:url}),...(isStory?{media_type:'STORIES'}:reel?{media_type:'REELS',share_to_feed:true}:{}),...(!isStory?{caption:item.caption}:{}),is_ai_generated:true};
      const out=await graph('POST',pathFor(igId,'media'),{body,auth:pageToken});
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
        const x=await graph('GET',pathFor(handle.id)+'?fields=status_code',{auth:pageToken});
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
      const out=await graph('POST',pathFor(igId,'media_publish'),{body:{creation_id:handle.id},auth:pageToken});
      return {id:reqId(out.id),confirmed:'response'};
    }
    if(handle.suffix==='photos'){
      const out=await metaPage('POST',pathFor(pageId,'photos'),{url:handle.url,message:item.caption,published:true});
      return {id:reqPostId(out.post_id||out.id),confirmed:'response'};
    }
    if(handle.suffix==='photo_stories'){
      const out=await metaPage('POST',pathFor(pageId,'photo_stories'),{photo_id:handle.id});
      if(out.success!==true)throw Error('FB Story publish not confirmed');
      return {id:reqPostId(out.post_id),confirmed:'response'};
    }
    const out=await metaPage('POST',pathFor(pageId,handle.suffix),{video_id:handle.id,upload_phase:'finish',is_ai_generated:true,
      ...(handle.suffix==='video_reels'?{video_state:'PUBLISHED',description:item.caption}:{})});
    if(out.success!==true)throw Error('FB video finish not confirmed');
    for(let i=0;i<5;i++){
      const observed=await reconcile(dest,handle);
      if(observed)return {...observed,...(out.post_id?{id:reqPostId(out.post_id)}:{})};
      if(i<4)await sleep(15000);
    }
    throw Error('FB publish accepted but final public status remains unknown');
  }
  async function reconcile(dest,handle){
    if(dest.startsWith('ig')){
      const out=await graph('GET',pathFor(handle.id)+'?fields=status_code',{auth:pageToken});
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
  return {preflightAccount,prepare,waitReady,publish,reconcile};
}
