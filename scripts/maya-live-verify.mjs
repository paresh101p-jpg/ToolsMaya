#!/usr/bin/env node
/* Exact deployment evidence, created and verified inside the free GitHub runner.
   Only public commit IDs, slugs and content digests are published. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {assertCompleteScope} from './managed-release-scope.mjs';
import {screenshotCheckScope,verifyGuideScreenshots} from './responsive-guide-screenshots.mjs';
import {verifyMobileStoryScreenshots} from './story-content.mjs';
import {FIREBASE,PAGES,PAGES_ORIGIN} from './hosting-release-policy.mjs';

const SITE='https://toolsmaya.com',FIREBASE_ORIGIN='https://toolsmaya-web-46cb8.web.app',MANIFEST='release-proof.json';
const APPROVAL_PAGE='/admin-suggestion-approve',APPROVAL_JS='/assets/js/admin-suggestion-approve-v1.js';
const OWNER_PAGE='/Paresh101p',FESTIVAL_PAGE='/admin-panels/festival',ANALYTICS_PAGE='/admin-panels/analytics';
const OWNER_ASSETS=['/assets/js/admin-owner-auth-v1.js','/assets/js/admin-owner-portal-v1.js','/assets/js/admin-google-analytics-v1.js','/assets/js/admin-festival-studio.js?v=20270101b','/assets/js/admin-analytics.js?v=20270101a'];
let provider=FIREBASE,artifactRoot=process.cwd();
const assetFile=p=>{const f=path.resolve(artifactRoot,p);assert.ok(f.startsWith(artifactRoot+path.sep),'Unsafe public artifact file');return f;};
const artifactRead=(p,encoding)=>fs.readFileSync(assetFile(p),encoding);
const origin=()=>provider===PAGES?PAGES_ORIGIN:FIREBASE_ORIGIN;
const sha256=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function scope(raw){
  const list=JSON.parse(raw);
  assert.ok(Array.isArray(list)&&list.every(s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s)),'Invalid release scope');
  assert.equal(new Set(list).size,list.length,'Duplicate release scope');
  return list;
}
function paths(slugs){
  const entries=[{file:'index.html',route:'/'}];
  for(const s of slugs)entries.push({file:'index.html',route:'/?tool='+s},{file:'tools/'+s+'.js',route:'/tools/'+s+'.js'},{file:'blog/'+s+'.html',route:'/blog/'+s},{file:'stories/'+s+'.html',route:'/stories/'+s});
  return entries;
}
function manifest(sha,slugs){
  assert.match(sha,/^[0-9a-f]{40}$/);
  const entries=paths(slugs);
  if(provider===PAGES){
    const runtimeVersion=artifactRead('index.html','utf8').match(/app\.js\?v=([a-f0-9]{24})/i)?.[1];assert.ok(runtimeVersion);
    entries.push({file:'app.js',route:'/app.js?v='+runtimeVersion});
    for(const slug of slugs)entries.push({file:'tools/'+slug+'.html',route:'/tools/'+slug});
    for(const file of ['assets/stats-snapshot.json','assets/reviews-snapshot.json','assets/suggestions-status.json','assets/festival-nav.json','sw.js','tools_catalog.json','tools_catalog_lite.json','robots.txt','__/firebase/init.json','.well-known/assetlinks.json'])entries.push({file,route:'/'+file});
    for(const route of [OWNER_PAGE,FESTIVAL_PAGE,ANALYTICS_PAGE])entries.push({file:route.slice(1)+'.html',route});
    for(const route of OWNER_ASSETS)entries.push({file:route.slice(1).split('?')[0],route});
    const adminFiles=[{file:'admin-suggestion-approve.html',route:APPROVAL_PAGE},{file:APPROVAL_JS.slice(1),route:APPROVAL_JS}];
    // A source or artifact containing either approval file requires both in the
    // exact production proof. Omission cannot silently bypass the checks.
    if(adminFiles.some(({file})=>fs.existsSync(file)||fs.existsSync(assetFile(file))))entries.push(...adminFiles);

  }
  for(const s of screenshotCheckScope(slugs))if(!slugs.includes(s))entries.push({file:'blog/'+s+'.html',route:'/blog/'+s},{file:'stories/'+s+'.html',route:'/stories/'+s});
  for(const slug of slugs)for(const name of ['input-390.png','result-390.png','input-1280.png','result-1280.png','discover-cover.png','discover-preview.png','discover-landscape.png','discover-square.png']){
    const file='assets/story/'+slug+'/'+name;
    const stable='/'+file;
    if(/-(?:390|1280)\.png$/.test(name)||name==='discover-cover.png')entries.push({file,route:stable+'?v='+sha256(artifactRead(file)).slice(0,16)});
    if(!/-(?:390|1280)\.png$/.test(name))entries.push({file,route:stable});
  }
  // Include extra story-only mobile captures in exact live-byte proof.
  for(const slug of slugs){
    const html=artifactRead('stories/'+slug+'.html','utf8');
    const extra=new Set([...html.matchAll(/<amp-img\b[^>]*\bsrc="(\/assets\/story\/[a-z0-9-]+\/story-[a-z0-9-]+-390\.png)\?v=[a-f0-9]{16}"/g)].map(m=>m[1]));
    for(const route of extra){
      assert.ok(route.startsWith('/assets/story/'+slug+'/'),'Unexpected other-tool story capture');
      const file=route.slice(1);
      entries.push({file,route:route+'?v='+sha256(artifactRead(file)).slice(0,16)});
    }
  }
  return {commit:sha,...(provider===PAGES?{provider}:{}),slugs,entries:entries.map(x=>({route:x.route,sha256:sha256(artifactRead(x.file))}))};
}
async function liveBytes(route,sha,origin=SITE){
  const url=new URL(route,origin);url.searchParams.set('maya_release_verify',sha);
  const r=await fetch(url,{cache:'no-store',redirect:'follow',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
  assert.equal(new URL(r.url).origin,origin,'Unexpected live domain redirect: '+route);
  assert.ok(r.ok,'HTTP '+r.status+' '+route);
  return Buffer.from(await r.arrayBuffer());
}
// Cloudflare Email Address Obfuscation rewrites the exact public support address
// differently on every request. Reverse ONLY this measured rewrite. All other
// bytes (including any other markup/scripts) must still match the deployed file.
// The direct Firebase origin must always pass the unmodified SHA256.
const SUPPORT='support@toolsmaya.com';
const CF_SCRIPT='<script data-cfasync="false" src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script>';
function decodeCF(hex){
  assert.match(hex,/^(?:[0-9a-f]{2}){2,}$/);
  const bytes=Buffer.from(hex,'hex');
  return Buffer.from(bytes.subarray(1).map(b=>b^bytes[0])).toString('utf8');
}
function canonicalDigest(bytes,expectedHash){
  if(sha256(bytes)===expectedHash)return expectedHash;
  const html=bytes.toString('utf8');
  const pattern=/<a href="\/cdn-cgi\/l\/email-protection#([0-9a-f]+)"><span class="__cf_email__" data-cfemail="([0-9a-f]+)">\[email&#160;protected\]<\/span><\/a>/g;
  let count=0;
  const restored=html.replace(pattern,(_,href,label)=>{
    assert.equal(decodeCF(href),SUPPORT,'Unexpected Cloudflare email link');
    assert.equal(decodeCF(label),SUPPORT,'Unexpected Cloudflare email text');
    count++;
    return '<a href="mailto:'+SUPPORT+'">'+SUPPORT+'</a>';
  });
  assert.ok(count>0,'Unrecognized public content difference');
  assert.equal(restored.split(CF_SCRIPT).length,2,'Unexpected Cloudflare decoder count');
  return sha256(restored.replace(CF_SCRIPT,''));
}
async function verify(expected){
  let last;
  for(let attempt=0;attempt<3;attempt++){
    try{
      const observed=JSON.parse((await liveBytes('/'+MANIFEST,expected.commit)).toString('utf8'));
      assert.deepEqual(observed,expected,'Live release manifest does not match exact checked-out deploy commit');
      if(provider===PAGES)assert.deepEqual(JSON.parse((await liveBytes('/'+MANIFEST,expected.commit,origin())).toString('utf8')),expected,'Pages origin release manifest differs');
      for(const x of expected.entries){
        const direct=sha256(await liveBytes(x.route,expected.commit,origin()));
        assert.equal(direct,x.sha256,provider+' origin differs from deployed file: '+x.route);
        const publicBytes=await liveBytes(x.route,expected.commit);
        const actual=/\.(?:js|png)(?:\?|$)/.test(x.route)?sha256(publicBytes):canonicalDigest(publicBytes,x.sha256);
        assert.equal(actual,x.sha256,'Public content differs from deployed file: '+x.route);
        console.log('LIVE EXACT PASS '+x.route+' ('+provider+' origin bytes + public content)');
      }
      return;
    }catch(e){last=e;console.warn('Live check '+(attempt+1)+' blocked: '+e.message);if(attempt<2)await wait(10000);}
  }
  throw last;
}
// Check the same unmodified URLs that visitors use, separately from the
// cache-busted commit proof. An old cached shell can otherwise pass every
// exact-byte probe and then load a previous runtime in the browser.
async function ordinaryBytes(route){
  const u=new URL(route,SITE);
  const response=await fetch(u,{redirect:'follow',signal:AbortSignal.timeout(15000)});
  assert.equal(new URL(response.url).origin,SITE,'Unexpected public redirect '+route);
  assert.ok(response.ok,'Public HTTP '+response.status+' '+route);
  return Buffer.from(await response.arrayBuffer());
}
function expectedRuntime(){
  const version=artifactRead('index.html','utf8').match(/app\.js\?v=([0-9a-f]{24})/i)?.[1];
  assert.ok(version,'Missing generated runtime version');
  return {version,app:sha256(artifactRead('app.js'))};
}
async function verifyOrdinaryNavigation(expected,{readBytes=ordinaryBytes,sleep=wait,attempts=3,runtime=expectedRuntime()}={}){
  const {version,app}=runtime;
  let last;
  for(let attempt=1;attempt<=attempts;attempt++){
    try{
      // Root, approved tool, blog and story HTML must be current on ordinary
      // routes. Never add a query solely to make the live result appear fresh.
      for(const entry of expected.entries.filter(x=>!x.route.endsWith('.js'))){
        const actual=await readBytes(entry.route);
        let digest;
        try{digest=/\.png(?:\?|$)/.test(entry.route)?sha256(actual):canonicalDigest(actual,entry.sha256);}
        catch(error){throw Error('Public route '+entry.route+' differs: '+error.message);}
        assert.equal(digest,entry.sha256,'Public navigation returned stale HTML/media '+entry.route);
      }
      assert.equal(sha256(await readBytes('/app.js?v='+version)),app,'Public runtime app.js bytes differ');
      for(const route of OWNER_ASSETS){const item=expected.entries.find(x=>x.route===route);if(item)assert.equal(sha256(await readBytes(route)),item.sha256,'Public owner asset differs '+route);}
      const approval=expected.entries.find(x=>x.route===APPROVAL_JS);
      if(approval)assert.equal(sha256(await readBytes(APPROVAL_JS)),approval.sha256,'Public approval script differs');

      for(const slug of expected.slugs){
        const tool='/tools/'+slug+'.js';
        const expectedHash=expected.entries.find(x=>x.route===tool)?.sha256;
        assert.equal(sha256(await readBytes(tool+'?v='+version)),expectedHash,'Public runtime selected tool bytes differ '+slug);
      }
      console.log('ORDINARY LIVE ROUTES PASS (no cache-busting, shell and selected tool runtime exact bytes)');
      return;
    }catch(error){
      last=error;console.warn('Public cache propagation '+attempt+'/'+attempts+': '+error.message);
      if(attempt<attempts)await sleep(30000*attempt);
    }
  }
  throw Error('Public cache still stale after bounded wait; check Cloudflare cache rules/HTML TTL or revalidate public routes, no automatic redeploy. '+last.message);
}
// Public network and browser startup can intermittently delay tool rendering.
// A single fresh-context retry is permitted only for Playwright timeouts;
// incorrect results, browser errors and persistent timeouts still fail release.
async function runLiveCase(run,slug,name){
  try{return await run();}
  catch(error){
    if(error?.name!=='TimeoutError')throw error;
    console.warn('LIVE BROWSER RETRY '+slug+' '+name+': '+error.message);
    await wait(2000);
    return await run();
  }
}
async function liveBrowser(slugs){
  assertCompleteScope(slugs);
  const screenshotSlugs=screenshotCheckScope(slugs);
  if(!slugs.length)console.log('Infrastructure-only release: no tool live browser test claimed.');
  if(!slugs.length&&!screenshotSlugs.length)return;
  const {chromium}=await import('playwright');
  const {runBrowser,validateCases}=await import('./release-gate.mjs');
  const version=artifactRead('index.html','utf8').match(/app\.js\?v=([0-9a-f]{24})/i)?.[1];
  assert.ok(version,'Missing generated runtime version');
  const app=sha256(artifactRead('app.js'));
  const browser=await chromium.launch({headless:true});
  try{
    let count=0;
    for(const slug of slugs){
      const {cases}=await import(pathToFileURL(path.resolve('scripts/release-tests/'+slug+'.mjs')).href);
      validateCases(cases);
      const runtime={version,app,tool:sha256(artifactRead('tools/'+slug+'.js'))};
      // The complete contract already ran before deployment; recheck the real
      // normal expected-result scenario against the actual live site at both sizes.
      for(const c of cases.filter(c=>c.kind==='normal')){
        count+=await runLiveCase(()=>runBrowser(browser,slug,[c],SITE,{runtime}),slug,c.name);
      }
    }
    console.log('LIVE BROWSER PASS '+count+' primary desktop/mobile cases');
    for(const slug of screenshotSlugs)for(const width of [1280,390]){
      await runLiveCase(async()=>{
        const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
        try{
          const page=await context.newPage();
          const response=await page.goto(SITE+'/blog/'+slug,{waitUntil:'domcontentloaded'});
          assert.ok(response?.ok(),'Missing live guide '+slug);
          await verifyGuideScreenshots(page,slug,width);
          if(width===390){
            const story=await page.goto(SITE+'/stories/'+slug,{waitUntil:'domcontentloaded'});
            assert.ok(story?.ok(),'Missing live story '+slug);
            await verifyMobileStoryScreenshots(page,slug,{discoverRequired:slugs.includes(slug)});
          }
        }finally{await context.close();}
      },slug,'responsive blog screenshots '+width);
    }
  }finally{await browser.close();}
}
function assertAliasHeaders(h){assert.ok(/noindex/i.test(h.get('x-robots-tag')||''),'Pages alias indexable');assert.match(h.get('content-security-policy')||'',/connect-src 'self' blob:;/,'Pages alias backend not restricted');}
export function assertPagesSecurityHeaders(originHeaders,canonicalHeaders){assertAliasHeaders(originHeaders);const live=canonicalHeaders.get('content-security-policy')||'';assert.ok(!/noindex/i.test(canonicalHeaders.get('x-robots-tag')||''),'Canonical production host wrongly noindex');assert.match(live,/connect-src[^;]+ https:/);assert.match(live,/frame-src[^;]+toolsmaya-web-46cb8\.firebaseapp\.com/);}
function approvalInProof(expected){return expected.entries.some(x=>x.route===APPROVAL_PAGE);}
export function assertApprovalSecurityHeaders(page,script,isAlias){
  assert.match(page.get('x-robots-tag')||'',/noindex/i,'Approval page indexable');
  assert.match(page.get('cache-control')||'',/no-store/i,'Approval page cacheable');
  assert.match(script.get('cache-control')||'',/no-store/i,'Approval script cacheable');
  if(isAlias){assertAliasHeaders(page);assertAliasHeaders(script);}
  else{
    assert.equal(page.get('cross-origin-opener-policy'),'same-origin-allow-popups','Approval owner popup policy incorrect');
    assert.equal(page.get('referrer-policy'),'no-referrer','Approval link referrer policy incorrect');
    assert.match(page.get('content-security-policy')||'',/frame-src[^;]+toolsmaya-web-46cb8\.firebaseapp\.com/,'Approval auth frame unavailable');
  }
}
async function verifyApprovalHeaders(base,isAlias,pagePath=APPROVAL_PAGE,scriptPath=APPROVAL_JS){
  // Invalid/absent ID does not initialize auth or issue Firestore requests.
  const headers=await Promise.all([pagePath,scriptPath].map(async route=>{
    const r=await fetch(base+route,{redirect:'error',signal:AbortSignal.timeout(15000)});
    assert.ok(r.ok,'Approval route unavailable '+route);
    return r.headers;
  }));
  assertApprovalSecurityHeaders(...headers,isAlias);
}
async function verifyOwnerPortal(base,isAlias){
 const get=async route=>{const r=await fetch(base+route,{redirect:'error',signal:AbortSignal.timeout(15000)});assert.ok(r.ok,'Owner portal asset unavailable '+route);return r.headers;};
 for(const route of [OWNER_PAGE,FESTIVAL_PAGE,ANALYTICS_PAGE,...OWNER_ASSETS]){
  const h=await get(route);assert.match(h.get('cache-control')||'',/no-store/i,'Private asset cacheable '+route);assert.match(h.get('x-robots-tag')||'',/noindex/i);
  if(isAlias)assertAliasHeaders(h);
  else if(route===OWNER_PAGE){assert.match(h.get('x-robots-tag')||'',/noarchive/i);assert.equal(h.get('cross-origin-opener-policy'),'same-origin-allow-popups');assert.equal(h.get('referrer-policy'),'no-referrer');assert.match(h.get('content-security-policy')||'',/frame-ancestors 'none'/);}
  else if([FESTIVAL_PAGE,ANALYTICS_PAGE].includes(route)){assert.match(h.get('x-robots-tag')||'',/noarchive/i);assert.match(h.get('content-security-policy')||'',/frame-ancestors 'self'/);assert.ok(!/connect-src[^;]+ https:;/.test(h.get('content-security-policy')||''),'Panel CSP too broad');}
 }
 for(const route of ['/admin','/admin.html','/admin-login','/admin-login.html','/admin-festival','/admin-festival-studio','/admin-festival-studio.html','/admin-analytics','/admin-analytics.html','/paresh101p']){
  const r=await fetch(base+route,{redirect:'manual',signal:AbortSignal.timeout(15000)});
  assert.ok(r.status>=300&&r.status<400,'Old admin route not redirected '+route);
  assert.equal(new URL(r.headers.get('location'),base).pathname,OWNER_PAGE,'Old admin route target '+route);
  assert.match(r.headers.get('x-robots-tag')||'',/noindex/i,'Old admin redirect indexable '+route);assert.match(r.headers.get('x-robots-tag')||'',/noarchive/i,'Old admin redirect archiveable '+route);assert.match(r.headers.get('cache-control')||'',/no-store/i,'Old admin redirect cacheable '+route);
 }
}
async function verifyPagesAliasOnly(expected){
 const direct=await fetch(origin()+'/',{redirect:'error',signal:AbortSignal.timeout(15000)});assert.ok(direct.ok);assertAliasHeaders(direct.headers);
 assert.deepEqual(JSON.parse((await liveBytes('/'+MANIFEST,expected.commit,origin())).toString('utf8')),expected,'Pages alias manifest differs');
 for(const x of expected.entries){assert.equal(sha256(await liveBytes(x.route,expected.commit,origin())),x.sha256,'Pages alias bytes differ '+x.route);const r=await fetch(new URL(x.route,origin()),{redirect:'follow',signal:AbortSignal.timeout(15000)});assert.equal(new URL(r.url).origin,origin());assert.ok(r.ok);assert.equal(sha256(Buffer.from(await r.arrayBuffer())),x.sha256,'Ordinary Pages alias bytes differ '+x.route);}
 if(approvalInProof(expected))await verifyApprovalHeaders(origin(),true);
 if(expected.entries.some(x=>x.route===OWNER_PAGE))await verifyOwnerPortal(origin(),true);
 console.log('PAGES ALIAS CANDIDATE VERIFIED '+expected.commit+' — canonical site not yet switched or verified');
}
async function verifyPagesHeaders(expected){const [direct,live]=await Promise.all([origin(),SITE].map(async base=>{const r=await fetch(base+'/',{redirect:'error',signal:AbortSignal.timeout(15000)});assert.ok(r.ok);return r.headers;}));assertPagesSecurityHeaders(direct,live);if(approvalInProof(expected))await Promise.all([verifyApprovalHeaders(origin(),true),verifyApprovalHeaders(SITE,false)]);if(expected.entries.some(x=>x.route===OWNER_PAGE))await Promise.all([verifyOwnerPortal(origin(),true),verifyOwnerPortal(SITE,false)]);}
async function main(){
  const args=process.argv.slice(2),val=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
  if(args.includes('--self-test')){
    assert.deepEqual(scope('["example"]'),['example']);assert.throws(()=>scope('["../bad"]'));assert.throws(()=>scope('["a","a"]'));
    assert.deepEqual(assertCompleteScope(['new-tool'],['new-tool']),['new-tool']);
    assert.throws(()=>assertCompleteScope(['new-tool','old-tool'],['new-tool']),/exact affected/);
    assert.throws(()=>assertCompleteScope([],['old-tool']),/exact affected/);
    assert.deepEqual(assertCompleteScope([],[]),[]);
    assert.equal(paths(['example']).length,5);assert.ok(paths(['example']).some(x=>x.route==='/stories/example'));
    const a=new Headers({'x-robots-tag':'noindex','content-security-policy':"connect-src 'self' blob:;"}),b=new Headers({'x-robots-tag':'index','content-security-policy':"connect-src 'self' blob: https:; frame-src 'self' https://toolsmaya-web-46cb8.firebaseapp.com;"});
    assertPagesSecurityHeaders(a,b);assert.throws(()=>assertPagesSecurityHeaders(b,b));assert.throws(()=>assertPagesSecurityHeaders(a,a));
    const pageAlias=new Headers(a);pageAlias.set('cache-control','private, no-store');
    const pageLive=new Headers(b);pageLive.set('x-robots-tag','noindex, nofollow');pageLive.set('cache-control','private, no-store');pageLive.set('cross-origin-opener-policy','same-origin-allow-popups');pageLive.set('referrer-policy','no-referrer');
    assertApprovalSecurityHeaders(pageAlias,pageAlias,true);assertApprovalSecurityHeaders(pageLive,pageLive,false);
    assert.throws(()=>assertApprovalSecurityHeaders(pageLive,pageAlias,true));
    for(const name of ['cache-control','x-robots-tag','cross-origin-opener-policy','referrer-policy','content-security-policy']){
      const bad=new Headers(pageLive);bad.delete(name);assert.throws(()=>assertApprovalSecurityHeaders(bad,pageLive,false));
    }
    assert.throws(()=>assertApprovalSecurityHeaders(pageLive,new Headers(),false));

    assert.equal(sha256('abc'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    const original='<a href="mailto:'+SUPPORT+'">'+SUPPORT+'</a>';
    const encode=(v,key)=>Buffer.from([key,...Buffer.from(v).map(b=>b^key)]).toString('hex');
    const transformed='<a href="/cdn-cgi/l/email-protection#'+encode(SUPPORT,41)+'"><span class="__cf_email__" data-cfemail="'+encode(SUPPORT,18)+'">[email&#160;protected]</span></a>'+CF_SCRIPT;
    assert.equal(canonicalDigest(Buffer.from(transformed),sha256(original)),sha256(original));
    assert.notEqual(canonicalDigest(Buffer.from(transformed+'<script>bad()</script>'),sha256(original)),sha256(original));
    assert.throws(()=>canonicalDigest(Buffer.from(transformed.replace(encode(SUPPORT,18),encode('other@example.com',18))),sha256(original)));
    let attempts=0;
    const transient=Object.assign(new Error('test-only timeout'),{name:'TimeoutError'});
    assert.equal(await runLiveCase(async()=>{if(++attempts===1)throw transient;return 2;},'self-test','retry'),2);
    assert.equal(attempts,2);
    attempts=0;
    await assert.rejects(runLiveCase(async()=>{attempts++;throw new Error('incorrect result');},'self-test','assertion'),/incorrect result/);
    assert.equal(attempts,1);
    attempts=0;
    await assert.rejects(runLiveCase(async()=>{attempts++;throw transient;},'self-test','persistent timeout'),/test-only timeout/);
    assert.equal(attempts,2);
    const runtime={version:'0123456789abcdef01234567',app:sha256('app')};
    const entries=[{route:'/',sha256:sha256('current')},{route:'/?tool=selected',sha256:sha256('current')},{route:'/tools/selected.js',sha256:sha256('tool')}];
    const requests=[];let hits=0;
    const fake=async route=>{requests.push(route);if(route==='/')return Buffer.from(++hits===1?'stale':'current');if(route.startsWith('/app.js'))return Buffer.from('app');if(route.startsWith('/tools/'))return Buffer.from('tool');return Buffer.from('current');};
    await verifyOrdinaryNavigation({slugs:['selected'],entries},{runtime,readBytes:fake,sleep:async()=>{}});
    assert.equal(hits,2);assert.ok(requests.includes('/?tool=selected'));assert.ok(requests.includes('/app.js?v='+runtime.version));assert.ok(requests.every(r=>!r.includes('maya_release_verify')));
    await assert.rejects(verifyOrdinaryNavigation({slugs:['selected'],entries},{runtime,readBytes:async()=>Buffer.from('stale'),sleep:async()=>{},attempts:2}),/Public cache still stale/);
    console.log('PASS live manifest, ordinary public cache freshness, exact hashes, narrowly verified Cloudflare email transform and bounded retries');return;
  }
  provider=val('--provider')||FIREBASE;assert.ok([FIREBASE,PAGES].includes(provider),'Unknown release proof provider');
  if(provider===PAGES){assert.ok(val('--artifact'),'Pages proof requires artifact directory');artifactRoot=path.resolve(val('--artifact'));assert.ok(artifactRoot!==process.cwd()&&fs.statSync(assetFile('_headers')).isFile(),'Prepared Pages artifact required');}else assert.ok(!val('--artifact'));
  const sha=val('--sha'),slugs=assertCompleteScope(scope(val('--scope')??'null'));
  const expected=manifest(sha,slugs);
  if(args.includes('--prepare')){fs.writeFileSync(assetFile(MANIFEST),JSON.stringify(expected,null,2)+'\n');console.log('Prepared public deployment proof '+sha);return;}
  assert.ok(args.includes('--verify')||args.includes('--verify-alias-only'),'Use --prepare before deploy or verify after');
  assert.deepEqual(JSON.parse(artifactRead(MANIFEST,'utf8')),expected,'Local deployment proof is stale');
  if(args.includes('--verify-alias-only')){assert.ok(!args.includes('--verify'));assert.equal(provider,PAGES);assert.equal(slugs.length,0,'Alias-only infrastructure required');await verifyPagesAliasOnly(expected);return;}
  await verify(expected);
  await verifyOrdinaryNavigation(expected);
  if(provider===PAGES)await verifyPagesHeaders(expected);
  await liveBrowser(slugs);
  console.log('LIVE RELEASE VERIFIED '+sha);
}
main().catch(e=>{console.error('LIVE RELEASE NOT VERIFIED: '+e.message);process.exitCode=1;});
