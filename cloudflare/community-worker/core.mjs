
const DAY=86400000, MIN=60000, SESSION_MS=30*DAY, MAX_BODY=8192, MAX_ACTOR_EVENTS=128;
export const LIMITS=Object.freeze({viewDaily:8000,ratingDaily:600,suggestionDaily:100,unitsDaily:80000,actorPerMinute:12,networkPerMinute:120,suggestionsDay:2,weights:{view:8,rating:14,suggestion:14}});
const encoder=new TextEncoder();
const text=(x,min,max)=>typeof x==='string'&&x.length>=min&&x.length<=max&&!/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(x);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x);
const exact=(o,fields)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===fields.length&&fields.every(k=>Object.hasOwn(o,k));
const b64=x=>btoa(String.fromCharCode(...x)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const unb64=x=>Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
export const hex=x=>Array.from(new Uint8Array(x),n=>n.toString(16).padStart(2,'0')).join('');
export async function hmac(secret,purpose,value){
 if(typeof secret!=='string'||secret.length<32)throw new Error('secret unavailable');
 const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(purpose+'\0'+value)));
}
export async function digest(v){return hex(await crypto.subtle.digest('SHA-256',encoder.encode(JSON.stringify(v))));}
export function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
export async function mintSession(secret,now){const data=b64(encoder.encode(JSON.stringify({id:crypto.randomUUID(),exp:now+SESSION_MS})));return data+'.'+await hmac(secret,'session',data);}
export async function verifySession(secret,token,now){try{
 if(typeof token!=='string'||token.length>512)return null;
 const [body,sig,...rest]=token.split('.');if(rest.length||!equal(sig,await hmac(secret,'session',body)))return null;
 const p=JSON.parse(new TextDecoder().decode(unb64(body)));return uuid(p.id)&&Number.isSafeInteger(p.exp)&&p.exp>now?{actor:await hmac(secret,'actor',p.id),expires:p.exp}:null;
 }catch{return null;}}
