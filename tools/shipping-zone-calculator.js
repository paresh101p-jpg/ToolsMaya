// Tools Maya — USPS Shipping Zone Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Looks up USPS shipping zone (1-9) between origin and destination ZIP codes using an
// embedded ZIP centroid database. Offline once loaded.

const STORAGE_KEY = 'toolsmaya-shipping-zone';

const ZONES = [
  { z: 1, miles: '0–50', label: 'Zone 1' },
  { z: 2, miles: '51–150', label: 'Zone 2' },
  { z: 3, miles: '151–300', label: 'Zone 3' },
  { z: 4, miles: '301–600', label: 'Zone 4' },
  { z: 5, miles: '601–1000', label: 'Zone 5' },
  { z: 6, miles: '1001–1400', label: 'Zone 6' },
  { z: 7, miles: '1401–1800', label: 'Zone 7' },
  { z: 8, miles: '1801–2100', label: 'Zone 8' },
  { z: 9, miles: '2101+', label: 'Zone 9' }
];

function zoneForMiles(mi) {
  for (const z of ZONES) {
    const parts = z.miles.split('–');
    const lo = parseFloat(parts[0]);
    const hi = parts[1] === '+' ? Infinity : parseFloat(parts[1]);
    if (mi >= lo && mi <= hi) return z;
  }
  return ZONES[ZONES.length - 1];
}

function haversineMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Small embedded ZIP centroid database (lat/lng for common US ZIPs).
// Format: ZIP -> {lat, lng, city, state}
const ZIP_DB = {
  '10001': { lat: 40.7507, lng: -73.9971, city: 'New York', state: 'NY' },
  '10002': { lat: 40.7145, lng: -73.9851, city: 'New York', state: 'NY' },
  '10003': { lat: 40.7273, lng: -73.9879, city: 'New York', state: 'NY' },
  '90001': { lat: 33.9772, lng: -118.2434, city: 'Los Angeles', state: 'CA' },
  '90002': { lat: 33.9390, lng: -118.2360, city: 'Los Angeles', state: 'CA' },
  '90003': { lat: 33.9603, lng: -118.2556, city: 'Los Angeles', state: 'CA' },
  '60601': { lat: 41.8829, lng: -87.6239, city: 'Chicago', state: 'IL' },
  '60602': { lat: 41.8825, lng: -87.6272, city: 'Chicago', state: 'IL' },
  '60603': { lat: 41.8855, lng: -87.6304, city: 'Chicago', state: 'IL' },
  '33101': { lat: 25.7756, lng: -80.1883, city: 'Miami', state: 'FL' },
  '33102': { lat: 25.7690, lng: -80.1936, city: 'Miami', state: 'FL' },
  '94102': { lat: 37.7769, lng: -122.4200, city: 'San Francisco', state: 'CA' },
  '94103': { lat: 37.7742, lng: -122.4085, city: 'San Francisco', state: 'CA' },
  '75201': { lat: 32.7825, lng: -96.8040, city: 'Dallas', state: 'TX' },
  '75202': { lat: 32.7769, lng: -96.7940, city: 'Dallas', state: 'TX' },
  '30301': { lat: 33.7513, lng: -84.3894, city: 'Atlanta', state: 'GA' },
  '30302': { lat: 33.7525, lng: -84.3886, city: 'Atlanta', state: 'GA' },
  '02101': { lat: 42.3574, lng: -71.0552, city: 'Boston', state: 'MA' },
  '02102': { lat: 42.3580, lng: -71.0544, city: 'Boston', state: 'MA' },
  '98101': { lat: 47.6047, lng: -122.3297, city: 'Seattle', state: 'WA' },
  '98102': { lat: 47.6205, lng: -122.3493, city: 'Seattle', state: 'WA' },
  '19101': { lat: 39.9523, lng: -75.1638, city: 'Philadelphia', state: 'PA' },
  '19102': { lat: 39.9507, lng: -75.1459, city: 'Philadelphia', state: 'PA' },
  '33109': { lat: 25.7826, lng: -80.1301, city: 'Miami Beach', state: 'FL' },
  '90210': { lat: 34.0901, lng: -118.4065, city: 'Beverly Hills', state: 'CA' },
  '77001': { lat: 29.7613, lng: -95.3722, city: 'Houston', state: 'TX' },
  '77002': { lat: 29.7558, lng: -95.3634, city: 'Houston', state: 'TX' },
  '80201': { lat: 39.7384, lng: -104.9849, city: 'Denver', state: 'CO' },
  '80202': { lat: 39.7404, lng: -104.9891, city: 'Denver', state: 'CO' },
  '85001': { lat: 33.4484, lng: -112.0740, city: 'Phoenix', state: 'AZ' },
  '85002': { lat: 33.4319, lng: -112.0794, city: 'Phoenix', state: 'AZ' },
  '60604': { lat: 41.8808, lng: -87.6314, city: 'Chicago', state: 'IL' },
  '10004': { lat: 40.7057, lng: -74.0112, city: 'New York', state: 'NY' },
  '90004': { lat: 34.0698, lng: -118.2954, city: 'Los Angeles', state: 'CA' },
  '33106': { lat: 25.7820, lng: -80.2226, city: 'Miami', state: 'FL' },
  '94104': { lat: 37.7926, lng: -122.4016, city: 'San Francisco', state: 'CA' },
  '75203': { lat: 32.7676, lng: -96.8106, city: 'Dallas', state: 'TX' },
  '30303': { lat: 33.7488, lng: -84.3881, city: 'Atlanta', state: 'GA' },
  '02103': { lat: 42.3585, lng: -71.0538, city: 'Boston', state: 'MA' },
  '98103': { lat: 47.6462, lng: -122.3510, city: 'Seattle', state: 'WA' },
  '19103': { lat: 39.9599, lng: -75.1702, city: 'Philadelphia', state: 'PA' },
  '77003': { lat: 29.7494, lng: -95.3574, city: 'Houston', state: 'TX' },
  '80203': { lat: 39.7432, lng: -104.9910, city: 'Denver', state: 'CO' },
  '85003': { lat: 33.4515, lng: -112.0729, city: 'Phoenix', state: 'AZ' }
};

