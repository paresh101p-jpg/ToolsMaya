import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {chromium} from 'playwright';
import {validateConfig,projectCalendar} from '../cloudflare/navigation-worker/worker.mjs';
const base='https://toolsmaya.com',now=Date.now();
const setup={window:{}};vm.runInNewContext(fs.readFileSync('assets/js/admin-google-analytics-v1.js','utf8'),setup);const appCfg=setup.window.ToolsMayaGoogleAnalytics.targets.app;
const fixture={version:1,rotationIntervalSeconds:120,updatedAtMs:now,schedules:[{id:'new_years_day_demo',festivalId:'new_years_day',startMs:Date.parse('2026-12-31T18:30:00Z'),endMs:Date.parse('2027-01-02T18:29:59.999Z'),enabled:true,effectStyle:'CONFETTI_RAIN',name:"New Year's Day",primaryColor:'#EAB308',palette:['#FDE047']}]};
const webp=Buffer.from('UklGRmAAAABXRUJQVlA4IFQAAADQBACdASpgAGAAPm02mUmkIyKhIOgAgA2JaQB2AAAO7Kr5e4095N9OnTp06dOm+AD+8JtD//6gz/yDP/IM/VS//q7E+FDtu0rFpRlAxMIAAAAAAAA=','base64');
const sha=crypto.createHash('sha256').update(webp).digest('hex');
const browser=await chromium.launch({headless:true,...(process.env.FESTIVAL_CHROMIUM?{executablePath:process.env.FESTIVAL_CHROMIUM,args:['--no-sandbox']}:{})});
let publications=[],uploads=[],mediaDeletes=0,firestore=0,dynamicReads=0,staticReads=0,googleReads=0,configReads=0,errors=[],scriptLoads=0,googleMode="normal";
let stored={version:1,updatedAtMs:now,festival:fixture,media:null};
const tag=()=>'"'+crypto.createHash('sha256').update(JSON.stringify(stored)).digest('hex')+'"';
const asDraft=()=>stored.version===2?structuredClone(stored):{version:2,updatedAtMs:stored.updatedAtMs,rotationIntervalSeconds:stored.festival.rotationIntervalSeconds,disabledFestivalIds:[],overrides:structuredClone(stored.festival.schedules),media:structuredClone(stored.media)};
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
     if(googleMode==='denied')return json({error:'denied'},403);
     if(googleMode==='expired')return json({error:'expired'},401);
     if(url.hostname==='analyticsdata.googleapis.com'){
      assert.ok(p.includes('/properties/568287714:')||(appCfg.property&&p.includes('/properties/'+appCfg.property+':')));
      const vals={activeUsers:123,totalUsers:130,newUsers:80,sessions:162,engagedSessions:100,screenPageViews:456,averageSessionDuration:90,userEngagementDuration:7380,engagementRate:.617,eventCount:7};
      const report=r=>{
        const dims=r.dimensions.map(x=>x.name),ms=r.metrics.map(x=>googleMode==='zero'?0:vals[x.name]??0);
        const labels={date:'20270101',yearMonth:'202701',dateHour:'2027010109',country:'India',deviceCategory:'mobile',appVersion:'1.2.3','customEvent:tool_slug':'demo',sessionDefaultChannelGroup:'Organic Search',sessionSourceMedium:'google / organic',pagePath:'/tools/demo',eventName:'page_view',unifiedScreenName:'Demo'};
        const metadata={timeZone:'Asia/Kolkata'};
        if(dims.includes('dateHour')){
          const keys=r.dimensionFilter.andGroup.expressions.find(x=>x.filter?.fieldName==='dateHour')?.filter?.inListFilter?.values;
          if(keys?.length>=3)return {metadata,rows:googleMode==='empty'?[]:[row([keys[0]],[googleMode==='zero'?0:3]),row([keys[2]],[googleMode==='zero'?0:7])]};
        }
        if(r.dateRanges?.length===2)return {metadata,rows:[row(['current'],ms),row(['previous'],ms.map(x=>x*.8))]};
        return {metadata,rows:googleMode==='empty'?[]:[row(dims.map(x=>labels[x]??'fixture'),ms)]};
      };
      if(p.endsWith(':runRealtimeReport')){if(b.dimensions.some(d=>d.name==='eventName')&&b.dimensions.length!==1)return json({error:'Unsupported realtime event dimension combination'},400);return json(report(b));}
      assert.ok(p.endsWith(':batchRunReports'));
      return json({reports:b.requests.map(report)});
     }
     return json({rows:googleMode==='empty'?[]:[{keys:b.dimensions?.map(x=>({country:'ind',page:'https://toolsmaya.com/tools/demo',date:b.startDate,device:'MOBILE',query:'demo tool'})[x])??[],clicks:googleMode==='zero'?0:12,impressions:googleMode==='zero'?0:34,ctr:googleMode==='zero'?0:12/34,position:5}]});
   }
   if(url.origin!==base)return route.fulfill({status:404,body:'blocked'});
   if(html[p])return route.fulfill({contentType:'text/html',body:fs.readFileSync(html[p],'utf8')});
   if(/^\/assets\/js\/admin-[a-z0-9-]+\.js$/.test(p)&&fs.existsSync(p.slice(1)))return route.fulfill({contentType:'application/javascript',body:fs.readFileSync(p.slice(1),'utf8')});
   if(p==='/__/firebase/init.json'){configReads++;return json({projectId:'toolsmaya-web-46cb8',authDomain:'toolsmaya-web-46cb8.firebaseapp.com',apiKey:['syn','thetic'].join('')});}
   if(p==='/assets/festival-nav.json'){staticReads++;return json(fixture);}
   if(p==='/api/navigation-config'){
     if(request.method()==='POST'){dynamicReads++;assert.equal(request.headers()['authorization'],'Bearer mock-owner-token');const draft=asDraft(),project=projectCalendar(draft,Date.now(),{includeDetails:true});return json({mode:stored.version===2?'automatic':'legacy',revision:tag(),draft,projection:project.value,details:project.details,horizon:2028,published:stored.version===2?project.value:stored});}
     if(request.method()==='GET'){dynamicReads++;return json(stored.version===2?projectCalendar(stored).value:stored,200,{etag:tag()});}
     if(request.method()==='PUT'){assert.equal(request.headers()['authorization'],'Bearer mock-owner-token');if(request.headers()['if-match']!==tag())return json({error:'Published version changed'},412);const draft=request.postDataJSON();assert.equal(draft.version,2);validateConfig(projectCalendar(draft).value);const t=Math.max(Date.now(),stored.updatedAtMs+1);draft.updatedAtMs=t;if(draft.media)draft.media.updatedAtMs=t;stored=structuredClone(draft);publications.push(draft);return json({accepted:true,etag:tag(),updatedAtMs:t});}
   }
   if(p.startsWith('/api/navigation-media/')&&request.method()==='DELETE'){mediaDeletes++;return json({error:'No physical deletes'},405);}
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
 const fest=page.frameLocator('iframe[title="Festival Studio"]');await fest.locator('#calendarMode').getByText('Automatic calendar ready').waitFor();
 assert.equal(await fest.locator('#autoAllBtn').count(),0);assert.equal(await fest.locator('#logoutBtn').count(),0);assert.equal(await fest.locator('#refreshNavBtn').isVisible(),false);
 assert.equal(configReads,1);assert.equal(scriptLoads,2);assert.equal(googleReads,0);assert.equal(firestore,0);
 assert.equal(await page.evaluate(()=>window.__popupCount),popupsBefore+1);
 assert.ok((await page.evaluate(()=>window.__scopes)).includes('https://www.googleapis.com/auth/analytics.readonly'));
 assert.equal(await fest.locator('[data-toggle-id]:checked').count(),118);
 assert.equal(publications.length,0);assert.equal(firestore,0);
 // Character manager appears before all 108+ cards, shows all 19 existing clips and optional Idle.
 assert.equal(await fest.locator('#adminApp > header + #characterManager').count(),1);
 await fest.locator('#mediaSummary').getByText('19 clips',{exact:false}).waitFor();
 assert.equal(await fest.locator('#mediaClipList .media-clip img').count(),19);
 assert.ok(await fest.locator('[data-role="fall1"] img').isVisible());assert.ok(await fest.locator('[data-role="fall2"] img').isVisible());
 assert.ok(await fest.locator('[data-role="walk"] button:has-text("Delete")').isDisabled());
 await fest.locator('#importMayaBtn').click();
 await fest.locator('[data-role="walk"] button:has-text("Edit")').click();
 await fest.locator('#mediaDuration').fill('4100');await fest.locator('#mediaFacing').selectOption('left');await fest.locator('#saveClipBtn').click();
 await fest.locator('[data-role="walk"]').getByText('4100 ms · left',{exact:false}).waitFor();
 // Calendar-only activation uses the server media, not unsaved Maya edits.
 page.once('dialog',d=>d.accept());await fest.locator('#activateCalendarBtn').click();await fest.locator('#calendarMode').getByText('Automatic calendar active').waitFor();
 assert.equal(publications.length,1);assert.equal(publications[0].media,null);assert.deepEqual(publications[0].overrides,fixture.schedules);
 assert.match(await fest.locator('#mediaDraftState').textContent(),/not published/);assert.equal(await fest.locator('[data-role="walk"]').getByText('4100 ms · left',{exact:false}).count(),1);

 await fest.locator('#mediaFestival').selectOption('new_years_day');
 await fest.locator('#mediaActions').fill('walk,dance');await fest.locator('#applyPresetBtn').click();
 // Confirm cancellation leaves clip and preset unchanged; confirmed removal prunes only the role.
 page.once('dialog',d=>d.dismiss());await fest.locator('[data-role="dance"] button:has-text("Delete")').click();
 assert.equal(await fest.locator('[data-role="dance"] img').count(),1);
 page.once('dialog',d=>d.accept());await fest.locator('[data-role="dance"] button:has-text("Delete")').click();
 assert.equal(await fest.locator('[data-role="dance"] img').count(),0);
 assert.equal(await fest.locator('#mediaActions').inputValue(),'walk');
 page.once('dialog',d=>d.accept());await fest.locator('[data-role="dance"] button:has-text("Restore Original")').click();
 assert.equal(await fest.locator('[data-role="dance"] img').count(),1);
 page.once('dialog',d=>d.accept());await fest.locator('[data-role="dance"] button:has-text("Delete")').click();
 assert.equal(await fest.locator('[data-role="dance"] img').count(),0);
 // Replace an existing clip with real fixture bytes and confirm changed preview metadata.
 await fest.locator('[data-role="wave"] button:has-text("Replace")').click();
 await fest.locator('#mediaFile').setInputFiles({name:'replace-wave.webp',mimeType:'image/webp',buffer:webp});
 await fest.locator('#uploadClipBtn').click();await fest.locator('[data-role="wave"]').getByText('Uploaded',{exact:false}).waitFor();
 // New independent character. Incomplete Walk-only draft cannot publish or become main.
 await fest.locator('#newCharacterBtn').click();await fest.locator('#mediaLabel').fill('Test Char');await fest.locator('[data-role="walk"] button:has-text("Add")').click();assert.equal(await fest.locator('#mediaLabel').inputValue(),'Test Char');await fest.locator('#saveCharacterBtn').click();assert.equal(await fest.locator('#mediaCharacter').inputValue(),'test-char');
 assert.ok(await fest.locator('#publishNavBtn').isDisabled());assert.ok(await fest.locator('#defaultMediaBtn').isDisabled());
 for(const role of ['walk','wave']){await fest.locator('#mediaRole').selectOption(role);await fest.locator('#mediaFile').setInputFiles({name:role+'.webp',mimeType:'image/webp',buffer:webp});await fest.locator('#uploadClipBtn').click();await fest.locator('[data-role="'+role+'"]').getByText('Uploaded',{exact:false}).waitFor();}
 assert.equal(uploads.length,3);assert.equal(await fest.locator('#publishNavBtn').isDisabled(),false);
 await fest.locator('#defaultMediaBtn').click();await fest.locator('#mediaFestival').selectOption('new_years_day');await fest.locator('#mediaActions').fill('walk,wave');await fest.locator('#applyPresetBtn').click();
 await fest.locator('#mediaLabel').fill('Renamed Character');await fest.locator('#saveCharacterBtn').click();
 // Reload existing publication status while a dirty draft is saved: retain draft, do not write.
 await fest.locator('#advancedControls summary').click();await fest.locator('#refreshNavBtn').click();await page.waitForTimeout(500);
 assert.equal(await fest.locator('#mediaLabel').inputValue(),'Renamed Character');assert.equal(publications.length,1);
 assert.match(await fest.locator('#mediaDraftState').textContent(),/not published/);
 await page.locator('iframe[title="Festival Studio"]').evaluate(el=>el.contentWindow.location.reload());
 await fest.locator('#mediaSummary').getByText('Renamed Character',{exact:false}).waitFor();await fest.locator('#adminApp').waitFor({state:'visible'});
 await fest.locator('#publishNavBtn').waitFor({state:'visible'});await page.waitForTimeout(500);
 assert.equal(await fest.locator('#mediaLabel').inputValue(),'Renamed Character');
 assert.match(await fest.locator('#mediaDraftState').textContent(),/not published/);assert.equal(publications.length,1);
 // Simulate another owner publication while draft is saved; reload must retain
 // exact local edits and block Publish until explicit media-only rebase.
 stored={...stored,updatedAtMs:Date.now(),disabledFestivalIds:['peace_day']};
 await fest.locator('#advancedControls summary').click();await fest.locator('#refreshNavBtn').click();
 await fest.locator('#calendarConflict').waitFor({state:'visible'});assert.ok(await fest.locator('#publishNavBtn').isDisabled());assert.equal(await fest.locator('#mediaLabel').inputValue(),'Renamed Character');
 page.once('dialog',d=>d.accept());await fest.locator('#keepCharacterDraftBtn').click();await fest.locator('#calendarConflict').waitFor({state:'hidden'});
 assert.equal(await fest.locator('#mediaLabel').inputValue(),'Renamed Character');assert.equal(publications.length,1);assert.equal(await fest.locator('[data-toggle-id="peace_day"]').isChecked(),false);
 // OFF is a durable explicit preference, manual override saved and restored to auto.
 await fest.locator('[data-toggle-id="earth_day"]').uncheck();assert.equal(await fest.locator('[data-toggle-id="earth_day"]').isChecked(),false);
 const dateCard=fest.locator('.fest-card').filter({has:fest.locator('[data-save-dates="ugadi_gudi"]')});
 const future=new Date(Date.now()+86400000*15).toISOString().slice(0,10),future2=new Date(Date.now()+86400000*17).toISOString().slice(0,10);
 await dateCard.locator('[data-date-field="startMs"]').fill(future);await dateCard.locator('[data-date-field="endMs"]').fill(future2);await dateCard.locator('[data-save-dates="ugadi_gudi"]').click();
 assert.equal(await dateCard.locator('[data-reset-dates="ugadi_gudi"]').count(),1);
 await dateCard.locator('[data-reset-dates="ugadi_gudi"]').click();assert.equal(await dateCard.locator('[data-reset-dates="ugadi_gudi"]').count(),0);
 await fest.locator('#publishNavBtn').click();await fest.locator('#mediaMessage').getByText('Publication accepted',{exact:false}).waitFor();
 assert.equal(publications.length,2);assert.equal(firestore,0);assert.equal(publications[1].media.defaultCharacter,'test-char');
 assert.ok(publications[1].disabledFestivalIds.includes('peace_day'));assert.ok(publications[1].disabledFestivalIds.includes('earth_day'));
 assert.equal(publications[1].media.characters['test-char'].label,'Renamed Character');assert.equal(publications[1].media.characters.maya.clips.walk.durationMs,4100);assert.equal(publications[1].media.characters.maya.clips.walk.facing,'left');
 assert.ok(publications[1].media.characters.maya.clips.fall1);assert.ok(publications[1].media.characters.maya.clips.fall2);assert.equal(publications[1].media.characters.maya.clips.dance,undefined);
 assert.ok(await fest.locator('#publishNavBtn').isDisabled(),'no changes, no needless publish');
 // Whole-character deletion clears presets/main; no DELETE requests to immutable storage.
 page.once('dialog',d=>d.accept());await fest.locator('#deleteCharacterBtn').click();
 assert.match(await fest.locator('#mediaSummary').textContent(),/Main character/);
 assert.match(await fest.locator('#mediaPresetStatus').textContent(),/No custom character/);
 await fest.locator('#publishNavBtn').click();await fest.locator('#mediaMessage').getByText('Publication accepted',{exact:false}).waitFor();
 assert.equal(publications.length,3);assert.equal(publications[2].media.defaultCharacter,'maya');assert.equal(publications[2].media.characters['test-char'],undefined);assert.equal(publications[2].media.presets.new_years_day,undefined);
 page.once('dialog',d=>d.accept());await fest.locator('#deleteCharacterBtn').click();await fest.locator('#mediaSummary').getByText('Built-in fallback',{exact:false}).waitFor();
 assert.equal(await fest.locator('#mediaClipList .media-clip img').count(),19);
 await fest.locator('#publishNavBtn').click();await fest.locator('#mediaMessage').getByText('Publication accepted',{exact:false}).waitFor();
 assert.equal(publications.length,4);assert.equal(publications[3].media,null);assert.equal(mediaDeletes,0);assert.equal(firestore,0);
 // Reload published fallback configuration and keep 19 bundled originals.
 await fest.locator('#refreshNavBtn').click();await page.waitForTimeout(500);assert.equal(await fest.locator('#mediaClipList .media-clip img').count(),19);
 // Analytics lazily requests fixed direct Google APIs once, no duplicate auth.
 await page.locator('[data-panel="analytics"]').click();const analytics=page.frameLocator('iframe[title="Analytics"]');await analytics.locator('#kUsers').filter({hasText:/^123$/}).waitFor().catch(async()=>{await page.waitForTimeout(800);});
 assert.equal(await analytics.locator('#kUsers').textContent(),'123');assert.equal(await analytics.locator('#kViews').textContent(),'456');
 assert.equal(googleReads,15);assert.equal(await page.evaluate(()=>window.__compatFallbackCalls),0,'compat credential preferred over truthy modular helper');const popups=await page.evaluate(()=>window.__popupCount);assert.equal(configReads,1);assert.equal(scriptLoads,2);
 await page.locator('[data-panel="festival"]').click();await page.locator('[data-panel="analytics"]').click();await page.waitForTimeout(500);assert.equal(googleReads,15);assert.equal(await page.evaluate(()=>window.__popupCount),popups);assert.equal(page.url(),base+'/Paresh101p');
 // Native Android is independent: disconnected makes no calls; a verified
 // configured stream requests only its own reports on selection, never GSC.
 await analytics.locator('[data-target="app"]').click();
 if(appCfg.property){
   await analytics.locator('#appVersionsTable').filter({hasText:'1.2.3'}).waitFor();
   assert.equal(await analytics.locator('#websiteOnly').isVisible(),false);
   assert.equal(await analytics.locator('#appToolCount').textContent(),'7');
   if(appCfg.toolDimension)assert.match(await analytics.locator('#appToolsTable').textContent(),/demo/);
   assert.equal(googleReads,15+(appCfg.toolDimension?8:7));
 }else{
   await analytics.locator('#connectionEmpty').waitFor({state:'visible'});assert.equal(googleReads,15);
 }
 const afterAppReads=googleReads;await analytics.locator('[data-target="website"]').click();await analytics.locator('#kUsers').filter({hasText:/^123$/}).waitFor();assert.equal(googleReads,afterAppReads);
 assert.equal(await analytics.locator('#liveTable tbody tr td').count(),2);assert.match(await analytics.locator('#liveTable').textContent(),/page_view/);assert.equal(await analytics.locator('#k24Users').textContent(),'130');assert.equal(await analytics.locator('#kClicks').textContent(),'12');
 assert.equal(await analytics.locator('#toolsTable').getByText('demo',{exact:true}).count(),1);assert.match(await analytics.locator('#rollingNote').textContent(),/24 completed/);
 // Every SVG chart shares the accessible nearest-bucket value inspector.
 const chartCount=googleReads,hour=analytics.locator('#hourTrend .chart-interactive'),hourSvg=hour.locator('svg'),hourTip=hour.locator('.chart-tooltip');
 await hour.waitFor({state:'visible'});assert.equal(await hour.getAttribute('aria-valuemax'),'24');
 const hourBox=await hourSvg.boundingBox();await hourSvg.hover({position:{x:hourBox.width*52/680,y:hourBox.height/2}});
 await hourTip.waitFor({state:'visible'});assert.match(await hourTip.textContent(),/Asia\/Kolkata/);assert.match(await hour.getAttribute('aria-valuetext'),/Views: 3/);
 await hour.focus();await hour.press('Home');await hour.press('ArrowRight');assert.match(await hourTip.textContent(),/Not reported/);assert.match(await hour.getAttribute('aria-valuetext'),/Not reported/);
 await hour.press('ArrowRight');assert.match(await hour.getAttribute('aria-valuetext'),/Views: 7/);
 await hour.press('Escape');assert.equal(await hourTip.isVisible(),false);
 const trend=analytics.locator('#trendChart .chart-interactive');await trend.focus();assert.match(await trend.getAttribute('aria-valuetext'),/Views: 456.*Active users: 123.*Sessions: 162/);
 const search=analytics.locator('#searchChart .chart-interactive');await search.focus();await search.press('Home');assert.match(await search.getAttribute('aria-valuetext'),/Clicks: 12.*Impressions: 34.*CTR: 35.29%.*Avg. position: 5.00/);
 assert.equal(googleReads,chartCount);
 if(process.env.ANALYTICS_FIXTURE_SCREENSHOT)await page.screenshot({path:process.env.ANALYTICS_FIXTURE_SCREENSHOT});
 googleMode='zero';await analytics.locator('[data-range="daily"]').click();await analytics.locator('#kUsers').filter({hasText:/^0$/}).waitFor();assert.equal(await analytics.locator('#kViews').textContent(),'0');
 googleMode='denied';await analytics.locator('[data-range="yearly"]').click();await analytics.locator('#liveStatus').filter({hasText:/Google reports unavailable/}).waitFor();assert.equal(await analytics.locator('#kUsers').textContent(),'—');
 assert.equal(await analytics.locator('#reconnectBtn').isDisabled(),false);
 googleMode='expired';await analytics.locator('#reconnectBtn').click();await analytics.locator('#liveStatus').filter({hasText:/Google access expired/}).waitFor();assert.equal(await analytics.locator('#kUsers').textContent(),'—');
 assert.equal(await analytics.locator('#fetchLiveBtn').isDisabled(),true);
 googleMode='normal';await analytics.locator('#reconnectBtn').click();await analytics.locator('#kUsers').filter({hasText:/^123$/}).waitFor();
 // Mobile width, two sidebar buttons remain usable; no horizontal scroll.
 await page.setViewportSize({width:390,height:844});assert.ok(await page.locator('[data-panel="festival"]').isVisible());assert.ok(await page.locator('[data-panel="analytics"]').isVisible());
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await analytics.locator('body').evaluate(el=>el.scrollWidth<=innerWidth),true);
 const mobileSvg=analytics.locator('#hourTrend svg'),mobileTip=analytics.locator('#hourTrend .chart-tooltip');
 await mobileSvg.dispatchEvent('pointerdown',{pointerType:'touch',clientX:await mobileSvg.evaluate(el=>el.getBoundingClientRect().left+el.getBoundingClientRect().width*52/680),clientY:await mobileSvg.evaluate(el=>el.getBoundingClientRect().top+10)});
 await mobileTip.waitFor({state:'visible'});assert.match(await mobileTip.textContent(),/Views3/);
 assert.ok(await mobileTip.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();return a.left>=b.left&&a.right<=b.right+1;}));

 await page.locator('[data-panel="festival"]').click();await page.waitForTimeout(250);assert.equal(await fest.locator("#characterManager").evaluate(el=>el.scrollWidth<=el.clientWidth),true);
 await page.locator('#logout').click();await page.locator('#gate').waitFor({state:'visible'});assert.equal(await page.locator('iframe').count(),0);assert.equal(firestore,0);
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS actual Chromium portal: wrong/unverified owner denied, one verified Google login, lazy panels, navigation retains same URL, no duplicate SDK/auth/data requests, Festival manager first, built-in clips, preview/edit/replace/add/delete, automatic calendar activation leaves unpublished character draft, default ON, OFF/manual/rebase conflict and reload, safe required-role/default/preset handling, validated stub publish, IST, OAuth-only Google data, desktop/mobile, signout clears frames; zero Firestore');
}finally{await browser.close();}
