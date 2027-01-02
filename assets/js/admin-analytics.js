'use strict';
(() => {
  const session=window.ToolsMayaOwnerSession,api=window.ToolsMayaGoogleAnalytics;
  if(window.parent===window||!session||!api){location.replace('/Paresh101p?panel=analytics');return;}
  const $=id=>document.getElementById(id),create=(tag,text,css)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(css)e.className=css;return e;};
  const valid=x=>typeof x==='number'&&Number.isFinite(x),fmtNum=x=>valid(x)?Math.round(x).toLocaleString('en-US'):'—';
  const fixed=x=>valid(x)?x.toFixed(1):'—';
  const fmtPct=x=>valid(x)?(x*100).toFixed(1)+'%':'—';
  const time=x=>valid(x)&&x>=0?Math.floor(Math.round(x)/60)+'m '+String(Math.round(x)%60).padStart(2,'0')+'s':'—';
  const safeText=x=>String(x??'—').slice(0,300);
  const ratio=(a,b)=>valid(a)&&valid(b)&&b>0?a/b:null;
  const niceCountry=x=>{try{return /^[A-Z]{2}$/.test(x)?new Intl.DisplayNames(['en'],{type:'region'}).of(x):safeText(x);}catch{return safeText(x);}};
  const searchPath=x=>{try{const u=new URL(x);return safeText(u.hostname+u.pathname);}catch{return safeText(x);}};
  const toolLabel=x=>safeText(x).replace(/^\/tools\//,'').replace(/\/$/,'').replaceAll('-',' ');
  const formatDate=x=>{const s=String(x??'');if(/^\d{8}$/.test(s))return s.slice(4,6)+'/'+s.slice(6,8);if(/^\d{6}$/.test(s))return s.slice(0,4)+'-'+s.slice(4);if(/^\d{10}$/.test(s))return s.slice(4,6)+'/'+s.slice(6,8)+' '+s.slice(8)+':00';return s.slice(5);};
  const formatAt=iso=>iso?new Date(iso).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'Not loaded';
  function delta(now,prev,format){
    if(!valid(now)||!valid(prev))return {text:'—',style:''};
    if(prev===0)return {text:now===0?'No change':'No previous baseline',style:''};
    const n=(now-prev)/Math.abs(prev)*100;
    // Position and duration are differences, not a universal success/failure judgement.
    return {text:(n>0?'+':'')+n.toFixed(1)+'% vs previous period',style:n>0?'up':n<0?'down':''};
  }
  function cards(id,items){
    const parent=$(id);parent.replaceChildren(...items.map(([label,value,format=fmtNum,previous,identifier,note])=>{
      const card=create('div',undefined,'kpi');card.append(create('p',label,'kpi-lbl'));
      const val=create('p',format(value),'kpi-val');if(identifier)val.id=identifier;card.append(val);
      const d=previous===undefined?{text:note??'',style:''}:delta(value,previous,format);
      card.append(create('p',d.text,'kpi-delta '+d.style));return card;
    }));
  }
  function table(id,headers,data,formats=[]){
    const parent=$(id),wrap=create('div',undefined,'table-wrap');
    wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',id.replace('Table','')+' data');
    const t=create('table'),head=create('thead'),hr=create('tr'),body=create('tbody');
    headers.forEach((h,i)=>{const cell=create('th',h,i>0&&![safeText,searchPath,niceCountry,toolLabel].includes(formats[i])?'num':'');cell.scope='col';hr.append(cell);});
    head.append(hr);
    if(!data||!data.length){const tr=create('tr'),td=create('td',data?'No rows returned by Google for this period.':'Data unavailable or not loaded.','nodata');td.colSpan=headers.length;tr.append(td);body.append(tr);}
    else for(const row of data){const tr=create('tr');headers.forEach((_,i)=>{const f=formats[i]??(i===0?safeText:fmtNum),cell=create('td',f(row[i]),i===0||[safeText,searchPath,niceCountry,toolLabel].includes(f)?'':'num');tr.append(cell);});body.append(tr);}
    t.append(head,body);wrap.append(t);parent.replaceChildren(wrap);
  }
  // Preserve gaps as null; never invent zero activity for a bucket Google omitted.
  function chartBuckets(data,start,end){
    if(!Array.isArray(data)||!data.length)return data;
    const keys=data.map(r=>String(r[0])),first=String(start||keys[0]),last=String(end||keys.at(-1));
    const size=first.length,pattern=size===10?/^\d{10}$/:size===8?/^\d{8}$/:size===6?/^\d{6}$/:null;
    // Search Console dates are ISO days. GA4 uses compact civil hour/day/month labels.
    const iso=/^\d{4}-\d{2}-\d{2}$/.test(first),compact=key=>iso?key.replaceAll('-',''):key;
    const n=iso?8:size,validKey=key=>key.length===size&&(iso?/^\d{4}-\d{2}-\d{2}$/.test(key):pattern?.test(key));
    if(!validKey(last)||!keys.every(validKey)||!validKey(first)||![6,8,10].includes(n))return data;
    const parse=key=>{const k=compact(key);return new Date(Date.UTC(+k.slice(0,4),+k.slice(4,6)-1,n>=8?+k.slice(6,8):1,n===10?+k.slice(8,10):0));};
    const stamp=d=>{const x=d.toISOString();return iso?x.slice(0,10):x.slice(0,13).replace(/[-T]/g,'').slice(0,n);};
    const result=[],map=new Map(data.map(r=>[String(r[0]),r])),cursor=parse(first),endAt=parse(last).getTime();
    if(!Number.isFinite(+cursor)||!Number.isFinite(endAt)||+cursor>endAt)return data;
    while(+cursor<=endAt&&result.length<370){
      const k=stamp(cursor);result.push(map.get(k)||[k]);if(n===10)cursor.setUTCHours(cursor.getUTCHours()+1);else if(n===8)cursor.setUTCDate(cursor.getUTCDate()+1);else cursor.setUTCMonth(cursor.getUTCMonth()+1);
    }
    return +cursor>endAt&&result.length>=data.length&&keys.every(key=>result.some(row=>String(row[0])===key))?result:data;
  }
  function chartDate(key,zone){
    const s=String(key??'');if(/^\d{10}$/.test(s))return s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8)+' '+s.slice(8,10)+':00'+(zone?' ('+zone+')':'');
    if(/^\d{8}$/.test(s))return s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8);
    if(/^\d{6}$/.test(s))return s.slice(0,4)+'-'+s.slice(4,6);
    return s;
  }
  function chart(id,input,series,aria,{start,end,zone}={}){
    const target=$(id);target.replaceChildren();
    const data=chartBuckets(input,start,end);
    if(!data?.length||!data.some(row=>series.some(s=>valid(row[s.index])))){target.append(create('div',data?'No trend data for this period.':'Trend unavailable or not loaded.','chart-empty'));return;}
    const NS='http://www.w3.org/2000/svg',svg=(tag,attrs={},content)=>{const el=document.createElementNS(NS,tag);for(const [name,value] of Object.entries(attrs))el.setAttribute(name,String(value));if(content!==undefined)el.textContent=content;return el;};
    const W=680,H=190,X=52,Y=14,R=12,B=34,plotted=series.filter(s=>s.plot!==false),max=Math.max(1,...data.flatMap(r=>plotted.map(s=>valid(r[s.index])?r[s.index]:0)));
    const viewport=create('div',undefined,'chart-interactive');viewport.tabIndex=0;viewport.setAttribute('role','slider');viewport.setAttribute('aria-label',aria+'; use left and right arrows to inspect dates, Home or End to jump, Escape to dismiss');viewport.setAttribute('aria-valuemin','1');viewport.setAttribute('aria-valuemax',String(data.length));viewport.setAttribute('aria-valuenow','1');
    const node=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':aria});
    node.append(svg('title',{},aria));
    const px=i=>data.length===1?(X+W-R)/2:X+(W-X-R)*i/(data.length-1),py=v=>H-B-(H-Y-B)*v/max;
    for(let i=0;i<=4;i++){const value=max*i/4,y=py(value);node.append(svg('line',{x1:X,y1:y,x2:W-R,y2:y,stroke:'#314761','stroke-width':1}));node.append(svg('text',{x:X-8,y:y+4,'text-anchor':'end',fill:'#b0c2da','font-size':12},fmtNum(value)));}
    for(const seriesItem of plotted){
      let path='',started=false;
      data.forEach((row,i)=>{const v=row[seriesItem.index];if(!valid(v)){started=false;return;}path+=(started?'L':'M')+px(i).toFixed(1)+','+py(v).toFixed(1)+' ';started=true;});
      node.append(svg('path',{d:path,fill:'none',stroke:seriesItem.color,'stroke-width':2.5,'stroke-linejoin':'round','stroke-linecap':'round'}));
      data.forEach((row,i)=>{const v=row[seriesItem.index];if(!valid(v))return;node.append(svg('circle',{cx:px(i),cy:py(v),r:data.length<=30?3:1.6,fill:seriesItem.color}));});
    }
    const step=Math.max(1,Math.ceil(data.length/5));data.forEach((row,i)=>{if(i%step!==0&&i!==data.length-1)return;if(i!==data.length-1&&data.length-1-i<step/2)return;node.append(svg('text',{x:px(i),y:H-7,'text-anchor':data.length===1?'middle':i===0?'start':i===data.length-1?'end':'middle',fill:'#b0c2da','font-size':12},formatDate(row[0])));});
    const marker=svg('g',{'aria-hidden':'true','pointer-events':'none',visibility:'hidden'}),hair=svg('line',{y1:Y,y2:H-B,stroke:'#debfff','stroke-dasharray':'4 4','stroke-width':1.3});marker.append(hair);node.append(marker);
    const tip=create('div',undefined,'chart-tooltip');tip.hidden=true;tip.setAttribute('aria-hidden','true');tip.dataset.chartTooltip=id;
    const hint=create('p','Hover, tap, or use arrow keys to inspect exact values.','chart-hint');
    viewport.append(node,tip);target.append(viewport,hint);
    let selected=0,touchPinned=false;const display=(s,value)=>valid(value)?(s.format||fmtNum)(value):'Not reported',describe=i=>chartDate(data[i][0],zone)+' · '+series.map(s=>s.label+': '+display(s,data[i][s.index])).join(' · ');
    viewport.setAttribute('aria-valuetext',describe(0));
    function show(i){
      selected=Math.max(0,Math.min(data.length-1,i));const row=data[selected],x=px(selected);
      viewport.setAttribute('aria-valuenow',String(selected+1));viewport.setAttribute('aria-valuetext',describe(selected));
      tip.replaceChildren(create('strong',chartDate(row[0],zone),'chart-tip-date'));
      marker.replaceChildren(hair);hair.setAttribute('x1',x);hair.setAttribute('x2',x);
      for(const s of series){
        const value=row[s.index],line=create('div',undefined,'chart-tip-row'),dot=create('span',undefined,'chart-tip-dot');dot.style.backgroundColor=s.color;
        line.append(dot,create('span',s.label),create('b',display(s,value)));tip.append(line);
        if(s.plot!==false&&valid(value))marker.append(svg('circle',{cx:x,cy:py(value),r:5,fill:s.color,stroke:'#0e172a','stroke-width':2}));
      }
      marker.setAttribute('visibility','visible');tip.hidden=false;
      const left=viewport.clientWidth*x/W,limit=Math.max(0,viewport.clientWidth-tip.offsetWidth-4);
      tip.style.left=Math.max(4,Math.min(limit,left-tip.offsetWidth/2))+'px';
    }
    function hide(){tip.hidden=true;marker.setAttribute('visibility','hidden');}
    function nearest(event){const box=node.getBoundingClientRect(),x=(event.clientX-box.left)*W/Math.max(box.width,1);return data.length===1?0:Math.round((x-X)*(data.length-1)/(W-X-R));}
    node.addEventListener('pointermove',event=>{if(event.pointerType!=='touch'){touchPinned=false;show(nearest(event));}});
    node.addEventListener('pointerdown',event=>{touchPinned=event.pointerType==='touch';show(nearest(event));});
    node.addEventListener('pointerleave',()=>{if(!touchPinned&&document.activeElement!==viewport)hide();});
    viewport.addEventListener('focus',()=>show(selected));
    viewport.addEventListener('blur',()=>{touchPinned=false;hide();});
    viewport.addEventListener('keydown',event=>{
      if(event.key==='Escape'){touchPinned=false;hide();return;}
      const i=event.key==='ArrowLeft'||event.key==='ArrowDown'?selected-1:event.key==='ArrowRight'||event.key==='ArrowUp'?selected+1:event.key==='Home'?0:event.key==='End'?data.length-1:null;
      if(i!==null){event.preventDefault();show(i);}
    });
  }
  let currentRange='monthly',target='website',authorized=false,available=false,active=true,inFlight=null,controller=null,epoch=0,permissionIssue=false,reconnectFlight=false,refreshAt=0,liveData=null;
  const cache=new Map(),status=$('liveStatus'),TTL=5*60*1000;
  const key=()=>target+':'+currentRange;
  const connected=()=>!!api.targets[target]?.property&&!!api.targets[target]?.stream;
  const getCache=k=>{const item=cache.get(k);if(item&&Date.now()-item.at<TTL)return item.data;cache.delete(k);return null;};
  function render(){
    const cfg=api.targets[target],isWeb=target==='website',d=liveData?.[currentRange]||{},p=liveData?.previous||{},r=liveData?.rolling||{},rt=liveData?.realtime||{},g=liveData?.search||{},gp=liveData?.searchPrevious||{},ws=liveData?.webStories||{};
    $('propertyNote').textContent=cfg?.property?cfg.label+' · GA4 property '+cfg.property+' · stream '+cfg.stream+(cfg.measurement?' · '+cfg.measurement:'')+(isWeb?' · Search Console: sc-domain:toolsmaya.com':''):'Android GA4 stream not verified / connected.';
    $('appConnection').textContent=api.targets.app?.property?'Separate GA4 property / stream':'Not connected';
    $('reportContent').hidden=!connected();$('connectionEmpty').hidden=connected();$('websiteOnly').hidden=!isWeb;$('toolSection').hidden=!isWeb;$('appOnly').hidden=isWeb;$('appReadinessNote').hidden=isWeb;
    $('pageTitle').textContent=isWeb?'Top website pages':'Top app screens';
    $('rangeNote').textContent=({daily:'Last 7 complete days',monthly:'Last 30 complete days',yearly:'Last 365 complete days'})[currentRange];
    $('lastUpdated').textContent=liveData?'Fetched '+formatAt(liveData.fetchedAt):'Not loaded';
    $('gaRangeNote').textContent='Analytics property time zone: '+(liveData?.timeZone||'not yet returned')+'. Range ends yesterday; recent activity is shown separately above.';
    $('rollingNote').textContent=liveData?.rolling?'24-hour estimate uses '+r.hours+' completed property-local hour buckets ('+formatDate(r.start)+' to '+formatDate(r.end)+', '+liveData.timeZone+'). Google may still process recent data.':'Recent 24-hour data unavailable until the time zone and Core report are returned.';
    cards('recentKpis',[
      ['Distinct visitors · ~24h',r.users,fmtNum,undefined,'k24Users','Approximate, not realtime'],['Active users · ~24h',r.activeUsers],['Views · ~24h',r.views],['Active users · last 30 min',rt.activeUsers,fmtNum,undefined,'kRealtime','Realtime'],['Views · last 30 min',rt.views],['Events · last 30 min',rt.events]
    ]);
    cards('gaKpis',[
      ['Active users',d.activeUsers,fmtNum,p.activeUsers,'kUsers'],['Total distinct users',d.totalUsers,fmtNum,p.totalUsers],['New users',d.newUsers,fmtNum,p.newUsers],['Views',d.screenPageViews,fmtNum,p.screenPageViews,'kViews'],['Sessions',d.sessions,fmtNum,p.sessions],['Engaged sessions',d.engagedSessions,fmtNum,p.engagedSessions],['Engagement rate',d.engagementRate,fmtPct,p.engagementRate],['Avg. session duration',d.averageSessionDuration,time,p.averageSessionDuration],['Avg. engagement / active user',ratio(d.userEngagementDuration,d.activeUsers),time,ratio(p.userEngagementDuration,p.activeUsers),'kTime']
    ]);
    chart('hourTrend',r.trend,[{index:1,color:'#6ee7ff',label:'Views'}],'Recent 24-hour reported views by completed hour',{start:r.start,end:r.end,zone:liveData?.timeZone});
    chart('trendChart',liveData?.trend,[{index:2,color:'#6ee7ff',label:'Views'},{index:1,color:'#a2a5ff',label:'Active users'},{index:3,color:'#5ae7b2',label:'Sessions',plot:false}],'Traffic trend: page views and active users');
    table('channelsTable',['Channel','Sessions','Active users'],liveData?.channels);
    table('countriesTable',['Country','Active users','Sessions'],liveData?.countries,[niceCountry]);
    table('devicesTable',['Device','Sessions','Active users'],liveData?.devices);
    table('sourcesTable',['Source / medium','Sessions','Active users'],liveData?.sources);
    const pageRows=data=>data?data.map(([label,views,users,engagement])=>[label,views,users,ratio(engagement,views)]):null;
    const tableHeaders=[isWeb?'Page path':'Screen name','Views','Users','Avg. engaged/view'];
    table('pagesTable',tableHeaders,pageRows(liveData?.pages),[safeText,fmtNum,fmtNum,time]);
    table('toolsTable',['Tool','Views','Users','Avg. engaged/view'],pageRows(liveData?.tools),[toolLabel,fmtNum,fmtNum,time]);
    table('liveTable',['Event','Count'],liveData?.live,[safeText,fmtNum]);
    $('searchRangeNote').textContent=liveData?.searchEndDate?(liveData.searchStartDate+' → '+liveData.searchEndDate):'Final search data';
    cards('searchKpis',[
      ['Search clicks',g.clicks,fmtNum,gp.clicks,'kClicks'],['Search impressions',g.impressions,fmtNum,gp.impressions,'kImpr'],['Average CTR',g.ctr,fmtPct,gp.ctr],['Avg. position',g.position,fixed,undefined,undefined,'Lower is better']
    ]);
    chart('searchChart',liveData?.searchTrend?.slice().sort((a,b)=>String(a[0]).localeCompare(String(b[0]))),[{index:1,color:'#6ee7ff',label:'Clicks'},{index:2,color:'#a2a5ff',label:'Impressions',plot:false},{index:3,color:'#5ae7b2',label:'CTR',format:v=>(v*100).toFixed(2)+'%',plot:false},{index:4,color:'#ffbf7b',label:'Avg. position',format:v=>v.toFixed(2),plot:false}],'Google Search clicks by day',{start:liveData?.searchStartDate,end:liveData?.searchEndDate});
    const searchHeaders=label=>[label,'Clicks','Impr.','CTR','Position'],searchFormats=first=>[first,fmtNum,fmtNum,fmtPct,fixed];
    table('keywordsTable',searchHeaders('Query'),liveData?.keywords,searchFormats(safeText));
    table('searchPagesTable',searchHeaders('Page'),liveData?.searchPages,searchFormats(searchPath));
    table('gscCountriesTable',searchHeaders('Country'),liveData?.gscCountries,searchFormats(niceCountry));
    table('gscDevicesTable',searchHeaders('Device'),liveData?.gscDevices,searchFormats(safeText));
    cards('storyKpis',[
      ['Story users',ws.users,fmtNum,undefined,'wsUsers'],['Story views',ws.views,fmtNum,undefined,'wsViews'],['Search story clicks',ws.search?.clicks,fmtNum,undefined,'wsClicks'],['Search story impressions',ws.search?.impressions,fmtNum,undefined,'wsImpr']
    ]);
    table('wsPlatformsTable',['Channel','Users','Views'],ws.platforms);
    table('wsCountriesTable',searchHeaders('Country'),ws.countries,searchFormats(niceCountry));
    table('appVersionsTable',['Version','Active users','Sessions'],liveData?.appVersions);
    cards('appToolKpis',[['Tool-open events',liveData?.appToolEventCount,fmtNum,undefined,'appToolCount',liveData?.appToolEventState==='empty'?'No events returned':undefined]]);
    $('appToolNote').textContent=!liveData?.appToolDimensionConfigured?'Tool ranking is unavailable until the tool event custom dimension is registered. Total events are separate.':'Individual tool rankings require collected events and registered custom dimension data.';
    table('appToolsTable',['Tool','Opens'],liveData?.appToolRanking,[safeText,fmtNum]);
    $('qualityNotice').textContent=(liveData?.notices||[]).join(' ');
  }
  function cancel(){++epoch;controller?.abort();controller=null;inFlight=null;}
  function clear(){
    cancel();cache.clear();liveData=null;permissionIssue=false;refreshAt=0;render();
    $('app').hidden=true;$('lockScreen').hidden=false;status.textContent='Sign in with the verified owner.';
  }
  function controls(){
    $('fetchLiveBtn').disabled=!authorized||!available||!active||!connected()||!!inFlight;
    $('reconnectBtn').disabled=!authorized||reconnectFlight||(available&&!permissionIssue);
  }
  function dataStatus(data,cached=false){
    const issues=data.errors||[];
    status.textContent=(cached?'Using session-cached report from ':'Google reports fetched at ')+formatAt(data.fetchedAt)+'.'+(issues.length?' Unavailable: '+issues.join('; ')+'.':'')+(data.periodState==='empty'?' No data returned for this selected period yet.':'')+(data.permissionIssue?' Check Google read-only access for this property.':'');
  }
  async function fetchSelected(force=false){
    if(!authorized||!available||!active||!connected()){controls();return;}
    const k=key(),range=currentRange,selectedTarget=target,stored=getCache(k);
    if(!force&&stored){liveData=stored;permissionIssue=stored.permissionIssue===true;render();dataStatus(stored,true);controls();return;}
    if(inFlight)return inFlight;
    if(force&&Date.now()-refreshAt<15000){status.textContent='Recent request already made. Wait 15 seconds before refreshing again.';return;}
    for(const name of cache.keys())getCache(name);
    const mine=epoch,ac=new AbortController();controller=ac;refreshAt=Date.now();
    status.textContent='Loading owner-authorized Google reports…';
    inFlight=(async()=>{
      try{
        const token=await session.getGoogleAccessToken();
        if(!authorized||mine!==epoch)return;
        const data=await api.load(range,token,{signal:ac.signal,target:selectedTarget});
        if(!authorized||!available||mine!==epoch)return;
        cache.set(k,{data,at:Date.now()});
        if(active&&key()===k){liveData=data;permissionIssue=data.permissionIssue===true;render();dataStatus(data);}
      }catch(e){
        if(mine!==epoch||e.name==='AbortError')return;
        if(e.status===401){session.clearGoogleAccess();cache.clear();liveData=null;render();status.textContent='Google access expired. Reconnect Google Analytics.';}
        else if(key()===k){permissionIssue=e.status===403;liveData=getCache(k);render();status.textContent=liveData?'Refresh unavailable; last successful session report remains visible with its timestamp.':'Google reports unavailable. Check owner read-only access. No sample data is displayed.';}
      }finally{
        if(mine===epoch){inFlight=null;controller=null;controls();if(key()!==k&&active)fetchSelected(false);}
      }
    })();controls();return inFlight;
  }
  function select(){
    liveData=available?getCache(key()):null;permissionIssue=liveData?.permissionIssue===true;render();controls();
    if(!connected())status.textContent='This Android Analytics stream is not connected. Website reports remain independent.';
    else if(!available)status.textContent='Owner verified. Reconnect Google to grant read-only Analytics / Search Console access.';
    else fetchSelected(false);
  }
  document.querySelectorAll('[data-target]').forEach(btn=>btn.onclick=()=>{
    for(const b of document.querySelectorAll('[data-target]')){b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));}
    target=btn.dataset.target;select();
  });
  document.querySelectorAll('[data-range]').forEach(btn=>btn.onclick=()=>{
    for(const b of document.querySelectorAll('[data-range]')){b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));}
    currentRange=btn.dataset.range;select();
  });
  $('lockNowBtn').onclick=()=>session.signOut();$('fetchLiveBtn').onclick=()=>fetchSelected(true);
  $('reconnectBtn').onclick=async()=>{
    if(reconnectFlight||!authorized)return;reconnectFlight=true;controls();cancel();cache.clear();liveData=null;refreshAt=0;render();
    try{await session.signIn();if(available)await fetchSelected(false);}
    catch{status.textContent='Google access not granted. Reconnect only when ready.';}
    finally{reconnectFlight=false;controls();}
  };
  const unsubscribe=session.subscribe(state=>{
    const before=authorized,previousAvailable=available;authorized=!!state.authorized;available=!!state.analyticsAvailable;
    if(!authorized){clear();return;}
    $('lockScreen').hidden=true;$('app').hidden=false;
    if(!available){cancel();cache.clear();liveData=null;render();status.textContent='Owner verified. Reconnect Google to grant read-only Analytics / Search Console access.';}
    controls();if(available&&(!before||!previousAvailable)&&!reconnectFlight)select();
  });
  window.addEventListener('pagehide',()=>{unsubscribe();cancel();cache.clear();liveData=null;},{once:true});
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='toolsmaya-panel-visibility')return;
    active=event.data.active===true;if(!active){cancel();controls();}else select();
  });
  render();controls();
})();
