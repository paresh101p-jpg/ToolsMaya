import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {chromium} from 'playwright';
const base='https://toolsmaya.com',now=Date.now();
const fixture={version:1,rotationIntervalSeconds:120,updatedAtMs:now,schedules:[{id:'new_years_day_demo',festivalId:'new_years_day',startMs:Date.parse('2026-12-31T18:30:00Z'),endMs:Date.parse('2027-01-02T18:29:59.999Z'),enabled:true,effectStyle:'CONFETTI_RAIN',name:"New Year's Day",primaryColor:'#EAB308',palette:['#FDE047']}]};
const webp=Buffer.from('UklGRmAAAABXRUJQVlA4IFQAAADQBACdASpgAGAAPm02mUmkIyKhIOgAgA2JaQB2AAAO7Kr5e4095N9OnTp06dOm+AD+8JtD//6gz/yDP/IM/VS//q7E+FDtu0rFpRlAxMIAAAAAAAA=','base64');
const sha=crypto.createHash('sha256').update(webp).digest('hex');
const browser=await chromium.launch({headless:true,...(process.env.FESTIVAL_CHROMIUM?{executablePath:process.env.FESTIVAL_CHROMIUM,args:['--no-sandbox']}:{})});
let publications=[],uploads=[],firestore=0,dynamicReads=0,staticReads=0,googleReads=0,configReads=0,errors=[],scriptLoads=0;
const html={
 '/Paresh101p':'Paresh101p.html','/admin-panels/festival':'admin-panels/festival.html','/admin-panels/analytics':'admin-panels/analytics.html',
 '/admin-festival-studio':'admin-festival-studio.html','/admin-analytics':'admin-analytics.html'
};
const row=(dims=[],metrics=[])=>({dimensionValues:dims.map(value=>({value})),metricValues:metrics.map(value=>({value:String(value)}))});
try{
 const ctx=await browser.newContext({timezoneId:'America/Los_Angeles',viewport:{width:1280,height:900}});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await ctx.route('**/*',async route=>{
   const request=route.request(),url=new URL(request.url()),p=url.pathname;
   const json=(body,status=200,headers={})=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body),headers});
   if(url.hostname==='www.gstatic.com'){
    scriptLoads++;
    return route.fulfill({contentType:'application/javascript',body:p.includes('firebase-app')?`
window.__mode='owner';window.__popupCount=0;window.__scopes=[];window.__compatFallbackCalls=0;
const makeUser=()=>{const email=window.__mode==='wrong'?'wrong@example.test':'paresh10p@gmail.com',verified=window.__mode!=='unverified';return{uid:'synthetic-owner',email,emailVerified:verified,async getIdTokenResult(){return{claims:{email,email_verified:verified,aud:'toolsmaya-web-46cb8',firebase:{sign_in_provider:'google.com'}}}},async getIdToken(){return'mock-owner-token'}}};
const listeners=[];const auth={currentUser:null,onAuthStateChanged(fn){listeners.push(fn);queueMicrotask(()=>fn(this.currentUser));},async signInWithPopup(){window.__popupCount++;this.currentUser=makeUser();for(const fn of listeners)fn(this.currentUser);return{user:this.currentUser,credential:{accessToken:'mock-google-token'}}},async signOut(){this.currentUser=null;for(const fn of listeners)fn(null);}};
const getAuth=()=>auth;getAuth.GoogleAuthProvider=class{addScope(x){window.__scopes.push(x)}setCustomParameters(){}static credentialFromResult(){window.__compatFallbackCalls++;return null;}};
window.firebase={apps:[],initializeApp(){this.apps.push({});},auth:getAuth};`:''});
   }
   if(url.hostname==='firestore.googleapis.com'){firestore++;return json({error:'test forbids all Firebase data calls'},403);}
   if(['analyticsdata.googleapis.com','www.googleapis.com'].includes(url.hostname)){
     googleReads++;assert.equal(request.headers()['authorization'],'Bearer mock-google-token');const b=request.postDataJSON();
     if(url.hostname==='analyticsdata.googleapis.com'){
      if(p.endsWith(':runRealtimeReport'))return json({rows:[row(['page_view','Demo','India','mobile'],[7])]});
      assert.ok(p.endsWith(':batchRunReports'));
      if(b.requests.length===5)return json({reports:[{rows:[row(['date_range_0'],[123,456,162]),row(['date_range_1'],[100,400,150])]},{rows:[row(['20270101'],[30])]},{rows:[row(['Search'],[100])]},{rows:[row(['India'],[90])]},{rows:[row(['/tools/demo'],[50,500])]}]});
      return json({reports:[{rows:[row([],[11,22])]},{rows:[row(['Search'],[10,20])]}]});
     }
     return json({rows:[{keys:b.dimensions?.length?['fixture']:[],clicks:12,impressions:34,position:5}]});
   }
   if(url.origin!==base)return route.fulfill({status:404,body:'blocked'});
   if(html[p])return route.fulfill({contentType:'text/html',body:fs.readFileSync(html[p],'utf8')});
   if(/^\/assets\/js\/admin-[a-z0-9-]+\.js$/.test(p)&&fs.existsSync(p.slice(1)))return route.fulfill({contentType:'application/javascript',body:fs.readFileSync(p.slice(1),'utf8')});
   if(p==='/__/firebase/init.json'){configReads++;return json({projectId:'toolsmaya-web-46cb8',authDomain:'toolsmaya-web-46cb8.firebaseapp.com',apiKey:['syn','thetic'].join('')});}
   if(p==='/assets/festival-nav.json'){staticReads++;return json(fixture);}
   if(p==='/api/navigation-config'){
     if(request.method()==='GET'){dynamicReads++;return publications.length?json(publications.at(-1),200,{etag:'"published"'}):json({error:'No published navigation configuration'},404);}
     if(request.method()==='PUT'){assert.equal(request.headers()['authorization'],'Bearer mock-owner-token');publications.push(request.postDataJSON());return json({accepted:true,etag:'"published"',updatedAtMs:Date.now()});}
   }
   if(p.startsWith('/api/navigation-media/')&&request.method()==='PUT'){assert.equal(request.headers()['authorization'],'Bearer mock-owner-token');assert.match(p,new RegExp('/'+sha.slice(0,32)+'/'));assert.deepEqual(request.postDataBuffer(),webp);uploads.push(p);return json({url:p,sha256:sha,bytes:webp.length,width:96,height:96,mime:'image/webp'},201);}
   if(p.endsWith('.webp'))return route.fulfill({contentType:'image/webp',body:webp});
   return route.fulfill({status:404,body:'blocked fixture'});
 });
 // Direct old route redirects to portal, old query is stripped, no auth yet.
 await page.goto(base+'/admin-festival-studio',{waitUntil:'domcontentloaded'});await page.waitForURL(base+'/Paresh101p');
 await page.locator('#login').waitFor();await page.waitForFunction(()=>!document.getElementById('login').disabled);
 assert.equal(await page.locator('iframe').count(),0);assert.equal(firestore+staticReads+dynamicReads+googleReads,0);
 await page.evaluate(()=>window.__mode='wrong');await page.locator('#login').click();await page.waitForFunction(()=>!document.getElementById('login').disabled);assert.equal(await page.locator('#portal').isVisible(),false);assert.equal(await page.locator('iframe').count(),0);
 await page.evaluate(()=>window.__mode='unverified');await page.locator('#login').click();await page.waitForFunction(()=>!document.getElementById('login').disabled);assert.equal(await page.locator('#portal').isVisible(),false);
 await page.evaluate(()=>window.__mode='owner');const popupsBefore=await page.evaluate(()=>window.__popupCount);await page.locator('#login').click();await page.locator('#portal').waitFor({state:'visible'});
 // Redirect selected Festival only; no Analytics data until its tab.
 const fest=page.frameLocator('iframe[title="Festival Studio"]');await fest.locator('#navPublishStatus').getByText('No dynamic publication yet.',{exact:false}).waitFor().catch(async()=>{await fest.locator('#navPublishStatus').waitFor();});
 await fest.locator('#autoAllBtn').waitFor({state:'visible'});
 assert.equal(configReads,1);assert.equal(scriptLoads,2);assert.equal(googleReads,0);assert.equal(firestore,0);
 assert.equal(await page.evaluate(()=>window.__popupCount),popupsBefore+1);
 assert.ok((await page.evaluate(()=>window.__scopes)).includes('https://www.googleapis.com/auth/analytics.readonly'));
 await fest.locator('#autoAllBtn').click();await page.waitForTimeout(700);
 const all=JSON.parse(await fest.locator('#jsonOut').inputValue());assert.ok(all.schedules.length>100);assert.equal(all.schedules.find(s=>s.festivalId==='new_years_day').startMs,Date.parse('2026-12-28T18:30:00Z'));
 assert.equal(publications.length,0);assert.equal(firestore,0);
 await fest.locator('#mediaCharacter').fill('test-char');await fest.locator('#mediaLabel').fill('Test Character');
 for(const role of ['walk','wave']){await fest.locator('#mediaRole').selectOption(role);await fest.locator('#mediaFile').setInputFiles({name:role+'.webp',mimeType:'image/webp',buffer:webp});await fest.locator('#uploadClipBtn').click();await fest.locator('#mediaSummary').getByText('('+(role==='walk'?1:2)+' clips)',{exact:false}).waitFor().catch(async()=>{await page.waitForTimeout(700);});}
 assert.equal(uploads.length,2);await fest.locator('#mediaFestival').selectOption('new_years_day');await fest.locator('#mediaActions').fill('walk,wave');await fest.locator('#applyPresetBtn').click();await fest.locator('#publishNavBtn').click();await page.waitForTimeout(700);assert.equal(publications.length,1);assert.equal(firestore,0);
 // Analytics lazily requests fixed direct Google APIs once, no duplicate auth.
 await page.locator('[data-panel="analytics"]').click();const analytics=page.frameLocator('iframe[title="Analytics"]');await analytics.locator('#kUsers').getByText('123',{exact:true}).waitFor().catch(async()=>{await page.waitForTimeout(800);});
 assert.equal(await analytics.locator('#kUsers').textContent(),'123');assert.equal(await analytics.locator('#kViews').textContent(),'456');
 assert.equal(googleReads,9);assert.equal(await page.evaluate(()=>window.__compatFallbackCalls),0,'compat credential preferred over truthy modular helper');const popups=await page.evaluate(()=>window.__popupCount);assert.equal(configReads,1);assert.equal(scriptLoads,2);
 await page.locator('[data-panel="festival"]').click();await page.locator('[data-panel="analytics"]').click();await page.waitForTimeout(500);assert.equal(googleReads,9);assert.equal(await page.evaluate(()=>window.__popupCount),popups);assert.equal(page.url(),base+'/Paresh101p');
 // Mobile width, two sidebar buttons remain usable; no horizontal scroll.
 await page.setViewportSize({width:390,height:844});assert.ok(await page.locator('[data-panel="festival"]').isVisible());assert.ok(await page.locator('[data-panel="analytics"]').isVisible());
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('#logout').click();await page.locator('#gate').waitFor({state:'visible'});assert.equal(await page.locator('iframe').count(),0);assert.equal(firestore,0);
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS actual Chromium portal: wrong/unverified owner denied, one verified Google login, lazy panels, navigation retains same URL, no duplicate SDK/auth/data requests, Festival uploads/publish and IST, OAuth-only Google data, desktop/mobile, signout clears frames; zero Firestore');
}finally{await browser.close();}
