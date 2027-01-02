
// Phase 1 activation requires a separate reviewed change and deployed, tested gateway.
// Keep disabled until that approval. No external network calls while disabled.
export const COMMUNITY_ENABLED=false;
export const COMMUNITY_SITEKEY='';
export function shouldUseCommunity({enabled=COMMUNITY_ENABLED,native=false,ua=globalThis.navigator?.userAgent||''}={}){
 return enabled===true&&!native&&!(/\bToolsMayaNativeApp\/1\b|; wv\)/i.test(ua))&&!globalThis.ToolsMayaBridge;
}
let scriptFlight=null;
function loadTurnstile(){
 if(globalThis.turnstile)return Promise.resolve(globalThis.turnstile);
 if(!scriptFlight)scriptFlight=new Promise((resolve,reject)=>{
  const tag=document.createElement('script');tag.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';tag.async=true;
  const timer=setTimeout(()=>{tag.remove();reject(Error('verification unavailable'));},12000);
  tag.onload=()=>{clearTimeout(timer);globalThis.turnstile?resolve(globalThis.turnstile):reject(Error('verification unavailable'));};
  tag.onerror=()=>{clearTimeout(timer);tag.remove();reject(Error('verification unavailable'));};document.head.append(tag);
 }).catch(e=>{scriptFlight=null;throw e;});
 return scriptFlight;
}
let serial=Promise.resolve();
function challenge(action,sitekey){
 const task=serial.catch(()=>{}).then(async()=>{
  if(!sitekey)throw Error('verification not configured');
  const ts=await loadTurnstile(),box=document.createElement('div');
  box.setAttribute('aria-label','Secure community verification');
  box.style.cssText='position:fixed;bottom:18px;right:10px;z-index:2147483000;max-width:calc(100% - 20px)';
  document.body.append(box);
  return new Promise((resolve,reject)=>{
   let id,done=false;const complete=(error,token)=>{if(done)return;done=true;clearTimeout(timer);try{if(id!==undefined)ts.remove(id);}catch{}box.remove();error?reject(error):resolve(token);};
   const timer=setTimeout(()=>complete(Error('verification timed out')),45000);
   try{id=ts.render(box,{sitekey,action,execution:'execute',appearance:'interaction-only',callback:token=>complete(null,token),'error-callback':()=>complete(Error('verification unavailable')),'expired-callback':()=>complete(Error('verification expired')),'timeout-callback':()=>complete(Error('verification timed out'))});ts.execute(id);}
   catch(e){complete(e);}
  });
 });
 serial=task.catch(()=>{});return task;
}
export function createCommunityClient({sitekey=COMMUNITY_SITEKEY,fetcher=globalThis.fetch?.bind(globalThis),challengeProvider=(action)=>challenge(action,sitekey),makeId=()=>crypto.randomUUID()}={}){
 const pending=new Map();let sessionFlight=null;
 const request=(path,data)=>fetcher('/api/community/'+path,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
 const session=()=>sessionFlight||=(async()=>{try{
  const t=await challengeProvider('community-session'),r=await request('session',{challenge:t});
  if(!r.ok)throw Error('Verification unavailable.');
 }finally{sessionFlight=null;}})();
 return async function send(kind,body){
  const key=JSON.stringify({kind,...body});
  if(!pending.has(key)){if(pending.size>=32)pending.delete(pending.keys().next().value);pending.set(key,makeId());}
  const event={event:pending.get(key),kind,...body};
  for(let attempt=0;attempt<2;attempt++){
   const proof=kind==='view'?'':await challengeProvider('community-'+kind);
   const r=await request('event',{event,challenge:proof});
   if(r.status===401&&attempt===0){await session();continue;}
   const result=await r.json().catch(()=>({}));
   if(!r.ok||!(result.accepted===true||result.duplicate===true)||typeof result.id!=='string')throw Error(r.status===429?'Please try later. Community limit reached.':'Could not submit right now.');
   pending.delete(key);return result;
  }
  throw Error('Verification unavailable.');
 };
}
export const sendCommunity=createCommunityClient();