export function redactPublic(s){return s.replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g,'[contact removed]').replace(/(?:\+?[0-9][\s().-]*){8,15}/g,'[contact removed]');}
export function normalizeEvent(p,catalog){
 if(!p||!uuid(p.event))return null;
 if(p.kind==='view'&&exact(p,['event','kind','slug'])&&catalog.has(p.slug))return {event:p.event,kind:p.kind,slug:p.slug};
 if(p.kind==='rating'&&exact(p,['event','kind','slug','rating','name','comment'])&&catalog.has(p.slug)&&Number.isInteger(p.rating)&&p.rating>=1&&p.rating<=5&&text(p.name,1,60)&&text(p.comment,0,500)){
 return {event:p.event,kind:p.kind,slug:p.slug,rating:p.rating,name:redactPublic(p.name).slice(0,60),comment:redactPublic(p.comment).slice(0,500)};}
 if(p.kind==='suggestion'&&exact(p,['event','kind','toolName','type','email','message'])&&text(p.toolName,1,200)&&['new','bug','update','this'].includes(p.type)&&text(p.email,0,200)&&(!p.email||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))&&text(p.message.trim(),1,5000)){
 return {event:p.event,kind:p.kind,slug:'',toolName:p.toolName,type:p.type==='this'?'update':p.type,email:p.email,message:p.message};}
 return null;
}
export async function readBody(req,max=MAX_BODY){if(!req.body)return null;const reader=req.body.getReader(),parts=[];let length=0;try{while(true){const x=await reader.read();if(x.done)break;length+=x.value.byteLength;if(length>max){await reader.cancel();return null;}parts.push(x.value);}const all=new Uint8Array(length);let offset=0;for(const p of parts){all.set(p,offset);offset+=p.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all));}catch{return null;}}
export function response(code,data,extra={}){return new Response(JSON.stringify(data),{status:code,headers:{'content-type':'application/json; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer',...extra}});}
export async function verifyTurnstile({secret,token,hostname,action,fetcher=fetch}){
 if(typeof secret!=='string'||!secret||!text(token,1,2048))return false;
 try{
  const r=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({secret,response:token}),signal:AbortSignal.timeout(5000),redirect:'error'});
  if(!r.ok)return false;const v=await r.json();
  return v.success===true&&v.hostname===hostname&&v.action===action;
 }catch{return false;}
}
const ddl=[
'CREATE TABLE IF NOT EXISTS catalog_meta(id INTEGER PRIMARY KEY CHECK(id=1),slugs TEXT NOT NULL,attempted INTEGER NOT NULL,refreshed INTEGER NOT NULL)',
'CREATE TABLE IF NOT EXISTS actor(id TEXT PRIMARY KEY,data TEXT NOT NULL,expires INTEGER NOT NULL) WITHOUT ROWID',
'CREATE INDEX IF NOT EXISTS actor_exp ON actor(expires)',
'CREATE TABLE IF NOT EXISTS net(id TEXT PRIMARY KEY,minute INTEGER NOT NULL,n INTEGER NOT NULL,expires INTEGER NOT NULL) WITHOUT ROWID',
'CREATE INDEX IF NOT EXISTS net_exp ON net(expires)',
'CREATE TABLE IF NOT EXISTS budget(day TEXT PRIMARY KEY,units INTEGER NOT NULL,views INTEGER NOT NULL,ratings INTEGER NOT NULL DEFAULT 0,suggestions INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID',
'CREATE TABLE IF NOT EXISTS stats(slug TEXT PRIMARY KEY,views INTEGER NOT NULL DEFAULT 0,sum INTEGER NOT NULL DEFAULT 0,count INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID',
'CREATE TABLE IF NOT EXISTS reviews(id TEXT PRIMARY KEY,slug TEXT NOT NULL,created INTEGER NOT NULL,rating INTEGER NOT NULL,name TEXT NOT NULL,comment TEXT NOT NULL) WITHOUT ROWID',
'CREATE INDEX IF NOT EXISTS reviews_slug ON reviews(slug,created DESC)',
'CREATE TABLE IF NOT EXISTS suggestions(id TEXT PRIMARY KEY,created INTEGER NOT NULL,status TEXT NOT NULL,toolName TEXT NOT NULL,type TEXT NOT NULL,email TEXT NOT NULL,message TEXT NOT NULL,slug TEXT NOT NULL DEFAULT \'\') WITHOUT ROWID',
'CREATE INDEX IF NOT EXISTS suggestion_status ON suggestions(status,created DESC)',
];
const trimMap=(o,pred)=>Object.fromEntries(Object.entries(o||{}).filter(([,v])=>pred(v)));
const err=(status,error)=>({status,data:{error}});
export class CommunityStore{
 constructor(storage,{limits=LIMITS,catalog}={}){this.storage=storage;this.sql=storage.sql;this.limits=limits;this.catalog=catalog;for(const q of ddl)this.sql.exec(q);}
 rows(q,...args){return this.sql.exec(q,...args).toArray();}
 one(q,...args){return this.rows(q,...args)[0];}
 run(q,...args){return this.sql.exec(q,...args);}
 transact(fn){return this.storage.transactionSync(fn);}
 accept(p,context){
  const {actor,actorExpires,net,now,payloadDigest}=context;const date=new Date(now).toISOString().slice(0,10),minute=Math.floor(now/MIN),weight=this.limits.weights[p.kind];
  return this.transact(()=>{
   const old=this.one('SELECT data FROM actor WHERE id=?',actor);
   const state=old?JSON.parse(old.data):{views:{},ratings:{},events:{},suggestions:[],minute:0,n:0};
   state.views=trimMap(state.views,v=>v>now-DAY);state.ratings=trimMap(state.ratings,v=>v>now-SESSION_MS);
   state.events=trimMap(state.events,v=>v.ts>now-DAY);
   state.suggestions=state.suggestions.filter(x=>x.ts>now-DAY);
   const oldEvent=state.events[p.event];if(oldEvent)return oldEvent.digest===payloadDigest?{status:200,data:{duplicate:true,id:p.event}}:err(409,'event conflict');
   if(p.kind==='view'&&state.views[p.slug])return err(429,'already counted in last 24h');
   if(p.kind==='rating'&&state.ratings[p.slug])return err(429,'already rated');
   if(p.kind==='suggestion'&&state.suggestions.some(x=>x.digest===payloadDigest))return {status:200,data:{duplicate:true,id:state.suggestions.find(x=>x.digest===payloadDigest).id}};
   if(p.kind==='suggestion'&&state.suggestions.length>=this.limits.suggestionsDay)return err(429,'suggestion limit');
   if(state.minute!==minute){state.minute=minute;state.n=0;}
   if(state.n>=this.limits.actorPerMinute)return err(429,'session burst');
   const network=this.one('SELECT minute,n FROM net WHERE id=?',net);
   const n=network?.minute===minute?network.n:0;
   if(n>=this.limits.networkPerMinute)return err(429,'network burst');
   if(Object.keys(state.events).length>=MAX_ACTOR_EVENTS||Object.keys(state.ratings).length>=MAX_ACTOR_EVENTS)return err(429,'session event limit');
   const budget=this.one('SELECT units,views,ratings,suggestions FROM budget WHERE day=?',date)||{units:0,views:0,ratings:0,suggestions:0};
   if(budget.units+weight>this.limits.unitsDaily||(p.kind==='view'&&budget.views>=this.limits.viewDaily)||(p.kind==='rating'&&budget.ratings>=this.limits.ratingDaily)||(p.kind==='suggestion'&&budget.suggestions>=this.limits.suggestionDaily))return err(429,'community capacity');
   if(p.kind==='rating'&&this.one('SELECT id FROM reviews WHERE id=?',p.event)||p.kind==='suggestion'&&this.one('SELECT id FROM suggestions WHERE id=?',p.event))return err(409,'event conflict');
   state.events[p.event]={digest:payloadDigest,ts:now};state.n++;
   if(p.kind==='view'){state.views[p.slug]=now;this.run('INSERT INTO stats(slug,views) VALUES(?,1) ON CONFLICT(slug) DO UPDATE SET views=views+1',p.slug);}
   if(p.kind==='rating'){
    state.ratings[p.slug]=now;
    this.run('INSERT INTO reviews VALUES(?,?,?,?,?,?)',p.event,p.slug,now,p.rating,p.name,p.comment);
    this.run('INSERT INTO stats(slug,sum,count) VALUES(?,?,1) ON CONFLICT(slug) DO UPDATE SET sum=sum+excluded.sum,count=count+1',p.slug,p.rating);
    this.run('DELETE FROM reviews WHERE id IN (SELECT id FROM reviews WHERE slug=? ORDER BY created DESC,id DESC LIMIT -1 OFFSET 15)',p.slug);
   }
   if(p.kind==='suggestion'){state.suggestions.push({ts:now,digest:payloadDigest,id:p.event});this.run('INSERT INTO suggestions(id,created,status,toolName,type,email,message) VALUES(?,?,?,?,?,?,?)',p.event,now,'pending',p.toolName,p.type,p.email,p.message);}
   this.run('INSERT INTO actor VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,expires=excluded.expires',actor,JSON.stringify(state),actorExpires);
   this.run('INSERT INTO net VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET minute=excluded.minute,n=excluded.n,expires=excluded.expires',net,minute,n+1,now+DAY);
   this.run('INSERT INTO budget VALUES(?,?,?,?,?) ON CONFLICT(day) DO UPDATE SET units=units+excluded.units,views=views+excluded.views,ratings=ratings+excluded.ratings,suggestions=suggestions+excluded.suggestions',date,weight,p.kind==='view'?1:0,p.kind==='rating'?1:0,p.kind==='suggestion'?1:0);
   return {status:201,data:{accepted:true,id:p.event}};
  });
 }
 // Capped work per alarm; delete short-lived network tags and expired sessions.
 // Approved/rejected suggestions are stripped of PII immediately; pending inbox is bounded by retention.
 prune(now){return this.transact(()=>{this.run('DELETE FROM net WHERE id IN (SELECT id FROM net WHERE expires<=? LIMIT 2000)',now);this.run('DELETE FROM actor WHERE id IN (SELECT id FROM actor WHERE expires<=? LIMIT 2000)',now);this.run('DELETE FROM budget WHERE day<?',new Date(now-7*DAY).toISOString().slice(0,10));this.run("DELETE FROM suggestions WHERE id IN(SELECT id FROM suggestions WHERE status='pending' AND created<? LIMIT 200)",now-90*DAY);});}
 snapshot(now){
  const stats={},ratings={},reviews={},live={};
  for(const r of this.rows('SELECT * FROM stats')){if(!this.catalog.has(r.slug))continue;if(r.views>0)stats[r.slug]=r.views;if(r.count>0)ratings[r.slug]={sum:r.sum,count:r.count};}
  for(const r of this.rows('SELECT slug,rating,name,comment,created FROM reviews ORDER BY created DESC,id DESC LIMIT 10000')){if(!this.catalog.has(r.slug))continue;const list=reviews[r.slug]||=[];if(list.length<15)list.push({rating:r.rating,name:r.name,comment:r.comment,createdAt:new Date(r.created).toISOString()});}
  for(const r of this.rows("SELECT id,slug FROM suggestions WHERE status='live' ORDER BY created DESC LIMIT 20000"))if(!r.slug||this.catalog.has(r.slug))live['gw_'+r.id]={status:'live',toolUrl:'/?tool='+r.slug};
  return {schema:1,generatedAt:now,stats,ratings,reviews,live};
 }
 pending(){return this.rows("SELECT id,created,toolName,type,email,message FROM suggestions WHERE status='pending' ORDER BY created DESC,id DESC LIMIT 50");}
 mark(id,slug,status){if(!uuid(id)||!['live','rejected'].includes(status)||typeof slug!=='string'||(slug&&!this.catalog.has(slug)))return err(400,'invalid decision');return this.transact(()=>{
  const old=this.one('SELECT status FROM suggestions WHERE id=?',id);if(!old)return err(404,'not found');
  if(old.status!== 'pending')return old.status===status?{status:200,data:{duplicate:true}}:err(409,'already decided');
  this.run("UPDATE suggestions SET status=?,slug=?,toolName='',type='',email='',message='' WHERE id=?",status,slug,id);
  return {status:200,data:{accepted:true}};
 });}
}
