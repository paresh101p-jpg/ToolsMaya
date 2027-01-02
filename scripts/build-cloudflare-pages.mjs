// Create a new allowlisted Cloudflare Pages artifact.
// Default staging mode reads only already-public JSON and disables production actions.
// Production mode requires the separately approved release workflow and prepared validated source; it never queries Firestore itself or deploys.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {sourceParts, validGateway, mergeCommunity} from './community-snapshot-overlay.mjs';
const cwd=process.cwd(), outputArg=process.argv.find(x=>x.startsWith('--out='));
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'staging';
const production=mode==='production',authStaging=mode==='auth-staging',prepared=process.argv.includes('--prepared');
assert.ok(['staging','auth-staging','production'].includes(mode),'Unknown Pages build mode');
if(production){assert.ok(prepared&&process.env.MAYA_PAGES_PRODUCTION_BUILD==='true','Production Pages artifact requires explicitly enabled trusted prepared release');}
assert.ok(outputArg,'Explicit --out=<fresh staging directory> required');
const out=path.resolve(outputArg.slice(6));
assert.ok(out!==cwd&&!fs.existsSync(out),'Output must be a fresh, separate directory');
const root = 'https://toolsmaya.com';

const file=(p)=>path.resolve(cwd,p);
const get=(p)=>JSON.parse(fs.readFileSync(file(p),'utf8'));
const write=(p,b)=>{const f=path.join(out,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
const put=(p,v)=>write(p,JSON.stringify(v));
const catalog=get('tools_catalog.json').tools;
const slugs=catalog.filter(t=>t.status==='live').map(t=>t.slug);
assert.ok(slugs.length&&new Set(slugs).size===slugs.length&&slugs.every(s=>/^[a-z0-9-]+$/.test(s)),'Invalid catalog slugs');
const run=(cmd,args)=>{const p=spawnSync(cmd,args,{cwd,stdio:'inherit'});assert.equal(p.status,0,cmd+' failed')};
if(!prepared){
 run('node',['scripts/build_lite_catalog.mjs']);
 run('python3',['scripts/make_og_images.py','--repair-missing','--local-only']);
 run('node',['scripts/prepare-hosting.mjs']);
}
assert.match(fs.readFileSync(file('index.html'),'utf8'),/app\.js\?v=[a-f0-9]{24}/,'Versioned prepared shell required');
const cfg=get('firebase.json').hosting;
fs.mkdirSync(out,{recursive:true});
const files=[];
function copy(rel){
  const src=file(rel);assert.ok(fs.lstatSync(src).isFile()&&!fs.lstatSync(src).isSymbolicLink(),'Unexpected file: '+rel);
  write(rel,fs.readFileSync(src));files.push(rel);
}
const rootFiles=['Paresh101p.html','index.html','about.html','admin.html','admin-analytics.html','admin-festival-studio.html','admin-login.html','admin-suggestion-approve.html','contact.html','disclaimer.html','faq.html','privacy-policy.html','sitemap.html','terms.html','ads.txt','ai-provider.js','app.js','blog.js','contact.js','grammar-assistant.js','hyperspace.css','hyperspace.js','maya-magic-scroll.css','maya-magic-scroll.js','preview-effects.js','styles.css','sw.js','manifest.webmanifest','feed.json','feed.xml','llms.txt','llms-full.txt','robots.txt','sitemap.xml','tool-status.json','tools_catalog.json','tools_catalog_lite.json','favicon.svg','favicon.ico','favicon-16x16.png','favicon-32x32.png','apple-touch-icon.png','icon-192.png','icon-512.png','tools_maya_promo.png'];
for(const name of fs.readdirSync(cwd))if(/^sitemap[\w-]*\.xml$/.test(name)||/^[a-f0-9]{32}\.txt$/.test(name)){if(!rootFiles.includes(name))rootFiles.push(name)}
for(const p of rootFiles)if(fs.existsSync(file(p)))copy(p);
const publicDirs=['admin-panels','tools','blog','stories','assets','images','Logo','prompts','extensions','sneh-milan-privacy-policy'];
const safeExtensions=/\.(?:html|js|mjs|css|png|webp|avif|jpg|jpeg|gif|svg|ico|woff2?|ttf|otf|wasm|json|webmanifest)$/i;
const safeJson=/^(?:prompts\/prompts_data\.json|assets\/tool-features\/[a-z0-9]+\.json|assets\/(?:stats-snapshot|festival-nav|reviews-snapshot|suggestions-status|image-cdn-manifest|og_cdn_map)\.json|assets\/story\/[a-z0-9-]+\/(?:discover-media|media-urls)\.json)$/;
const metaJson=/^(?:assets\/story\/.*\/(?:discover-media|media-urls)\.json|assets\/(?:image-cdn-manifest|og_cdn_map)\.json)$/;
function walk(rel){
  for(const e of fs.readdirSync(file(rel),{withFileTypes:true})){
    if(e.name.startsWith('.')||e.name==='node_modules')continue;
    const p=rel+'/'+e.name;
    if(e.isSymbolicLink())throw Error('Symlink forbidden: '+p);
    if(e.isDirectory())walk(p);
    else if(e.isFile()&&safeExtensions.test(p)){
      if(/\.json$/i.test(p)&&(!safeJson.test(p)||metaJson.test(p)))continue;
      copy(p);
    }
  }
}
for(const d of publicDirs)if(fs.existsSync(file(d)))walk(d);
for(const slug of slugs){assert.ok(fs.existsSync(path.join(out,'tools',slug+'.html')),'Missing canonical landing: '+slug);assert.ok(fs.existsSync(path.join(out,'tools',slug+'.js')),'Missing module: '+slug)}
const canon='https://toolsmaya.com/';
const canonical=(p)=>fs.readFileSync(path.join(out,p),'utf8').match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
for(const slug of slugs) assert.equal(canonical('tools/'+slug+'.html'),canon+'tools/'+slug,'Canonical drift: '+slug);
// Only existing public snapshot files; never use Firestore REST or service credentials.
const posInt=n=>Number.isSafeInteger(n)&&n>0;
const validKey=k=>/^[a-z0-9_-]+$/i.test(k);
const map=(v,fn)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,x])=>validKey(k)&&fn(x));
const validTs=t=>posInt(t)&&t<=Date.now()+60000;
const validators={
 'stats-snapshot':d=>validTs(d.generatedAt)&&map(d.stats,n=>Number.isSafeInteger(n)&&n>=0)&&Object.keys(d.stats).length>0&&map(d.ratings,v=>posInt(v?.count)&&Number.isFinite(v.sum)&&v.sum>=v.count&&v.sum<=5*v.count),
 'reviews-snapshot':d=>validTs(d.generatedAt)&&map(d.reviews,rs=>Array.isArray(rs)&&rs.length<=15&&rs.every(r=>r&&Object.keys(r).sort().join(',')==='comment,createdAt,name,rating'&&typeof r.comment==='string'&&typeof r.name==='string'&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5&&Number.isFinite(Date.parse(r.createdAt)))),
 'suggestions-status':d=>validTs(d.generatedAt)&&map(d.live,v=>v&&Object.keys(v).sort().join(',')==='status,toolUrl'&&v.status==='live'&&/^\/\?tool=[a-z0-9-]*$/.test(v.toolUrl)),
 'festival-nav':d=>validTs(d.updatedAtMs)&&Number.isInteger(d.rotationIntervalSeconds)&&d.rotationIntervalSeconds>0&&Array.isArray(d.schedules)
};
async function remoteJson(base,p){
  const r=await fetch(base+p,{redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error(p+' HTTP '+r.status);
  const len=Number(r.headers.get('content-length'));
  if(len>20*1024*1024)throw Error('public JSON too big');
  const raw=await r.text();if(Buffer.byteLength(raw)>20*1024*1024)throw Error('public JSON too big');
  return JSON.parse(raw);
}
function readCandidate(p){try{return get(p)}catch{return null}}
const snapshots={};
for(const [name,validate] of Object.entries(validators)){
  const p='assets/'+name+'.json', stamp=name==='festival-nav'?'updatedAtMs':'generatedAt';
  let best=readCandidate(p);
  if(!best||!validate(best))best=null;
  if(!production){
   try{const current=await remoteJson(root,'/'+p);if(validate(current)&&(!best||current[stamp]>best[stamp]))best=current;}
   catch {console.warn(name+': deployed public copy unavailable; retaining valid committed snapshot if present');}
  }
  assert.ok(best,'No verified existing public '+name+' snapshot; cannot stage safely.');
  // Strip non-public fields by explicit schema; review/status validators require exact data-only fields.
  const safe=name==='stats-snapshot'?{generatedAt:best.generatedAt,stats:best.stats,ratings:best.ratings}
    :name==='reviews-snapshot'?{generatedAt:best.generatedAt,reviews:best.reviews}
    :name==='suggestions-status'?{generatedAt:best.generatedAt,live:best.live}
    :{version:best.version,rotationIntervalSeconds:best.rotationIntervalSeconds,updatedAtMs:best.updatedAtMs,schedules:best.schedules};
  if(production){
   // Retain complete trusted snapshot bytes and watermark metadata generated by the release sync.
   // Only known public fields are accepted; never publish credentials or state.
   const permitted=name==='stats-snapshot'?['schema','generatedAt','lastFullAt','watermark','stats','ratings']:Object.keys(safe);
   const field=name==='stats-snapshot'?'stats':name==='reviews-snapshot'?'reviews':name==='suggestions-status'?'live':null;
   assert.ok(Object.keys(best).every(k=>permitted.includes(k)||(field&&k==='sources')),'Unexpected fields in prepared '+name);
   if(best.sources){
    const {legacy,gateway}=sourceParts(field,best);
    assert.ok(validate(legacy)&&Object.keys(legacy).every(k=>permitted.includes(k)),'Invalid Firebase public snapshot component');
    const whole={schema:1,generatedAt:gateway.generatedAt,stats:{},ratings:{},reviews:{},live:{},...gateway};
    assert.ok(validGateway(whole,new Set(slugs)),'Invalid community public snapshot component');
    assert.deepEqual(mergeCommunity(field,legacy,whole),best,'Unverified overlay fields or totals');
   }
   write(p,fs.readFileSync(file(p)));
  }else put(p,safe);
  snapshots[name]=best[stamp];
}
// Versioned verified public web SDK configuration; no Firebase Hosting fetch during release.
const init=get('scripts/cloudflare-public-firebase-init.json');
// Reuse the already-public web SDK API key from the existing client code; do
// not introduce another literal key into new Git commits or weaken secret scanning.
const publicWebKey=fs.readFileSync(file('app.js'),'utf8').match(/const FS_KEY\s*=\s*['"](AIza[a-zA-Z0-9_-]{35})['"]/);
assert.ok(publicWebKey,'Expected existing public Firebase web SDK key');
assert.ok(!init.apiKey||init.apiKey===publicWebKey[1],'Firebase public key mismatch');
init.apiKey=publicWebKey[1];
const publicKeys=['apiKey','appId','authDomain','databaseURL','measurementId','messagingSenderId','projectId','storageBucket'];
assert.equal(init.projectId,'toolsmaya-web-46cb8');assert.equal(init.authDomain,'toolsmaya-web-46cb8.firebaseapp.com');
assert.ok(typeof init.apiKey==='string'&&typeof init.appId==='string'&&Object.keys(init).every(k=>publicKeys.includes(k)),'Unexpected reserved Firebase config');
put('__/firebase/init.json',Object.fromEntries(publicKeys.filter(k=>k in init).map(k=>[k,init[k]])));
// Preserve actual current Android App Links endpoint. Empty array is verified live, not an invented fingerprint.
const assetlinks=get('scripts/cloudflare-public-assetlinks.json');
assert.deepEqual(assetlinks,[],'No owner-verified nonempty App Links association; review before changing');
put('.well-known/assetlinks.json',assetlinks);
const redirects=['/tools/blog/ /blog/ 301','/paresh101p /Paresh101p 301','/admin /Paresh101p 301','/admin.html /Paresh101p 301','/admin-login /Paresh101p 301','/admin-login.html /Paresh101p 301','/admin-festival /Paresh101p?panel=festival 301','/admin-festival-studio /Paresh101p?panel=festival 301','/admin-festival-studio.html /Paresh101p?panel=festival 301','/admin-analytics /Paresh101p?panel=analytics 301','/admin-analytics.html /Paresh101p?panel=analytics 301',...slugs.map(s=>'/tools/'+s+'/ /tools/'+s+' 301'),'/tools/blog/:slug /blog/:slug 301'];
assert.ok(redirects.length<2000&&redirects.every(x=>x.length<=1000));
write('_redirects',redirects.join('\n')+'\n');
const global=cfg.headers.find(x=>x.source==='**').headers;
const rules=[];
function add(pattern,entries){rules.push(pattern+'\n'+entries.map(x=>'  '+x).join('\n'));}
const csp=global.find(x=>x.key==='Content-Security-Policy').value;
// Keep security restrictions and local assets, but forbid network action calls, analytics and auth frames on staging.
const previewCsp=csp.replace(/connect-src[^;]+;/,'connect-src \'self\' blob:;')
  .replace(/frame-src[^;]+;/,'frame-src \'self\';')
  .replace(/ https:\/\/www\.googletagmanager\.com/g,'')
  .replace(/ https:\/\/static\.cloudflareinsights\.com/g,'')
  .replace(/ https:\/\/www\.clarity\.ms/g,'')
  .replace(/ https:\/\/scripts\.clarity\.ms/g,'')
  .replace(/ https:\/\/www\.google-analytics\.com/g,'')
  .replace(/ https:\/\/c\.clarity\.ms/g,'');
add('/*',global.filter(h=>!['Content-Security-Policy','X-Robots-Tag'].includes(h.key)).map(h=>h.key+': '+h.value).concat(['Content-Security-Policy: '+previewCsp,'X-Robots-Tag: noindex, nofollow']));
if(authStaging){
  // Explicit safe auth-only health page. Identity and token refresh are permitted
  // on this exact URL, but all Firestore APIs and production analytics remain blocked.
  const authCsp=previewCsp.replace(/connect-src[^;]+;/,"connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://toolsmaya-web-46cb8.firebaseapp.com;")
    .replace(/frame-src[^;]+;/,"frame-src 'self' https://toolsmaya-web-46cb8.firebaseapp.com https://accounts.google.com;");
  add('/cloudflare-auth-check',['! Content-Security-Policy','Content-Security-Policy: '+authCsp,'! Cross-Origin-Opener-Policy','Cross-Origin-Opener-Policy: same-origin-allow-popups','! Cache-Control','Cache-Control: private, no-store']);
  write('cloudflare-auth-check.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>ToolsMaya Auth-only Staging Check</title><link rel="stylesheet" href="/styles.css"><script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js" defer></script><script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js" defer></script><script src="/assets/js/cloudflare-auth-check-v3.js" defer></script></head><body><main style="padding:2rem"><h1>Auth-only staging check</h1><p>Sign-in checks the existing Firebase Auth project. Firestore access and all data writes are blocked.</p><button id="popup" disabled>Sign in with Google (popup)</button> <button id="redirect" disabled>Sign in with Google (redirect)</button> <button id="signout" disabled>Sign out</button><p id="result" role="status" aria-live="polite">Loading verified web configuration...</p></main></body></html>`);
  const ownerSource=fs.readFileSync(file('assets/js/admin-login.js'),'utf8').match(/const ADMIN_EMAILS\s*=\s*(\[[^\]]+\])/);
  assert.ok(ownerSource,'Existing admin owner allowlist missing');
  const owners=JSON.parse(ownerSource[1]);
  assert.ok(Array.isArray(owners)&&owners.length>0&&owners.every(x=>typeof x==='string'&&x.includes('@')),'Invalid existing admin allowlist');
  write('assets/js/cloudflare-auth-check-v3.js',`'use strict';
(async()=>{const message=document.getElementById('result'),popup=document.getElementById('popup'),redirect=document.getElementById('redirect'),out=document.getElementById('signout');
const report=(code)=>{message.textContent='Sign-in unavailable: '+(typeof code==='string'&&code.startsWith('auth/')&&/^[a-z-]+$/.test(code.slice(5))?code:'configuration or network error');};
try{const r=await fetch('/__/firebase/init.json',{cache:'no-store'});if(!r.ok)throw Error('config');const c=await r.json();
if(c.projectId!=='toolsmaya-web-46cb8'||c.authDomain!=='toolsmaya-web-46cb8.firebaseapp.com')throw Error('config');
firebase.initializeApp(c);const auth=firebase.auth(),provider=()=>{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p;};
const owners=${JSON.stringify(owners.map(x=>x.toLowerCase()))};
auth.onAuthStateChanged(async u=>{popup.disabled=redirect.disabled=!!u;out.disabled=!u;
 if(!u){message.textContent='Ready for owner sign-in.';return;}
 message.textContent='Checking verified owner authorization...';
 try{const {claims}=await u.getIdTokenResult(true);const authorized=u.emailVerified===true&&claims.email_verified===true&&owners.includes(String(claims.email||'').toLowerCase())&&claims.aud===c.projectId&&claims.firebase?.sign_in_provider==='google.com';
 if(auth.currentUser&&auth.currentUser.uid===u.uid)message.textContent=authorized?'PASS: verified authorized owner signed in to existing Firebase project. No Firestore request made.':'NOT AUTHORIZED: sign out and choose the verified owner account.';
 }catch(e){report(e.code);}
},e=>report(e.code));
popup.onclick=()=>auth.signInWithPopup(provider()).catch(e=>report(e.code));
redirect.onclick=()=>auth.signInWithRedirect(provider()).catch(e=>report(e.code));
out.onclick=()=>auth.signOut().catch(e=>report(e.code));
await auth.getRedirectResult().catch(e=>report(e.code));
}catch(e){report(e.code)}})();`);
  const syntax=spawnSync(process.execPath,['--check',path.join(out,'assets/js/cloudflare-auth-check-v3.js')],{stdio:'inherit'});assert.equal(syntax.status,0,'Generated auth helper JS syntax invalid');
}

const override=(p,v,more=[])=>add(p,['! Cache-Control','Cache-Control: '+v,...more]);
for(const p of ['/tools_catalog.json','/tools_catalog_lite.json'])override(p,'public, max-age=14400, s-maxage=86400, stale-while-revalidate=86400',p==='/tools_catalog.json'?['Access-Control-Allow-Origin: *']:[]);
for(const p of ['feed.xml','feed.json','sitemap.xml','robots.txt','llms.txt','llms-full.txt'])override('/'+p,'public, max-age=1800',p==='feed.xml'?['! Content-Type','Content-Type: application/rss+xml; charset=utf-8']:p==='feed.json'?['! Content-Type','Content-Type: application/feed+json; charset=utf-8']:[]);
for(const ext of ['css','js','mjs'])override('/*.'+ext,'public, max-age=3600, s-maxage=86400, must-revalidate');
for(const ext of ['webp','png','jpg','jpeg','svg','woff','woff2','ttf','otf','avif','ico','gif'])override('/*.'+ext,'public, max-age=31536000, immutable');
for(const p of ['/assets/story/*','/assets/og/*'])override(p,'public, max-age=0, s-maxage=60, must-revalidate');
for(const name of Object.keys(validators))override('/assets/'+name+'.json','public, max-age=3600');
override('/assets/tool-features/*.json','public, max-age=14400, s-maxage=14400');
override('/sw.js','no-cache, must-revalidate');
override('/tool-status.json','public, max-age=0, s-maxage=60, must-revalidate');
for(const route of ['/admin*','/admin-panels/*','/Paresh101p*','/paresh101p*','/assets/js/admin-*'])override(route,'private, no-store',['! X-Robots-Tag','X-Robots-Tag: noindex, nofollow, noarchive']);
override('/assets/js/admin-suggestion-approve-v1.js','private, no-store');
override('/assets/js/admin-festival-studio.js','private, no-store');
override('/assets/js/admin-login.js','private, no-store');
override('/__/firebase/init.json','private, no-store');
override('/.well-known/assetlinks.json','public, max-age=3600');
if(production){
 // All non-canonical hosts keep read-only CSP/noindex. Cloudflare absolute host header patterns
 // support this without a Worker or paid Function. Only the known live hostname restores CSP.
 add('https://toolsmaya.com/*',['! Content-Security-Policy','Content-Security-Policy: '+csp,'! X-Robots-Tag','X-Robots-Tag: '+global.find(h=>h.key==='X-Robots-Tag').value]);
 const privateHeaders=['! X-Robots-Tag','X-Robots-Tag: noindex, nofollow, noarchive','! Cache-Control','Cache-Control: private, no-store','! Referrer-Policy','Referrer-Policy: no-referrer'];
 for(const route of ['/admin*','/paresh101p*','/assets/js/admin-*'])add('https://toolsmaya.com'+route,privateHeaders);
 add('https://toolsmaya.com/admin-suggestion-approve*',[...privateHeaders,'! Cross-Origin-Opener-Policy','Cross-Origin-Opener-Policy: same-origin-allow-popups']);
 const ownerCsp=(connect,ancestors)=>csp.replace(/connect-src[^;]+;/,"connect-src 'self' "+connect+";").replace(/frame-ancestors[^;]+;/,"frame-ancestors "+ancestors+";");
 add('https://toolsmaya.com/Paresh101p*',[...privateHeaders,'! Cross-Origin-Opener-Policy','Cross-Origin-Opener-Policy: same-origin-allow-popups','! Content-Security-Policy','Content-Security-Policy: '+ownerCsp('https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://toolsmaya-web-46cb8.firebaseapp.com',"'none'")]);
 add('https://toolsmaya.com/admin-panels/festival*',[...privateHeaders,'! Content-Security-Policy','Content-Security-Policy: '+ownerCsp('https://firestore.googleapis.com',"'self'")]);
 add('https://toolsmaya.com/admin-panels/analytics*',[...privateHeaders,'! Content-Security-Policy','Content-Security-Policy: '+ownerCsp('https://analyticsdata.googleapis.com https://www.googleapis.com',"'self'")]);
 add('https://toolsmaya.com/admin-panels/suggestions*',[...privateHeaders,'! Content-Security-Policy','Content-Security-Policy: '+ownerCsp('',"'self'")]);
}
assert.ok(rules.length<=100&&rules.every(r=>r.split('\n').every(line=>line.length<=2000)));
write('_headers',rules.join('\n\n')+'\n');
write('404.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width"><title>Page not found | Tools Maya</title><link rel="stylesheet" href="/styles.css"></head><body><main style="padding:3rem 1rem"><h1>Page not found</h1><p>The tool or guide you requested is no longer available.</p><a href="/">Return to Tools Maya</a></main></body></html>');
// Avoid indexing a preview even with nonstandard preview host headers.
if(!production)write('robots.txt','User-agent: *\nDisallow: /\n');
// For a production artifact, retain the real robots.txt. Pages cannot vary static
// file bodies by hostname without Functions; every alternate host is noindex by headers.
function inventory(d,out=[]){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())inventory(p,out);else if(e.isFile())out.push({name:path.relative(absOut,p),bytes:fs.statSync(p).size});else throw Error('Non-regular artifact file');}return out;}
const absOut=out;
if(!production){
 const paths=['index.html','app.js','sw.js','tools_catalog.json','tools_catalog_lite.json','assets/stats-snapshot.json','assets/reviews-snapshot.json','assets/suggestions-status.json','assets/festival-nav.json','__/firebase/init.json','.well-known/assetlinks.json','robots.txt','Paresh101p.html','admin-panels/festival.html','admin-panels/analytics.html','assets/js/admin-owner-auth-v1.js','assets/js/admin-owner-portal-v1.js','assets/js/admin-google-analytics-v1.js','assets/js/admin-festival-studio.js','assets/js/admin-analytics.js',...(fs.existsSync(file('admin-suggestion-approve.html'))?['admin-suggestion-approve.html','assets/js/admin-suggestion-approve-v1.js']:[]),...(authStaging?['cloudflare-auth-check.html','assets/js/cloudflare-auth-check-v3.js']:[])];
 const source=spawnSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).stdout.trim();
 assert.match(source,/^[a-f0-9]{40}$/);
 put('staging-proof.json',{source,mode,entries:Object.fromEntries(paths.map(p=>['/'+p,createHash('sha256').update(fs.readFileSync(path.join(out,p))).digest('hex')]))});
}
const list=inventory(out),largest=list.reduce((a,b)=>a.bytes>b.bytes?a:b);
assert.ok(list.length<20000&&largest.bytes<=25*1024*1024,'Free Cloudflare Pages size limits exceeded');
assert.ok(!list.some(f=> /(?:^|\/)(?:\.git|\.env|\.agents|scripts|node_modules|prototypes|firestore\.rules|firebase\.json|package(?:-lock)?\.json|social_queue\.json|kilotools-skill\.zip)(?:\/|$)/.test(f.name)),'Private file exposed');
const commit=spawnSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).stdout.trim();
assert.match(commit,/^[a-f0-9]{40}$/);
put('staging-release-proof.json',{commit,mode:'isolated-staging',files:list.length+1,slugs:slugs.length,snapshots});
console.log(JSON.stringify({mode:production?'PRODUCTION CANDIDATE — canonical host only':'STAGING - backend blocked by CSP',source:spawnSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).stdout.trim(),files:list.length,bytes:list.reduce((n,v)=>n+v.bytes,0),largest,slugs:slugs.length,redirects:redirects.length,headerRules:rules.length,snapshots},null,2));
