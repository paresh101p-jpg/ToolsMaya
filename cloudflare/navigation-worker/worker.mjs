// Isolated admin publisher. Deploy only after owner approval and route setup.
// No service-account key, no Firebase client calls, no dynamic JavaScript/media execution.
const ORIGIN='https://toolsmaya.com', PROJECT='toolsmaya-web-46cb8', OWNER='paresh10p@gmail.com';
const JWKS='https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const CONFIG='/api/navigation-config', MEDIA='/api/navigation-media/';
const MAX_CONFIG=192*1024, MAX_MEDIA=2000000, KV_KEY='navigation-config-v1';
const roles=new Set('walk walk2 walk3 run wave namaste point hair dance dancestep spin dupatta sit lotus sitfloor smilewalk fall1 fall2 idle jump'.split(' '));
const id=x=>typeof x==='string'&&/^[a-z0-9_-]{1,48}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const text=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n;
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const exact=(x,required,optional=[])=>x&&typeof x==='object'&&!Array.isArray(x)&&required.every(k=>Object.hasOwn(x,k))&&Object.keys(x).every(k=>required.includes(k)||optional.includes(k));
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
const hash=async bytes=>hex(await crypto.subtle.digest('SHA-256',bytes));
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const fail=(msg,status=400)=>Object.assign(Error(msg),{status});
function assert(value,msg='Invalid payload'){if(!value)throw fail(msg);}
function objectEntries(x,max){assert(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length<=max);return Object.entries(x);}
function timestamp(x,now=Date.now()){return int(x,1,now+60000);}
function festivalValid(f,now) {
  assert(exact(f,['version','rotationIntervalSeconds','updatedAtMs','schedules'])&&f.version===1&&timestamp(f.updatedAtMs,now)&&int(f.rotationIntervalSeconds,10,86400)&&Array.isArray(f.schedules)&&f.schedules.length<=500,'Invalid festival configuration');
  const keys=['name','customBadgeText','badgeText','effectStyle','primaryColor','palette','emoji','showMascot','startDate','endDate','enabled'],seen=new Set();
  for(const s of f.schedules) {
    assert(exact(s,['id','festivalId','startMs','endMs'],keys)&&typeof s.id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s.id)&&!seen.has(s.id)&&id(s.festivalId)&&int(s.startMs,1,253402282799999)&&int(s.endMs,s.startMs,253402282799999),'Invalid festival schedule');
    seen.add(s.id);
    for(const key of keys)if(Object.hasOwn(s,key)) {
      const v=s[key];
      if(['enabled','showMascot'].includes(key))assert(typeof v==='boolean');
      else if(key==='palette')assert(Array.isArray(v)&&v.length<=20&&v.every(c=>/^#[0-9A-Fa-f]{6}$/.test(c)));
      else if(key==='primaryColor')assert(/^#[0-9A-Fa-f]{6}$/.test(v));
      else if(['startDate','endDate'].includes(key))assert(/^\d{4}-\d{2}-\d{2}$/.test(v));
      else assert(text(v,500));
    }
  }
}
function mediaPath(url,character,role,sha) {
  if(character==='maya'&&url==='/assets/maya-3d/'+role+'.webp')return true;
  if(url===MEDIA+character+'/'+sha.slice(0,32)+'/'+role+'.webp')return true;
  const m=typeof url==='string'&&url.match(/^\/assets\/maya-3d\/([a-z0-9_-]{1,48})\/([a-z0-9_-]{1,64})\/([a-z0-9_-]{1,48})\.webp$/);
  return !!m&&m[1]===character&&m[3]===role;
}
function mediaValid(m,now) {
  if(m===null)return;
  assert(exact(m,['version','updatedAtMs','defaultCharacter','characters','presets'])&&m.version===1&&timestamp(m.updatedAtMs,now)&&id(m.defaultCharacter),'Invalid media manifest');
  assert(enc.encode(JSON.stringify(m)).length<=96*1024,'Media manifest exceeds 96 KiB');
  const chars=objectEntries(m.characters,8),presets=objectEntries(m.presets,128);
  assert(chars.length>0&&Object.hasOwn(m.characters,m.defaultCharacter),'Missing default character');
  for(const [name,c] of chars) {
    assert(id(name)&&exact(c,['label','clips'])&&text(c.label,60),'Invalid character');
    const clips=objectEntries(c.clips,20);
    assert(Object.hasOwn(c.clips,'walk')&&Object.hasOwn(c.clips,'wave'),'Each character needs walk and wave');
    for(const [role,a] of clips) {
      assert(roles.has(role)&&exact(a,['url','sha256','mime','bytes','width','height','durationMs','facing'])&&/^[a-f0-9]{64}$/.test(a.sha256)&&a.mime==='image/webp'&&
        int(a.bytes,1,MAX_MEDIA)&&int(a.width,64,1024)&&int(a.height,64,1024)&&int(a.durationMs,250,15000)&&['right','left','front'].includes(a.facing)&&mediaPath(a.url,name,role,a.sha256),'Invalid animation clip');
    }
  }
  for(const [festival,p] of presets) {
    assert(id(festival)&&exact(p,['characterId','actions','pace'])&&id(p.characterId)&&Object.hasOwn(m.characters,p.characterId)&&
      Array.isArray(p.actions)&&p.actions.length<=20&&new Set(p.actions).size===p.actions.length&&p.actions.every(a=>roles.has(a)&&!['fall1','fall2'].includes(a)&&Object.hasOwn(m.characters[p.characterId].clips,a))&&['gentle','normal','festive'].includes(p.pace),'Invalid festival character preset');
  }
}
export function validateConfig(c,now=Date.now()) {
  assert(exact(c,['version','updatedAtMs','festival','media'])&&c.version===1&&timestamp(c.updatedAtMs,now),'Invalid versioned configuration');
  festivalValid(c.festival,now);mediaValid(c.media,now);
  return c;
}
function b64(s) {
  assert(typeof s==='string'&&/^[A-Za-z0-9_-]+$/.test(s)&&s.length<=16000,'Malformed token');
  const raw=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
let jwksCache=null, jwksUntil=0;
async function keys(fetcher,now) {
  if(jwksCache&&now<jwksUntil)return jwksCache;
  const r=await fetcher(JWKS,{redirect:'manual',signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw fail('Authentication keys unavailable',503);
  const j=await r.json();if(!Array.isArray(j.keys))throw fail('Authentication keys unavailable',503);
  jwksCache=j.keys;const maxAge=Number((r.headers.get('cache-control')||'').match(/max-age=(\d+)/)?.[1]||300);
  jwksUntil=now+1000*Math.max(60,Math.min(3600,maxAge));return jwksCache;
}
export async function verifyOwner(token,{fetcher=fetch,now=Date.now()}={}) {
  try {
    assert(typeof token==='string'&&token.length<=16000);
    const parts=token.split('.');assert(parts.length===3);
    const h=JSON.parse(dec.decode(b64(parts[0]))),p=JSON.parse(dec.decode(b64(parts[1])));
    assert(h.alg==='RS256'&&text(h.kid,128)&&p.iss==='https://securetoken.google.com/'+PROJECT&&p.aud===PROJECT&&
      p.email===OWNER&&p.email_verified===true&&text(p.sub,128)&&p.sub===p.user_id&&
      int(p.exp,Math.floor(now/1000)+1,Math.floor(now/1000)+7200)&&int(p.iat,1,Math.floor(now/1000)+30)&&
      int(p.auth_time,1,Math.floor(now/1000)+30)&&['google.com','password'].includes(p.firebase?.sign_in_provider));
    const list=await keys(fetcher,now);
    const j=list.find(k=>k.kid===h.kid&&k.kty==='RSA'&&k.alg==='RS256'&&k.use==='sig');
    assert(j);
    const key=await crypto.subtle.importKey('jwk',j,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    assert(await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64(parts[2]),enc.encode(parts[0]+'.'+parts[1])));
    return p.sub;
  }catch(e){if(e.status===503)throw e;throw fail('Verified owner authorization required',403);}
}
function cors(req,owner=false) {
  const h={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Cache-Control':owner?'private, no-store':'public, max-age=300'};
  if(req.headers.get('Origin')===ORIGIN)h['Access-Control-Allow-Origin']=ORIGIN;
  return h;
}
function json(req,body,status=200,extra={},owner=false){
  return new Response(JSON.stringify(body),{status,headers:{...cors(req,owner),'Content-Type':'application/json; charset=utf-8',...extra}});
}
async function bodyBounded(req,max){
  const n=Number(req.headers.get('content-length')||0);if(n>max)throw fail('Payload too large',413);
  assert(req.body,'Missing request body');
  const reader=req.body.getReader(),chunks=[];let length=0;
  for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>max){await reader.cancel();throw fail('Payload too large',413);}chunks.push(value);}
  const bytes=new Uint8Array(length);let offset=0;for(const v of chunks){bytes.set(v,offset);offset+=v.byteLength;}return bytes;
}
export function webpDimensions(bytes) {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),tag=n=>String.fromCharCode(...bytes.slice(n,n+4));
  assert(bytes.length>=30&&tag(0)==='RIFF'&&tag(8)==='WEBP'&&view.getUint32(4,true)+8===bytes.length,'Invalid WebP signature');
  let width,height,hasImage=false;
  for(let p=12;p+8<=bytes.length;){
    const kind=tag(p),n=view.getUint32(p+4,true),d=p+8;assert(d+n<=bytes.length,'Invalid WebP chunk');
    if(kind==='VP8X'){assert(n===10);width=1+bytes[d+4]+256*bytes[d+5]+65536*bytes[d+6];height=1+bytes[d+7]+256*bytes[d+8]+65536*bytes[d+9];}
    else if(kind==='VP8 '){assert(n>=10&&bytes[d+3]===0x9d&&bytes[d+4]===1&&bytes[d+5]===0x2a);if(!width){width=view.getUint16(d+6,true)&0x3fff;height=view.getUint16(d+8,true)&0x3fff;}hasImage=true;}
    else if(kind==='VP8L'){assert(n>=5&&bytes[d]===0x2f);const b=view.getUint32(d+1,true);if(!width){width=(b&0x3fff)+1;height=((b>>>14)&0x3fff)+1;}hasImage=true;}
    else if(kind==='ANMF'){assert(n>=16);hasImage=true;}
    p=d+n+(n%2);assert(p<=bytes.length);
  }
  assert(hasImage&&int(width,64,1024)&&int(height,64,1024),'WebP dimensions must be 64–1024 pixels');
  return {width,height};
}
async function owner(req){assert(req.headers.get('Origin')===ORIGIN,'Canonical owner origin required');const a=req.headers.get('Authorization')||'';if(!a.startsWith('Bearer '))throw fail('Verified owner authorization required',403);return verifyOwner(a.slice(7));}
const etag=async text=>'"'+await hash(enc.encode(text))+'"';
function assetMatch(path){const m=path.match(/^\/api\/navigation-media\/([a-z0-9_-]{1,48})\/([a-f0-9]{32})\/([a-z0-9_-]{1,48})\.webp$/);return m&&id(m[1])&&roles.has(m[3])?m:null;}
async function handle(req,env){
  const url=new URL(req.url);if(url.origin!==ORIGIN||url.search||url.hash)return json(req,{error:'Not found'},404,{},true);
  const path=url.pathname, asset=assetMatch(path);
  if(path!==CONFIG&&!asset)return json(req,{error:'Not found'},404,{},true);
  if(!env.NAVIGATION_KV)throw fail('Navigation storage unavailable',503);
  if(req.method==='OPTIONS'){
    if(req.headers.get('Origin')!==ORIGIN)throw fail('Canonical owner origin required',403);
    return new Response(null,{status:204,headers:{...cors(req,true),'Access-Control-Allow-Methods':'GET, HEAD, PUT, OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type,If-Match,If-None-Match','Access-Control-Max-Age':'600'}});
  }
  if(path===CONFIG&&(req.method==='GET'||req.method==='HEAD')){
    const raw=await env.NAVIGATION_KV.get(KV_KEY,{cacheTtl:60});if(!raw)return json(req,{error:'No published navigation configuration'},404,{},true);
    const tag=await etag(raw),headers={...cors(req),ETag:tag,'Content-Type':'application/json; charset=utf-8'};
    if(req.headers.get('If-None-Match')===tag)return new Response(null,{status:304,headers});
    return new Response(req.method==='HEAD'?null:raw,{headers});
  }
  if(asset&&(req.method==='GET'||req.method==='HEAD')){
    const key='asset:'+path,meta=await env.NAVIGATION_KV.getWithMetadata(key,{type:'arrayBuffer',cacheTtl:3600});
    if(!meta.value)return json(req,{error:'Media not found'},404,{},true);
    const headers={...cors(req),ETag:'"'+meta.metadata.sha256+'"','Content-Type':'image/webp','Content-Length':String(meta.value.byteLength),'Cache-Control':'public, max-age=31536000, immutable'};
    if(req.headers.get('If-None-Match')===headers.ETag)return new Response(null,{status:304,headers});
    return new Response(req.method==='HEAD'?null:meta.value,{headers});
  }
  if(req.method!=='PUT')return json(req,{error:'Method not allowed'},405,{},true);
  await owner(req);
  if(asset){
    assert(req.headers.get('Content-Type')==='image/webp','Only WebP is supported');
    const bytes=await bodyBounded(req,MAX_MEDIA),{width,height}=webpDimensions(bytes),sha256=await hash(bytes);
    assert(asset[2]===sha256.slice(0,32),'Media revision does not match SHA-256');
    const key='asset:'+path,metadata={sha256,width,height,bytes:bytes.byteLength,mime:'image/webp'};
    // Content-addressed route: repeated uploads of identical bytes never mutate an existing asset.
    const prior=await env.NAVIGATION_KV.getWithMetadata(key,{type:'stream'});
    if(prior.value){await prior.value.cancel();assert(prior.metadata.sha256===sha256,'Immutable media conflict');}
    else await env.NAVIGATION_KV.put(key,bytes,{metadata});
    return json(req,{url:path,...metadata},prior.value?200:201,{},true);
  }
  assert((req.headers.get('Content-Type')||'').split(';')[0]==='application/json','JSON required');
  const input=await bodyBounded(req,MAX_CONFIG);let draft;try{draft=JSON.parse(dec.decode(input));}catch{throw fail('Invalid JSON');}validateConfig(draft);
  const prior=await env.NAVIGATION_KV.get(KV_KEY),priorTag=prior?await etag(prior):null;
  if(prior?req.headers.get('If-Match')!==priorTag:req.headers.get('If-None-Match')!=='*')throw fail('Published version changed; reload before publishing',412);
  const priorTime=prior?JSON.parse(prior).updatedAtMs:0,now=Date.now();
  if(priorTime&&now-priorTime<1000)throw fail('Wait before publishing again',429);
  // All dynamic media must already exist with metadata matching the manifest.
  if(draft.media)for(const c of Object.values(draft.media.characters))for(const a of Object.values(c.clips)){
    if(!a.url.startsWith(MEDIA))continue;
    const record=await env.NAVIGATION_KV.getWithMetadata('asset:'+a.url,{type:'stream'});
    if(record.value)await record.value.cancel();
    assert(record.value&&record.metadata.sha256===a.sha256&&record.metadata.width===a.width&&record.metadata.height===a.height&&record.metadata.bytes===a.bytes,'Referenced media not uploaded or metadata mismatch');
  }
  draft.updatedAtMs=Math.max(now,priorTime+1);draft.festival.updatedAtMs=draft.updatedAtMs;
  if(draft.media)draft.media.updatedAtMs=draft.updatedAtMs;
  const raw=JSON.stringify(draft);await env.NAVIGATION_KV.put(KV_KEY,raw);
  // KV is eventually consistent; this receipt confirms the accepted write,
  // not global visibility or a particular device's refresh.
  return json(req,{accepted:true,updatedAtMs:draft.updatedAtMs,etag:await etag(raw)},200,{},true);
}
export default {async fetch(req,env){try{return await handle(req,env);}catch(e){return json(req,{error:e.status?e.message:'Navigation service unavailable'},e.status||503,{},true);}}};
