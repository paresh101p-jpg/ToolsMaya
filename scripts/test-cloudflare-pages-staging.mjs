// Read-only HTTP verification against an isolated wrangler pages dev instance.
// Refuses non-loopback URL. Never submits a form or contacts production APIs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL(process.argv.find(x=>x.startsWith('--base='))?.slice(7)||'http://127.0.0.1:8790');
assert.ok(base.protocol==='http:'&&['127.0.0.1','localhost'].includes(base.hostname));
const req=async(p)=>fetch(new URL(p,base),{redirect:'manual',signal:AbortSignal.timeout(15000)});
const canonical=h=>h.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
let checks=0;
function check(v,msg){assert.ok(v,msg);checks++}
async function ok(p){const r=await req(p);check(r.status===200,p+' HTTP '+r.status);check(/noindex/.test(r.headers.get('x-robots-tag')||''),p+' exposed to indexing');return r}
const catalog=JSON.parse(fs.readFileSync('tools_catalog.json','utf8')).tools.filter(t=>t.status==='live');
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
for(const p of ['/does-not-exist-test-6be','/tools/does-not-exist-test-6be','/assets/does-not-exist-test-6be.png','/scripts/sync_stats_snapshot.mjs','/firestore.rules','/.env.example','/social_queue.json','/kilotools-skill.zip']){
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
const admin=await (await ok('/admin-festival')).text();
check(admin.includes('admin-festival-studio.js'),'admin alias did not serve studio HTML');
for(const p of ['/admin-login','/admin-festival-studio','/admin','/admin-analytics'])await ok(p);
for(const [p,key] of [['stats-snapshot','stats'],['reviews-snapshot','reviews'],['suggestions-status','live'],['festival-nav','schedules']]){
 const r=await ok('/assets/'+p+'.json');check(key in await r.json(),p+' snapshot body');
}
const sw=await ok('/sw.js');check((sw.headers.get('cache-control')||'').includes('no-cache'),'service worker stale policy');
check((await sw.text()).includes('toolsmaya-shell-'),'service worker deploy digest missing');
const robots=await (await ok('/robots.txt')).text();check(robots.includes('Disallow: /'),'preview crawler exposure');
const cat=await ok('/tools_catalog.json');check(cat.headers.get('access-control-allow-origin')==='*','catalog CORS changed');
console.log(JSON.stringify({checks,tools:catalog.length,modules:catalog.length,mode:'Cloudflare Pages local static HTTP only; no Firebase API calls'},null,2));
