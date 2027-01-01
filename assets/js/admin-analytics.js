(() => {
const session=window.ToolsMayaOwnerSession;
if(window.parent===window||!session){location.replace("/Paresh101p?panel=analytics");return;}
const SAMPLE={};
const escapeHtml=x=>String(x??"-").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
let currentRange = 'monthly';
let liveData = null;

function normalizeLiveData(data) {
  const out = { ...data };
  out.keywords = (data.keywords || []).map(k => Array.isArray(k) ? k : [k.k, k.p ?? '-', k.i ?? '-', k.c ?? '-']);
  out.countries = (data.countries || []).map(c => Array.isArray(c) ? c : [c.name, c.value]);
  out.gscCountries = (data.gscCountries || []).map(c => Array.isArray(c) ? c : [c.country || c.name || '-', c.impressions ?? c.i ?? 0, c.clicks ?? c.c ?? 0]);
  const rawPlatforms = data.platforms || [];
  const colors = ['#6366f1', '#22c55e', '#f59e0b', '#38bdf8', '#ec4899', '#a855f7'];
  const total = rawPlatforms.reduce((s, p) => s + (Number(Array.isArray(p) ? p[1] : p.value) || 0), 0) || 1;
  out.platforms = rawPlatforms.map((p, i) => {
    if (Array.isArray(p)) return p;
    const val = Number(p.value) || 0;
    return { name: p.name || 'Unknown', pct: Math.round((val / total) * 100), color: colors[i % colors.length] };
  });
  out.tools = data.tools || (data.topPages || []).map(p => Array.isArray(p) ? p : [p.path || '/', p.views ?? p.users ?? 0, p.time || '-']);
  out.live = (data.live || []).map(x => Array.isArray(x) ? x : [x.event, x.title || x.page || '-', x.country || '-', x.device || '-', x.count || 0]);
  return out;
}

function drawTrend(values, labels) {
  const c = document.getElementById('trendCanvas');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height, pad = 30;
  ctx.clearRect(0, 0, W, H);
  const safe = (values && values.length) ? values : [0];
  const labs = (labels && labels.length) ? labels : safe.map((_,i)=>String(i+1));
  const max = Math.max(...safe, 1);
  const stepX = (W - pad * 2) / Math.max(1, safe.length - 1);
  // grid
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
  for (let g=0; g<=3; g++) {
    const gy = pad + (g/3)*(H - pad*2);
    ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(W-pad, gy); ctx.stroke();
  }
  // area
  ctx.beginPath();
  safe.forEach((v, i) => {
    const x = pad + i * stepX, y = H - pad - (v / max) * (H - pad * 2);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.lineTo(pad + (safe.length-1)*stepX, H-pad);
  ctx.lineTo(pad, H-pad); ctx.closePath();
  ctx.fillStyle = 'rgba(99,102,241,0.15)'; ctx.fill();
  // line
  ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 3; ctx.beginPath();
  safe.forEach((v, i) => {
    const x = pad + i * stepX, y = H - pad - (v / max) * (H - pad * 2);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  // points + labels
  ctx.fillStyle = '#94a3b8'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
  const step = Math.ceil(labs.length / 8);
  safe.forEach((v, i) => {
    const x = pad + i * stepX, y = H - pad - (v / max) * (H - pad * 2);
    ctx.fillStyle = '#6366f1'; ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fill();
    if (i % step === 0 || i === labs.length-1) {
      ctx.fillStyle = '#94a3b8';
      const lbl = String(labs[i]||'').slice(-4);
      ctx.fillText(lbl, x, H - 8);
    }
  });
}

function fmtNum(v) {
  if (v === undefined || v === null || v === '') return '-';
  const n = Number(String(v).replace(/,/g,''));
  return Number.isFinite(n) ? n.toLocaleString() : String(v);
}

function parseNumVal(v) {
  if (v === undefined || v === null || v === '') return null;
  const s = String(v).trim().replace(/,/g, '');
  if (s.endsWith('M')) return Number(s.slice(0, -1)) * 1000000;
  if (s.endsWith('K')) return Number(s.slice(0, -1)) * 1000;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function parseTimeSec(t) {
  if (!t || typeof t !== 'string') return null;
  const m = /(\d+)m\s*(\d+)s/i.exec(t);
  return m ? (Number(m[1]) * 60 + Number(m[2])) : null;
}

function setDelta(elId, cur, prev, suffixLabel, isTime) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (cur === null || prev === null || !Number.isFinite(cur) || !Number.isFinite(prev)) {
    el.className = 'kpi-delta flat';
    el.textContent = '';
    return;
  }
  const diff = cur - prev;
  const pct = prev > 0 ? ((diff / prev) * 100) : (cur > 0 ? 100 : 0);
  const sign = diff > 0 ? '+' : '';
  const numText = isTime ? `${sign}${Math.round(diff)}s` : `${sign}${Math.round(diff).toLocaleString()}`;
  const pctText = `${sign}${pct.toFixed(1)}%`;
  if (diff > 0) {
    el.className = 'kpi-delta up';
    el.textContent = `▲ ${numText} (${pctText}) ${suffixLabel}`;
  } else if (diff < 0) {
    el.className = 'kpi-delta down';
    el.textContent = `▼ ${numText} (${pctText}) ${suffixLabel}`;
  } else {
    el.className = 'kpi-delta flat';
    el.textContent = `• 0 (0.0%) ${suffixLabel}`;
  }
}

function render() {
  const src = liveData || SAMPLE;
  const d = src[currentRange] || {};
  document.getElementById('kUsers').textContent = d.users ?? '-';
  const viewsEl = document.getElementById('kViews');
  let vTotal = null;
  if (Array.isArray(d.views)) {
    vTotal = d.views.reduce((s, n) => s + (Number(n) || 0), 0);
  } else if (d.views !== undefined && d.views !== null && d.views !== '') {
    vTotal = d.views == null ? null : Number(d.views);
  }
  if (viewsEl) {
    viewsEl.textContent = (vTotal !== null && Number.isFinite(vTotal)) ? fmtNum(vTotal) : '-';
  }
  document.getElementById('kClicks').textContent = d.clicks ?? '-';
  document.getElementById('kImpr').textContent = d.impr ?? '-';
  document.getElementById('kTime').textContent = d.time ?? '-';

  const prevLabel = currentRange === 'daily' ? 'vs prev 7d' : currentRange === 'monthly' ? 'vs prev 30d' : 'vs prev 12m';
  const curUsers = parseNumVal(d.users);
  const prevUsers = parseNumVal(d.prevUsers);
  if (prevUsers !== null) {
    setDelta('kUsersDelta', curUsers, prevUsers, prevLabel, false);
  } else if (Array.isArray(d.trend) && d.trend.length >= 2) {
    setDelta('kUsersDelta', Number(d.trend[d.trend.length - 1]), Number(d.trend[d.trend.length - 2]), 'latest vs prev', false);
  } else {
    setDelta('kUsersDelta', null, null, '', false);
  }

  const prevViews = parseNumVal(d.prevViews);
  if (prevViews !== null) {
    setDelta('kViewsDelta', vTotal, prevViews, prevLabel, false);
  } else if (Array.isArray(d.views) && d.views.length >= 2) {
    setDelta('kViewsDelta', Number(d.views[d.views.length - 1]), Number(d.views[d.views.length - 2]), 'latest vs prev', false);
  } else {
    setDelta('kViewsDelta', null, null, '', false);
  }

  setDelta('kClicksDelta', parseNumVal(d.clicks), parseNumVal(d.prevClicks), prevLabel, false);
  setDelta('kImprDelta', parseNumVal(d.impr), parseNumVal(d.prevImpr), prevLabel, false);
  setDelta('kTimeDelta', parseTimeSec(d.time), parseNumVal(d.prevTimeSec), prevLabel, true);

  const rangeText = currentRange === 'daily' ? 'Last 7 days' : currentRange === 'monthly' ? 'Last 30 days' : 'Last 12 months';
  const note = document.getElementById('rangeNote');
  if (note) note.textContent = rangeText;
  const vNote = document.getElementById('viewsRangeNote');
  if (vNote) vNote.textContent = rangeText;
  drawTrend(d.trend || [], d.labels || []);

  const pw = document.getElementById('platformsWrap');
  pw.replaceChildren();
  const platforms = (src.platforms && src.platforms.length) ? src.platforms : (SAMPLE.platforms || []);
  if (!platforms.length) { pw.innerHTML = '<div style="color:var(--muted);font-size:0.84rem;">No platform data yet.</div>'; }
  platforms.forEach(p => {
    const row = document.createElement('div'); row.className = 'bar-row';
    const pct = Math.max(0, Math.min(100, Number(p.pct)||0));
    const name = String(p.name||'Unknown');
    const color = /^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:'#6366f1';
    row.innerHTML = `<div class="bar-head"><span>${escapeHtml(name)}</span><span>${pct}%</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color};"></div></div>`;
    pw.appendChild(row);
  });

  const cb = document.getElementById('countriesBody'); cb.replaceChildren();
  const countries = (src.countries && src.countries.length) ? src.countries : (SAMPLE.countries || []);
  if (!countries.length) { cb.innerHTML = '<tr><td colspan="2" style="color:var(--muted);">No country data yet.</td></tr>'; }
  countries.forEach(([c, u]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(c)}</td><td class="num">${escapeHtml(fmtNum(u))}</td>`;
    cb.appendChild(tr);
  });

  const gcb = document.getElementById('gscCountriesBody');
  if (gcb) {
    gcb.replaceChildren();
    const gscCountries = (src.gscCountries && src.gscCountries.length) ? src.gscCountries : [];
    if (!gscCountries.length) {
      gcb.innerHTML = '<tr><td colspan="3" style="color:var(--muted);">No Search Console country data available.</td></tr>';
    } else {
      gscCountries.forEach(([c, im, cl]) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${escapeHtml(c)}</td><td class="num">${escapeHtml(fmtNum(im))}</td><td class="num">${escapeHtml(fmtNum(cl))}</td>`;
        gcb.appendChild(tr);
      });
    }
  }

  const kb = document.getElementById('keywordsBody'); kb.replaceChildren();
  const keywords = (src.keywords && src.keywords.length) ? src.keywords : [];
  if (!keywords.length) { kb.innerHTML = '<tr><td colspan="4" style="color:var(--muted);">No Search Console keyword data yet.</td></tr>'; }
  keywords.forEach(([k, pos, im, cl]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(k)}</td><td class="num">${escapeHtml(pos ?? '-')}</td><td class="num">${escapeHtml(fmtNum(im))}</td><td class="num">${escapeHtml(fmtNum(cl))}</td>`;
    kb.appendChild(tr);
  });

  const tb = document.getElementById('toolsBody'); tb.replaceChildren();
  const tools = (src.tools && src.tools.length) ? src.tools : (SAMPLE.tools || []);
  if (!tools.length) { tb.innerHTML = '<tr><td colspan="3" style="color:var(--muted);">No page data yet.</td></tr>'; }
  tools.forEach(([n, v, t]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(n)}</td><td class="num">${escapeHtml(fmtNum(v))}</td><td class="num">${escapeHtml(t ?? '-')}</td>`;
    tb.appendChild(tr);
  });

  const lb = document.getElementById('liveBody');
  if (lb) {
    lb.replaceChildren();
    const live = src.live || [];
    if (!live.length) {
      lb.innerHTML = '<tr><td colspan="5" style="color:var(--muted);">No live events in the last 30 minutes.</td></tr>';
    } else {
      live.forEach(([ev, title, country, device, count]) => {
        const tr = document.createElement('tr');
        [ev || '-', title || '-', country || '-', device || '-', fmtNum(count)].forEach((v, i) => {
          const td = document.createElement('td');
          if (i === 4) td.className = 'num';
          td.textContent = v;
          tr.appendChild(td);
        });
        lb.appendChild(tr);
      });
    }
  }

  const ws = src.webStories || {};
  const wsImprEl = document.getElementById('wsImpr');
  if (wsImprEl) wsImprEl.textContent = fmtNum(ws.impressions);
  const wsClicksEl = document.getElementById('wsClicks');
  if (wsClicksEl) wsClicksEl.textContent = fmtNum(ws.clicks);
  const wsViewsEl = document.getElementById('wsViews');
  if (wsViewsEl) wsViewsEl.textContent = fmtNum(ws.views);
  const wsUsersEl = document.getElementById('wsUsers');
  if (wsUsersEl) wsUsersEl.textContent = fmtNum(ws.users);

  const wsp = document.getElementById('wsPlatformsBody');
  if (wsp) {
    wsp.replaceChildren();
    const list = ws.platforms || [];
    if (!list.length) {
      wsp.innerHTML = '<tr><td colspan="3" style="color:var(--muted);">No Web Stories platform data yet.</td></tr>';
    } else {
      list.forEach(p => {
        const name = Array.isArray(p) ? p[0] : (p.source || p.name || '-');
        const u = Array.isArray(p) ? p[1] : (p.users ?? 0);
        const v = Array.isArray(p) ? p[2] : (p.views ?? 0);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${escapeHtml(name)}</td><td class="num">${escapeHtml(fmtNum(u))}</td><td class="num">${escapeHtml(fmtNum(v))}</td>`;
        wsp.appendChild(tr);
      });
    }
  }

  const wsc = document.getElementById('wsCountriesBody');
  if (wsc) {
    wsc.replaceChildren();
    const list = ws.countries || [];
    if (!list.length) {
      wsc.innerHTML = '<tr><td colspan="3" style="color:var(--muted);">No Web Stories country data yet.</td></tr>';
    } else {
      list.forEach(c => {
        const name = Array.isArray(c) ? c[0] : (c.country || c.name || '-');
        const im = Array.isArray(c) ? c[1] : (c.impressions ?? 0);
        const cl = Array.isArray(c) ? c[2] : (c.clicks ?? 0);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${escapeHtml(name)}</td><td class="num">${escapeHtml(fmtNum(im))}</td><td class="num">${escapeHtml(fmtNum(cl))}</td>`;
        wsc.appendChild(tr);
      });
    }
  }

  const ts = document.getElementById('lastUpdated');
  const fmtTime12 = (iso) => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  if (ts) ts.textContent = src.fetchedAt ? ('Last updated: ' + fmtTime12(src.fetchedAt)) : 'No live data loaded.';
}

let authorized=false,available=false,active=true,inFlight=null,controller=null,epoch=0,permissionIssue=false,reconnectFlight=false;
const cache=new Map(),status=document.getElementById('liveStatus');
function clear(){
  ++epoch;controller?.abort();controller=null;inFlight=null;cache.clear();liveData=null;permissionIssue=false;
  document.getElementById('app').style.display='none';document.getElementById('lockScreen').style.display='block';render();
}
async function fetchSelected(force=false){
  if(!authorized||!available||!active)return;
  const range=currentRange,cached=cache.get(range);
  if(!force&&cached&&Date.now()-cached.at<5*60*1000){liveData=cached.data;render();return;}
  if(inFlight)return inFlight;
  const myEpoch=epoch;controller=new AbortController();
  const signal=controller.signal;
  document.getElementById('fetchLiveBtn').disabled=true;status.textContent='Loading owner-authorized Google data…';
  inFlight=(async()=>{
    try{
      const token=await session.getGoogleAccessToken();
      if(!authorized||myEpoch!==epoch)return;
      const data=await window.ToolsMayaGoogleAnalytics.load(range,token,{signal});
      if(!authorized||myEpoch!==epoch)return;
      cache.set(range,{data,at:Date.now()});
      if(currentRange===range){liveData=data;render();}
      permissionIssue=data.permissionIssue===true;document.getElementById('reconnectBtn').disabled=reconnectFlight||!permissionIssue;
      status.textContent='Google data loaded · Search Console through '+data.searchEndDate+(data.errors.length?' · unavailable: '+data.errors.join(', '):'')+(permissionIssue?' · Check granted read-only scopes or property permissions.':'');
    }catch(e){
      if(myEpoch!==epoch)return;
      if(e.status===401){session.clearGoogleAccess();status.textContent='Google access expired. Reconnect Analytics.';}
      else if(e.name!=='AbortError'){permissionIssue=e.status===403;document.getElementById('reconnectBtn').disabled=reconnectFlight||!permissionIssue;status.textContent='Google reports unavailable. Check Analytics/Search Console read-only access; no sample data is displayed.';}
    }finally{if(myEpoch===epoch){inFlight=null;controller=null;document.getElementById('fetchLiveBtn').disabled=!available;if(currentRange!==range)fetchSelected(false);}}
  })();
  return inFlight;
}
const unsubscribe=session.subscribe(state=>{
  const before=authorized;authorized=state.authorized;available=state.analyticsAvailable;
  if(!authorized){clear();return;}
  document.getElementById('lockScreen').style.display='none';document.getElementById('app').style.display='grid';
  document.getElementById('fetchLiveBtn').disabled=!available;document.getElementById('reconnectBtn').disabled=reconnectFlight||(available&&!permissionIssue);
  if(!available){status.textContent='Owner verified. Reconnect Google to grant read-only Analytics/Search Console access.';}
  else if(!before||!liveData)fetchSelected(false);
});
window.addEventListener("pagehide",()=>{unsubscribe();controller?.abort();},{once:true});
window.addEventListener('message',event=>{if(event.origin===location.origin&&event.source===window.parent&&event.data?.type==='toolsmaya-panel-visibility'){active=event.data.active===true;if(active)fetchSelected(false);}});
document.getElementById('lockNowBtn').onclick=()=>session.signOut();
document.getElementById('reconnectBtn').onclick=async()=>{if(reconnectFlight||!authorized)return;reconnectFlight=true;document.getElementById('reconnectBtn').disabled=true;try{await session.signIn();cache.clear();liveData=null;permissionIssue=false;render();await fetchSelected(true);}catch{status.textContent='Google access not granted. Reconnect only when you are ready.';}finally{reconnectFlight=false;document.getElementById('reconnectBtn').disabled=available&&!permissionIssue;}};
document.getElementById('fetchLiveBtn').onclick=()=>fetchSelected(true);
document.querySelectorAll('[data-range]').forEach(btn=>{btn.onclick=()=>{for(const b of document.querySelectorAll('[data-range]'))b.classList.remove('active');btn.classList.add('active');currentRange=btn.dataset.range;liveData=cache.get(currentRange)?.data||null;render();fetchSelected(false);};});
})();
