/**
 * Yoga Calorie Burn Calculator — 100% client-side.
 * Estimates calories burned in a yoga session using MET values by style,
 * session duration and body weight. Calories = MET × weight(kg) × hours.
 * No uploads, no sign-up, no ads, no dynamic code execution, no innerHTML.
 */

const STORAGE_KEY = 'toolsmaya_yogacal_v1';
const DEFAULTS = {
  unit: 'metric',     // metric | imperial
  weight: 70,         // kg
  weightLb: 154,      // lb
  duration: 30,       // minutes
  style: 'vinyasa',   // yoga style key
};

// MET values per yoga style (approx, per hour per kg)
const STYLES = [
  { key: 'hatha', name: 'Hatha Yoga', met: 2.5, note: 'Gentle, slower-paced with held poses' },
  { key: 'yin', name: 'Yin / Restorative', met: 2.0, note: 'Long passive holds, deep relaxation' },
  { key: 'kundalini', name: 'Kundalini Yoga', met: 3.0, note: 'Breath, movement and chanting' },
  { key: 'vinyasa', name: 'Vinyasa / Flow', met: 4.0, note: 'Continuous movement linked to breath' },
  { key: 'ashtanga', name: 'Ashtanga Yoga', met: 4.0, note: 'Set sequence, physically demanding' },
  { key: 'power', name: 'Power Yoga', met: 5.0, note: 'Fitness-focused, strength and stamina' },
  { key: 'hot', name: 'Hot / Bikram Yoga', met: 5.0, note: 'Heated room, intense sweating' },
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

function lbToKg(lb) { return lb / 2.20462262185; }
function kgToLb(kg) { return kg * 2.20462262185; }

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

  const wrap = el('div', 'yogacal-wrap');
  wrap.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;';

  // ---------- Header + unit toggle ----------
  const head = el('div'); head.style.cssText = panelStyle;
  const hRow = el('div');
  hRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;';
  const h3 = el('h3'); h3.textContent = 'Your Session'; h3.style.cssText = 'margin:0;font-size:1.05rem;';
  const unitGroup = el('div'); unitGroup.style.cssText = 'display:flex;gap:6px;';
  const metricBtn = el('button'); metricBtn.textContent = 'Metric (kg)';
  const impBtn = el('button'); impBtn.textContent = 'Imperial (lb)';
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

  const styleSel = el('select'); styleSel.style.cssText = selectStyle;
  STYLES.forEach((s) => {
    const o = el('option'); o.value = s.key; o.textContent = s.name; styleSel.appendChild(o);
  });
  styleSel.value = state.style;

  const weightInp = el('input'); weightInp.type = 'number'; weightInp.step = '0.1'; weightInp.min = '20'; weightInp.max = '250';
  weightInp.value = state.unit === 'metric' ? String(state.weight) : String(state.weightLb);
  weightInp.placeholder = state.unit === 'metric' ? 'Weight (kg)' : 'Weight (lb)';
  weightInp.style.cssText = inputStyle;

  const durInp = el('input'); durInp.type = 'number'; durInp.step = '1'; durInp.min = '1'; durInp.max = '600';
  durInp.value = String(state.duration); durInp.placeholder = 'Duration (min)'; durInp.style.cssText = inputStyle;

  addField('Yoga Style', styleSel);
  addField(state.unit === 'metric' ? 'Weight (kg)' : 'Weight (lb)', weightInp);
  addField('Duration (minutes)', durInp);

  head.appendChild(grid);
  wrap.appendChild(head);

  // ---------- Result panel ----------
  const resPanel = el('div'); resPanel.style.cssText = panelStyle;
  const resLabel = el('div'); resLabel.textContent = 'Calories Burned'; resLabel.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:8px;';
  const big = el('div'); big.className = 'yogacal-big'; big.style.cssText = 'font-size:3rem;font-weight:900;color:var(--text);line-height:1;';
  const rate = el('div'); rate.className = 'yogacal-rate'; rate.style.cssText = 'font-size:1rem;color:var(--muted);margin-bottom:12px;';
  const styleInfo = el('div'); styleInfo.className = 'yogacal-style'; styleInfo.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-bottom:10px;line-height:1.4;';
  const copyBtn = el('button'); copyBtn.textContent = 'Copy result link';
  copyBtn.style.cssText = 'margin-top:10px;padding:8px 12px;border-radius:6px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.75rem;cursor:pointer;';

  resPanel.appendChild(resLabel); resPanel.appendChild(big); resPanel.appendChild(rate);
  resPanel.appendChild(styleInfo); resPanel.appendChild(copyBtn);
  wrap.appendChild(resPanel);

  const disclaimer = el('div'); disclaimer.textContent = 'Estimate only. Actual burn varies by intensity, experience and body composition. Not medical advice.';
  disclaimer.style.cssText = 'font-size:0.68rem;color:var(--muted);text-align:center;margin-top:6px;';
  wrap.appendChild(disclaimer);

  container.appendChild(wrap);

  // ---------- Compute ----------
  const compute = () => {
    const s = STYLES.find((x) => x.key === state.style) || STYLES[3];
    const weightKg = state.unit === 'metric' ? state.weight : lbToKg(state.weightLb);
    const hours = Math.max(1, Math.min(600, state.duration)) / 60;
    const w = Math.max(20, Math.min(250, weightKg));
    const calories = s.met * w * hours;
    const perMin = (calories / Math.max(1, state.duration)).toFixed(1);

    big.textContent = Math.round(calories) + ' kcal';
    rate.textContent = '≈ ' + perMin + ' kcal per minute  ·  ' + s.met + ' MET × ' + w.toFixed(1) + ' kg × ' + hours.toFixed(2) + ' h';
    styleInfo.textContent = s.name + ' — ' + s.note + '.';
  };

  const setUnit = (unit) => {
    state.unit = unit;
    metricBtn.style.cssText = unit === 'metric' ? btnActiveStyle : btnStyle;
    impBtn.style.cssText = unit === 'imperial' ? btnActiveStyle : btnStyle;
    weightInp.placeholder = unit === 'metric' ? 'Weight (kg)' : 'Weight (lb)';
    if (unit === 'metric') weightInp.value = String(state.weight);
    else weightInp.value = String(state.weightLb);
    save(); compute();
  };

  metricBtn.addEventListener('click', () => setUnit('metric'));
  impBtn.addEventListener('click', () => setUnit('imperial'));

  const readNum = (el_) => { const n = Number(el_.value); return Number.isFinite(n) && n > 0 ? n : null; };

  styleSel.addEventListener('change', () => { state.style = styleSel.value; save(); compute(); });

  weightInp.addEventListener('input', () => {
    const n = readNum(weightInp);
    if (n === null) return;
    if (state.unit === 'metric') state.weight = n; else state.weightLb = n;
    save(); compute();
  });

  durInp.addEventListener('input', () => {
    const n = readNum(durInp);
    if (n === null) return;
    state.duration = n;
    save(); compute();
  });

  copyBtn.addEventListener('click', () => {
    const s = STYLES.find((x) => x.key === state.style) || STYLES[3];
    const weightKg = state.unit === 'metric' ? state.weight : lbToKg(state.weightLb);
    const calories = s.met * weightKg * (state.duration / 60);
    const url = new URL(window.location.href);
    url.searchParams.set('tool', 'yoga-calorie-burn-calculator');
    url.searchParams.set('unit', state.unit);
    url.searchParams.set('weight', String(state.unit === 'metric' ? state.weight : state.weightLb));
    url.searchParams.set('duration', String(state.duration));
    url.searchParams.set('style', state.style);
    navigator.clipboard.writeText(url.toString()).then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => { copyBtn.textContent = old; }, 1200);
    });
  });

  compute();
}
