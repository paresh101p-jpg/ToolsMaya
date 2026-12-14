/**
 * Race Pace & Finish Time Predictor — 100% client-side.
 *
 * Uses Peter Riegel's formula: T2 = T1 x (D2 / D1) ^ 1.06
 *   T1 = known time, D1 = known distance, D2 = target distance, T2 = predicted time.
 * Predicts finish time, average pace and kilometre/mile splits for any race
 * distance. Everything runs locally — no API, no sign-up, no ads, no eval,
 * no innerHTML, no dynamic code execution.
 */

const STORAGE_KEY = 'toolsmaya_race_pace_v1';

const DEFAULTS = {
  unit: 'metric',        // metric | imperial
  knownDist: 5,          // km or miles
  knownH: 0,
  knownM: 25,
  knownS: 0,
  targetDist: 10,        // km or miles
  riegelExponent: 1.06
};

const DISTANCE_PRESETS = [
  ['5', '5 km / 3.1 mi'],
  ['10', '10 km / 6.2 mi'],
  ['21.1', 'Half marathon (21.1 km / 13.1 mi)'],
  ['42.195', 'Marathon (42.195 km / 26.2 mi)']
];

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';
const labelStyle = 'font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;';
const btnStyle = 'width:100%;padding:10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnActiveStyle = btnStyle + ';background:var(--primary);color:#fff;border-color:var(--primary);';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function hmsToSeconds(h, m, s) {
  return Math.max(0, (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0));
}

