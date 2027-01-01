// STAGING ONLY: create a new, allowlisted, noindex, read-only-backend static artifact.
// Runs entirely locally apart from fetching already-published static JSON and public Firebase init config.
// Never writes Firestore, invokes release sync, publishes media, or deploys.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const cwd=process.cwd(), outputArg=process.argv.find(x=>x.startsWith('--out='));
assert.ok(outputArg,'Explicit --out=<fresh staging directory> required');
const out=path.resolve(outputArg.slice(6));
assert.ok(out!==cwd&&!fs.existsSync(out),'Output must be a fresh, separate directory');
const root = 'https://toolsmaya.com';
const firebaseAuth = 'https://toolsmaya-web-46cb8.firebaseapp.com';
const file=(p)=>path.resolve(cwd,p);
const get=(p)=>JSON.parse(fs.readFileSync(file(p),'utf8'));
const write=(p,b)=>{const f=path.join(out,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
const put=(p,v)=>write(p,JSON.stringify(v));
const catalog=get('tools_catalog.json').tools;
const slugs=catalog.filter(t=>t.status==='live').map(t=>t.slug);
assert.ok(slugs.length&&new Set(slugs).size===slugs.length&&slugs.every(s=>/^[a-z0-9-]+$/.test(s)),'Invalid catalog slugs');
const run=(cmd,args)=>{const p=spawnSync(cmd,args,{cwd,stdio:'inherit'});assert.equal(p.status,0,cmd+' failed')};
run('node',['scripts/build_lite_catalog.mjs']);
run('python3',['scripts/make_og_images.py','--repair-missing','--local-only']);
run('node',['scripts/prepare-hosting.mjs']);
const cfg=get('firebase.json').hosting;
fs.mkdirSync(out,{recursive:true});
const files=[];
function copy(rel){
  const src=file(rel);assert.ok(fs.lstatSync(src).isFile()&&!fs.lstatSync(src).isSymbolicLink(),'Unexpected file: '+rel);
  write(rel,fs.readFileSync(src));files.push(rel);
}
const rootFiles=['index.html','about.html','admin.html','admin-analytics.html','admin-festival-studio.html','admin-login.html','contact.html','disclaimer.html','faq.html','privacy-policy.html','sitemap.html','terms.html','ads.txt','ai-provider.js','app.js','blog.js','contact.js','grammar-assistant.js','hyperspace.css','hyperspace.js','maya-magic-scroll.css','maya-magic-scroll.js','preview-effects.js','styles.css','sw.js','manifest.webmanifest','feed.json','feed.xml','llms.txt','llms-full.txt','robots.txt','sitemap.xml','tool-status.json','tools_catalog.json','tools_catalog_lite.json','favicon.svg','favicon.ico','favicon-16x16.png','favicon-32x32.png','apple-touch-icon.png','icon-192.png','icon-512.png','tools_maya_promo.png'];
for(const name of fs.readdirSync(cwd))if(/^sitemap[\w-]*\.xml$/.test(name)||/^[a-f0-9]{32}\.txt$/.test(name)){if(!rootFiles.includes(name))rootFiles.push(name)}
for(const p of rootFiles)if(fs.existsSync(file(p)))copy(p);
const publicDirs=['tools','blog','stories','assets','images','Logo','prompts','extensions','sneh-milan-privacy-policy'];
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
  try{const current=await remoteJson(root,'/'+p);if(validate(current)&&(!best||current[stamp]>best[stamp]))best=current;}
  catch {console.warn(name+': deployed public copy unavailable; retaining valid committed snapshot if present');}
  assert.ok(best,'No verified existing public '+name+' snapshot; cannot stage safely.');
  // Strip non-public fields by explicit schema; review/status validators require exact data-only fields.
  const safe=name==='stats-snapshot'?{generatedAt:best.generatedAt,stats:best.stats,ratings:best.ratings}
    :name==='reviews-snapshot'?{generatedAt:best.generatedAt,reviews:best.reviews}
    :name==='suggestions-status'?{generatedAt:best.generatedAt,live:best.live}
    :{version:best.version,rotationIntervalSeconds:best.rotationIntervalSeconds,updatedAtMs:best.updatedAtMs,schedules:best.schedules};
  put(p,safe);snapshots[name]=best[stamp];
}
const init=await remoteJson(firebaseAuth,'/__/firebase/init.json');
const publicKeys=['apiKey','appId','authDomain','databaseURL','measurementId','messagingSenderId','projectId','storageBucket'];
assert.equal(init.projectId,'toolsmaya-web-46cb8');assert.equal(init.authDomain,'toolsmaya-web-46cb8.firebaseapp.com');
assert.ok(typeof init.apiKey==='string'&&typeof init.appId==='string'&&Object.keys(init).every(k=>publicKeys.includes(k)),'Unexpected reserved Firebase config');
put('__/firebase/init.json',Object.fromEntries(publicKeys.filter(k=>k in init).map(k=>[k,init[k]])));
const redirects=['/tools/blog/ /blog/ 301','/admin-festival /admin-festival-studio 200',...slugs.map(s=>'/tools/'+s+'/ /tools/'+s+' 301'),'/tools/blog/:slug /blog/:slug 301'];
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
override('/admin*','private, no-store');
override('/__/firebase/init.json','private, no-store');
assert.ok(rules.length<=100&&rules.every(r=>r.split('\n').every(line=>line.length<=2000)));
write('_headers',rules.join('\n\n')+'\n');
write('404.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width"><title>Page not found | Tools Maya</title><link rel="stylesheet" href="/styles.css"></head><body><main style="padding:3rem 1rem"><h1>Page not found</h1><p>The tool or guide you requested is no longer available.</p><a href="/">Return to Tools Maya</a></main></body></html>');
// Avoid indexing a preview even with nonstandard preview host headers.
write('robots.txt','User-agent: *\nDisallow: /\n');
function inventory(d,out=[]){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())inventory(p,out);else if(e.isFile())out.push({name:path.relative(absOut,p),bytes:fs.statSync(p).size});else throw Error('Non-regular artifact file');}return out;}
const absOut=out;
const list=inventory(out),largest=list.reduce((a,b)=>a.bytes>b.bytes?a:b);
assert.ok(list.length<20000&&largest.bytes<=25*1024*1024,'Free Cloudflare Pages size limits exceeded');
assert.ok(!list.some(f=> /(?:^|\/)(?:\.git|\.env|\.agents|scripts|node_modules|prototypes|firestore\.rules|firebase\.json|package(?:-lock)?\.json|social_queue\.json|kilotools-skill\.zip)(?:\/|$)/.test(f.name)),'Private file exposed');
const commit=spawnSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).stdout.trim();
assert.match(commit,/^[a-f0-9]{40}$/);
put('staging-release-proof.json',{commit,mode:'isolated-staging',files:list.length+1,slugs:slugs.length,snapshots});
console.log(JSON.stringify({mode:'STAGING - backend blocked by CSP',source:spawnSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).stdout.trim(),files:list.length,bytes:list.reduce((n,v)=>n+v.bytes,0),largest,slugs:slugs.length,redirects:redirects.length,headerRules:rules.length,snapshots},null,2));
