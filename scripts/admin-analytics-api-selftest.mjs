import './admin-analytics-chart-selftest.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('assets/js/admin-google-analytics-v1.js','utf8');
const collector=fs.readFileSync('assets/analytics.js','utf8').split('\n})();')[0]+'\n})();';
const calls=[];
let mode='ok',inFlight=0,maxInFlight=0,token='local-synthetic-token';
const row=(dimensions,metrics)=>({dimensionValues:dimensions.map(value=>({value})),metricValues:metrics.map(value=>({value:String(value)}))});
const sample={activeUsers:12,totalUsers:13,newUsers:3,sessions:18,engagedSessions:10,screenPageViews:25,averageSessionDuration:90,userEngagementDuration:600,engagementRate:.55,eventCount:2};
const context={window:{},AbortSignal,Intl,Date,Error,fetch:async(url,config)=>{
  calls.push({url,body:JSON.parse(config.body),headers:config.headers});assert.equal(config.headers.Authorization,'Bearer '+token);assert.equal(config.cache,'no-store');assert.equal(config.redirect,'error');
  inFlight++;maxInFlight=Math.max(maxInFlight,inFlight);await new Promise(r=>setTimeout(r,3));inFlight--;
  const body=JSON.parse(config.body);
  if(mode==='realtime-empty-omitted'&&url.endsWith(':runRealtimeReport')&&!body.dimensions.length)return {ok:true,json:async()=>({metricHeaders:body.metrics,rowCount:0})};
  if(mode==='realtime-malformed'&&url.endsWith(':runRealtimeReport')&&!body.dimensions.length)return {ok:true,json:async()=>({})};
  if(mode==='realtime-denied'&&url.endsWith(':runRealtimeReport')&&!body.dimensions.length)return {ok:false,status:403};
  // Reproduce real realtime event HTTP 400 for unsupported combinations.
  if(url.endsWith(':runRealtimeReport')&&body.dimensions.some(x=>x.name==='eventName')&&body.dimensions.length!==1)return {ok:false,status:400};
  if(mode==='expired'||mode==='denied'||(mode==='partial'&&url.includes('googleapis.com/webmasters')))return {ok:false,status:mode==='expired'?401:403};
  const rep=r=>({metadata:{timeZone:'Asia/Kolkata'},rows:mode==='empty'?[]:r.dateRanges?.length===2?[row(['current'],r.metrics.map(x=>mode==='zero'?0:sample[x.name])),row(['previous'],r.metrics.map(x=>mode==='zero'?0:sample[x.name]*.5))]:[row(r.dimensions.map(d=>d.name==='pagePath'?'/tools/test':d.name==='country'?'India':'fixture'),r.metrics.map(x=>mode==='zero'?0:sample[x.name]))]});
  const result=url.endsWith(':batchRunReports')?{reports:body.requests.map(rep)}:url.endsWith(':runRealtimeReport')?rep(body):{rows:mode==='empty'?[]:[{keys:body.dimensions.map(x=>x==='country'?'ind':x),clicks:mode==='zero'?0:5,impressions:mode==='zero'?0:20,ctr:mode==='zero'?0:.25,position:6}]};
  return {ok:true,json:async()=>result};
}};
vm.runInNewContext(source,context);
const api=context.window.ToolsMayaGoogleAnalytics;
const now=Date.parse('2027-01-02T03:45:00Z');
let data=await api.load('monthly',token,{now});
assert.equal(calls.length,15);assert.equal(maxInFlight,4);
assert.equal(data.monthly.activeUsers,12);assert.equal(data.monthly.totalUsers,13);assert.equal(data.realtime.activeUsers,12);
assert.equal(data.rolling.users,13);assert.equal(data.rolling.hours,24);assert.equal(data.rolling.start,'2027010109');assert.equal(data.rolling.end,'2027010208');assert.equal(data.search.clicks,5);
assert.equal(data.live[0].length,2);assert.equal(data.live[0][1],2);assert.equal(data.tools[0][0],'/tools/test');assert.equal(data.webStories.views,25);assert.equal(data.errors.length,0);
const gaCalls=calls.filter(c=>c.url.includes('analyticsdata'));assert.ok(gaCalls.every(c=>c.url.includes('properties/568287714:')));
assert.ok(calls.filter(c=>!c.url.includes('analyticsdata')).every(c=>c.url.includes('sc-domain%3Atoolsmaya.com')&&c.body.dataState==='final'&&c.body.type==='web'));
const hour=gaCalls.find(c=>c.body.requests?.[0]?.dateRanges[0].startDate==='2daysAgo').body.requests;
assert.equal(hour[0].dimensions.length,0);assert.equal(hour[0].dimensionFilter.andGroup.expressions[1].filter.inListFilter.values.length,24);
assert.equal(api.targets.app.property,'572251983');assert.equal(api.targets.app.stream,'16671539180');assert.equal(api.targets.app.toolEvent,'tool_open');assert.equal(api.targets.app.toolDimension,'customEvent:tool_slug');
const actualStart=calls.length;const actualNative=await api.load('monthly',token,{now,target:'app'});
const actualCalls=calls.slice(actualStart);assert.equal(actualCalls.length,8);
for(const c of actualCalls){
 assert.ok(c.url.includes('/properties/572251983:'));
 for(const r of c.body.requests??[c.body]){
   const filters=r.dimensionFilter.andGroup?.expressions??[r.dimensionFilter];
   const get=f=>filters.find(x=>x.filter.fieldName===f)?.filter.inListFilter.values;
   assert.deepEqual(Array.from(get('streamId')),['16671539180']);
   assert.equal(get('hostName'),undefined);
 }
}
assert.equal(actualNative.search,null);assert.equal(actualNative.appToolEventCount,2);assert.equal(actualNative.live[0].length,2);assert.equal(actualNative.live[0][1],2);
const initialCalls=calls.length;
if(!api.targets.app.property){await assert.rejects(api.load('monthly',token,{target:'app'}),/not connected/);assert.equal(calls.length,initialCalls);}
mode='zero';data=await api.load('daily',token,{now});assert.equal(data.daily.activeUsers,0);assert.equal(data.search.clicks,0);
mode='empty';data=await api.load('daily',token,{now});assert.equal(data.daily.activeUsers,null);assert.equal(data.trend.length,0);assert.equal(data.search.clicks,null);
assert.equal(data.realtime.activeUsers,0);assert.equal(data.realtime.views,0);assert.equal(data.realtime.events,0);
mode='realtime-empty-omitted';data=await api.load('daily',token,{now});assert.equal(data.realtime.activeUsers,0);assert.equal(data.realtime.events,0);
mode='realtime-malformed';data=await api.load('daily',token,{now});assert.equal(data.realtime.activeUsers,null);
mode='realtime-denied';data=await api.load('daily',token,{now});assert.equal(data.realtime,null);assert.equal(data.permissionIssue,true);
mode='partial';data=await api.load('daily',token,{now});assert.equal(data.daily.activeUsers,12);assert.equal(data.search,null);assert.equal(data.permissionIssue,true);assert.equal(data.errors.length,9);
// Separate mock app property: exact app stream in every report, never GSC
// or web property. Mock IDs are only injected in the isolated VM test.
const appWindow={},appSource=source.replace(/app:Object\.freeze\(\{property:[^,]+,stream:[^,]+,/, "app:Object.freeze({property:'999000111',stream:'888000111',").replace(/toolDimension:[^}]+/, "toolDimension:'customEvent:tool_slug'");
vm.runInNewContext(appSource,{...context,window:appWindow});
mode='ok';let start=calls.length;
let app=await appWindow.ToolsMayaGoogleAnalytics.load('daily',token,{now,target:'app'});
let appCalls=calls.slice(start);
assert.equal(appCalls.length,8);assert.ok(appCalls.every(c=>c.url.includes('properties/999000111:')));
for(const c of appCalls){
  for(const r of c.body.requests??[c.body]){
    const filters=r.dimensionFilter.andGroup?.expressions??[r.dimensionFilter];
    assert.equal(filters.find(f=>f.filter.fieldName==='streamId').filter.inListFilter.values[0],'888000111');
    assert.equal(filters.some(f=>f.filter.fieldName==='hostName'),false);
  }
}
assert.equal(app.search,null);assert.equal(app.searchEndDate,null);assert.equal(app.daily.totalUsers,13);assert.equal(app.appToolEventCount,2);assert.ok(app.appVersions.length);assert.ok(app.appToolRanking.length);assert.equal(app.appToolDimensionConfigured,true);
assert.ok(appCalls.some(c=>c.body.requests?.some(r=>r.dimensions.some(d=>d.name==='appVersion'))));
assert.ok(appCalls.some(c=>c.body.requests?.some(r=>r.dimensions.some(d=>d.name==='customEvent:tool_slug'))));
mode='empty';app=await appWindow.ToolsMayaGoogleAnalytics.load('daily',token,{now,target:'app'});assert.equal(app.periodState,'empty');assert.equal(app.appToolEventState,'empty');assert.equal(app.appToolEventCount,null);
mode='denied';await assert.rejects(appWindow.ToolsMayaGoogleAnalytics.load('daily',token,{now,target:'app'}),e=>e.status===403);
mode='denied';await assert.rejects(api.load('daily',token,{now}),e=>e.status===403);
mode='expired';await assert.rejects(api.load('daily',token,{now}),e=>e.status===401);
const n=calls.length;await assert.rejects(api.load('daily','',{now}));assert.equal(calls.length,n);
let listener;const c={navigator:{userAgent:'Mozilla/5.0 (Linux; Android 15) Chrome/149 Mobile'},window:{addEventListener(){}},location:{hostname:'toolsmaya.com',pathname:'/tools/test'},document:{addEventListener(e,fn){if(e==='click')listener=fn}},Date};
vm.runInNewContext(collector,c);
listener({target:{closest:()=>({getAttribute:()=>null,textContent:'Example button'})}});
const sent=c.window.dataLayer.map(x=>Array.from(x));assert.equal(sent.filter(x=>x[0]==='config').length,1);assert.equal(sent.find(x=>x[0]==='config')[1],'G-LGFWSSTLJ3');
assert.equal(sent.filter(x=>x[0]==='event'&&x[1]==='tm_click').length,1);assert.equal(sent.find(x=>x[0]==='event')[2].send_to,'G-LGFWSSTLJ3');
for(const options of [
  {ua:'Mozilla/5.0 (Linux; Android 15) Chrome/149 Mobile ToolsMayaNativeApp/1'},
  {ua:'Mozilla/5.0 (Linux; Android 15) Chrome/149 Mobile',bridge:{}}
]){
  let callbacks=0;
  const native={navigator:{userAgent:options.ua},window:{ToolsMayaBridge:options.bridge,addEventListener(){callbacks++}},location:{hostname:'toolsmaya.com',pathname:'/tools/test'},document:{addEventListener(){callbacks++}},Date};
  vm.runInNewContext(collector,native);
  assert.equal(native.window.dataLayer,undefined);assert.equal(native.window.gtag,undefined);assert.equal(callbacks,0);
}
const privacy=fs.readFileSync('privacy-policy.html','utf8');
assert.match(privacy,/<link rel="canonical" href="https:\/\/toolsmaya\.com\/privacy-policy"/);
for(const required of ['off by default','does not automatically delete data already received','pseudonymous app-instance identifier','advertising identifiers','approximate location inferred','Microsoft Clarity','Google Analytics 4','network connection','mailto:support@toolsmaya.com','FormSubmit','Cloud Firestore','Google Gemini','may be reviewed by people','Do not enter sensitive','some installed apps','device integrity information','Firebase Installations','may be unable to identify aggregate','microphone audio','speech recognition provider','does not guarantee offline processing','cloud text-to-speech'])assert.ok(privacy.includes(required),required);
for(const misleading of ['100% Local','Zero File Uploads','Zero uploads','Every calculator'])assert.ok(!privacy.includes(misleading),misleading);
for(const match of privacy.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))JSON.parse(match[1]);
console.log('PASS privacy policy: accurate disclosures, conditional native consent, deletion request, canonical and valid JSON-LD');
console.log('PASS analytics API fixtures: exact website property, separate app property, versions and optional tool rank, bounded concurrency, no hourly unique summing, recent date keys, final Search Console, explicit zeros/empty/partial/denied/expired, one collector event');
