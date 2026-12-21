const SAMPLE = {
  daily: { users: '1,420', clicks: '890', impr: '12,400', pages: '2.4', time: '2m 34s', trend: [980,1120,1050,1290,1340,1210,1420], labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
  monthly: { users: '38,400', clicks: '24,150', impr: '210,000', pages: '2.7', time: '2m 48s', trend: [18200,22400,26800,31500,34900,38400], labels: ['Jul','Aug','Sep','Oct','Nov','Dec'] },
  yearly: { users: '312,000', clicks: '198,400', impr: '1.8M', pages: '2.6', time: '2m 41s', trend: [42000,88000,145000,210000,265000,312000], labels: ['2021','2022','2023','2024','2025','2026'] },
  platforms: [
    { name: 'Google Search', pct: 64, color: '#6366f1' },
    { name: 'Direct', pct: 19, color: '#22c55e' },
    { name: 'WhatsApp / Pinterest / IG', pct: 11, color: '#f59e0b' },
    { name: 'YouTube / Other', pct: 6, color: '#38bdf8' }
  ],
  countries: [
    ['United States', 14200], ['India', 9800], ['United Kingdom', 3400], ['Canada', 2600], ['Germany', 2100]
  ],
  keywords: [
    ['w4 withholding calculator', 4.2, 18500, 1420], ['pdf watermark tool', 6.1, 12400, 980], ['cps test', 8.4, 15200, 860], ['amazon fba calculator', 5.7, 9800, 740]
  ],
  tools: [
    ['US W-4 Tax Withholding Calculator', 6420, '3m 12s'],
    ['PDF Watermark & Custom Stamp Tool', 5190, '2m 54s'],
    ['Profit Margin, Markup & Discount Calculator', 4850, '2m 28s'],
    ['Amazon FBA Profit & Fee Calculator', 4210, '3m 05s']
  ]
};

const GAS_URL = 'https://script.google.com/macros/s/AKfycbz7O3p9Yn8DTLVhBGNjVYXobmgcY3nU1DTKHW2PnNJNtxg5U5agNWJ61SNQB0nWxdRI/exec';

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
  const d = src[currentRange] || SAMPLE[currentRange] || {};
  document.getElementById('kUsers').textContent = d.users ?? '-';
  const viewsEl = document.getElementById('kViews');
  let vTotal = null;
  if (Array.isArray(d.views)) {
    vTotal = d.views.reduce((s, n) => s + (Number(n) || 0), 0);
  } else if (d.views !== undefined && d.views !== null && d.views !== '') {
    vTotal = Number(d.views);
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
    const color = p.color || '#6366f1';
    row.innerHTML = `<div class="bar-head"><span>${name}</span><span>${pct}%</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color};"></div></div>`;
    pw.appendChild(row);
  });

  const cb = document.getElementById('countriesBody'); cb.replaceChildren();
  const countries = (src.countries && src.countries.length) ? src.countries : (SAMPLE.countries || []);
  if (!countries.length) { cb.innerHTML = '<tr><td colspan="2" style="color:var(--muted);">No country data yet.</td></tr>'; }
  countries.forEach(([c, u]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c}</td><td class="num">${fmtNum(u)}</td>`;
    cb.appendChild(tr);
  });

  const gcb = document.getElementById('gscCountriesBody');
  if (gcb) {
    gcb.replaceChildren();
    const gscCountries = (src.gscCountries && src.gscCountries.length) ? src.gscCountries : [];
    if (!gscCountries.length) {
      gcb.innerHTML = '<tr><td colspan="3" style="color:var(--muted);">Apps Script me gscCountries add karne par yahan GSC countries (Impr. & Clicks) dikhengi.</td></tr>';
    } else {
      gscCountries.forEach(([c, im, cl]) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${c}</td><td class="num">${fmtNum(im)}</td><td class="num">${fmtNum(cl)}</td>`;
        gcb.appendChild(tr);
      });
    }
  }

  const kb = document.getElementById('keywordsBody'); kb.replaceChildren();
  const keywords = (src.keywords && src.keywords.length) ? src.keywords : [];
  if (!keywords.length) { kb.innerHTML = '<tr><td colspan="4" style="color:var(--muted);">No Search Console keyword data yet. (GSC access needed in Apps Script)</td></tr>'; }
  keywords.forEach(([k, pos, im, cl]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${k}</td><td class="num">${pos ?? '-'}</td><td class="num">${fmtNum(im)}</td><td class="num">${fmtNum(cl)}</td>`;
    kb.appendChild(tr);
  });

  const tb = document.getElementById('toolsBody'); tb.replaceChildren();
  const tools = (src.tools && src.tools.length) ? src.tools : (SAMPLE.tools || []);
  if (!tools.length) { tb.innerHTML = '<tr><td colspan="3" style="color:var(--muted);">No page data yet.</td></tr>'; }
  tools.forEach(([n, v, t]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${n}</td><td class="num">${fmtNum(v)}</td><td class="num">${t ?? '-'}</td>`;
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
  if (wsImprEl) wsImprEl.textContent = fmtNum(ws.impressions ?? 0);
  const wsClicksEl = document.getElementById('wsClicks');
  if (wsClicksEl) wsClicksEl.textContent = fmtNum(ws.clicks ?? 0);
  const wsViewsEl = document.getElementById('wsViews');
  if (wsViewsEl) wsViewsEl.textContent = fmtNum(ws.views ?? 0);
  const wsUsersEl = document.getElementById('wsUsers');
  if (wsUsersEl) wsUsersEl.textContent = fmtNum(ws.users ?? 0);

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
        tr.innerHTML = `<td>${name}</td><td class="num">${fmtNum(u)}</td><td class="num">${fmtNum(v)}</td>`;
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
        tr.innerHTML = `<td>${name}</td><td class="num">${fmtNum(im)}</td><td class="num">${fmtNum(cl)}</td>`;
        wsc.appendChild(tr);
      });
    }
  }

  const ts = document.getElementById('lastUpdated');
  const fmtTime12 = (iso) => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  if (ts) ts.textContent = src.fetchedAt ? ('Last updated: ' + fmtTime12(src.fetchedAt)) : (liveData ? 'Live data loaded.' : 'Sample preview (connect Apps Script for live data).');
}

