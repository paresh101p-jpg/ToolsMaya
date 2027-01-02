#!/usr/bin/env node
/**
 * Fetches tool_stats and tool_rating_stats from Firestore once during build/deploy
 * and writes a static snapshot to assets/stats-snapshot.json so the frontend
 * can load all tool view counts and ratings from Cloudflare CDN with 0 Firestore reads.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createSign } from 'node:crypto';
import { validSnapshot, normalizeReadTime, fullRefresh, optionsFor, mergeSnapshot, mayAttempt, REFRESH_MS } from '../../scripts/stats-snapshot-core.mjs';
import { validGateway, monotonicGateway, sourceParts, recoverGateway, mergeCommunity, COMMUNITY_HISTORY_REQUIRED } from '../../scripts/community-snapshot-overlay.mjs';

// Fixture-only copy of the proposed snapshot integration. It is never called by production.
if(process.env.COMMUNITY_STAGING_FIXTURE!=='true'||globalThis.__communityFixtureNetwork!==true||process.env.FIRESTORE_SNAPSHOT_SERVICE_ACCOUNT_JSON||process.env.FIRESTORE_EXISTING_SERVICE_ACCOUNT_JSON||process.env.FIREBASE_API_KEY)throw Error('Isolated mocked snapshot fixture required');
const FS_PROJECT = 'community-fixture-project';
const pagesProduction=process.env.MAYA_HOSTING_PROVIDER==='cloudflare-pages';
if(pagesProduction&&process.env.FIRESTORE_SNAPSHOT_AUTH_REQUIRED!=='true')throw Error('Cloudflare production requires authenticated snapshot access');
const FS_KEY = process.env.FIREBASE_API_KEY || '';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FS_PROJECT}/databases/(default)/documents`;
const OUT_FILE = path.resolve(process.cwd(), 'assets/stats-snapshot.json');
const gatewayRequested=pagesProduction&&(COMMUNITY_HISTORY_REQUIRED||process.env.MAYA_COMMUNITY_SNAPSHOT_ENABLED==='true');
const gatewayParts=Object.create(null);

const STATE_FILE=path.resolve('scripts/.snapshot-state/state.json');
const state=(()=>{try{const x=JSON.parse(fs.readFileSync(STATE_FILE,'utf8'));return x&&typeof x==='object'&&!Array.isArray(x)?x:{};}catch{return {};}})();
function saveState(){
  fs.mkdirSync(path.dirname(STATE_FILE),{recursive:true});
  const tmp=STATE_FILE+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(state));fs.renameSync(tmp,STATE_FILE);
}
function publish(file,data){
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,JSON.stringify(data));
}
let authPromise;
async function authHeaders(){
  if(!authPromise)authPromise=(async()=>{
    // Dedicated least-privilege credential preferred; the already-verified website
    // Firebase service account is an explicit Pages-only fallback if absent.
    // An invalid dedicated credential is never silently replaced or retried anonymously.
    const raw=process.env.FIRESTORE_SNAPSHOT_SERVICE_ACCOUNT_JSON||(pagesProduction?process.env.FIRESTORE_EXISTING_SERVICE_ACCOUNT_JSON:'');
    if(!raw){
      if(process.env.FIRESTORE_SNAPSHOT_AUTH_REQUIRED==='true')throw Error('Snapshot authentication required; secret missing');
      return {};
    }
    let service;
    try{service=JSON.parse(raw);}catch{throw Error('Invalid snapshot service-account JSON');}
    if(!service.client_email||!service.private_key||service.project_id!==FS_PROJECT)throw Error('Snapshot credential must target the website Firebase project');
    const base64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
    const iat=Math.floor(Date.now()/1000),aud='https://oauth2.googleapis.com/token';
    const payload=base64({alg:'RS256',typ:'JWT'})+'.'+base64({iss:service.client_email,scope:'https://www.googleapis.com/auth/datastore',aud,iat,exp:iat+600});
    const signer=createSign('RSA-SHA256');
    signer.update(payload);
    const assertion=payload+'.'+signer.sign(service.private_key).toString('base64url');
    const res=await fetch(aud,{method:'POST',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
    if(!res.ok)throw Error('Snapshot OAuth token HTTP '+res.status);
    const token=await res.json();
    if(typeof token.access_token!=='string'||!token.access_token)throw Error('Invalid snapshot OAuth token');
    return {Authorization:'Bearer '+token.access_token};
  })();
  return authPromise;
}
async function queryPage(collectionId, selectFields, options = {}, readTime) {
  const headers=await authHeaders();
  const res = await fetch(`${FS_BASE}:runQuery${headers.Authorization?'':'?key='+encodeURIComponent(FS_KEY)}`, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        select: { fields: selectFields.map((fieldPath) => ({ fieldPath })) },
        limit: 1500, ...options
      }, ...(readTime?{readTime}:{})
    })
  });
  if (!res.ok) throw new Error(`Firestore ${collectionId} HTTP ${res.status}`);
  const batch=await res.json();
  if(!Array.isArray(batch)||batch.some(r=>r.error))throw Error('Invalid Firestore response');
  return batch;
}
async function serverReadTime(){
  // Probe at most one document to establish an exact consistent server timestamp.
  const batch=await queryPage('tool_stats',['slug'],{limit:1});
  return normalizeReadTime(batch.filter(r=>r.readTime).at(-1)?.readTime);
}

// Follow a stable cursor when the tool catalog outgrows one page.
// Stop on a repeated cursor or an unexpectedly large collection.
async function runQuery(collection, fields, options = {}, readTime) {
  const orderBy = [...(options.orderBy || []), {
    field: { fieldPath: '__name__' }, direction: options.orderBy?.[0]?.direction || 'ASCENDING'
  }];
  const rows = [];
  let startAt;
  for (let page = 0; page < 3; page++) {
    const batch = await queryPage(collection, fields, { ...options, orderBy, startAt }, readTime);
    if (!Array.isArray(batch) || batch.some(r => r.error)) throw new Error('Invalid query result');
    const docs = batch.filter(row => row.document);
    rows.push(...docs);
    if (docs.length < 1500) return rows;
    const last = docs.at(-1).document;
    if (!last.name || last.name === startAt?.values.at(-1).referenceValue) break;
    const values = orderBy.map(({field}) => field.fieldPath === '__name__'
      ? { referenceValue: last.name } : last.fields[field.fieldPath]);
    startAt = { values, before: false };
  }
  throw new Error('Snapshot read budget reached for ' + collection);
}

async function previousSnapshot(file,field,valid,interval){
  let prior;
  const accept=value=>{
    try {
      const {legacy,gateway}=sourceParts(field,value);
      if(!valid(legacy))return;
      if(gateway&&(!gatewayParts[field]||gateway.generatedAt>gatewayParts[field].generatedAt))gatewayParts[field]=gateway;
      if(!prior||legacy.generatedAt>prior.generatedAt||(legacy.generatedAt===prior.generatedAt&&legacy.schema===2&&prior.schema!==2))prior=legacy;
    } catch { /* Corrupt overlay is never used as Firebase baseline. */ }
  };
  try{accept(JSON.parse(fs.readFileSync(file,'utf8')));}catch{}
  accept(state[field]?.snapshot);
  const relative=path.relative(process.cwd(),file).split(path.sep).join('/');
  for(const origin of pagesProduction?['https://staging.invalid']:['https://staging.invalid','https://'+FS_PROJECT+'.web.app']){
    // Cloudflare first. Only contact origin if local/CDN copies are stale/missing.
    // Once activated, Pages reads the CDN on approved builds to recover separated overlay state,
    // even if CI cache was discarded. No extra Firestore queries.
    if(prior&&Date.now()-prior.generatedAt<interval&&!gatewayRequested&&!state.gateway?.snapshot&&!Object.keys(gatewayParts).length)break;
    try{
      const res=await fetch(origin+'/'+relative,{redirect:'error',signal:AbortSignal.timeout(8000)});
      if(res.ok)accept(await res.json());
    }catch{console.warn(field+' hosted snapshot unavailable');}
  }
  return prior;
}
function record(field,snapshot,attemptedAt){
  state[field]={snapshot,attemptedAt};
  saveState();
}
async function main(){
  const field='stats';
  const previous=await previousSnapshot(OUT_FILE,field,validSnapshot,REFRESH_MS);
  const now=Date.now(),lastAttempt=state[field]?.attemptedAt;
  if(!mayAttempt(previous,lastAttempt,REFRESH_MS,now)){
    if(!previous)throw Error('Stats retry cooldown active without a valid previous snapshot');
    publish(OUT_FILE,previous);
    console.log('Reused last-good stats without Firestore queries');
    return;
  }
  record(field,previous,now); // durable before any read; retries not per deploy
  let snapshot=previous;
  try{
    const readTime=await serverReadTime();
    const full=fullRefresh(previous,Date.parse(readTime));
    const opts=optionsFor(previous,full);
    const [statsRows,ratingRows]=await Promise.all([
      runQuery('tool_stats',['slug','views','updatedAt'],opts,readTime),
      runQuery('tool_rating_stats',['slug','ratingSum','ratingCount','updatedAt'],opts,readTime)
    ]);
    snapshot=mergeSnapshot(previous,statsRows,ratingRows,readTime,full);
    console.log('Stats '+(full?'full':'incremental')+' refresh: '+statsRows.length+' view docs, '+ratingRows.length+' rating docs');
  }catch(error){
    if(!previous)throw Error('Cannot publish stats without a valid snapshot: '+error.message);
    console.warn('Stats refresh failed; retaining last-good data:',error.message);
  }
  record(field,snapshot,now);publish(OUT_FILE,snapshot);
}

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8')).tools;
const slugs = new Set(catalog.map(t => t.slug));
const byName = new Map(catalog.map(t => [t.name?.trim().toLowerCase(), t.slug]));
const safeId = id => /^[a-zA-Z0-9_-]{1,160}$/.test(id);
function checkCommunity(snapshot, field) {
  const map = snapshot?.[field];
  if (!Number.isSafeInteger(snapshot?.generatedAt) || snapshot.generatedAt <= 0 ||
      snapshot.generatedAt > Date.now() || !map || typeof map !== 'object' || Array.isArray(map)) return false;
  return Object.entries(map).every(([key, v]) => safeId(key) && (field === 'live'
    ? v?.status === 'live' && /^\/\?tool=[a-z0-9-]*$/.test(v.toolUrl) && Object.keys(v).length === 2
    : Array.isArray(v) && v.every(r => Number.isInteger(r?.rating) && r.rating >= 1 && r.rating <= 5 &&
      typeof r.name === 'string' && typeof r.comment === 'string' && Number.isFinite(Date.parse(r.createdAt)) &&
      Object.keys(r).length === 4)));
}

