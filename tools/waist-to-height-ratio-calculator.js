/**
 * Waist-to-Height Ratio (WHtR) Health Calculator — 100% client-side.
 * WHtR = waist circumference / height (same units). A simple, evidence-based
 * screening metric for abdominal fat and cardiometabolic risk. Keep waist under
 * half your height (WHtR < 0.5) for lower risk. No uploads, no sign-up, no ads,
 * no dynamic code execution, no innerHTML.
 */

const STORAGE_KEY = 'toolsmaya_whtr_v1';
const DEFAULTS = {
  unit: 'metric',   // metric | imperial
  gender: 'male',   // male | female | other
  age: 30,
  waist: 82,        // cm
  height: 175,      // cm
  waistIn: 32,      // inches
  heightIn: 69,     // inches
};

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

function cmToIn(cm) { return cm / 2.54; }
function inToCm(in_) { return in_ * 2.54; }

// WHtR risk bands: ratio -> { label, color, note }
function whtrBand(r) {
  if (r < 0.40) return { label: 'Very low', color: '#10b981', note: 'Below the typical healthy range — check if this is realistic for your build.' };
  if (r < 0.50) return { label: 'Healthy', color: '#10b981', note: 'Waist is under half your height — lower cardiometabolic risk.' };
  if (r < 0.60) return { label: 'Increased risk', color: '#f59e0b', note: 'Waist is approaching half your height — consider diet and activity changes.' };
  return { label: 'Higher risk', color: '#ef4444', note: 'Waist is over half your height — higher abdominal-fat risk; speak with a clinician.' };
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

  const wrap = el('div', 'whtr-wrap');
  wrap.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;';

  // ---------- Header + unit toggle ----------
  const head = el('div');
  head.style.cssText = panelStyle;
  const hRow = el('div');
  hRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;';
  const h3 = el('h3'); h3.textContent = 'Your Measurements'; h3.style.cssText = 'margin:0;font-size:1.05rem;';
  const unitGroup = el('div');
  unitGroup.style.cssText = 'display:flex;gap:6px;';
  const metricBtn = el('button'); metricBtn.textContent = 'Metric (cm)';
  const impBtn = el('button'); impBtn.textContent = 'Imperial (in)';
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

  const genderSel = el('select'); genderSel.style.cssText = selectStyle;
  [['male','Male'],['female','Female'],['other','Prefer not to say']].forEach(([v,t]) => {
    const o = el('option'); o.value = v; o.textContent = t; genderSel.appendChild(o);
  });
  genderSel.value = state.gender;

  const waistInp = el('input'); waistInp.type = 'number'; waistInp.step = '0.1'; waistInp.min = '10'; waistInp.max = '300';
  waistInp.value = state.unit === 'metric' ? String(state.waist) : String(state.waistIn);
  waistInp.placeholder = state.unit === 'metric' ? 'Waist (cm)' : 'Waist (in)';
  waistInp.style.cssText = inputStyle;

  const heightInp = el('input'); heightInp.type = 'number'; heightInp.step = '0.1'; heightInp.min = '30'; heightInp.max = '300';
  heightInp.value = state.unit === 'metric' ? String(state.height) : String(state.heightIn);
  heightInp.placeholder = state.unit === 'metric' ? 'Height (cm)' : 'Height (in)';
  heightInp.style.cssText = inputStyle;

  const ageInp = el('input'); ageInp.type = 'number'; ageInp.step = '1'; ageInp.min = '2'; ageInp.max = '120';
  ageInp.value = String(state.age); ageInp.placeholder = 'Age'; ageInp.style.cssText = inputStyle;

  addField('Gender', genderSel);
  addField(state.unit === 'metric' ? 'Waist (cm)' : 'Waist (in)', waistInp);
  addField(state.unit === 'metric' ? 'Height (cm)' : 'Height (in)', heightInp);
  addField('Age (years)', ageInp);

  head.appendChild(grid);
  wrap.appendChild(head);

  // ---------- Result panel ----------
  const resPanel = el('div'); resPanel.style.cssText = panelStyle;
  const resLabel = el('div'); resLabel.textContent = 'Waist-to-Height Ratio'; resLabel.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:8px;';
  const big = el('div'); big.className = 'whtr-big'; big.style.cssText = 'font-size:3rem;font-weight:900;color:var(--text);line-height:1;';
  const bandBadge = el('div'); bandBadge.className = 'whtr-band'; bandBadge.style.cssText = 'display:inline-block;padding:6px 12px;border-radius:999px;font-size:0.82rem;font-weight:700;color:#fff;margin-bottom:10px;';
  const barWrap = el('div'); barWrap.style.cssText = 'height:8px;background:var(--border);border-radius:4px;overflow:hidden;margin:12px 0;';
  const barFill = el('div'); barFill.style.cssText = 'height:100%;width:0%;transition:width 0.5s ease,background-color 0.3s ease;';
  barWrap.appendChild(barFill);
  const target = el('div'); target.className = 'whtr-target'; target.style.cssText = 'font-size:0.82rem;color:var(--muted);';
  const note = el('div'); note.className = 'whtr-note'; note.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;line-height:1.4;';
  const copyBtn = el('button'); copyBtn.textContent = 'Copy result link';
  copyBtn.style.cssText = 'margin-top:10px;padding:8px 12px;border-radius:6px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.75rem;cursor:pointer;';

  resPanel.appendChild(resLabel); resPanel.appendChild(big); resPanel.appendChild(bandBadge);
  resPanel.appendChild(barWrap); resPanel.appendChild(target); resPanel.appendChild(note); resPanel.appendChild(copyBtn);
  wrap.appendChild(resPanel);

  // ---------- Guidance ----------
  const guide = el('div'); guide.style.cssText = panelStyle;
  const gHead = el('div'); gHead.textContent = 'How to measure'; gHead.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-bottom:8px;font-weight:700;';
  const gText = el('div'); gText.style.cssText = 'font-size:0.8rem;color:var(--muted);line-height:1.5;';
  gText.textContent = 'Measure waist at the top of your hip bone (usually level with your belly button), breathing out normally. Measure height without shoes. WHtR works for adults; children and teens use separate growth charts. Not a medical diagnosis — verify with a clinician.';
  guide.appendChild(gHead); guide.appendChild(gText);
  wrap.appendChild(guide);

  const disclaimer = el('div'); disclaimer.textContent = 'For informational purposes only. Not medical advice.';
  disclaimer.style.cssText = 'font-size:0.68rem;color:var(--muted);text-align:center;margin-top:6px;';
  wrap.appendChild(disclaimer);

  container.appendChild(wrap);

  // ---------- Compute ----------
  const compute = () => {
    const waist = state.unit === 'metric' ? state.waist : inToCm(state.waistIn);
    const height = state.unit === 'metric' ? state.height : inToCm(state.heightIn);
    const h = Math.max(30, Math.min(300, height));
    const w = Math.max(10, Math.min(300, waist));
    const ratio = w / h;
    const b = whtrBand(ratio);

    big.textContent = ratio.toFixed(2);
    bandBadge.textContent = b.label;
    bandBadge.style.backgroundColor = b.color;
    barFill.style.width = Math.min(100, Math.max(0, ratio * 100)) + '%';
    barFill.style.backgroundColor = b.color;
    const targetWaist = h * 0.5;
    target.textContent = 'Healthy target waist: ' + targetWaist.toFixed(1) + (state.unit === 'metric' ? ' cm' : ' in') + '  (keep your waist under half your height)';
    note.textContent = b.note + '  Ratio: ' + ratio.toFixed(3);
  };

  const setUnit = (unit) => {
    state.unit = unit;
    metricBtn.style.cssText = unit === 'metric' ? btnActiveStyle : btnStyle;
    impBtn.style.cssText = unit === 'imperial' ? btnActiveStyle : btnStyle;
    waistInp.placeholder = unit === 'metric' ? 'Waist (cm)' : 'Waist (in)';
    heightInp.placeholder = unit === 'metric' ? 'Height (cm)' : 'Height (in)';
    if (unit === 'metric') {
      waistInp.value = String(state.waist);
      heightInp.value = String(state.height);
    } else {
      waistInp.value = String(state.waistIn);
      heightInp.value = String(state.heightIn);
    }
    save(); compute();
  };

  metricBtn.addEventListener('click', () => setUnitWired('metric'));
  impBtn.addEventListener('click', () => setUnitWired('imperial'));

  const readNum = (el_) => { const n = Number(el_.value); return Number.isFinite(n) && n > 0 ? n : null; };

  const onInput = (inp, key, isMetric) => {
    inp.addEventListener('input', () => {
      const n = readNum(inp);
      if (n === null) return;
      if (isMetric) {
        if (key === 'waist') state.waist = n; else state.height = n;
      } else {
        if (key === 'waist') state.waistIn = n; else state.heightIn = n;
      }
      save(); compute();
    });
  };

  genderSel.addEventListener('change', () => { state.gender = genderSel.value; save(); compute(); });
  ageInp.addEventListener('input', () => { const n = readNum(ageInp); if (n === null) return; state.age = n; save(); compute(); });

  onInput(waistInp, 'waist', state.unit === 'metric');
  onInput(heightInp, 'height', state.unit === 'metric');

  // Re-wire unit toggle inputs so placeholders/values swap correctly
  const setUnitWired = (unit) => {
    setUnit(unit);
    onInput(waistInp, 'waist', unit === 'metric');
    onInput(heightInp, 'height', unit === 'metric');
  };

  copyBtn.addEventListener('click', () => {
    const ratio = (state.unit === 'metric' ? state.waist : inToCm(state.waistIn)) / (state.unit === 'metric' ? state.height : inToCm(state.heightIn));
    const url = new URL(window.location.href);
    url.searchParams.set('tool', 'waist-to-height-ratio-calculator');
    url.searchParams.set('unit', state.unit);
    url.searchParams.set('waist', String(state.unit === 'metric' ? state.waist : state.waistIn));
    url.searchParams.set('height', String(state.unit === 'metric' ? state.height : state.heightIn));
    url.searchParams.set('age', String(state.age));
    url.searchParams.set('gender', state.gender);
    navigator.clipboard.writeText(url.toString()).then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => { copyBtn.textContent = old; }, 1200);
    });
  });

  compute();
}
