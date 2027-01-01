// Real browser initialization test of exact generated auth page with pinned public Firebase SDK.
// Never signs in, never sends Firestore/Identity requests; SDK scripts are fetched
// as read-only bytes and fulfilled locally. Mock claims test only the owner acceptance UI.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const base=process.env.LOCAL_PAGES_URL||'http://127.0.0.1:8790';
assert.match(base,/^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/);
const lib=process.env.PLAYWRIGHT_MODULE?await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href):await import('playwright');
let executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
if(!executable&&process.env.LOCAL_CHROMIUM_MODULE){const c=(await import(pathToFileURL(process.env.LOCAL_CHROMIUM_MODULE).href)).default;executable=await c.executablePath();}
const urls=['https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js'];
const sdk=new Map();
for(const url of urls){
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)});
 assert.ok(r.ok,'Pinned Firebase SDK unavailable '+r.status);
 const bytes=Buffer.from(await r.arrayBuffer());assert.ok(bytes.length>1000&&bytes.length<2000000,'Unexpected pinned SDK size');
 sdk.set(url,bytes);
}
const browser=await lib.chromium.launch({headless:true,...(executable?{executablePath:executable}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
let checks=0;
async function visit(mock=null){
 const ctx=await browser.newContext({serviceWorkers:'block'}),errors=[];
 try{
  await ctx.route('**/*',route=>{
   const u=route.request().url();
   if(new URL(u).origin===base)return route.continue();
   if(sdk.has(u)){
    const body=mock===null?sdk.get(u):u===urls[0]?mock:'';
    return route.fulfill({status:200,contentType:'application/javascript',body});
   }
   return route.abort('blockedbyclient');
  });
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  const r=await page.goto(base+'/cloudflare-auth-check',{waitUntil:'domcontentloaded'});assert.ok(r?.ok());
  return {ctx,page,errors};
 }catch(e){await ctx.close();throw e;}
}
try{
 const {ctx,page,errors}=await visit();
 try{
  await page.waitForFunction(()=>document.querySelector('#result')?.textContent==='Ready for owner sign-in.'&&!document.querySelector('#popup').disabled&&!document.querySelector('#redirect').disabled,{},{timeout:15000});
  assert.ok(await page.locator('#signout').isDisabled());assert.deepEqual(errors,[]);checks++;
  console.log('AUTH PAGE REAL SDK PASS: initialized, popup and redirect buttons enabled, no external data/auth actions');
 }finally{await ctx.close();}
 const owner=JSON.parse(fs.readFileSync('assets/js/admin-login.js','utf8').match(/const ADMIN_EMAILS\s*=\s*(\[[^\]]+\])/)[1])[0].toLowerCase();
 for(const candidate of [{email:owner,verified:true,pass:true},{email:'fixture@example.invalid',verified:true,pass:false},{email:owner,verified:false,pass:false}]){
  const fixture=`(()=>{const u={uid:'fixture-user',emailVerified:${candidate.verified},getIdTokenResult:async()=>({claims:{email:${JSON.stringify(candidate.email)},email_verified:${candidate.verified},aud:'toolsmaya-web-46cb8',firebase:{sign_in_provider:'google.com'}}})};const a={currentUser:u,onAuthStateChanged:f=>{Promise.resolve().then(()=>f(u));return ()=>{}},getRedirectResult:async()=>({}),signOut:async()=>{}};window.firebase={initializeApp:()=>{},auth:()=>a};})();`;
  const {ctx,page,errors}=await visit(fixture);
  try{
    const prefix=candidate.pass?'PASS: verified authorized owner':'NOT AUTHORIZED';
    await page.waitForFunction(p=>document.querySelector('#result')?.textContent.startsWith(p),prefix,{timeout:10000});
    assert.ok(await page.locator('#signout').isEnabled());
    const status=await page.locator('#result').textContent();
    assert.ok(!status.includes(candidate.email),'Account email leaked to UI');assert.deepEqual(errors,[]);checks++;
  }finally{await ctx.close();}
 }
 console.log('AUTH CHECK PASS '+checks+' real SDK initialization + mocked owner/unauthorized/unverified claim paths; no login or writes.');
}finally{await browser.close();}
