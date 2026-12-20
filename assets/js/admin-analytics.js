const SAMPLE = {
  daily: { users: '1,420', clicks: '890', pages: '2.4', time: '2m 34s', trend: [980,1120,1050,1290,1340,1210,1420], labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
  monthly: { users: '38,400', clicks: '24,150', pages: '2.7', time: '2m 48s', trend: [18200,22400,26800,31500,34900,38400], labels: ['Jul','Aug','Sep','Oct','Nov','Dec'] },
  yearly: { users: '312,000', clicks: '198,400', pages: '2.6', time: '2m 41s', trend: [42000,88000,145000,210000,265000,312000], labels: ['2021','2022','2023','2024','2025','2026'] },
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

let currentRange = 'daily';
let liveData = null;

function drawTrend(values, labels) {
  const c = document.getElementById('trendCanvas');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height, pad = 28;
  ctx.clearRect(0, 0, W, H);
  const max = Math.max(...values, 1);
  const stepX = (W - pad * 2) / Math.max(1, values.length - 1);
  ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 3; ctx.beginPath();
  values.forEach((v, i) => {
    const x = pad + i * stepX, y = H - pad - (v / max) * (H - pad * 2);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = '#94a3b8'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
  values.forEach((v, i) => {
    ctx.fillText(labels[i] || '', pad + i * stepX, H - 8);
  });
}

function render() {
  const src = liveData || SAMPLE;
  const d = src[currentRange] || SAMPLE[currentRange];
  document.getElementById('kUsers').textContent = d.users;
  document.getElementById('kClicks').textContent = d.clicks;
  document.getElementById('kPages').textContent = d.pages || '-';
  document.getElementById('kTime').textContent = d.time;
  drawTrend(d.trend, d.labels);

  const pw = document.getElementById('platformsWrap');
  pw.replaceChildren();
  (src.platforms || SAMPLE.platforms).forEach(p => {
    const row = document.createElement('div'); row.className = 'bar-row';
    row.innerHTML = `<div class="bar-head"><span>${p.name}</span><span>${p.pct}%</span></div><div class="bar-track"><div class="bar-fill" style="width:${p.pct}%;background:${p.color};"></div></div>`;
    pw.appendChild(row);
  });

  const cb = document.getElementById('countriesBody'); cb.replaceChildren();
  (src.countries || SAMPLE.countries).forEach(([c, u]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c}</td><td class="num">${Number(u).toLocaleString()}</td>`;
    cb.appendChild(tr);
  });

  const kb = document.getElementById('keywordsBody'); kb.replaceChildren();
  (src.keywords || SAMPLE.keywords).forEach(([k, pos, im, cl]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${k}</td><td class="num">${pos}</td><td class="num">${Number(im).toLocaleString()}</td><td class="num">${Number(cl).toLocaleString()}</td>`;
    kb.appendChild(tr);
  });

  const tb = document.getElementById('toolsBody'); tb.replaceChildren();
  (src.tools || SAMPLE.tools).forEach(([n, v, t]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${n}</td><td class="num">${Number(v).toLocaleString()}</td><td class="num">${t}</td>`;
    tb.appendChild(tr);
  });
}

function unlock() {
  const val = document.getElementById('pinInput').value.trim();
  if (val === 'Paresh@2026') {
    sessionStorage.setItem('tm_admin_ok', '1');
    document.getElementById('lockScreen').style.display = 'none';
    document.getElementById('app').style.display = 'grid';
    const NEW_URL = 'https://script.google.com/macros/s/AKfycby1qbuA45CKgsX_gVWQ9mQpj8aJPmF48u3_bq-JKxm0bZcvWQaUOrpjNzNR8jsXScm6/exec';
    let savedUrl = localStorage.getItem('tm_gas_url') || NEW_URL;
    if (savedUrl.includes('AKfycbzRJRkT6wj')) { savedUrl = NEW_URL; localStorage.setItem('tm_gas_url', NEW_URL); }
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
  document.getElementById('liveStatus').textContent = 'Fetching live GA4 data...';
  try {
    const res = await fetch(url);
    liveData = await res.json();
    document.getElementById('liveStatus').textContent = 'Live data loaded!';
    render();
  } catch (err) {
    document.getElementById('liveStatus').textContent = 'Error fetching live data: ' + err.message;
  }
});

if (sessionStorage.getItem('tm_admin_ok') === '1') {
  document.getElementById('lockScreen').style.display = 'none';
  document.getElementById('app').style.display = 'grid';
  const NEW_URL = 'https://script.google.com/macros/s/AKfycby1qbuA45CKgsX_gVWQ9mQpj8aJPmF48u3_bq-JKxm0bZcvWQaUOrpjNzNR8jsXScm6/exec';
  let savedUrl = localStorage.getItem('tm_gas_url') || NEW_URL;
  if (savedUrl.includes('AKfycbzRJRkT6wj')) { savedUrl = NEW_URL; localStorage.setItem('tm_gas_url', NEW_URL); }
  document.getElementById('gasUrl').value = savedUrl;
  render();
  document.getElementById('fetchLiveBtn').click();
}