async function buildReviews(previous) {
  // Reviews are append-only with server timestamps. Overlap the last minute for clock skew.
  const options = { orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }] };
  if (previous) options.where = { fieldFilter: {
    field: { fieldPath: 'createdAt' }, op: 'GREATER_THAN_OR_EQUAL',
    value: { timestampValue: new Date(previous.generatedAt - 60000).toISOString() }
  } };
  const rows = await runQuery('tool_reviews', ['slug','name','rating','comment','createdAt'], options);
  const reviews = Object.assign(Object.create(null), previous?.reviews);
  for (const {document} of rows) {
    const f = document?.fields;
    if (!f) continue;
    const slug = f.slug?.stringValue, rating = Number(f.rating?.integerValue ?? f.rating?.doubleValue);
    const time = Date.parse(f.createdAt?.timestampValue || document.createTime);
    if (!slugs.has(slug) || !Number.isInteger(rating) || rating < 1 || rating > 5 || !Number.isFinite(time)) continue;
    const entry = { rating, name: (f.name?.stringValue || 'Anonymous').slice(0,60),
      comment: (f.comment?.stringValue || '').slice(0,500), createdAt: new Date(time).toISOString() };
    const list = reviews[slug] ||= [];
    if (!list.some(r => r.createdAt === entry.createdAt && r.name === entry.name &&
        r.rating === rating && r.comment === entry.comment)) list.push(entry);
  }
  for (const list of Object.values(reviews)) {
    list.sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    list.splice(15);
  }
  return reviews;
}
async function buildLive(previous) {
  // Only public status and catalog links are exported. Never request message or email.
  const rows = await runQuery('suggestions', ['status','toolUrl','toolName'], {
    where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'live' } } }
  });
  const live = Object.assign(Object.create(null), previous?.live);
  for (const {document} of rows) {
    const f = document?.fields;
    if (f?.status?.stringValue !== 'live') continue;
    const id = document.name.split('/').pop();
    if (!safeId(id)) continue;
    const match = f.toolUrl?.stringValue?.match(/(?:[?&]tool=|\/tools\/)([a-z0-9-]+)/);
    const name = f.toolName?.stringValue?.trim().toLowerCase() || '';
    const normalized = name.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const slug = slugs.has(match?.[1]) ? match[1] : byName.get(name) ||
      (slugs.has(normalized) ? normalized : '');
    live[id] = { status: 'live', toolUrl: '/?tool=' + (slug || '') };
  }
  return live;
}
async function community(file,field,build){
  const out=path.resolve('assets',file+'.json'),interval=12*3600000;
  const previous=await previousSnapshot(out,field,s=>checkCommunity(s,field),interval);
  const now=Date.now(),lastAttempt=state[field]?.attemptedAt;
  let snapshot=previous;
  if(mayAttempt(previous,lastAttempt,interval,now)){
    record(field,previous,now);
    try{
      const fresh={generatedAt:now,[field]:await build(previous)};
      if(!checkCommunity(fresh,field))throw Error('Invalid snapshot');
      snapshot=fresh;
    }catch(error){
      if(!previous)throw Error('Cannot publish '+file+' without a valid snapshot: '+error.message);
      console.warn(file+' refresh failed, retaining previous data');
    }
    record(field,snapshot,now);
  }
  if(!snapshot)throw Error('Cannot publish '+file+' without a valid snapshot');
  publish(out,snapshot);
  console.log(file,snapshot===previous?'reused':'generated',Object.keys(snapshot[field]).length);
}

