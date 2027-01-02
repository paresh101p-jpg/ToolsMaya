
import catalogData from '../../tools_catalog_lite.json' with {type:'json'};
import {verifyOwner} from '../navigation-worker/worker.mjs';
import {CommunityStore,normalizeEvent,readBody,response,verifyTurnstile,mintSession,verifySession,hmac,equal} from './core.mjs';
const PRODUCTION_ALLOWED=false; // Staging PR cannot accept production routes.
const CATALOG=new Set(catalogData.tools.map(x=>x.slug));
const syntaxCatalog={has:s=>typeof s==='string'&&/^[a-z0-9-]{1,120}$/.test(s)};
const validCatalog=raw=>{if(!Array.isArray(raw?.tools)||!raw.tools.length||raw.tools.length>5000)return null;const values=raw.tools.filter(x=>x?.status==='live').map(x=>x.slug);return values.length&&values.every(s=>syntaxCatalog.has(s))&&new Set(values).size===values.length?values:null;};
const COOKIE='__Secure-tmcommunity', PREFIX='/api/community/';
const HOUR=3600000;
const auth=req=>/^Bearer (.+)$/.exec(req.headers.get('authorization')||'')?.[1]||'';
const cookie=req=>(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';
const same=req=>req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()==='application/json';
const post=req=>req.method==='POST'&&same(req);
function config(env){const {COMMUNITY_ORIGIN:origin,COMMUNITY_MODE:mode}=env;if(!['staging','production'].includes(mode)||typeof origin!=='string'||new URL(origin).origin!==origin||!origin.startsWith('https://')||mode==='production'&&(!PRODUCTION_ALLOWED||origin!=='https://toolsmaya.com')||mode==='staging'&&origin==='https://toolsmaya.com')throw Error('configuration unavailable');return {origin,mode,hostname:new URL(origin).hostname};}
export function createHandler({fetcher=fetch,verifyOwnerFn=verifyOwner,now=Date.now}={}){
 return async function handle(req,env){
  try{
   const {origin,hostname}=config(env),url=new URL(req.url),t=now();
   if(url.origin!==origin||!url.pathname.startsWith(PREFIX)||url.search||url.hash)return response(404,{error:'not found'});
   const path=url.pathname.slice(PREFIX.length),source=req.headers.get('origin');
   if(source&&source!==origin)return response(403,{error:'origin'});
   const stub=()=>env.COMMUNITY_STATE.get(env.COMMUNITY_STATE.idFromName('community-v1'));
   const forward=(kind,data={})=>stub().fetch('https://internal.invalid/'+kind,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
   if(path==='snapshot'){
    if(req.method!=='GET'||typeof env.COMMUNITY_SNAPSHOT_SECRET!=='string'||env.COMMUNITY_SNAPSHOT_SECRET.length<32||!equal(auth(req),env.COMMUNITY_SNAPSHOT_SECRET))return response(403,{error:'snapshot authorization'});
    return forward('snapshot',{now:t});
   }
   if(path==='owner/pending'||path==='owner/decide'){
    if(path.endsWith('/pending')&&req.method!=='GET'||path.endsWith('/decide')&&(!post(req)||source!==origin))return response(405,{error:'method'});
    try{await verifyOwnerFn(auth(req));}catch{return response(403,{error:'owner verification'});}
    if(path.endsWith('/pending'))return forward('pending');
    const p=await readBody(req);if(!p||Object.keys(p).length!==3||!Object.hasOwn(p,'id')||!Object.hasOwn(p,'slug')||!Object.hasOwn(p,'status'))return response(400,{error:'invalid decision'});
    return forward('decide',p);
   }
   if(!post(req)||source!==origin)return response(403,{error:'canonical JSON POST required'});
   const data=await readBody(req);if(!data||typeof data!=='object'||Array.isArray(data))return response(400,{error:'invalid JSON or size'});
   const challenge=(token,action)=>verifyTurnstile({secret:env.TURNSTILE_SECRET,token,hostname,action,fetcher});
   if(path==='session'){
    if(Object.keys(data).length!==1||!await challenge(data.challenge,'community-session'))return response(403,{error:'verification required'});
    // A successful challenge earns an opaque signed, cookie-only anonymous session.
    const signed=await mintSession(env.COMMUNITY_SESSION_SECRET,t);
    return response(200,{accepted:true},{'set-cookie':COOKIE+'='+signed+'; Max-Age=2592000; Path=/api/community/; Secure; HttpOnly; SameSite=Strict'});
   }
   if(path!=='event')return response(404,{error:'not found'});
   const session=await verifySession(env.COMMUNITY_SESSION_SECRET,cookie(req),t);if(!session)return response(401,{error:'verification required'});
   if(Object.keys(data).length!==2||!Object.hasOwn(data,'event')||!Object.hasOwn(data,'challenge'))return response(400,{error:'schema'});
   const event=normalizeEvent(data.event,syntaxCatalog);if(!event)return response(400,{error:'schema'});
   // Feedback requires a fresh single-use proof; view counts never block tool use.
   if(event.kind!=='view'&&!await challenge(data.challenge,'community-'+event.kind))return response(403,{error:'verification required'});
   const ip=req.headers.get('cf-connecting-ip');if(!ip||ip.length>64)return response(503,{error:'community temporarily unavailable'});
   const tag=await hmac(env.COMMUNITY_SESSION_SECRET,'network',ip+':'+new Date(t).toISOString().slice(0,10));
   const {event:id,...payload}=event,payloadDigest=await hmac(env.COMMUNITY_SESSION_SECRET,'payload',JSON.stringify(payload));
   return forward('event',{event,context:{actor:session.actor,actorExpires:session.expires,net:tag,now:t,payloadDigest}});
  }catch{return response(503,{error:'community temporarily unavailable'});}
 };
}
export class CommunityState{
 constructor(state,env){
  this.state=state;this.env=env;this.catalog=new Set(CATALOG);this.store=new CommunityStore(state.storage,{catalog:this.catalog});this.refreshFlight=null;
  const saved=this.store.one('SELECT slugs FROM catalog_meta WHERE id=1');
  if(saved){try{const values=JSON.parse(saved.slugs);if(Array.isArray(values)&&values.length<=5000&&values.every(x=>syntaxCatalog.has(x))&&[...CATALOG].every(x=>values.includes(x))){for(const x of values)this.catalog.add(x);}}catch{}}
 }
 async refreshCatalog(now,miss=false){
  if(this.refreshFlight)return this.refreshFlight;
  let origin;try{origin=config(this.env).origin;}catch{return;}
  const previous=this.store.one('SELECT attempted,refreshed FROM catalog_meta WHERE id=1');
  if(previous&&now-previous.attempted<(miss?600000:6*HOUR))return;
  this.store.run('INSERT INTO catalog_meta VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET attempted=excluded.attempted',JSON.stringify([...this.catalog]),now,previous?.refreshed||0);
  this.refreshFlight=(async()=>{try{
    const r=await fetch(origin+'/tools_catalog_lite.json',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
    if(!r.ok)return;const fresh=validCatalog(await readBody(r,5*1024*1024));
    // New selected-tool releases work without a Worker redeploy. Catalog removal
    // requires an explicit data migration so historical counters cannot regress.
    if(!fresh||![...this.catalog].every(x=>fresh.includes(x)))return;
    this.store.run('UPDATE catalog_meta SET slugs=?,refreshed=? WHERE id=1',JSON.stringify(fresh),now);
    for(const x of fresh)this.catalog.add(x);
  }catch{}finally{this.refreshFlight=null;}})();
  return this.refreshFlight;
 }
 async fetch(req){
  try{
   if(req.method!=='POST'||new URL(req.url).origin!=='https://internal.invalid')return response(403,{error:'internal only'});
   const path=new URL(req.url).pathname.slice(1),p=await req.json();
   if(path==='event'){
    if(p.event.kind!=='suggestion'&&!this.catalog.has(p.event.slug)){await this.refreshCatalog(p.context.now,true);if(!this.catalog.has(p.event.slug))return response(400,{error:'unknown tool'});}
    const r=this.store.accept(p.event,p.context);
    if(r.status===201&&!await this.state.storage.getAlarm())await this.state.storage.setAlarm(Date.now()+HOUR);
    return response(r.status,r.data);
   }
   if(path==='snapshot')return response(200,this.store.snapshot(p.now));
   if(path==='pending')return response(200,{pending:this.store.pending()});
   if(path==='decide'){const r=this.store.mark(p.id,p.slug,p.status);return response(r.status,r.data);}
   return response(404,{error:'internal path'});
  }catch{return response(503,{error:'community temporarily unavailable'});}
 }
 async alarm(){const now=Date.now();this.store.prune(now);await this.refreshCatalog(now);await this.state.storage.setAlarm(Date.now()+HOUR);}
}
export default {fetch:createHandler()};
