/* Free Google Search Console/CrUX diagnostics. Never uses restricted Indexing API.
   Environment-only credentials; never write or print them. No paid service. */
import {google} from 'googleapis';
const args=process.argv.slice(2),arg=k=>args.find(x=>x.startsWith(k+'='))?.slice(k.length+1);
let property=process.env.GSC_SITE_URL;
const origin='https://toolsmaya.com';
const DAY=864e5,day=n=>new Date(Date.now()-n*DAY).toISOString().slice(0,10);
const slug=arg('--slug');
if(slug&&!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid slug');
const targets=slug?[origin+'/tools/'+slug,origin+'/blog/'+slug,origin+'/stories/'+slug]:[origin+'/'];
const report={checkedAt:new Date().toISOString(),searchConsole:{status:'Not verified'},crux:{status:'Not verified'}};
try {
 const raw=process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
 if(!raw&&!process.env.GOOGLE_APPLICATION_CREDENTIALS)throw Error('No configured credentials');
 const submit=args.includes('--submit-sitemap');
 const auth=new google.auth.GoogleAuth({...(raw?{credentials:JSON.parse(raw)}:{}),scopes:[submit?'https://www.googleapis.com/auth/webmasters':'https://www.googleapis.com/auth/webmasters.readonly']});
 const api=google.searchconsole({version:'v1',auth});
 const web=google.webmasters({version:'v3',auth});
 if(!property){
  const sites=await web.sites.list();
  const authorized=sites.data.siteEntry||[];
  property=['sc-domain:toolsmaya.com','https://toolsmaya.com/'].find(site=>authorized.some(x=>x.siteUrl===site&&x.permissionLevel!=='siteUnverifiedUser'));
  if(!property)throw Error('ToolsMaya property unavailable');
 }
 if(!['sc-domain:toolsmaya.com','https://toolsmaya.com/'].includes(property))throw Error('Unexpected property');
 // 28 complete days with a 3-day lag, US only. Counts are actual impressions/clicks, not monthly keyword volume.
 const result=await web.searchanalytics.query({siteUrl:property,requestBody:{startDate:day(30),endDate:day(3),dimensions:['page'],dimensionFilterGroups:[{filters:[{dimension:'country',operator:'equals',expression:'usa'}]}],rowLimit:250}});
 report.searchConsole={status:'Available',property,market:'USA',startDate:day(30),endDate:day(3),pages:(result.data.rows||[]).map(r=>({url:r.keys?.[0],clicks:r.clicks,impressions:r.impressions,ctr:r.ctr,position:r.position}))};
 report.searchConsole.inspection=[];
 for(const inspectionUrl of targets){
  try{const response=await api.urlInspection.index.inspect({requestBody:{inspectionUrl,siteUrl:property,languageCode:'en-US'}});
   const v=response.data.inspectionResult?.indexStatusResult;report.searchConsole.inspection.push({url:inspectionUrl,verdict:v?.verdict,coverageState:v?.coverageState,lastCrawlTime:v?.lastCrawlTime,googleCanonical:v?.googleCanonical});
  }catch(e){report.searchConsole.inspection.push({url:inspectionUrl,status:'Not verified',code:e.code??null});}
 }
 if(submit){
  try{await web.sitemaps.submit({siteUrl:property,feedpath:origin+'/sitemap.xml'});report.searchConsole.sitemap='Submitted; no indexing guarantee';}
  catch(e){report.searchConsole.sitemap='Not verified (permission/API unavailable)';}
 }
}catch(e){report.searchConsole={status:'Not verified',reason:e.message==='No configured credentials'?e.message:'Credentials, API or property access unavailable',code:e.code??null};}
const key=process.env.CRUX_API_KEY;
if(key){
 const rows=[];
 for(const target of targets){
  for(const formFactor of ['PHONE','DESKTOP']){
   try{
    const r=await fetch('https://chromeuxreport.googleapis.com/v1/records:queryRecord?key='+encodeURIComponent(key),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({... (slug?{url:target}:{origin}),formFactor,metrics:['largest_contentful_paint','interaction_to_next_paint','cumulative_layout_shift']}),signal:AbortSignal.timeout(12000)});
    if(!r.ok){rows.push({target,formFactor,status:'Not verified',httpStatus:r.status});continue;}
    const data=(await r.json()).record;rows.push({target,formFactor,status:'Available',period:data?.collectionPeriod,metrics:data?.metrics});
   }catch{rows.push({target,formFactor,status:'Not verified'});}
  }
 }
 report.crux={status:rows.some(x=>x.status==='Available')?'Available':'Not verified',source:'Chrome UX Report real-user 28-day field data',rows};
}else report.crux.reason='CRUX_API_KEY not configured; use local Lighthouse lab diagnostics instead.';
if(args.includes('--summary-only')){
 console.log(JSON.stringify({checkedAt:report.checkedAt,searchConsole:report.searchConsole.status,sitemap:report.searchConsole.sitemap??'Not requested',crux:report.crux.status,...(slug?{storyIndex:report.searchConsole.inspection?.find(x=>x.url===origin+'/stories/'+slug)?.verdict??'Not verified',note:'Index inspection is not a Discover placement guarantee; private metrics not printed.'}:{note:'Private query metrics not printed in public CI logs.'})},null,2));
}else console.log(JSON.stringify(report,null,2));
