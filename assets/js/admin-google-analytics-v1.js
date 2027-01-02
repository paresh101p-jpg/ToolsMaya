'use strict';
(() => {
  // Fixed, owner-authorized read-only endpoints. No token persistence, database,
  // third-party proxy, automatic polling, personal identifiers, or sample data.
  // A property and stream must both be independently verified before enabling a target.
  const targets=Object.freeze({website:Object.freeze({property:'568287714',stream:'16507443725',label:'ToolsMaya.com - Website',measurement:'G-LGFWSSTLJ3'}),app:Object.freeze({property:'572251983',stream:'16671539180',label:'ToolsMaya - Android App',measurement:null,toolEvent:'tool_open',toolDimension:'customEvent:tool_slug'})});
  const gsc='https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent('sc-domain:toolsmaya.com')+'/searchAnalytics/query';
  const TIME=60*60*1000;
  const number=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x))?Number(x):null;
  const dim=(r,i=0)=>r?.dimensionValues?.[i]?.value??'(not set)';
  const metric=(r,i=0)=>number(r?.metricValues?.[i]?.value);
  const rows=r=>r?.rows||[];
  const ratio=(a,b)=>a!=null&&b!=null&&b>0?a/b:null;
  const rangeDays={daily:7,monthly:30,yearly:365};
  const inList=(fieldName,values)=>({filter:{fieldName,inListFilter:{values,caseSensitive:true}}});
  const begins=(fieldName,value)=>({filter:{fieldName,stringFilter:{matchType:'BEGINS_WITH',value,caseSensitive:true}}});
  const and=(...expressions)=>({andGroup:{expressions}});
  const order=metricName=>[{metric:{metricName},desc:true}];
  const dateOrder=dimensionName=>[{dimension:{dimensionName}}];
  const reportRange=days=>({startDate:days+'daysAgo',endDate:'yesterday',name:'current'});
  const previousRange=days=>({startDate:days*2+'daysAgo',endDate:(days+1)+'daysAgo',name:'previous'});
  const dateParts=(ms,tz,withHour=false)=>{
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',...(withHour?{hour:'2-digit',hourCycle:'h23'}:{})}).formatToParts(new Date(ms));
    return Object.fromEntries(parts.map(p=>[p.type,p.value]));
  };
  const pacificDate=(days,now)=>{
    const {year,month,day}=dateParts(now,'America/Los_Angeles');
    return new Date(Date.UTC(Number(year),Number(month)-1,Number(day)-days)).toISOString().slice(0,10);
  };
  function hourKeys(now,timeZone){
    const values=[];
    for(let i=24;i>=1;i--){
      const {year,month,day,hour}=dateParts(now-i*TIME,timeZone,true);
      values.push(year+month+day+hour);
    }
    return [...new Set(values)]; // DST may produce fewer civil-hour labels; never double-count.
  }
  async function request(url,token,body,signal){
    const timeout=AbortSignal.timeout(20000);
    const combined=signal?AbortSignal.any([signal,timeout]):timeout;
    const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:combined});
    if(!response.ok)throw Object.assign(Error('Google API request unavailable'),{status:response.status});
    const data=await response.json();
    if(!data||typeof data!=='object'||Array.isArray(data)||data.error)throw Error('Invalid Google report');
    return data;
  }
  async function load(range,token,{signal,now=Date.now(),target='website'}={}){
    const days=rangeDays[range];if(!days||typeof token!=='string'||!token)throw Error('Analytics authorization required');
    const cfg=targets[target],isWeb=target==='website';
    if(!/^\d+$/.test(cfg?.property||'')||!/^\d+$/.test(cfg.stream||''))throw Object.assign(Error('This analytics stream is not connected'),{status:0});
    const ga='https://analyticsdata.googleapis.com/v1beta/properties/'+cfg.property;
    const stream=inList('streamId',[cfg.stream]);
    const site=isWeb?and(inList('hostName',['toolsmaya.com','www.toolsmaya.com']),stream):stream;
    const story=and(site,begins('pagePath','/stories/')),tool=and(site,begins('pagePath','/tools/'));
    const report=(range,dimensions,metrics,extra={})=>({dateRanges:Array.isArray(range)?range:[range],dimensions:dimensions.map(name=>({name})),metrics:metrics.map(name=>({name})),dimensionFilter:site,limit:'20',...extra});
    const current=reportRange(days),previous=previousRange(days),trendDim=range==='yearly'?'yearMonth':'date';
    const search={startDate:pacificDate(days+2,now),endDate:pacificDate(3,now)},searchPrev={startDate:pacificDate(days*2+2,now),endDate:pacificDate(days+3,now)};
    const metrics=['activeUsers','totalUsers','newUsers','sessions','engagedSessions','screenPageViews','averageSessionDuration','userEngagementDuration','engagementRate'];
    const errors=[],notices=new Set();let permissionIssue=false,fulfilled=0;
    function checkMetadata(r){
      if(r?.metadata?.subjectToThresholding)notices.add('Some Analytics data may be withheld by Google privacy thresholds.');
      if(r?.metadata?.dataLossFromOtherRow)notices.add('Some Analytics values are grouped into (other).');
      return r;
    }
    const s=(r,dimensions=[],filter)=>request(gsc,token,{...r,dimensions,rowLimit:dimensions[0]==='date'?366:dimensions.length?20:1,type:'web',dataState:'final',...(filter?{dimensionFilterGroups:[{filters:[filter]}]}:{})},signal);
    const batch=requests=>request(ga+':batchRunReports',token,{requests},signal);
    const rt=(dimensions,metricsList,extra={})=>request(ga+':runRealtimeReport',token,{dimensions:dimensions.map(name=>({name})),metrics:metricsList.map(name=>({name})),dimensionFilter:stream,limit:'20',...extra},signal);
    const job=async(label,fn)=>{
      if(signal?.aborted)throw signal.reason;
      try{const r=await fn();fulfilled++;return r;}
      catch(e){if(signal?.aborted||e.status===401)throw e;permissionIssue ||= e.status===403;errors.push(label+(e.status?' (HTTP '+e.status+')':' (unavailable)'));return null;}
    };
    // Four maximum concurrent requests, sequential bounded waves; no retry loop.
    const [core,categories,storyReport,searchNow]=await Promise.all([
      job('Analytics totals & trend',()=>batch([
        report([current,previous],[],metrics,{limit:'2'}),
        report(current,[trendDim],['activeUsers','screenPageViews','sessions'],{limit:'366',orderBys:dateOrder(trendDim)})
      ])),
      job('Analytics traffic breakdowns',()=>batch([
        report(current,['sessionDefaultChannelGroup'],['sessions','activeUsers'],{orderBys:order('sessions')}),
        report(current,['country'],['activeUsers','sessions'],{orderBys:order('activeUsers')}),
        report(current,['deviceCategory'],['sessions','activeUsers'],{orderBys:order('sessions')}),
        report(current,['sessionSourceMedium'],['sessions','activeUsers'],{orderBys:order('sessions')}),
        report(current,[isWeb?'pagePath':'unifiedScreenName'],['screenPageViews','activeUsers','userEngagementDuration'],{orderBys:order('screenPageViews')})
      ])),
      isWeb?job('Analytics tools & stories',()=>batch([
        report(current,['pagePath'],['screenPageViews','activeUsers','userEngagementDuration'],{dimensionFilter:tool,orderBys:order('screenPageViews')}),
        report(current,[],['activeUsers','screenPageViews'],{dimensionFilter:story}),
        report(current,['sessionDefaultChannelGroup'],['activeUsers','screenPageViews'],{dimensionFilter:story,orderBys:order('screenPageViews')})
      ])):null,
      isWeb?job('Search Console totals',()=>s(search)):null
    ]);
    const total=core?.reports?.[0],tz=total?.metadata?.timeZone??null;
    let hours=[];
    if(tz)try{hours=hourKeys(now,tz);}catch{}
    const rolling=hours.length?and(site,inList('dateHour',hours)):null;
    const [hourData,realtime,events,searchPrevious]=await Promise.all([
      rolling?job('24-hour Analytics estimate',()=>batch([
        report({startDate:'2daysAgo',endDate:'today'},[],['totalUsers','activeUsers','screenPageViews','sessions'],{dimensionFilter:rolling}),
        report({startDate:'2daysAgo',endDate:'today'},['dateHour'],['screenPageViews'],{dimensionFilter:rolling,limit:'24',orderBys:dateOrder('dateHour')})
      ])):null,
      job('30-minute realtime totals',()=>rt([],['activeUsers','screenPageViews','eventCount'])),
      // Realtime accepts fewer dimension combinations than Core reports.
      // Event-only grouping keeps the same stream restriction and avoids
      // incompatible title/geography/device joins in the realtime backend.
      job('30-minute realtime events',()=>rt(['eventName'],['eventCount'],{orderBys:order('eventCount')})),
      isWeb?job('Search Console comparison',()=>s(searchPrev)):null
    ]);
    const [keywords,searchPages,searchCountries,searchDevices]=isWeb?await Promise.all([
      job('Search Console queries',()=>s(search,['query'])),
      job('Search Console pages',()=>s(search,['page'])),
      job('Search Console countries',()=>s(search,['country'])),
      job('Search Console devices',()=>s(search,['device']))
    ]):[null,null,null,null];
    const storyFilter={dimension:'page',operator:'contains',expression:'/stories/'};
    const [searchTrend,storySearch,storyCountries]=isWeb?await Promise.all([
      job('Search Console trend',()=>s(search,['date'])),
      job('Search Console story totals',()=>s(search,[],storyFilter)),
      job('Search Console story countries',()=>s(search,['country'],storyFilter))
    ]):[null,null,null];
    // Native-only reports are deliberately separate from website and from
    // optional custom-dimension validation. A missing custom definition
    // cannot suppress standard app reports or event totals.
    const [appVersionReport,appEventReport,appToolReport]=!isWeb?await Promise.all([
      job('App versions',()=>batch([report(current,['appVersion'],['activeUsers','sessions'],{orderBys:order('activeUsers')})])),
      job('App tool-open event',()=>batch([report(current,[],['eventCount'],{dimensionFilter:and(stream,inList('eventName',[cfg.toolEvent]))})])),
      cfg.toolDimension?job('App tool ranking',()=>batch([report(current,[cfg.toolDimension],['eventCount'],{dimensionFilter:and(stream,inList('eventName',[cfg.toolEvent])),orderBys:order('eventCount')})])):null
    ]):[null,null,null];
    if(!fulfilled)throw Object.assign(Error('Google APIs unavailable. Check owner read-only access.'),{status:permissionIssue?403:undefined});
    if(!hours.length&&total)errors.push('24-hour Analytics: property time zone unavailable');
    const totals=rows(checkMetadata(total));
    const a=totals.find(r=>['current','date_range_0'].includes(dim(r))),b=totals.find(r=>['previous','date_range_1'].includes(dim(r)));
    const getTotals=r=>Object.fromEntries(metrics.map((name,i)=>[name,metric(r,i)]));
    const table=(report,dims=1,metricsCount=2)=>report?rows(checkMetadata(report)).map(r=>[
      ...Array.from({length:dims},(_,i)=>dim(r,i)),...Array.from({length:metricsCount},(_,i)=>metric(r,i))
    ]):null;
    const gscTotals=r=>r?{clicks:number(r.rows?.[0]?.clicks),impressions:number(r.rows?.[0]?.impressions),ctr:number(r.rows?.[0]?.ctr),position:number(r.rows?.[0]?.position)}:null;
    const gscRows=r=>r?rows(r).map(row=>[String(row.keys?.[0]??'(not set)'),number(row.clicks),number(row.impressions),number(row.ctr),number(row.position)]):null;
    const rtRows=rows(realtime)[0],hourRow=rows(checkMetadata(hourData?.reports?.[0]))[0],storyRow=rows(checkMetadata(storyReport?.reports?.[1]))[0];
    // A successful real empty realtime response is zero, not unavailable.
    // Preserve null for HTTP failure, malformed/incomplete response or metric.
    const realtimeEmpty=!!realtime&&!rtRows&&(
      realtime.rowCount===0||
      (Array.isArray(realtime.rows)&&realtime.rows.length===0&&!(realtime.rowCount>0))||
      (!('rows' in realtime)&&!(realtime.rowCount>0)&&['activeUsers','screenPageViews','eventCount'].every(name=>realtime.metricHeaders?.some(h=>h.name===name)))
    );
    const realtimeMetric=i=>realtimeEmpty?0:metric(rtRows,i);
    return {
      [range]:getTotals(a),previous:getTotals(b),range,target,days,timeZone:tz,searchStartDate:isWeb?search.startDate:null,searchEndDate:isWeb?search.endDate:null,periodState:total?(a?'reported':'empty'):'unavailable',
      trend:table(core?.reports?.[1],1,3),channels:table(categories?.reports?.[0]),countries:table(categories?.reports?.[1]),devices:table(categories?.reports?.[2]),sources:table(categories?.reports?.[3]),
      pages:table(categories?.reports?.[4],1,3),tools:table(storyReport?.reports?.[0],1,3),
      rolling:hourData?{users:metric(hourRow,0),activeUsers:metric(hourRow,1),views:metric(hourRow,2),sessions:metric(hourRow,3),hours:hours.length,start:hours[0],end:hours.at(-1),trend:table(hourData?.reports?.[1],1,1)}:null,
      realtime:realtime?{activeUsers:realtimeMetric(0),views:realtimeMetric(1),events:realtimeMetric(2)}:null,
      live:table(events,1,1),realtimeStreamVerified:true,
      search:gscTotals(searchNow),searchPrevious:gscTotals(searchPrevious),keywords:gscRows(keywords),searchPages:gscRows(searchPages),gscCountries:gscRows(searchCountries),gscDevices:gscRows(searchDevices),searchTrend:gscRows(searchTrend),
      webStories:{users:metric(storyRow,0),views:metric(storyRow,1),search:gscTotals(storySearch),platforms:table(storyReport?.reports?.[2]),countries:gscRows(storyCountries)},
      appVersions:table(appVersionReport?.reports?.[0]),appToolEventCount:metric(rows(checkMetadata(appEventReport?.reports?.[0]))[0]),appToolEventState:!appEventReport?'unavailable':rows(appEventReport.reports?.[0]).length?'reported':'empty',
      appToolRanking:table(appToolReport?.reports?.[0],1,1),appToolDimensionConfigured:!!cfg.toolDimension,
      fetchedAt:new Date(now).toISOString(),errors,notices:[...notices],permissionIssue
    };
  }
  window.ToolsMayaGoogleAnalytics=Object.freeze({load,targets});
})();
