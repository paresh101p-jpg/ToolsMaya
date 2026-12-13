/**
 * One Rep Max (1RM) Calculator — Epley, Brzycki, Lombardi, Mayhew, O'Conner.
 * 100% client-side, no sign-up, no ads, no eval/innerHTML.
 */

const STORAGE_KEY = 'toolsmaya_one_rep_max_v1';

const DEFAULTS = {
  unit: 'kg',
  formula: 'epley',
  weight: 100,
  reps: 5,
  lift: 'bench'
};

const FORMULAS = [
  ['epley', 'Epley'],
  ['brzycki', 'Brzycki'],
  ['lombardi', 'Lombardi'],
  ['mayhew', 'Mayhew'],
  ["o'conner", "O'Conner"]
];

const LIFTS = [
  ['bench', 'Bench Press'],
  ['squat', 'Squat'],
  ['deadlift', 'Deadlift'],
  ['overhead', 'Overhead Press'],
  ['row', 'Barbell Row'],
  ['custom', 'Custom Lift']
];

const WORKING_SETS = [60, 65, 70, 75, 80, 85, 90, 95];

const REPS_TABLE = [1, 2, 3, 4, 5, 6, 8, 10, 12];

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;';
const btnStyle = 'padding:9px 13px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function num(v, fb) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fb;
}

function int(v, fb) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 1 ? Math.round(n) : fb;
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }
  return { ...DEFAULTS };
}

function kgToLb(kg) { return kg * 2.20462262185; }
function lbToKg(lb) { return lb / 2.20462262185; }

function oneRepMax(weightKg, reps, formula) {
  const r = reps;
  if (r === 1) return weightKg;
  switch (formula) {
    case 'epley':      return weightKg * (1 + r / 30);
    case 'brzycki':    return weightKg * (36 / (37 - r));
    case 'lombardi':   return weightKg * Math.pow(r, 0.10);
    case 'mayhew':     return (100 * weightKg) / (52.2 + (41.9 * Math.exp(-0.055 * r)));
    case "o'conner":   return weightKg * (1 + r / 40);
    default:           return weightKg * (1 + r / 30);
  }
}