function secondsToHms(totalSec) {
  const sec = Math.max(0, Math.round(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return { h, m, s };
}

function formatHms(h, m, s, compact = false) {
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  if (h > 0) return `${hh}:${mm}:${ss}`;
  if (compact) return `${mm}:${ss}`;
  return `${mm}:${ss}`;
}

function pacePerUnit(totalSec, distance) {
  if (!distance || distance <= 0) return null;
  return totalSec / distance; // seconds per km or per mile
}

function formatPace(secsPerUnit) {
  if (secsPerUnit === null) return '--:--';
  const { m, s } = secondsToHms(secsPerUnit);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function mount(container) {
  container.textContent = '';
  let state = { ...DEFAULTS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }

  const save = () => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };

  const wrap = el('div', 'race-pace-wrap');
  wrap.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;';

  // ---------- Header + unit toggle ----------
  const head = el('div');
  head.style.cssText = panelStyle;
  const hRow = el('div');
  hRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;';
  const h3 = el('h3'); h3.textContent = 'Race Pace Predictor'; h3.style.cssText = 'margin:0;font-size:1.05rem;';
  const unitGroup = el('div');
  unitGroup.style.cssText = 'display:flex;gap:6px;';
  const metricBtn = el('button'); metricBtn.textContent = 'Metric (km)';
  const impBtn = el('button'); impBtn.textContent = 'Imperial (mi)';
  [metricBtn, impBtn].forEach((b) => { b.style.cssText = btnStyle; unitGroup.appendChild(b); });
  if (state.unit === 'metric') metricBtn.style.cssText = btnActiveStyle; else impBtn.style.cssText = btnActiveStyle;
  hRow.appendChild(h3); hRow.appendChild(unitGroup);
  head.appendChild(hRow);

  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;';

  const addField = (labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    grid.appendChild(box);
  };

  const knownDistInp = el('input'); knownDistInp.type = 'number'; knownDistInp.step = '0.01'; knownDistInp.min = '0.1'; knownDistInp.max = '1000';
  knownDistInp.value = String(state.knownDist);
  knownDistInp.placeholder = state.unit === 'metric' ? 'Known distance (km)' : 'Known distance (mi)';
  knownDistInp.style.cssText = inputStyle;

  const timeRow = el('div');
  timeRow.style.cssText = 'display:flex;gap:6px;align-items:center;';
  const hInp = el('input'); hInp.type = 'number'; hInp.step = '1'; hInp.min = '0'; hInp.max = '48'; hInp.value = String(state.knownH); hInp.style.cssText = 'padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;width:56px;';
  const mInp = el('input'); mInp.type = 'number'; mInp.step = '1'; mInp.min = '0'; mInp.max = '59'; mInp.value = String(state.knownM); mInp.style.cssText = inputStyle.replace('width:100%','width:80px');
  const sInp = el('input'); sInp.type = 'number'; sInp.step = '1'; sInp.min = '0'; sInp.max = '59'; sInp.value = String(state.knownS); sInp.style.cssText = inputStyle.replace('width:100%','width:80px');
  const hLab = el('label'); hLab.textContent = 'h'; hLab.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-left:4px;';
  const mLab = el('label'); mLab.textContent = 'm'; mLab.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-left:4px;';
  const sLab = el('label'); sLab.textContent = 's'; sLab.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-left:4px;';
  timeRow.appendChild(hInp); timeRow.appendChild(hLab);
  timeRow.appendChild(mInp); timeRow.appendChild(mLab);
  timeRow.appendChild(sInp); timeRow.appendChild(sLab);

  const targetDistInp = el('input'); targetDistInp.type = 'number'; targetDistInp.step = '0.01'; targetDistInp.min = '0.1'; targetDistInp.max = '1000';
  targetDistInp.value = String(state.targetDist);
  targetDistInp.placeholder = state.unit === 'metric' ? 'Target distance (km)' : 'Target distance (mi)';
  targetDistInp.style.cssText = inputStyle;

  const expInp = el('input'); expInp.type = 'number'; expInp.step = '0.01'; expInp.min = '0.5'; expInp.max = '1.5'; expInp.value = String(state.riegelExponent); expInp.placeholder = '1.06 (Riegel)'; expInp.style.cssText = inputStyle;

  addField(state.unit === 'metric' ? 'Known distance (km)' : 'Known distance (mi)', knownDistInp);
  addField('Known time', timeRow);
  addField(state.unit === 'metric' ? 'Target distance (km)' : 'Target distance (mi)', targetDistInp);
  addField('Riegel exponent', expInp);

  head.appendChild(grid);
  wrap.appendChild(head);

  // ---------- Result panel ----------
  const resPanel = el('div'); resPanel.style.cssText = panelStyle;
  const resLabel = el('div'); resLabel.textContent = 'Predicted Finish Time'; resLabel.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:8px;';
  const big = el('div'); big.className = 'race-pace-big'; big.style.cssText = 'font-size:3rem;font-weight:900;color:var(--text);line-height:1;';
  const pace = el('div'); pace.className = 'race-pace-pace'; pace.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--primary);margin:10px 0;';
  const barWrap = el('div'); barWrap.style.cssText = 'height:8px;background:var(--border);border-radius:4px;overflow:hidden;margin:14px 0;';
  const barFill = el('div'); barFill.style.cssText = 'height:100%;width:0%;transition:width 0.5s ease,background-color 0.3s ease;';
  barWrap.appendChild(barFill);
  const splits = el('div'); splits.className = 'race-pace-splits'; splits.style.cssText = 'font-size:0.78rem;color:var(--muted);line-height:1.5;';
  const note = el('div'); note.className = 'race-pace-note'; note.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:10px;line-height:1.4;';
  const copyBtn = el('button'); copyBtn.textContent = 'Copy result link';
  copyBtn.style.cssText = 'margin-top:10px;padding:8px 12px;border-radius:6px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.75rem;cursor:pointer;';

  resPanel.appendChild(resLabel); resPanel.appendChild(big); resPanel.appendChild(pace);
  resPanel.appendChild(barWrap); resPanel.appendChild(splits); resPanel.appendChild(note); resPanel.appendChild(copyBtn);
  wrap.appendChild(resPanel);

  // ---------- Distance presets ----------
  const presetPanel = el('div'); presetPanel.style.cssText = panelStyle;
  const pHead = el('div'); pHead.textContent = 'Quick presets'; pHead.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-bottom:10px;font-weight:700;';
  const pGrid = el('div'); pGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;';
  DISTANCE_PRESETS.forEach(([val, label]) => {
    const b = el('button'); b.textContent = label; b.style.cssText = btnStyle + ';text-align:left;font-size:0.8rem;';
    b.addEventListener('click', () => {
      state.targetDist = Number(val);
      targetDistInp.value = String(state.targetDist);
      save(); compute();
    });
    pGrid.appendChild(b);
  });
  presetPanel.appendChild(pHead); presetPanel.appendChild(pGrid);
  wrap.appendChild(presetPanel);

  const disclaimer = el('div'); disclaimer.textContent = 'For training planning only. Not a medical guarantee — actual performance depends on terrain, weather and fitness.';
  disclaimer.style.cssText = 'font-size:0.68rem;color:var(--muted);text-align:center;margin-top:6px;';
  wrap.appendChild(disclaimer);

  container.appendChild(wrap);

  // ---------- Compute ----------
  const compute = () => {
    const d1 = Math.max(0.1, Math.min(1000, Number(knownDistInp.value) || 0));
    const t1 = hmsToSeconds(hInp.value, mInp.value, sInp.value);
    const d2 = Math.max(0.1, Math.min(1000, Number(targetDistInp.value) || 0));
    const exp = Math.max(0.5, Math.min(1.5, Number(expInp.value) || 1.06));

    if (!d1 || !t1 || !d2) {
      big.textContent = '--:--:--';
      pace.textContent = 'Enter distance & time to predict';
      barFill.style.width = '0%';
      splits.textContent = '';
      note.textContent = '';
      return;
    }

    // Riegel: T2 = T1 x (D2 / D1) ^ 1.06
    const t2 = t1 * Math.pow(d2 / d1, exp);
    const { h, m, s } = secondsToHms(t2);
    big.textContent = formatHms(h, m, s);

    const secPerUnit = pacePerUnit(t2, d2);
    const unitLabel = state.unit === 'metric' ? 'min/km' : 'min/mi';
    pace.textContent = `Average pace: ${formatPace(secPerUnit)} ${unitLabel}`;

    // Fill bar relative to marathon distance for visual context
    const marathon = state.unit === 'metric' ? 42.195 : 26.2;
    barFill.style.width = Math.min(100, Math.max(0, (d2 / marathon) * 100)) + '%';
    barFill.style.backgroundColor = state.unit === 'metric' ? '#10b981' : '#3b82f6';

    // Splits: every 1 km or 1 mile up to target distance
    const splitUnit = state.unit === 'metric' ? 1 : 1;
    const splitCount = Math.floor(d2 / splitUnit);
    let splitHtml = '';
    for (let i = 1; i <= splitCount; i++) {
      const splitTime = t1 * Math.pow((i * splitUnit) / d1, exp);
      const { h: sh, m: sm, s: ss } = secondsToHms(splitTime);
      splitHtml += `${i}${state.unit === 'metric' ? 'k' : 'mi'}: ${formatHms(sh, sm, ss, true)}   `;
      if (i % 4 === 0) splitHtml += '\n';
    }
    if (splitCount > 0) {
      const lastD = splitCount * splitUnit;
      if (lastD < d2) {
        const { h: fh, m: fm, s: fs } = secondsToHms(t2);
        splitHtml += `Finish: ${formatHms(fh, fm, fs)}`;
      }
    }
    splits.textContent = splitHtml.replace(/\n/g, '  \n');

    const ratio = d2 / d1;
    note.textContent = `Riegel formula: T₂ = T₁ × (D₂ ÷ D₁)¹·⁰⁶. Distance ratio ${ratio.toFixed(2)}x. Predicted time ${formatHms(h, m, s)} over ${d2}${state.unit === 'metric' ? ' km' : ' mi'}.`;
  };

  const setUnit = (unit) => {
    state.unit = unit;
    metricBtn.style.cssText = unit === 'metric' ? btnActiveStyle : btnStyle;
    impBtn.style.cssText = unit === 'imperial' ? btnActiveStyle : btnStyle;
    knownDistInp.placeholder = unit === 'metric' ? 'Known distance (km)' : 'Known distance (mi)';
    targetDistInp.placeholder = unit === 'metric' ? 'Target distance (km)' : 'Target distance (mi)';
    save(); compute();
  };

  metricBtn.addEventListener('click', () => setUnit('metric'));
  impBtn.addEventListener('click', () => setUnit('imperial'));

  const wire = (inp) => inp.addEventListener('input', () => { save(); compute(); });
  [knownDistInp, hInp, mInp, sInp, targetDistInp, expInp].forEach(wire);

  copyBtn.addEventListener('click', () => {
    const d1 = knownDistInp.value;
    const t1 = `${hInp.value}:${mInp.value}:${sInp.value}`;
    const d2 = targetDistInp.value;
    const exp = expInp.value;
    const url = new URL(window.location.href);
    url.searchParams.set('tool', 'race-pace-finish-time-predictor');
    url.searchParams.set('unit', state.unit);
    url.searchParams.set('d1', d1);
    url.searchParams.set('t1', t1);
    url.searchParams.set('d2', d2);
    url.searchParams.set('exp', exp);
    navigator.clipboard.writeText(url.toString()).then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => { copyBtn.textContent = old; }, 1200);
    });
  });

  compute();
}