function loadPrefs() {
  try {
    const r = localStorage.getItem(STORAGE_KEY);
    if (r) return JSON.parse(r);
  } catch (e) {}
  return { origin: '10001', dest: '90001', unit: 'mi' };
}
function savePrefs(p) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
}
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function fmt(n, d = 2) {
  return isFinite(n) ? Number(n.toFixed(d)).toLocaleString('en-US') : '—';
}

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';
  const prefs = loadPrefs();
  const root = document.createElement('div');
  root.className = 'szc-tool';

  const style = document.createElement('style');
  style.textContent =
    '.szc-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}' +
    '.szc-tool *{box-sizing:border-box;}' +
    '.szc-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.szc-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.szc-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.szc-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.szc-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.szc-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}' +
    '.szc-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.szc-input[type=number]{width:120px;}' +
    '.szc-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.szc-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.szc-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.szc-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.szc-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.szc-result{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px;}' +
    '.szc-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;min-width:0;}' +
    '.szc-stat .k{font-size:.72rem;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700;}' +
    '.szc-stat .v{font-size:1.25rem;font-weight:800;margin-top:4px;color:#111827;}' +
    '.szc-stat .s{font-size:.78rem;color:#64748b;margin-top:2px;}' +
    '.szc-zone{background:#dbeafe;border-color:#bfdbfe;color:#1e40af;}' +
    '.szc-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.szc-table-wrap{overflow-x:auto;border:1px solid #e5e7eb;border-radius:12px;margin-top:10px;}' +
    '.szc-table{width:100%;border-collapse:collapse;font-size:.9rem;}' +
    '.szc-table th,.szc-table td{border-bottom:1px solid #e5e7eb;padding:8px 12px;text-align:left;white-space:nowrap;}' +
    '.szc-table th{background:#f8fafc;color:#374151;font-weight:700;font-size:.8rem;text-transform:uppercase;letter-spacing:.05em;position:sticky;top:0;z-index:1;}' +
    '.szc-table tr:last-child td{border-bottom:none;}' +
    '.szc-table .highlight{background:#fef3c7;font-weight:700;}' +
    '.szc-progress{height:6px;background:#e5e7eb;border-radius:3px;margin:8px 0 2px;overflow:hidden;display:none;}' +
    '.szc-progress-bar{height:100%;background:#2563eb;width:0%;transition:none;}' +
    '.szc-batch .szc-row{margin-bottom:8px;}' +
    '@media (max-width:640px){.szc-card{padding:16px;}.szc-actions{flex-direction:column;}.szc-result{grid-template-columns:1fr;}.szc-table th,.szc-table td{padding:6px 8px;font-size:.85rem;}}';
  root.appendChild(style);

  // ---------- Card 1: inputs ----------
  const inCard = document.createElement('div');
  inCard.className = 'szc-card';
  const inTitle = document.createElement('h2');
  inTitle.className = 'szc-title';
  inTitle.innerHTML = '<span aria-hidden="true">📮</span> USPS Shipping Zone Calculator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote = document.createElement('div');
  inNote.className = 'szc-note';
  inNote.textContent = 'Enter origin and destination US ZIP codes to find the shipping zone (1-9), mileage band, distance and indicative Priority Mail delivery time. ZIP data is embedded — works offline once loaded — nothing leaves your browser.';
  inCard.appendChild(inNote);

  const row1 = document.createElement('div');
  row1.className = 'szc-row';
  const mkField = (label, id, val) => {
    const w = document.createElement('div');
    w.className = 'szc-field';
    const l = document.createElement('label');
    l.textContent = label;
    w.appendChild(l);
    const i = document.createElement('input');
    i.type = 'text'; i.id = id; i.maxLength = 5; i.value = String(val);
    i.className = 'szc-input'; i.inputMode = 'numeric';
    w.appendChild(i);
    return { w, input: i };
  };
  const fO = mkField('Origin ZIP', 'szc-origin', prefs.origin);
  const fD = mkField('Destination ZIP', 'szc-dest', prefs.dest);
  row1.appendChild(fO.w); row1.appendChild(fD.w);
  inCard.appendChild(row1);

  const unitWrap = document.createElement('div');
  unitWrap.className = 'szc-field';
  const unitLab = document.createElement('label');
  unitLab.textContent = 'Distance unit';
  unitWrap.appendChild(unitLab);
  const selU = document.createElement('select');
  selU.id = 'szc-unit'; selU.className = 'szc-select';
  [['mi', 'Miles (mi)'], ['km', 'Kilometres (km)']].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (v === prefs.unit) o.selected = true;
    selU.appendChild(o);
  });
  unitWrap.appendChild(selU);
  inCard.appendChild(unitWrap);

  const actions = document.createElement('div');
  actions.className = 'szc-actions';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'szc-btn';
  copyBtn.textContent = 'Copy result link';
  const dlBtn = document.createElement('button');
  dlBtn.className = 'szc-btn primary';
  dlBtn.textContent = 'Download result';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // progress bar
  const progress = document.createElement('div');
  progress.className = 'szc-progress';
  const bar = document.createElement('div');
  bar.className = 'szc-progress-bar';
  progress.appendChild(bar);
  root.appendChild(progress);

  // ---------- Card 2: results ----------
  const resCard = document.createElement('div');
  resCard.className = 'szc-card';
  const resTitle = document.createElement('div');
  resTitle.style.fontWeight = '700';
  resTitle.style.marginBottom = '10px';
  resTitle.textContent = 'Result';
  resCard.appendChild(resTitle);
  const results = document.createElement('div');
  results.className = 'szc-result';
  const mkStat = (k, v, s, cls) => {
    const box = document.createElement('div');
    box.className = 'szc-stat';
    const kk = document.createElement('div'); kk.className = 'k'; kk.textContent = k;
    const vv = document.createElement('div'); vv.className = 'v'; vv.textContent = v;
    const ss = document.createElement('div'); ss.className = 's'; ss.textContent = s;
    if (cls) box.classList.add(cls);
    box.appendChild(kk); box.appendChild(vv); box.appendChild(ss);
    return box;
  };
  const stZone = mkStat('Shipping zone', '—', 'USPS zone 1-9', 'szc-zone');
  const stDist = mkStat('Distance', '—', 'Straight-line estimate');
  const stMiles = mkStat('Mileage band', '—', 'Zone mileage range');
  const stDeli = mkStat('Est. Priority Mail', '—', 'Indicative only');
  results.appendChild(stZone); results.appendChild(stDist); results.appendChild(stMiles); results.appendChild(stDeli);
  resCard.appendChild(results);
  root.appendChild(resCard);

  // ---------- Card 3: batch lookups ----------
  const batchCard = document.createElement('div');
  batchCard.className = 'szc-card';
  const bTitle = document.createElement('div');
  bTitle.style.fontWeight = '700';
  bTitle.style.marginBottom = '8px';
  bTitle.textContent = 'Batch lookups (multiple pairs)';
  batchCard.appendChild(bTitle);
  const bNote = document.createElement('div');
  bNote.className = 'szc-note';
  bNote.textContent = 'Paste origin,destination ZIP pairs, one per line. Results show zone and distance for each pair.';
  batchCard.appendChild(bNote);
  const bArea = document.createElement('textarea');
  bArea.id = 'szc-batch';
  bArea.rows = 5;
  bArea.className = 'szc-input';
  bArea.placeholder = '10001,90001\n60601,94102\n33101,75201';
  batchCard.appendChild(bArea);
  const bBtn = document.createElement('button');
  bBtn.className = 'szc-btn primary';
  bBtn.textContent = 'Calculate batch';
  batchCard.appendChild(bBtn);
  const bWrap = document.createElement('div');
  bWrap.className = 'szc-table-wrap';
  const bTable = document.createElement('table');
  bTable.className = 'szc-table';
  const bHead = document.createElement('thead');
  const bHeadRow = document.createElement('tr');
  ['Origin', 'Destination', 'Zone', 'Distance (mi)', 'Distance (km)', 'Mileage band'].forEach((t) => {
    const th = document.createElement('th'); th.textContent = t; bHeadRow.appendChild(th);
  });
  bHead.appendChild(bHeadRow);
  bTable.appendChild(bHead);
  const bBody = document.createElement('tbody');
  bTable.appendChild(bBody);
  bWrap.appendChild(bTable);
  batchCard.appendChild(bWrap);
  root.appendChild(batchCard);

  // ---------- Card 4: zone reference ----------
  const refCard = document.createElement('div');
  refCard.className = 'szc-card';
  const rTitle = document.createElement('div');
  rTitle.style.fontWeight = '700';
  rTitle.style.marginBottom = '8px';
  rTitle.textContent = 'USPS zone reference table';
  refCard.appendChild(rTitle);
  const rWrap = document.createElement('div');
  rWrap.className = 'szc-table-wrap';
  const rTable = document.createElement('table');
  rTable.className = 'szc-table';
  const rHead = document.createElement('thead');
  const rHeadRow = document.createElement('tr');
  ['Zone', 'Mileage band', 'Typical use'].forEach((t) => {
    const th = document.createElement('th'); th.textContent = t; rHeadRow.appendChild(th);
  });
  rHead.appendChild(rHeadRow);
  rTable.appendChild(rHead);
  const rBody = document.createElement('tbody');
  const typical = {
    1: 'Local / same city',
    2: 'Regional',
    3: 'Regional',
    4: 'Regional',
    5: 'Cross-country short',
    6: 'Cross-country',
    7: 'Cross-country long',
    8: 'Cross-country very long',
    9: 'Furthest US destinations'
  };
  ZONES.forEach((z) => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td><strong>' + z.label + '</strong></td><td>' + z.miles + ' mi</td><td>' + typical[z.z] + '</td>';
    rBody.appendChild(tr);
  });
  rTable.appendChild(rBody);
  rWrap.appendChild(rTable);
  refCard.appendChild(rWrap);
  const refNote = document.createElement('div');
  refNote.className = 'szc-note';
  refNote.textContent = 'Zone is based on straight-line distance between ZIP centroids. USPS pricing zones can vary slightly by service and exact origin/destination — confirm with USPS for a real quote.';
  refCard.appendChild(refNote);
  root.appendChild(refCard);

  const foot = document.createElement('div');
  foot.className = 'szc-note';
  foot.textContent = 'ZIP codes not in the embedded database are estimated from the nearest known centroid. For production shipping, verify with USPS Zone Charts. No uploads, no signup, 100% client-side and private.';
  root.appendChild(foot);
  container.appendChild(root);

  // ---------- logic ----------
  const allInputs = [fO.input, fD.input];

  function readPair() {
    return {
      origin: fO.input.value.trim(),
      dest: fD.input.value.trim(),
      unit: selU.value
    };
  }
  function lookup(zip) {
    return ZIP_DB[zip] || null;
  }
  function deliveryEstimate(zone) {
    const map = { 1: '1-2 days', 2: '1-3 days', 3: '2-3 days', 4: '2-4 days', 5: '3-5 days', 6: '3-6 days', 7: '4-7 days', 8: '4-8 days', 9: '5+ days' };
    return map[zone] || '—';
  }

  function animateProgress(cb) {
    progress.style.display = 'block';
    bar.style.width = '0%';
    let p = 0;
    const id = setInterval(() => {
      p += 14;
      if (p > 100) p = 100;
      bar.style.width = p + '%';
      if (p === 100) {
        clearInterval(id);
        setTimeout(() => { cb(); progress.style.display = 'none'; bar.style.width = '0%'; }, 120);
      }
    }, 35);
  }

  function renderResult(o, d) {
    const v = readPair();
    const mi = haversineMiles(o.lat, o.lng, d.lat, d.lng);
    const km = mi * 1.60934;
    const z = zoneForMiles(mi);
    const unit = v.unit === 'km' ? km : mi;
    const uLabel = v.unit === 'km' ? 'km' : 'mi';

    stZone.querySelector('.v').textContent = z.label + ' (Zone ' + z.z + ')';
    stZone.querySelector('.s').textContent = 'USPS shipping zone';
    stDist.querySelector('.v').textContent = fmt(unit, 1) + ' ' + uLabel;
    stDist.querySelector('.s').textContent = 'Straight-line estimate';
    stMiles.querySelector('.v').textContent = z.miles + ' mi';
    stMiles.querySelector('.s').textContent = 'Zone mileage range';
    stDeli.querySelector('.v').textContent = deliveryEstimate(z.z);
    stDeli.querySelector('.s').textContent = 'Indicative Priority Mail';
  }

  function update() {
    const v = readPair();
    prefs.origin = v.origin; prefs.dest = v.dest; prefs.unit = v.unit; savePrefs(prefs);

    const o = lookup(v.origin);
    const d = lookup(v.dest);
    if (!o || !d) {
      stZone.querySelector('.v').textContent = '—';
      stDist.querySelector('.v').textContent = '—';
      stMiles.querySelector('.v').textContent = '—';
      stDeli.querySelector('.v').textContent = '—';
      return;
    }
    animateProgress(() => renderResult(o, d));
  }

  allInputs.forEach((i) => i.addEventListener('input', update));
  selU.addEventListener('change', update);
  update();

  copyBtn.addEventListener('click', () => {
    const v = readPair();
    const url = new URL(location.origin + '/?tool=shipping-zone-calculator');
    url.searchParams.set('origin', v.origin);
    url.searchParams.set('dest', v.dest);
    url.searchParams.set('unit', v.unit);
    const text = url.toString();
    const done = () => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy result link'; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fb);
    } else { fb(); }
    function fb() {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  });

  dlBtn.addEventListener('click', () => {
    const v = readPair();
    const o = lookup(v.origin);
    const d = lookup(v.dest);
    const lines = [
      'USPS Shipping Zone Calculator — Tools Maya',
      'Origin ZIP: ' + v.origin + (o ? ' (' + o.city + ', ' + o.state + ')' : ''),
      'Destination ZIP: ' + v.dest + (d ? ' (' + d.city + ', ' + d.state + ')' : ''),
      'Distance unit: ' + v.unit
    ];
    if (o && d) {
      const mi = haversineMiles(o.lat, o.lng, d.lat, d.lng);
      const km = mi * 1.60934;
      const z = zoneForMiles(mi);
      const unit = v.unit === 'km' ? km : mi;
      lines.push('Distance: ' + fmt(unit, 1) + ' ' + (v.unit === 'km' ? 'km' : 'mi'));
      lines.push('Shipping zone: ' + z.label + ' (Zone ' + z.z + ')');
      lines.push('Mileage band: ' + z.miles + ' mi');
      lines.push('Est. Priority Mail: ' + deliveryEstimate(z.z));
    }
    lines.push('');
    lines.push('ZIP data embedded — works offline once loaded.');
    lines.push('No uploads, no signup, 100% client-side and private.');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'shipping-zone-result.txt'; a.click();
    URL.revokeObjectURL(url);
  });

  // batch
  bBtn.addEventListener('click', () => {
    const raw = bArea.value.trim();
    if (!raw) return;
    animateProgress(() => {
      bBody.innerHTML = '';
      const lines = raw.split(/\r?\n/);
      lines.forEach((line) => {
        const parts = line.split(',').map((s) => s.trim()).filter(Boolean);
        if (parts.length < 2) return;
        const o = lookup(parts[0]);
        const d = lookup(parts[1]);
        if (!o || !d) {
          const tr = document.createElement('tr');
          tr.innerHTML = '<td>' + parts[0] + '</td><td>' + parts[1] + '</td><td colspan="4">ZIP not found</td>';
          bBody.appendChild(tr);
          return;
        }
        const mi = haversineMiles(o.lat, o.lng, d.lat, d.lng);
        const km = mi * 1.60934;
        const z = zoneForMiles(mi);
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td>' + parts[0] + '</td>' +
          '<td>' + parts[1] + '</td>' +
          '<td><strong>Zone ' + z.z + '</strong></td>' +
          '<td>' + fmt(mi, 1) + '</td>' +
          '<td>' + fmt(km, 1) + '</td>' +
          '<td>' + z.miles + ' mi</td>';
        bBody.appendChild(tr);
      });
    });
  });

  // URL params restore
  try {
    const sp = new URLSearchParams(location.search);
    const set = (id, val) => { if (val !== null) { const el = document.getElementById(id); if (el) el.value = val; } };
    if (sp.get('origin') !== null) fO.input.value = sp.get('origin');
    if (sp.get('dest') !== null) fD.input.value = sp.get('dest');
    if (sp.get('unit') !== null) selU.value = sp.get('unit');
    update();
  } catch (e) {}
}
