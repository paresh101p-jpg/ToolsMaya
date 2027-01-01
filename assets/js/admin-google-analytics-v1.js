'use strict';
(() => {
  // Google enforces property access on the scoped OAuth token. No public GAS
  // endpoint, service account, Firebase database, token storage or auto-polling.
  const ga='https://analyticsdata.googleapis.com/v1beta/properties/568287714',gsc='https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent('sc-domain:toolsmaya.com')+'/searchAnalytics/query';
  const colors=['#6366f1','#22c55e','#f59e0b','#38bdf8','#ec4899','#a855f7'];
  const date=(days,now)=>new Date(now-days*86400000).toISOString().slice(0,10);
  const value=(row,i=0)=>row?.metricValues?.[i]?.value;
  const dim=(row,i=0)=>row?.dimensionValues?.[i]?.value||'-';
  const number=x=>x!==null&&x!==undefined&&x!==""&&Number.isFinite(Number(x))?Number(x):null;
  const time=x=>x==null?'-':Math.floor(x/60)+'m '+Math.round(x%60)+'s';
  const reports=(range,dims,metrics,extra={})=>({dateRanges:Array.isArray(range)?range:[range],dimensions:dims.map(name=>({name})),metrics:metrics.map(name=>({name})),limit:'25',...extra});
  const storiesFilter={filter:{fieldName:'pagePath',stringFilter:{matchType:'BEGINS_WITH',value:'/stories/'}}};
  async function request(url,token,body,signal){
    const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',redirect:'error',signal});
    if(!r.ok)throw Object.assign(Error('Google API HTTP '+r.status),{status:r.status});
    return r.json();
  }
  function aggregateRows(rows,metric=0){return (rows||[]).map(row=>[dim(row),number(value(row,metric))]);}
  async function load(range,token,{signal,now=Date.now()}={}){
    if(!['daily','monthly','yearly'].includes(range)||!token)throw Error('Analytics authorization required');
    const days=range==='daily'?7:range==='monthly'?30:365;
    const current={startDate:date(days,now),endDate:date(1,now)},previous={startDate:date(days*2,now),endDate:date(days+1,now)};
    // Search Console final data normally lags. Use 3-day end offset rather
    // than mixing incomplete dates with Analytics totals.
    const search={startDate:date(days+2,now),endDate:date(3,now)},searchPrev={startDate:date(days*2+2,now),endDate:date(days+3,now)};
    const storyPage={dimension:'page',operator:'contains',expression:'/stories/'};
    const s=(r,dimensions=[],filter)=>request(gsc,token,{...r,dimensions,rowLimit:dimensions.length?25:1,dataState:'final',...(filter?{dimensionFilterGroups:[{filters:[filter]}]}:{})},signal);
    const total=['activeUsers','screenPageViews','averageSessionDuration'];
    const trendDim=range==='yearly'?'yearMonth':'date';
    const batches=[
      request(ga+':batchRunReports',token,{requests:[
        reports([current,previous],[],total,{limit:'2'}),
        reports(current,[trendDim],['activeUsers'],{limit:'366',orderBys:[{dimension:{dimensionName:trendDim}}]}),
        reports(current,['sessionDefaultChannelGroup'],['activeUsers'],{orderBys:[{metric:{metricName:'activeUsers'},desc:true}]}),
        reports(current,['country'],['activeUsers'],{orderBys:[{metric:{metricName:'activeUsers'},desc:true}]}),
        reports(current,['pagePath'],['screenPageViews','userEngagementDuration'],{orderBys:[{metric:{metricName:'screenPageViews'},desc:true}]})
      ]},signal),
      request(ga+':batchRunReports',token,{requests:[
        reports(current,[],['activeUsers','screenPageViews'],{dimensionFilter:storiesFilter}),
        reports(current,['sessionDefaultChannelGroup'],['activeUsers','screenPageViews'],{dimensionFilter:storiesFilter})
      ]},signal),
      request(ga+':runRealtimeReport',token,{dimensions:['eventName','unifiedScreenName','country','deviceCategory'].map(name=>({name})),metrics:[{name:'eventCount'}],limit:'25',orderBys:[{metric:{metricName:'eventCount'},desc:true}]},signal),
      s(search),s(searchPrev),s(search,['query']),s(search,['country']),s(search,[],storyPage),s(search,['country'],storyPage)
    ];
    const settled=await Promise.allSettled(batches);
    if(settled.some(x=>x.status==='rejected'&&x.reason?.status===401))throw Object.assign(Error('Google access expired'),{status:401});
    const val=i=>settled[i].status==='fulfilled'?settled[i].value:null;
    const gaReport=val(0)?.reports||[],storyReport=val(1)?.reports||[],rt=val(2)?.rows||[];
    const d={};const totals=gaReport[0]?.rows||[];
    // Multiple dateRanges get an implicit dateRange dimension; preserve explicit order.
    const a=totals.find(x=>dim(x)==='date_range_0')||totals[0],b=totals.find(x=>dim(x)==='date_range_1')||totals[1];
    d.users=number(value(a,0));d.views=number(value(a,1));d.time=time(number(value(a,2)));
    d.prevUsers=number(value(b,0));d.prevViews=number(value(b,1));d.prevTimeSec=number(value(b,2));
    const trends=gaReport[1]?.rows||[];d.trend=trends.map(row=>number(value(row))||0);d.labels=trends.map(row=>dim(row));
    const sum=(gaReport[2]?.rows||[]).reduce((n,r)=>n+(number(value(r))||0),0);
    const platforms=(gaReport[2]?.rows||[]).map((row,i)=>({name:dim(row),pct:sum?Math.round((number(value(row))||0)/sum*100):0,color:colors[i%colors.length]}));
    const gscNow=val(3)?.rows?.[0],gscPrev=val(4)?.rows?.[0];
    d.clicks=gscNow?.clicks??null;d.impr=gscNow?.impressions??null;d.prevClicks=gscPrev?.clicks??null;d.prevImpr=gscPrev?.impressions??null;
    const stories=storyReport[0]?.rows?.[0],storySearch=val(7)?.rows?.[0];
    const errors=settled.map((x,i)=>x.status==='rejected'?['GA4 reports','GA4 stories','GA4 realtime','Search Console totals','Search Console comparisons','Search Console queries','Search Console countries','Search Console story totals','Search Console story countries'][i]:null).filter(Boolean);
    const permissionIssue=settled.some(x=>x.status==='rejected'&&x.reason?.status===403);
    if(errors.length===settled.length)throw Object.assign(Error('Google APIs unavailable or permission denied. Check owner read-only access.'),{status:permissionIssue?403:undefined});
    return {[range]:d,platforms,countries:aggregateRows(gaReport[3]?.rows),tools:(gaReport[4]?.rows||[]).map(row=>{
      const views=number(value(row,0)),engagement=number(value(row,1));return [dim(row),views,views&&engagement!=null?time(engagement/views):'-'];
    }),keywords:(val(5)?.rows||[]).map(row=>[row.keys?.[0]||'-',row.position?.toFixed(1),row.impressions,row.clicks]),
    gscCountries:(val(6)?.rows||[]).map(row=>[row.keys?.[0]||'-',row.impressions,row.clicks]),
    live:rt.map(row=>[dim(row,0),dim(row,1),dim(row,2),dim(row,3),number(value(row))]),
    webStories:{users:number(value(stories,0)),views:number(value(stories,1)),impressions:storySearch?.impressions??null,clicks:storySearch?.clicks??null,
      platforms:(storyReport[1]?.rows||[]).map(row=>[dim(row),number(value(row,0)),number(value(row,1))]),
      countries:(val(8)?.rows||[]).map(row=>[row.keys?.[0]||'-',row.impressions,row.clicks])},
    fetchedAt:new Date(now).toISOString(),errors,permissionIssue,searchEndDate:search.endDate};
  }
  window.ToolsMayaGoogleAnalytics=Object.freeze({load});
})();
