// Read-only HTTP verification against an isolated wrangler pages dev instance.
// Refuses non-loopback URL. Never submits a form or contacts production APIs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
const production=process.argv.includes('--production-candidate'),authStaging=process.argv.includes('--auth-staging');
const base=new URL(process.argv.find(x=>x.startsWith('--base='))?.slice(7)||'http://127.0.0.1:8790');
assert.ok(base.protocol==='http:'&&['127.0.0.1','localhost'].includes(base.hostname));
const req=async(p)=>fetch(new URL(p,base),{redirect:'manual',signal:AbortSignal.timeout(15000)});
// Override Host on a direct loopback socket, never connect to the named public host.
function hostReq(host,p='/'){return new Promise((resolve,reject)=>{const r=http.request(new URL(p,base),{headers:{Host:host},timeout:15000},res=>{const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,headers:new Headers(res.headers),body:Buffer.concat(chunks).toString('utf8')}));});r.on('error',reject);r.on('timeout',()=>r.destroy(Error('Local host probe timeout')));r.end();});}
const canonical=h=>h.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
let checks=0;
function check(v,msg){assert.ok(v,msg);checks++}
async function ok(p){const r=await req(p);check(r.status===200,p+' HTTP '+r.status);check(/noindex/.test(r.headers.get('x-robots-tag')||''),p+' exposed to indexing');return r}
const allCatalog=JSON.parse(fs.readFileSync('tools_catalog.json','utf8')).tools.filter(t=>t.status==='live');
const scope=JSON.parse(process.argv.find(x=>x.startsWith('--scope='))?.slice(8)||'[]');
assert.ok(Array.isArray(scope)&&new Set(scope).size===scope.length&&scope.every(slug=>allCatalog.some(t=>t.slug===slug)),'Invalid selected scope');
const catalog=scope.length?allCatalog.filter(t=>scope.includes(t.slug)):allCatalog;
for(let i=0;i<catalog.length;i+=12)await Promise.all(catalog.slice(i,i+12).map(async t=>{
 const p='/tools/'+t.slug,h=await ok(p);
 check(canonical(await h.text())==='https://toolsmaya.com'+p,p+' canonical mismatch');
 const m=await ok(p+'.js');
 check(/javascript|ecmascript/.test(m.headers.get('content-type')||''),p+' module type');
}));
const home=await ok('/?tool=age-calculator'),html=await home.text();
check(html.includes('app.js?v=')&&html.includes('id="tool-workspace"'),'interactive shell absent');
check(/connect-src 'self' blob:;/.test(home.headers.get('content-security-policy')||''),'staging can reach production data APIs');
check(!/connect-src[^;]*https:/.test(home.headers.get('content-security-policy')||''),'staging external connections enabled');
for(const p of ['/tools/age-calculator/','/tools/age-calculator.html','/tools/blog/age-calculator','/tools/blog/']){
 const r=await req(p),loc=r.headers.get('location');check(r.status>=300&&r.status<400,p+' failed redirect '+r.status);
 const target=p.startsWith('/tools/blog/')?p.replace('/tools/blog/','/blog/'):p.replace(/\/$|\.html$/,'');
 check(new URL(loc,base).pathname===target,p+' wrong redirect '+loc);
}
for(const p of ['/does-not-exist-test-6be','/tools/does-not-exist-test-6be','/assets/does-not-exist-test-6be.png','/scripts/sync_stats_snapshot.mjs','/cloudflare/navigation-worker/worker.mjs','/firestore.rules','/.env.example','/social_queue.json','/kilotools-skill.zip']){
 const r=await req(p);check(r.status===404,p+' should return 404, got '+r.status);
}
for(const p of ['/blog/age-calculator','/stories/world-time-converter','/blog/page/2/']){
 const h=await (await ok(p)).text();
 check(canonical(h)==='https://toolsmaya.com'+p,p+' canonical');
}
const story=await (await ok('/stories/world-time-converter')).text();
check(/<amp-story\b/.test(story),'story viewer markup unavailable');
for(const p of ['/assets/story/world-time-converter/input-390.png','/assets/story/world-time-converter/result-390.png','/assets/story/world-time-converter/input-1280.png','/assets/story/world-time-converter/discover-cover.png']) {
 const r=await ok(p);check((r.headers.get('content-type')||'').startsWith('image/'),p+' type');
 check((await r.arrayBuffer()).byteLength>1000,p+' media incomplete');
}
const settings=await (await ok('/__/firebase/init.json')).json();
check(settings.projectId==='toolsmaya-web-46cb8'&&settings.authDomain==='toolsmaya-web-46cb8.firebaseapp.com','admin auth project changed');
const portal=await ok('/Paresh101p');check((await portal.text()).includes('admin-owner-portal-v1.js'),'Owner portal absent');
for(const p of ['/admin-panels/festival','/admin-panels/analytics','/admin-panels/suggestions']){const r=await ok(p);check(/noarchive/.test(r.headers.get('x-robots-tag')||''),'Private panel noarchive missing '+p);check(/no-store/.test(r.headers.get('cache-control')||''),'Private panel cacheable '+p);}
for(const p of ['/admin-login','/admin-login.html','/admin-festival','/admin-festival-studio','/admin-festival-studio.html','/admin','/admin.html','/admin-analytics','/admin-analytics.html','/paresh101p']){
 const r=await req(p);check(r.status>=300&&r.status<400,'Old admin route not redirected '+p);
 const location=new URL(r.headers.get('location'),base);check(location.pathname==='/Paresh101p','Old admin route does not target portal '+p);
 check(/noindex/.test(r.headers.get('x-robots-tag')||'')&&/noarchive/.test(r.headers.get('x-robots-tag')||''),'Old admin redirect indexing policy '+p);check(/no-store/.test(r.headers.get('cache-control')||''),'Old admin redirect cacheable '+p);
}
for(const p of ['/assets/js/admin-festival-studio.js','/assets/js/admin-analytics.js','/assets/js/admin-owner-auth-v1.js','/assets/js/admin-owner-portal-v1.js','/assets/js/admin-google-analytics-v1.js','/assets/js/admin-community-suggestions-v1.js']){const r=await ok(p);check(/no-store/.test(r.headers.get('cache-control')||''),'Admin script cacheable '+p);}
if(fs.existsSync('admin-suggestion-approve.html')){
 const r=await ok('/admin-suggestion-approve?id=demo'),html=await r.text();
 check(html.includes('Confirm: mark this suggestion live')&&html.includes('admin-suggestion-approve-v1.js'),'Approval UI missing');
 check(/no-store/.test(r.headers.get('cache-control')||''),'Approval page cacheable');
 check(/connect-src 'self' blob:;/.test(r.headers.get('content-security-policy')||''),'Preview approval backend reachable');
 const js=await ok('/assets/js/admin-suggestion-approve-v1.js');
 check(/no-store/.test(js.headers.get('cache-control')||''),'Approval JS cacheable');
}
for(const [p,key] of [['stats-snapshot','stats'],['reviews-snapshot','reviews'],['suggestions-status','live'],['festival-nav','schedules']]){
 const r=await ok('/assets/'+p+'.json');check(key in await r.json(),p+' snapshot body');
}
const sw=await ok('/sw.js');check((sw.headers.get('cache-control')||'').includes('no-cache'),'service worker stale policy');
check((await sw.text()).includes('toolsmaya-shell-'),'service worker deploy digest missing');
const robots=await (await ok('/robots.txt')).text();
if(!production)check(robots.includes('Disallow: /'),'preview crawler exposure');
else{
 check(robots===fs.readFileSync('robots.txt','utf8'),'Canonical production robots.txt changed');
 const p=await hostReq('toolsmaya.com');
 check(p.status===200,'Canonical host simulation failed');
 check(!/noindex/i.test(p.headers.get('x-robots-tag')||''),'Canonical simulated host noindex');
 check(/connect-src[^;]+ https:/.test(p.headers.get('content-security-policy')||''),'Canonical simulated host backend not restored');
 check(/frame-src[^;]+toolsmaya-web-46cb8\.firebaseapp\.com/.test(p.headers.get('content-security-policy')||''),'Canonical simulated auth CSP not restored');
 const preview=await hostReq('toolsmaya-live.pages.dev');
 check(preview.status===200&&/noindex/.test(preview.headers.get('x-robots-tag')||''),'Pages host simulation not noindex');
 check(/connect-src 'self' blob:;/.test(preview.headers.get('content-security-policy')||''),'Pages host simulation external writes enabled');
 const portalHost=await hostReq('toolsmaya.com','/Paresh101p');
 check(portalHost.status===200&&/noindex/.test(portalHost.headers.get('x-robots-tag')||'')&&/noarchive/.test(portalHost.headers.get('x-robots-tag')||''),'Canonical owner portal noindex/noarchive');
 check(portalHost.headers.get('cross-origin-opener-policy')==='same-origin-allow-popups','Owner popup blocked');check(portalHost.headers.get('referrer-policy')==='no-referrer','Owner referrer policy');check(/no-store/.test(portalHost.headers.get('cache-control')||''),'Owner portal cacheable');
 const pcsp=portalHost.headers.get('content-security-policy')||'';
 check(/frame-ancestors 'none'/.test(pcsp)&&/connect-src[^;]+identitytoolkit.googleapis.com/.test(pcsp)&&!/connect-src[^;]+ https:;/.test(pcsp),'Portal CSP too broad');
 for(const [p,api] of [['/admin-panels/festival','firestore.googleapis.com'],['/admin-panels/analytics','analyticsdata.googleapis.com']]){
  const h=await hostReq('toolsmaya.com',p),c=h.headers.get('content-security-policy')||'';
  check(h.status===200&&/noindex/.test(h.headers.get('x-robots-tag')||'')&&/noarchive/.test(h.headers.get('x-robots-tag')||''),'Panel indexing '+p);
  check(c.includes(api)&&/frame-ancestors 'self'/.test(c)&&!/connect-src[^;]+ https:;/.test(c),'Private panel CSP '+p);
 }
 const suggestionsPanel=await hostReq('toolsmaya.com','/admin-panels/suggestions'),suggestionCsp=suggestionsPanel.headers.get('content-security-policy')||'';
 check(suggestionsPanel.status===200&&/noindex/.test(suggestionsPanel.headers.get('x-robots-tag')||'')&&/no-store/.test(suggestionsPanel.headers.get('cache-control')||''),'Private suggestions panel policy');
 check(/connect-src 'self'\s*;/.test(suggestionCsp)&&/frame-ancestors 'self'/.test(suggestionCsp),'Suggestions panel must be same-origin only');

 if(fs.existsSync('admin-suggestion-approve.html')){
  const review=await hostReq('toolsmaya.com','/admin-suggestion-approve?id=demo');
  check(review.status===200&&/noindex/.test(review.headers.get('x-robots-tag')||''),'Canonical approval page index policy');
  check(/no-store/.test(review.headers.get('cache-control')||''),'Canonical approval page cacheable');
  check(review.headers.get('cross-origin-opener-policy')==='same-origin-allow-popups','Canonical approval popup policy');
  check(review.headers.get('referrer-policy')==='no-referrer','Canonical approval referrer policy');
 }
}
const association=await (await ok('/.well-known/assetlinks.json')).json();check(Array.isArray(association)&&association.length===0,'Existing empty App Links endpoint changed');
if(authStaging){
 const auth=await ok('/cloudflare-auth-check'),csp=auth.headers.get('content-security-policy')||'',html=await auth.text();
 check(/connect-src 'self' https:\/\/identitytoolkit\.googleapis\.com https:\/\/securetoken\.googleapis\.com/.test(csp),'Auth-only allowed origins missing');
 check(!/connect-src[^;]+(?:firestore| https:;)/.test(csp),'Auth-only preview exposes Firestore');
 check(html.includes('Auth-only staging check')&&html.includes('cloudflare-auth-check-v3.js'),'Auth-only page absent');
 const js=await ok('/assets/js/cloudflare-auth-check-v3.js');check(!(await js.text()).includes('firestore.googleapis.com'),'Auth helper contains Firestore endpoint');
}else { const r=await req('/cloudflare-auth-check');check(r.status===404,'Auth-only page leaked into non-auth artifact'); }

const cat=await ok('/tools_catalog.json');check(cat.headers.get('access-control-allow-origin')==='*','catalog CORS changed');
console.log(JSON.stringify({checks,tools:catalog.length,modules:catalog.length,mode:'Cloudflare Pages local static HTTP only; no Firebase API calls'},null,2));
