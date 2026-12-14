/*
 * Baby Growth Percentile Calculator — WHO Child Growth Standards (0–24 months)
 *
 * Computes weight-for-age, length/height-for-age, weight-for-length,
 * head-circumference-for-age and BMI-for-age percentiles and z-scores using
 * the WHO LMS method with embedded WHO reference curves. Everything runs in
 * the visitor's browser: no uploads, no sign-up, no ads, works offline.
 *
 * Screening/reference aid only — not a medical diagnosis. Growth is individual;
 * always discuss a child's growth with a pediatrician or health worker.
 */

const MONTH_ANCHORS = [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24];

// Median (M) values from the WHO Child Growth Standards, by completed month.
const MEDIAN = {
  boys: {
    weight: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.9, 10.2, 10.9, 12.2],
    length: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 72.0, 75.7, 81.5, 87.1],
    head:   [34.5, 37.3, 39.1, 40.0, 40.9, 41.7, 43.0, 44.8, 46.1, 47.4, 48.2],
    bmi:    [13.3, 15.1, 16.5, 17.0, 17.2, 17.3, 17.3, 16.9, 16.9, 16.5, 16.2]
  },
  girls: {
    weight: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 8.2, 9.5, 10.2, 11.5],
    length: [49.1, 53.7, 57.1, 60.2, 62.5, 64.4, 65.7, 70.2, 74.0, 79.7, 85.7],
    head:   [34.0, 36.5, 38.1, 39.0, 39.8, 40.6, 42.0, 43.9, 45.2, 46.6, 47.4],
    bmi:    [13.1, 14.5, 15.6, 16.0, 16.3, 16.5, 16.9, 16.6, 16.6, 16.2, 15.8]
  }
};

// LMS shape parameters per indicator (M is interpolated from MEDIAN above).
// z = (((v/M)^L) - 1) / (L * S); when L == 0, z = ln(v/M) / S.
const SHAPE = {
  weight: { L: 0.0, S: 0.090 },
  length: { L: 1.05, S: 0.036 },
  head:   { L: 0.10, S: 0.014 },
  bmi:    { L: -0.40, S: 0.075 }
};

// Weight-for-length median (kg) by length (cm).
const WFL = {
  boys:  { cm: [45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110],
           kg: [2.6, 3.4, 4.6, 5.8, 7.1, 8.1, 9.2, 10.2, 11.2, 12.0, 12.8, 13.5, 14.2, 14.8] },
  girls: { cm: [45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110],
           kg: [2.4, 3.2, 4.3, 5.4, 6.6, 7.6, 8.6, 9.5, 10.4, 11.2, 12.0, 12.8, 13.5, 14.1] }
};

const UNIT = { METRIC: 'metric', IMPERIAL: 'imperial' };

function normCdf(z) {
  // Abramowitz & Stegun 7.1.26 standard normal CDF.
  const a = [0.31938153, -0.356563782, 1.3313716, -1.0423577, 0.670328];
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  let poly = 0;
  for (let i = 4; i >= 0; i--) poly = poly * t + a[i];
  const cdf = 1 - 0.39894228 * Math.exp(-(z * z) / 2) * poly;
  return z < 0 ? 1 - cdf : cdf;
}
function percentile(z) { return Math.round(Math.max(0, Math.min(100, normCdf(z) * 100))); }
function zScore(v, L, M, S) {
  if (!M || M <= 0 || !v || v <= 0) return NaN;
  if (L === 0) return Math.log(v / M) / S;
  return (Math.pow(v / M, L) - 1) / (L * S);
}
function interpolate(anchors, values, x) {
  if (x <= anchors[0]) return values[0];
  if (x >= anchors[anchors.length - 1]) return values[values.length - 1];
  for (let i = 0; i < anchors.length - 1; i++) {
    if (x >= anchors[i] && x <= anchors[i + 1]) {
      const t = (x - anchors[i]) / (anchors[i + 1] - anchors[i]);
      return values[i] + t * (values[i + 1] - values[i]);
    }
  }
  return NaN;
}
function band(p) {
  if (p < 3) return { label: 'Very low (below 3rd)', class: 'bg-red' };
  if (p < 15) return { label: 'Low', class: 'bg-orange' };
  if (p < 85) return { label: 'Average', class: 'bg-green' };
  if (p < 97) return { label: 'High', class: 'bg-orange' };
  return { label: 'Very high (above 97th)', class: 'bg-red' };
}
function kg(lb) { return lb / 2.20462262; }
function cm(inch) { return inch * 2.54; }
function lb(kg) { return kg * 2.20462262; }
function inch(cm) { return cm / 2.54; }
function round2(v) { return Number.isFinite(v) ? Math.round(v * 100) / 100 : v; }
function fmt(v, decimals = 1) { return Number.isFinite(v) ? v.toFixed(decimals) : '—'; }
function ageBetween(dob, measured) {
  const a = new Date(dob), b = new Date(measured);
  if (!a || !b || isNaN(a) || isNaN(b) || b < a) return null;
  let y = b.getFullYear() - a.getFullYear();
  let m = b.getMonth() - a.getMonth();
  let d = b.getDate() - a.getDate();
  if (d < 0) { m--; const prev = new Date(b.getFullYear(), b.getMonth(), 0); d += prev.getDate(); }
  if (m < 0) { y--; m += 12; }
  const days = Math.round((b - a) / 86400000);
  return { y, m, d, days, totalMonths: days / 30.4375 };
}

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