// One authenticated festival document export per six-hour window, only in Pages production.
const festivalKeys=new Set(['id','festivalId','name','customBadgeText','badgeText','effectStyle','primaryColor','palette','emoji','showMascot','startDate','endDate','startMs','endMs','enabled']);
function validFestival(d){
 if(!d||typeof d!=='object'||d.version!==1||!Number.isSafeInteger(d.updatedAtMs)||d.updatedAtMs<=0||d.updatedAtMs>Date.now()+60000||
  !Number.isSafeInteger(d.rotationIntervalSeconds)||d.rotationIntervalSeconds<=0||d.rotationIntervalSeconds>86400||
  !Array.isArray(d.schedules)||d.schedules.length>500||Object.keys(d).some(k=>!['version','updatedAtMs','rotationIntervalSeconds','schedules'].includes(k)))return false;
 const ids=new Set();
 return d.schedules.every(x=>{
  if(!x||typeof x!=='object'||Object.keys(x).some(k=>!festivalKeys.has(k))||typeof x.id!=='string'||!safeId(x.id)||ids.has(x.id)||typeof x.festivalId!=='string'||!safeId(x.festivalId)||!Number.isSafeInteger(x.startMs)||!Number.isSafeInteger(x.endMs)||x.endMs<x.startMs)return false;
  ids.add(x.id);
  for(const [key,value] of Object.entries(x)){if(['startMs','endMs'].includes(key))continue;if(key==='palette'){if(!Array.isArray(value)||value.length>20||value.some(v=>typeof v!=='string'||v.length>64))return false;}else if(['showMascot','enabled'].includes(key)){if(typeof value!=='boolean')return false;}else if(typeof value!=='string'||value.length>500)return false;}
  return true;
 });
}
async function festival(){
 const field='festival',out=path.resolve('assets/festival-nav.json'),now=Date.now(),lastAttempt=state[field]?.attemptedAt;
 let previous;const accept=d=>{if(validFestival(d)&&(!previous||d.updatedAtMs>previous.updatedAtMs))previous=d;};
 try{accept(JSON.parse(fs.readFileSync(out,'utf8')));}catch{}
 accept(state[field]?.snapshot);
 const due=!Number.isSafeInteger(lastAttempt)||lastAttempt>now||now-lastAttempt>=REFRESH_MS;
 if(due||!previous)try{const r=await fetch('https://staging.invalid/assets/festival-nav.json',{redirect:'error',signal:AbortSignal.timeout(8000)});if(r.ok)accept(await r.json());}catch{console.warn('festival public snapshot unavailable');}
 if(due){
  record(field,previous,now);
  try{
   const headers=await authHeaders();if(!headers.Authorization)throw Error('Festival export requires authenticated read');
   const r=await fetch(FS_BASE+'/app_config/festival_nav',{headers,signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Festival export HTTP '+r.status);
   const raw=(await r.json()).fields?.payloadJson?.stringValue;if(typeof raw!=='string'||Buffer.byteLength(raw)>100000)throw Error('Invalid festival payload');
   const fresh=JSON.parse(raw);if(!validFestival(fresh)||previous&&fresh.updatedAtMs<previous.updatedAtMs)throw Error('Invalid or regressed festival schedule');accept(fresh);
  }catch(e){if(!previous)throw Error('Cannot publish festival without valid snapshot: '+e.message);console.warn('Festival refresh failed; retaining last-good:',e.message);}
  record(field,previous,now);
 }
 if(!previous)throw Error('No valid festival snapshot during cooldown');publish(out,previous);console.log('festival snapshot: '+previous.schedules.length+' schedules');
}
async function publishCommunityOverlay(){
 const recovered=recoverGateway(gatewayParts,slugs),cached=state.gateway?.snapshot;
 let prior=validGateway(cached,slugs)?cached:null;
 if(recovered&&(!prior||recovered.generatedAt>=prior.generatedAt))prior=monotonicGateway(prior,recovered,slugs);
 if(!prior&&Object.keys(gatewayParts).length)throw Error('Cannot safely recover all prior community snapshot components');
 let gateway=prior,now=Date.now();
 if(gatewayRequested&&mayAttempt(prior,state.gateway?.attemptedAt,REFRESH_MS,now)){
  record('gateway',prior,now);
  try{
   const token=process.env.MAYA_COMMUNITY_SNAPSHOT_SECRET;
   if(typeof token!=='string'||token.length<32)throw Error('Missing community export credential');
   const r=await fetch('https://staging.invalid/api/community/snapshot',{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(8000),redirect:'error'});
   if(!r.ok)throw Error('Community export unavailable');
   const raw=await r.text();if(Buffer.byteLength(raw)>8*1024*1024)throw Error('Community export size limit');
   gateway=monotonicGateway(prior,JSON.parse(raw),slugs);
  } catch { if(!prior)throw Error('Protected community export required; activation blocked');console.warn('Community export unavailable; retaining last verified data'); }
  record('gateway',gateway,now);
 }
 if(gatewayRequested&&!gateway)throw Error('Protected community data is missing');
 if(!gateway)return;
 // Existing top-level file shape stays compatible with old Android versions.
 // Even after disabling new submissions, preserve verified historical overlay totals.
 for(const [field,file] of [['stats','stats-snapshot'],['reviews','reviews-snapshot'],['live','suggestions-status']]){
  const out=path.resolve('assets',file+'.json'),legacy=JSON.parse(fs.readFileSync(out,'utf8'));
  publish(out,mergeCommunity(field,legacy,gateway));
 }
 console.log('Verified community overlay merged without Firestore writes');
}
if(process.argv.includes('--auth-check-only')){
 if(!pagesProduction||process.env.FIRESTORE_SNAPSHOT_AUTH_REQUIRED!=='true')throw Error('Explicit Pages authenticated bootstrap required');
 const headers=await authHeaders();if(!headers.Authorization)throw Error('No authenticated snapshot access');await serverReadTime();console.log('Authenticated Pages snapshot probe passed (one bounded read)');
}else{
 await main();await community('reviews-snapshot', 'reviews', buildReviews);await community('suggestions-status', 'live', buildLive);await publishCommunityOverlay();if(pagesProduction)await festival();
}
