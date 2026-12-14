/**
 * Body Surface Area (BSA) Calculator — 100% client-side.
 * Multiple established formulas: Mosteller (standard), DuBois & DuBois,
 * Haycock (children / obese), Gehan & George, Boyd. Metric + imperial units.
 * No uploads, no signup, no ads, no dynamic code execution.
 */

const STORAGE_KEY = 'toolsmaya_bsa_v1';
const DEFAULTS = {
  unit: 'metric',
  gender: 'male',
  heightCm: 175,
  weightKg: 70,
  heightIn: 69,
  weightLb: 154,
  formula: 'mosteller',
};

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;';
const btnStyle = 'width:100%;padding:10px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnActiveStyle = btnStyle + ';background:var(--primary);color:#fff;border-color:var(--primary);';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function cmToIn(cm) { return cm / 2.54; }
function kgToLb(kg) { return kg * 2.20462262185; }
function inToCm(in_) { return in_ * 2.54; }
function lbToKg(lb) { return lb / 2.20462262185; }

function bsaMosteller(hCm, wKg) { return Math.sqrt(hCm * wKg / 3600); }
function bsaDuBois(hCm, wKg) { return 0.007184 * Math.pow(hCm, 0.725) * Math.pow(wKg, 0.425); }
function bsaHaycock(hCm, wKg) { return 0.024265 * Math.pow(hCm, 0.3964) * Math.pow(wKg, 0.5378); }
function bsaGehanGeorge(hCm, wKg) { return 0.0235 * Math.pow(hCm, 0.42246) * Math.pow(wKg, 0.51456); }
function bsaBoyd(hCm, wKg) {
  return 0.0003207 * Math.pow(hCm, 0.3) * Math.pow(wKg, 0.7285 - 0.0188 * Math.log10(wKg));
}