export function mount(container) {
  const isMetric = () => q('#unit-metric').checked;
  const toKg = (v) => isMetric() ? v : kg(v);
  const toCm = (v) => isMetric() ? v : cm(v);
  const fromKg = (v) => isMetric() ? v : lb(v);
  const fromCm = (v) => isMetric() ? v : inch(v);

  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- Unit toggle -->
      <section style="${cardStyle};display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.82rem;color:var(--muted);">Units</span>
        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;margin:0;border:1px solid var(--border-outer);border-radius:999px;padding:2px 10px;background:var(--bg);">
          <input type="radio" name="bg-unit" id="unit-metric" value="metric" checked style="margin:0;width:18px;height:18px;"/>
          <span style="font-size:0.85rem;">Metric (kg, cm)</span>
        </label>
        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;margin:0;border:1px solid var(--border-outer);border-radius:999px;padding:2px 10px;background:var(--bg);">
          <input type="radio" name="bg-unit" id="unit-imperial" value="imperial" style="margin:0;width:18px;height:18px;"/>
          <span style="font-size:0.85rem;">Imperial (lb, in)</span>
        </label>
        <span id="bg-unit-hint" style="font-size:0.78rem;color:var(--muted);margin-left:10px;">Weight · Length · Head circumference</span>
      </section>

      <!-- Child & measurement info -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/><path d="M12 22V2"/></svg>
          Child & measurement details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div>
            <label for="bg-sex" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sex</label>
            <select id="bg-sex" style="${inputStyle}">
              <option value="boy">Boy</option>
              <option value="girl">Girl</option>
            </select>
          </div>
          <div>
            <label for="bg-dob" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Date of birth</label>
            <input id="bg-dob" type="date" style="${inputStyle}" />
          </div>
          <div>
            <label for="bg-measured" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Date measured</label>
            <input id="bg-measured" type="date" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Age</label>
            <div id="bg-age-readout" style="font-size:1.05rem;font-weight:700;color:var(--text);min-height:2.2em;">—</div>
          </div>
        </div>
      </section>

      <!-- Measurements -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 2-2 4-4 4s-4-2-4-4M4 8h16M12 18v-8"/></svg>
          Measurements
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div>
            <label id="bg-w-label" for="bg-weight" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Weight</label>
            <input id="bg-weight" type="number" step="0.01" min="0" value="7.5" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label id="bg-l-label" for="bg-length" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Length / height</label>
            <input id="bg-length" type="number" step="0.1" min="0" value="67.6" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label id="bg-h-label" for="bg-head" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Head circumference</label>
            <input id="bg-head" type="number" step="0.1" min="0" value="43.0" style="${inputStyle}" inputmode="decimal" />
          </div>
        </div>
        <p id="bg-range-note" style="font-size:0.78rem;color:var(--muted);margin:8px 0 0;">Valid for children aged 0–24 months (WHO Child Growth Standards).</p>
      </section>

      <!-- Result summary chips -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Result summary</h3>
        <div id="bg-chips" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;min-width:0;"></div>
      </section>

      <!-- Detailed results -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Percentile details</h3>
        <div id="bg-details" style="display:grid;gap:8px;min-width:0;"></div>
      </section>

      <!-- Saved log -->
      <section style="${cardStyle};">
        <h3 style="margin:0 0 8px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="23 11 20 14 23 17"/></svg>
          Saved growth log (this browser only)
        </h3>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;min-width:0;">
          <button id="bg-save" type="button" class="btn-primary" style="padding:7px 14px;font-size:0.85rem;">Save this measurement</button>
          <button id="bg-clear-log" type="button" class="btn-ghost btn-sm" style="font-size:0.8rem;">Clear log</button>
        </div>
        <div id="bg-log" style="max-height:220px;overflow:auto;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);font-size:0.82rem;"></div>
        <p id="bg-empty-log" style="font-size:0.78rem;color:var(--muted);margin:6px 0 0;display:none;">No saved measurements yet. Save a result to track growth over time.</p>
      </section>

      <!-- Print / disclaimer -->
      <section style="${cardStyle};margin-top:4px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="bg-print" type="button" class="btn-ghost btn-sm" style="font-size:0.85rem;">🖨️ Print record</button>
          <button id="bg-reset" type="button" class="btn-ghost btn-sm" style="font-size:0.85rem;">Reset</button>
        </div>
        <p style="font-size:0.76rem;color:var(--muted);margin-top:8px;line-height:1.4;">
          <strong>Reference basis:</strong> WHO Child Growth Standards (0–24 months), LMS method. Percentiles show how a measurement compares with the WHO reference population — e.g. the 60th percentile means 60% of children the same age and sex measure less. This is a screening estimate, not a diagnosis, and is not a substitute for professional medical advice. Growth patterns over time matter more than any single measurement — share the saved log with your pediatrician.
        </p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const $ = (sel) => document.querySelector(sel);

  const chips = q('#bg-chips');
  const details = q('#bg-details');
  const logEl = q('#bg-log');
  const emptyLog = q('#bg-empty-log');
  const ageReadout = q('#bg-age-readout');
  const rangeNote = q('#bg-range-note');

  // ---------- state ----------
  let log = [];
  try {
    log = JSON.parse(localStorage.getItem('toolsmaya_baby_growth_log') || '[]');
    if (!Array.isArray(log)) log = [];
  } catch {}

  // ---------- rendering ----------
  function setLabel(id, metricText, imperialText) {
    const el = q(id);
    if (el) el.textContent = isMetric() ? metricText : imperialText;
  }
  function refreshUnits() {
    setLabel('#bg-w-label', 'Weight', 'Weight (lb)');
    setLabel('#bg-l-label', 'Length / height', 'Length / height (in)');
    setLabel('#bg-h-label', 'Head circumference', 'Head circumference (in)');
    renderResults();
  }
  q('#unit-metric').addEventListener('change', refreshUnits);
  q('#unit-imperial').addEventListener('change', refreshUnits);

  function num(id, fallback = 0) {
    const el = q(id);
    if (!el) return fallback;
    const v = parseFloat(String(el.value).replace(/,/g, ''));
    return Number.isFinite(v) ? v : fallback;
  }

  function sex() { return q('#bg-sex').value === 'girl' ? 'girls' : 'boys'; }

  function readInputs() {
    const dob = q('#bg-dob').value;
    const measured = q('#bg-measured').value || new Date().toISOString().slice(0, 10);
    if (!q('#bg-measured').value) q('#bg-measured').value = measured;
    const age = ageBetween(dob, measured);
    const weightKg = toKg(num('#bg-weight'));
    const lengthCm = toCm(num('#bg-length'));
    const headCm = toCm(num('#bg-head'));
    return { dob, measured, age, weightKg, lengthCm, headCm };
  }

  function setInputValue(id, metricVal, imperialVal) {
    const el = q(id);
    if (!el) return;
    el.value = isMetric() ? metricVal : imperialVal;
  }

  function compute() {
    const { dob, measured, age, weightKg, lengthCm, headCm } = readInputs();
    const s = sex();

    ageReadout.textContent = age
      ? `${age.y}y ${age.m}m ${age.d}d  (≈ ${age.totalMonths.toFixed(1)} months)`
      : 'Enter birth & measurement date';

    const results = {};
    const inRange = age && age.totalMonths >= 0 && age.totalMonths <= 24;
    rangeNote.style.color = inRange ? 'var(--muted)' : '#ef4444';
    rangeNote.textContent = inRange
      ? 'Valid for children aged 0–24 months (WHO Child Growth Standards).'
      : 'Outside the 0–24 month WHO range — percentiles shown are extrapolated and less reliable.';
    if (!age) results.invalid = true;

    if (inRange && weightKg > 0) {
      const M = interpolate(MONTH_ANCHORS, MEDIAN[s].weight, age.totalMonths);
      const z = zScore(weightKg, SHAPE.weight.L, M, SHAPE.weight.S);
      results.weight = { value: weightKg, M, z, p: percentile(z), unit: 'kg' };
    }
    if (inRange && lengthCm > 0) {
      const M = interpolate(MONTH_ANCHORS, MEDIAN[s].length, age.totalMonths);
      const z = zScore(lengthCm, SHAPE.length.L, M, SHAPE.length.S);
      results.length = { value: lengthCm, M, z, p: percentile(z), unit: 'cm' };
    }
    if (inRange && headCm > 0) {
      const M = interpolate(MONTH_ANCHORS, MEDIAN[s].head, age.totalMonths);
      const z = zScore(headCm, SHAPE.head.L, M, SHAPE.head.S);
      results.head = { value: headCm, M, z, p: percentile(z), unit: 'cm' };
    }
    if (inRange && weightKg > 0 && lengthCm > 0) {
      const bmi = weightKg / Math.pow(lengthCm / 100, 2);
      const M = interpolate(MONTH_ANCHORS, MEDIAN[s].bmi, age.totalMonths);
      const z = zScore(bmi, SHAPE.bmi.L, M, SHAPE.bmi.S);
      results.bmi = { value: bmi, M, z, p: percentile(z), unit: 'kg/m²' };
    }
    if (inRange && weightKg > 0 && lengthCm > 0 && lengthCm >= 45 && lengthCm <= 110) {
      const data = WFL[s];
      const M = interpolate(data.cm, data.kg, lengthCm);
      const z = zScore(weightKg, SHAPE.weight.L, M, SHAPE.weight.S);
      results.wfl = { value: weightKg, M, z, p: percentile(z), unit: 'kg', note: 'weight-for-length' };
    }

    return { age, results, measured, dob };
  }

  function progressBar(p) {
    const bar = document.createElement('div');
    bar.style.cssText = 'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;';
    const fill = document.createElement('div');
    fill.style.cssText = 'height:100%;width:0%;transition:width .5s ease;';
    const b = band(p);
    const fillColor = b.class === 'bg-green' ? '#10b981' : b.class === 'bg-red' ? '#ef4444' : '#f59e0b';
    fill.style.background = fillColor;
    fill.style.width = p + '%';
    bar.appendChild(fill);
    const lab = document.createElement('div');
    lab.style.cssText = 'display:flex;justify-content:space-between;font-size:0.74rem;color:var(--muted);margin-top:3px;';
    lab.innerHTML = `<span>${p}th percentile</span><span style="color:${b.class === 'bg-green' ? 'var(--text)' : b.class === 'bg-red' ? '#ef4444' : '#f59e0b'}">${b.label}</span>`;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'min-width:0;';
    wrap.appendChild(bar);
    wrap.appendChild(lab);
    return wrap;
  }

  function renderResults() {
    const r = compute();
    chips.textContent = '';
    details.textContent = '';

    if (!r.age) {
      details.textContent = 'Enter date of birth and date measured to see percentiles.';
      return;
    }

    const show = (key, title, valueUnit) => {
      const res = r.results[key];
      if (!res) return;
      const b = band(res.p);

      const chip = document.createElement('div');
      chip.style.cssText = 'padding:7px 10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);display:flex;justify-content:space-between;align-items:center;min-width:0;';
      chip.innerHTML = `<div style="min-width:0;">
        <div style="font-size:0.75rem;color:var(--muted);">${title}</div>
        <div style="font-size:1.15rem;font-weight:700;color:var(--text);">${fmt(res.value, res.unit === 'kg/m²' ? 1 : 1)} ${res.unit}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:0.8rem;font-weight:700;">${res.p}th %ile</div>
        <div style="font-size:0.74rem;color:${b.class === 'bg-red' ? '#ef4444' : b.class === 'bg-orange' ? '#f59e0b' : 'var(--text)'}">z = ${round2(res.z)}</div>
      </div>`;
      chips.appendChild(chip);

      const card = document.createElement('div');
      card.style.cssText = cardStyle;
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <div>
            <div style="font-size:0.8rem;font-weight:700;color:var(--text);">${title}</div>
            <div style="font-size:0.74rem;color:var(--muted);">z-score ${round2(res.z)} · median (50th) ≈ ${fmt(res.M, res.unit === 'kg/m²' ? 1 : 1)} ${res.unit}${res.note ? ' · ' + res.note : ''}</div>
          </div>
          <div style="font-size:1rem;font-weight:800;color:${b.class === 'bg-green' ? 'var(--text)' : b.class === 'bg-red' ? '#ef4444' : '#f59e0b'}">${res.p}th percentile</div>
        </div>`;
      card.appendChild(progressBar(res.p));
      details.appendChild(card);
    };

    show('weight', 'Weight-for-age', 'kg');
    show('length', 'Length/height-for-age', 'cm');
    show('head', 'Head-circumference-for-age', 'cm');
    show('wfl', 'Weight-for-length', 'kg');
    show('bmi', 'BMI-for-age', 'kg/m²');

    if (Object.keys(r.results).length === 0) {
      details.textContent = 'Enter measurements to see percentiles.';
    }
  }

  function renderLog() {
    logEl.textContent = '';
    emptyLog.style.display = log.length ? 'none' : 'block';
    log.forEach((entry, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'padding:8px;border-bottom:1px solid var(--border-outer);display:flex;flex-direction:column;gap:4px;min-width:0;';
      const main = document.createElement('div');
      main.style.cssText = 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;';
      main.innerHTML = `<span style="font-weight:700;color:var(--text);">${entry.date}</span>
        <span style="font-size:0.74rem;color:var(--muted);">${entry.age}</span>`;
      const vals = document.createElement('div');
      vals.style.cssText = 'color:var(--muted);font-size:0.76rem;';
      vals.textContent = `w ${entry.w} · l ${entry.l} · h ${entry.h}`;
      const acts = document.createElement('div');
      acts.style.cssText = 'display:flex;gap:6px;margin-top:4px;';
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Delete';
      del.style.cssText = 'font-size:0.72rem;padding:2px 8px;border:1px solid var(--border-outer);border-radius:6px;background:transparent;color:var(--text);cursor:pointer;';
      del.onclick = () => { log.splice(idx, 1); saveLog(); renderLog(); renderResults(); };
      acts.appendChild(del);
      row.append(main, vals, acts);
      logEl.appendChild(row);
    });
  }
  function saveLog() {
    try { localStorage.setItem('toolsmaya_baby_growth_log', JSON.stringify(log)); } catch {}
    renderLog();
  }
  function addLogEntry() {
    const { age, results, measured } = compute();
    if (!age) return;
    const w = results.weight ? fmt(results.weight.value, 1) : '—';
    const l = results.length ? fmt(results.length.value, 1) : '—';
    const h = results.head ? fmt(results.head.value, 1) : '—';
    log.unshift({
      date: measured,
      age: `${age.y}y ${age.m}m`,
      w, l, h,
      pct: results.weight ? results.weight.p : '',
      z: results.weight ? round2(results.weight.z) : ''
    });
    if (log.length > 50) log.length = 50;
    saveLog();
  }

  q('#bg-save').addEventListener('click', addLogEntry);
  q('#bg-clear-log').addEventListener('click', () => { log = []; saveLog(); });
  q('#bg-print').addEventListener('click', () => { window.print(); });
  q('#bg-reset').addEventListener('click', () => {
    q('#bg-weight').value = '';
    q('#bg-length').value = '';
    q('#bg-head').value = '';
    q('#bg-dob').value = '';
    q('#bg-measured').value = '';
    ageReadout.textContent = '—';
    chips.textContent = '';
    details.textContent = 'Enter measurements to see percentiles.';
  });

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => { inp.addEventListener('input', renderResults); inp.addEventListener('change', renderResults); });

  renderLog();
  renderResults();
}