function unlock() {
  const val = document.getElementById('pinInput').value.trim();
  if (val === 'Paresh@2026') {
    sessionStorage.setItem('tm_admin_ok', '1');
    document.getElementById('lockScreen').style.display = 'none';
    document.getElementById('app').style.display = 'grid';
    let savedUrl = localStorage.getItem('tm_gas_url') || GAS_URL;
    if (!savedUrl.includes('AKfycbz7O3p9Yn8DTLVhBGNjVYXobmgcY3nU1DTKHW2PnNJNtxg5U5agNWJ61SNQB0nWxdRI')) {
      savedUrl = GAS_URL;
      localStorage.setItem('tm_gas_url', GAS_URL);
    }
    document.getElementById('gasUrl').value = savedUrl;
    render();
    document.getElementById('fetchLiveBtn').click();
  } else {
    document.getElementById('lockErr').textContent = 'Wrong passkey. Access denied.';
  }
}

document.getElementById('unlockBtn').addEventListener('click', unlock);
document.getElementById('pinInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') unlock(); });
document.getElementById('lockNowBtn').addEventListener('click', () => {
  sessionStorage.removeItem('tm_admin_ok');
  location.reload();
});

document.querySelectorAll('[data-range]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-range]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentRange = btn.dataset.range;
    render();
  });
});

document.getElementById('fetchLiveBtn').addEventListener('click', async () => {
  const url = document.getElementById('gasUrl').value.trim();
  if (!url) return;
  localStorage.setItem('tm_gas_url', url);
  const status = document.getElementById('liveStatus');
  status.textContent = 'Live GA4 data fetch ho raha hai...';
  status.style.color = 'var(--muted)';
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data && data.error) throw new Error(data.error);
    liveData = { ...normalizeLiveData(data), fetchedAt: new Date().toISOString() };
    const recTime = new Date(data.generatedAt || liveData.fetchedAt).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const gscNote = data && data.gscError ? ' (GSC keywords/impressions unavailable: ' + String(data.gscError).slice(0,120) + ')' : '';
    status.textContent = `Live data loaded successfully • Last data received: ${recTime}${gscNote}`;
    status.style.color = data && data.gscError ? '#f59e0b' : 'var(--green)';
    render();
  } catch (err) {
    status.textContent = 'Live data fetch nahi ho paya: ' + err.message + '. (Apps Script URL / access check karein)';
    status.style.color = 'var(--red)';
  }
});

if (sessionStorage.getItem('tm_admin_ok') === '1') {
  document.getElementById('lockScreen').style.display = 'none';
  document.getElementById('app').style.display = 'grid';
  let savedUrl = localStorage.getItem('tm_gas_url') || GAS_URL;
  if (!savedUrl.includes('AKfycbz7O3p9Yn8DTLVhBGNjVYXobmgcY3nU1DTKHW2PnNJNtxg5U5agNWJ61SNQB0nWxdRI')) {
    savedUrl = GAS_URL;
    localStorage.setItem('tm_gas_url', GAS_URL);
  }
  document.getElementById('gasUrl').value = savedUrl;
  render();
  document.getElementById('fetchLiveBtn').click();
}

// Keep the live event/click log fresh while the dashboard is unlocked.
setInterval(() => {
  if (sessionStorage.getItem('tm_admin_ok') === '1') {
    document.getElementById('fetchLiveBtn').click();
  }
}, 30000);