const FORMULAS = [
  { key: 'mosteller', name: 'Mosteller', fn: bsaMosteller, note: 'Most common; standard for adult dosing' },
  { key: 'dubois', name: 'DuBois & DuBois', fn: bsaDuBois, note: 'Classic formula, widely referenced' },
  { key: 'haycock', name: 'Haycock', fn: bsaHaycock, note: 'Often better for children and obese adults' },
  { key: 'gehan-george', name: 'Gehan & George', fn: bsaGehanGeorge, note: 'Validated across body sizes' },
  { key: 'boyd', name: 'Boyd', fn: bsaBoyd, note: 'Includes weight-based exponent adjustment' },
];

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

  const wrap = el('div', 'bsa-wrap');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  // ---------- Input panel ----------
  const topPanel = el('div');
  topPanel.style.cssText = panelStyle;

  const unitGroup = el('div');
  unitGroup.style.cssText = 'display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;';
  const unitLabel = el('label'); unitLabel.textContent = 'Units'; unitLabel.style.cssText = labelStyle;
  unitGroup.appendChild(unitLabel);

  const metricBtn = el('button', 'bsa-unit-metric');
  metricBtn.textContent = 'Metric (cm, kg)';
  const impBtn = el('button', 'bsa-unit-imp');
  impBtn.textContent = 'Imperial (in, lb)';
  [metricBtn, impBtn].forEach((b) => { b.style.cssText = btnStyle; unitGroup.appendChild(b); });
  if (state.unit === 'metric') metricBtn.style.cssText = btnActiveStyle; else impBtn.style.cssText = btnActiveStyle;

  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';

  const addField = (labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    grid.appendChild(box);
  };

  const genderSel = el('select', 'bsa-gender');
  genderSel.style.cssText = inputStyle;
  [['male', 'Male'], ['female', 'Female']].forEach(([v, t]) => {
    const o = el('option'); o.value = v; o.textContent = t;
    genderSel.appendChild(o);
  });
  genderSel.value = state.gender;

  const heightInp = el('input', 'bsa-height');
  heightInp.type = 'number'; heightInp.step = '0.1'; heightInp.min = '30'; heightInp.max = '300';
  heightInp.value = state.unit === 'metric' ? String(state.heightCm) : String(state.heightIn);
  heightInp.placeholder = state.unit === 'metric' ? 'Height (cm)' : 'Height (in)';
  heightInp.style.cssText = inputStyle;

  const weightInp = el('input', 'bsa-weight');
  weightInp.type = 'number'; weightInp.step = '0.1'; weightInp.min = '5'; weightInp.max = '500';
  weightInp.value = state.unit === 'metric' ? String(state.weightKg) : String(state.weightLb);
  weightInp.placeholder = state.unit === 'metric' ? 'Weight (kg)' : 'Weight (lb)';
  weightInp.style.cssText = inputStyle;

  addField('Gender', genderSel);
  addField(state.unit === 'metric' ? 'Height (cm)' : 'Height (in)', heightInp);
  addField(state.unit === 'metric' ? 'Weight (kg)' : 'Weight (lb)', weightInp);

  topPanel.appendChild(unitGroup);
  topPanel.appendChild(grid);
  wrap.appendChild(topPanel);

  // ---------- Formula picker ----------
  const formulaBar = el('div');
  formulaBar.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;';
  const formulaLabel = el('label'); formulaLabel.textContent = 'Formula'; formulaLabel.style.cssText = 'font-size:0.74rem;color:var(--muted);flex-shrink:0;margin-right:8px;white-space:nowrap;';
  formulaBar.appendChild(formulaLabel);
  const formulaBtns = {};
  FORMULAS.forEach((f) => {
    const b = el('button', 'bsa-formula-' + f.key);
    b.textContent = f.name;
    b.style.cssText = btnStyle + ';white-space:nowrap;flex-shrink:0;';
    if (state.formula === f.key) b.style.cssText = btnActiveStyle + ';white-space:nowrap;flex-shrink:0;';
    formulaBtns[f.key] = b;
    formulaBar.appendChild(b);
  });
  wrap.appendChild(formulaBar);

  // ---------- Results panel ----------
  const resPanel = el('div');
  resPanel.style.cssText = panelStyle;

  const resGrid = el('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';

  const resultCards = {};
  FORMULAS.forEach((f) => {
    const c = el('div');
    c.style.cssText = 'padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--bg);';
    const t = el('div'); t.textContent = f.name; t.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-bottom:6px;';
    const v = el('div', 'bsa-val-' + f.key); v.style.cssText = 'font-size:1.5rem;font-weight:800;color:var(--text);';
    const note = el('div'); note.textContent = f.note; note.style.cssText = 'font-size:0.68rem;color:var(--muted);margin-top:4px;line-height:1.3;';
    const cp = el('button', 'bsa-copy-' + f.key);
    cp.textContent = 'Copy';
    cp.style.cssText = 'margin-top:8px;padding:6px 10px;border-radius:6px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.72rem;cursor:pointer;';
    c.appendChild(t); c.appendChild(v); c.appendChild(note); c.appendChild(cp);
    resGrid.appendChild(c);
    resultCards[f.key] = { val: v, note, cp };
  });

  // Primary headline + context
  const head = el('div');
  head.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid var(--border);';
  const headLabel = el('div'); headLabel.textContent = 'Primary result (Mosteller)'; headLabel.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:4px;';
  const headVal = el('div', 'bsa-headval'); headVal.style.cssText = 'font-size:2rem;font-weight:900;color:var(--text);margin-bottom:4px;';
  const bmiVal = el('div', 'bsa-bmi'); bmiVal.style.cssText = 'font-size:1rem;color:var(--muted);margin-bottom:4px;';
  const ctx = el('div'); ctx.textContent = 'Body surface area is used mainly for medication dosing and clinical estimates. Verify with a clinician before any medical use.'; ctx.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-top:6px;line-height:1.4;';
  head.appendChild(headLabel); head.appendChild(headVal); head.appendChild(bmiVal); head.appendChild(ctx);
  resPanel.appendChild(resGrid);
  resPanel.appendChild(head);

  wrap.appendChild(resPanel);
  container.appendChild(wrap);

  // ---------- Render ----------
  const fmtM2 = (x) => x.toFixed(2) + ' m²';
  const fmtKg = (x) => x.toFixed(1) + ' kg (' + (x * 2.20462262185).toFixed(0) + ' lb)';
  const fmtCm = (x) => x.toFixed(1) + ' cm (' + (x / 2.54).toFixed(0) + ' in)';

  const compute = () => {
    const hCm = state.unit === 'metric' ? state.heightCm : inToCm(state.heightIn);
    const wKg = state.unit === 'metric' ? state.weightKg : lbToKg(state.weightLb);
    const h = Math.max(30, Math.min(300, hCm));
    const w = Math.max(5, Math.min(500, wKg));
    const m = h / 100;
    const bmi = w / (m * m);

    FORMULAS.forEach((f) => {
      const v = f.fn(h, w);
      resultCards[f.key].val.textContent = fmtM2(v);
    });
    headVal.textContent = fmtM2(bsaMosteller(h, w));
    bmiVal.textContent = 'BMI: ' + bmi.toFixed(1) + '  ·  ' + fmtKg(w) + ' · ' + fmtCm(h);
  };

  const setUnit = (unit) => {
    state.unit = unit;
    metricBtn.style.cssText = unit === 'metric' ? btnActiveStyle : btnStyle;
    impBtn.style.cssText = unit === 'imperial' ? btnActiveStyle : btnStyle;
    heightInp.placeholder = unit === 'metric' ? 'Height (cm)' : 'Height (in)';
    weightInp.placeholder = unit === 'metric' ? 'Weight (kg)' : 'Weight (lb)';
    if (unit === 'metric') {
      heightInp.value = String(state.heightCm);
      weightInp.value = String(state.weightKg);
    } else {
      heightInp.value = String(state.heightIn);
      weightInp.value = String(state.weightLb);
    }
    save();
    compute();
  };

  metricBtn.addEventListener('click', () => setUnit('metric'));
  impBtn.addEventListener('click', () => setUnit('imperial'));

  genderSel.addEventListener('change', () => { state.gender = genderSel.value; save(); compute(); });

  heightInp.addEventListener('input', () => {
    const n = Number(heightInp.value);
    if (!Number.isFinite(n) || n <= 0) return;
    if (state.unit === 'metric') state.heightCm = n; else state.heightIn = n;
    save(); compute();
  });
  weightInp.addEventListener('input', () => {
    const n = Number(weightInp.value);
    if (!Number.isFinite(n) || n <= 0) return;
    if (state.unit === 'metric') state.weightKg = n; else state.weightLb = n;
    save(); compute();
  });

  Object.keys(formulaBtns).forEach((key) => {
    formulaBtns[key].addEventListener('click', () => {
      state.formula = key;
      Object.keys(formulaBtns).forEach((k) => {
        formulaBtns[k].style.cssText = k === key ? btnActiveStyle + ';white-space:nowrap;flex-shrink:0;' : btnStyle + ';white-space:nowrap;flex-shrink:0;';
      });
      save(); compute();
    });
    resultCards[key].cp.addEventListener('click', () => {
      const text = resultCards[key].val.textContent;
      navigator.clipboard.writeText(text).then(() => {
        const old = resultCards[key].cp.textContent;
        resultCards[key].cp.textContent = 'Copied ✓';
        setTimeout(() => { resultCards[key].cp.textContent = old; }, 1200);
      });
    });
  });

  compute();
}