export function mount(container) {
  container.textContent = '';
  const state = loadState();
  const save = () => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };

  const wrap = el('div', 'orm-wrap');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  // Top control panel
  const topPanel = el('div');
  topPanel.style.cssText = panelStyle;

  const controls = el('div');
  controls.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px;';

  const unitSel = el('select', 'orm-unit');
  unitSel.style.cssText = inputStyle;
  [['kg', 'Metric (kg)'], ['lb', 'Imperial (lb)']].forEach(([val, txt]) => {
    const o = el('option'); o.value = val; o.textContent = txt;
    unitSel.appendChild(o);
  });
  unitSel.value = state.unit;

  const formulaSel = el('select', 'orm-formula');
  formulaSel.style.cssText = inputStyle;
  FORMULAS.forEach(([val, txt]) => {
    const o = el('option'); o.value = val; o.textContent = txt;
    formulaSel.appendChild(o);
  });
  formulaSel.value = state.formula;

  const liftSel = el('select', 'orm-lift');
  liftSel.style.cssText = inputStyle;
  LIFTS.forEach(([val, txt]) => {
    const o = el('option'); o.value = val; o.textContent = txt;
    liftSel.appendChild(o);
  });
  liftSel.value = state.lift;

  const weightInp = el('input', 'orm-weight');
  weightInp.type = 'number'; weightInp.step = '0.1'; weightInp.min = '1';
  weightInp.value = String(state.weight);
  weightInp.style.cssText = inputStyle;

  const repsInp = el('input', 'orm-reps');
  repsInp.type = 'number'; repsInp.min = '1'; repsInp.max = '100';
  repsInp.value = String(state.reps);
  repsInp.style.cssText = inputStyle;

  const addField = (parent, labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    parent.appendChild(box);
  };

  addField(controls, 'Unit', unitSel);
  addField(controls, 'Formula', formulaSel);
  addField(controls, 'Lift', liftSel);
  addField(controls, 'Weight', weightInp);
  addField(controls, 'Reps', repsInp);

  const resetBtn = el('button', 'orm-reset');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset Defaults';
  resetBtn.style.cssText = btnStyle + 'margin-top:12px;';
  topPanel.appendChild(controls);
  topPanel.appendChild(resetBtn);
  wrap.appendChild(topPanel);

  // Result panel
  const resPanel = el('div');
  resPanel.style.cssText = panelStyle;

  const maxVal = el('div', 'orm-max');
  maxVal.style.cssText = 'font-size:2rem;font-weight:900;color:var(--text);line-height:1.1;';

  const unitLine = el('div');
  unitLine.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:10px;';

  const allFormulasPanel = el('div');
  allFormulasPanel.style.cssText = 'margin-top:10px;';
  const allTitle = el('div');
  allTitle.textContent = 'Compare all formulas';
  allTitle.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:6px;';
  const allGrid = el('div');
  allGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;';
  const formulaCells = {};
  FORMULAS.forEach(([key]) => {
    const c = el('div');
    c.style.cssText = 'padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--bg);min-width:0;';
    const t = el('div'); t.textContent = key.charAt(0).toUpperCase() + key.slice(1).replace(/^\'/, '');
    t.style.cssText = 'font-size:0.68rem;color:var(--muted);margin-bottom:3px;';
    const v = el('div'); v.style.cssText = 'font-size:0.95rem;font-weight:800;color:var(--text);';
    c.appendChild(t); c.appendChild(v);
    allGrid.appendChild(c);
    formulaCells[key] = v;
  });
  allFormulasPanel.appendChild(allTitle);
  allFormulasPanel.appendChild(allGrid);

  resPanel.appendChild(maxVal);
  resPanel.appendChild(unitLine);
  resPanel.appendChild(allFormulasPanel);
  wrap.appendChild(resPanel);

  // Rep-to-max reference table
  const tablePanel = el('div');
  tablePanel.style.cssText = panelStyle;
  const tableTitle = el('div');
  tableTitle.textContent = 'Rep-to-max reference';
  tableTitle.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:8px;';
  const tableWrap = el('div');
  tableWrap.style.cssText = 'overflow:auto;';
  const table = el('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.82rem;';
  const thead = el('thead');
  const trow = el('tr');
  const thReps = el('th'); thReps.textContent = 'Reps'; thReps.style.cssText = 'text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.7rem;';
  trow.appendChild(thReps);
  REPS_TABLE.forEach(r => {
    const th = el('th'); th.textContent = r; th.style.cssText = 'text-align:right;padding:6px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.7rem;';
    trow.appendChild(th);
  });
  thead.appendChild(trow);
  table.appendChild(thead);
  const tbody = el('tbody');
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  tablePanel.appendChild(tableTitle);
  tablePanel.appendChild(tableWrap);
  wrap.appendChild(tablePanel);

  // Working sets
  const setsPanel = el('div');
  setsPanel.style.cssText = panelStyle;
  const setsTitle = el('div');
  setsTitle.textContent = 'Working sets (% of 1RM)';
  setsTitle.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:8px;';
  const setsGrid = el('div');
  setsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;';
  const setCells = {};
  WORKING_SETS.forEach(pct => {
    const c = el('div');
    c.style.cssText = 'padding:9px;border:1px solid var(--border);border-radius:8px;background:var(--bg);min-width:0;';
    const t = el('div'); t.textContent = pct + '%'; t.style.cssText = 'font-size:0.68rem;color:var(--muted);margin-bottom:3px;';
    const v = el('div'); v.style.cssText = 'font-size:0.9rem;font-weight:800;color:var(--text);';
    c.appendChild(t); c.appendChild(v);
    setsGrid.appendChild(c);
    setCells[pct] = v;
  });
  setsPanel.appendChild(setsTitle);
  setsPanel.appendChild(setsGrid);
  wrap.appendChild(setsPanel);

  container.appendChild(wrap);

  function weightDisplayKg() {
    return state.unit === 'kg' ? state.weight : lbToKg(state.weight);
  }
  function weightDisplayLb() {
    return state.unit === 'lb' ? state.weight : kgToLb(state.weight);
  }
  function fmtKg(v) { return v.toFixed(1) + ' kg'; }
  function fmtLb(v) { return v.toFixed(1) + ' lb'; }

  function render() {
    const wKg = weightDisplayKg();
    const reps = int(repsInp.value, state.reps);
    const maxKg = oneRepMax(wKg, reps, state.formula);
    const unitLabel = state.unit === 'kg' ? 'kg' : 'lb';
    const factor = state.unit === 'kg' ? 1 : 2.20462262185;

    maxVal.textContent = (maxKg * factor).toFixed(1) + ' ' + unitLabel;
    unitLine.textContent = 'Estimated 1RM for ' + (LIFTS.find(l => l[0] === state.lift) || ['', 'Lift'])[1] + ' — ' + state.weight + ' ' + unitLabel + ' for ' + reps + ' reps';

    FORMULAS.forEach(([key]) => {
      const m = oneRepMax(wKg, reps, key);
      formulaCells[key].textContent = (m * factor).toFixed(1) + ' ' + unitLabel;
    });

    // Rep table body
    tbody.textContent = '';
    REPS_TABLE.forEach(r => {
      const tr = el('tr');
      const tdReps = el('td'); tdReps.textContent = r; tdReps.style.cssText = 'padding:5px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-size:0.75rem;';
      tr.appendChild(tdReps);
      const m = oneRepMax(wKg, r, state.formula);
      const tdVal = el('td'); tdVal.textContent = (m * factor).toFixed(1) + ' ' + unitLabel; tdVal.style.cssText = 'padding:5px 8px;border-bottom:1px solid var(--border-outer);text-align:right;color:var(--text);font-size:0.8rem;';
      tr.appendChild(tdVal);
      tbody.appendChild(tr);
    });

    WORKING_SETS.forEach(pct => {
      const m = maxKg * (pct / 100);
      setCells[pct].textContent = (m * factor).toFixed(1) + ' ' + unitLabel;
    });
  }

  unitSel.addEventListener('change', () => {
    // Convert stored weight so the number stays meaningful across units
    if (state.unit === 'kg') {
      state.weight = kgToLb(state.weight);
    } else {
      state.weight = lbToKg(state.weight);
    }
    state.unit = unitSel.value;
    weightInp.value = String(state.unit === 'kg' ? weightDisplayKg() : weightDisplayLb());
    save();
    render();
  });
  formulaSel.addEventListener('change', () => {
    state.formula = formulaSel.value;
    save();
    render();
  });
  liftSel.addEventListener('change', () => {
    state.lift = liftSel.value;
    save();
    render();
  });
  weightInp.addEventListener('input', () => {
    state.weight = num(weightInp.value, state.weight);
    save();
    render();
  });
  repsInp.addEventListener('input', () => {
    state.reps = int(repsInp.value, 5);
    save();
    render();
  });
  resetBtn.addEventListener('click', () => {
    Object.assign(state, DEFAULTS);
    unitSel.value = state.unit;
    formulaSel.value = state.formula;
    liftSel.value = state.lift;
    weightInp.value = String(state.weight);
    repsInp.value = String(state.reps);
    save();
    render();
  });

  render();
}
