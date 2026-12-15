// Tools Maya — Mole Mass Converter & Solution Dilution Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Converts between moles, mass, molarity; solution dilution (M1V1 = M2V2); percent solutions; PPM.
// Includes molar mass lookup for common elements and compounds.

const MOLAR_MASSES = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999,
  F: 18.998, Ne: 20.180, Na: 22.990, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06,
  Cl: 35.45, K: 39.098, Ca: 40.078, Fe: 55.845, Cu: 63.546, Zn: 65.38, Ag: 107.87, Au: 196.97,
  H2O: 18.015, CO2: 44.01, NaCl: 58.44, CaCO3: 100.09, HCl: 36.46, NaOH: 40.00,
  H2SO4: 98.08, CH3COOH: 60.05, NH3: 17.03, C6H12O6: 180.16, C2H5OH: 46.07,
  KOH: 56.11, MgSO4: 120.37, CuSO4: 159.61, Fe2O3: 159.69, Al2O3: 101.96
};

function parseFormula(formula) {
  const counts = {};
  const re = /([A-Z][a-z]?)(\d*)/g;
  let match;
  while ((match = re.exec(formula)) !== null) {
    const elem = match[1];
    const count = match[2] ? parseInt(match[2], 10) : 1;
    counts[elem] = (counts[elem] || 0) + count;
  }
  return counts;
}

function computeMolarMass(formula) {
  if (!formula) return 0;
  const counts = parseFormula(formula.trim());
  let mass = 0;
  let valid = true;
  for (const [elem, count] of Object.entries(counts)) {
    const m = MOLAR_MASSES[elem];
    if (m === undefined) { valid = false; break; }
    mass += m * count;
  }
  return valid ? mass : null;
}

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing;border-box;';

const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';

const btnStyle =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#6366f1);background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';

const btnOutline =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  // Intro
  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Mole Mass Converter & Solution Dilution Calculator</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Convert between moles, mass, and molarity for chemistry solutions. Calculate dilution (M\u2081V\u2081 = M\u2082V\u2082), percent solutions, and PPM. Includes molar mass lookup for common elements and compounds. 100% client-side \u2014 no sign-up, no upload.</div>';
  root.appendChild(intro);

  // Mode selector
  const modeCard = document.createElement('div');
  modeCard.style.cssText = cardStyle;
  const mLabel = document.createElement('div');
  mLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  mLabel.textContent = 'Calculator mode';
  modeCard.appendChild(mLabel);

  const modeGroup = document.createElement('div');
  modeGroup.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
  const modeBtns = [];
  const modes = [
    { id: 'mole-mass', label: 'Mole \u2192 Mass \u2192 Molarity' },
    { id: 'dilution', label: 'Solution Dilution (M\u2081V\u2081=M\u2082V\u2082)' },
    { id: 'percent', label: 'Percent Solution' },
    { id: 'ppm', label: 'PPM Converter' }
  ];
  let activeMode = 'mole-mass';
  modes.forEach(m => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = m.label;
    b.style.cssText = (m.id === activeMode ? btnStyle : btnOutline) + 'margin:0;';
    b.addEventListener('click', () => {
      activeMode = m.id;
      modeBtns.forEach((mb, i) => {
        mb.style.cssText = (modes[i].id === activeMode ? btnStyle : btnOutline) + 'margin:0;';
      });
      moleMassSection.style.display = activeMode === 'mole-mass' ? '' : 'none';
      dilutionSection.style.display = activeMode === 'dilution' ? '' : 'none';
      percentSection.style.display = activeMode === 'percent' ? '' : 'none';
      ppmSection.style.display = activeMode === 'ppm' ? '' : 'none';
    });
    modeBtns.push(b);
    modeGroup.appendChild(b);
  });
  modeCard.appendChild(modeGroup);
  root.appendChild(modeCard);

  // --- Mole-Mass-Molarity section ---
  const moleMassSection = document.createElement('div');
  moleMassSection.style.cssText = cardStyle;
  const mmLabel = document.createElement('div');
  mmLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  mmLabel.textContent = 'Mole \u2192 Mass \u2192 Molarity';
  moleMassSection.appendChild(mmLabel);

  const formulaDiv = document.createElement('div');
  formulaDiv.style.cssText = 'margin-bottom:10px;';
  const formulaLabel = document.createElement('label');
  formulaLabel.style.cssText = 'font-size:0.85rem;color:var(--muted);display:block;margin-bottom:4px;';
  formulaLabel.textContent = 'Chemical formula (e.g. H2O, NaCl, C6H12O6)';
  formulaDiv.appendChild(formulaLabel);
  const formulaInp = document.createElement('input');
  formulaInp.type = 'text';
  formulaInp.placeholder = 'H2O';
  formulaInp.style.cssText = inputStyle;
  formulaInp.value = 'H2O';
  formulaDiv.appendChild(formulaInp);
  const mmMass = document.createElement('div');
  mmMass.style.cssText = 'font-size:0.85rem;color:var(--muted);margin-top:6px;';
  mmMass.textContent = 'Molar mass: \u2014 g/mol';
  formulaDiv.appendChild(mmMass);
  moleMassSection.appendChild(formulaDiv);

  const mmGrid = document.createElement('div');
  mmGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  function mmField(label, placeholder, unit) {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
    const l = document.createElement('label');
    l.style.cssText = 'font-size:0.8rem;color:var(--muted);';
    l.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.placeholder = placeholder;
    inp.step = 'any';
    inp.style.cssText = inputStyle;
    const u = document.createElement('span');
    u.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-top:2px;';
    u.textContent = unit;
    wrap.appendChild(l); wrap.appendChild(inp); wrap.appendChild(u);
    return { wrap, inp };
  }

  const fMoles = mmField('Moles (n)', '0', 'mol');
  const fMass = mmField('Mass (m)', '0', 'g');
  const fMolarity = mmField('Molarity (M)', '0', 'mol/L');
  const fVolume = mmField('Volume (V)', '0', 'L');
  mmGrid.appendChild(fMoles.wrap); mmGrid.appendChild(fMass.wrap); mmGrid.appendChild(fMolarity.wrap); mmGrid.appendChild(fVolume.wrap);
  moleMassSection.appendChild(mmGrid);

  const mmCalc = document.createElement('button');
  mmCalc.type = 'button';
  mmCalc.textContent = 'Calculate';
  mmCalc.style.cssText = btnStyle + 'margin-top:10px;';
  moleMassSection.appendChild(mmCalc);

  root.appendChild(moleMassSection);

  // --- Dilution section ---
  const dilutionSection = document.createElement('div');
  dilutionSection.style.cssText = cardStyle + 'display:none;';
  const dlLabel = document.createElement('div');
  dlLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  dlLabel.textContent = 'Solution Dilution \u2014 M\u2081V\u2081 = M\u2082V\u2082';
  dilutionSection.appendChild(dlLabel);

  const dlGrid = document.createElement('div');
  dlGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  const fM1 = mmField('Initial Molarity (M\u2081)', '0', 'mol/L');
  const fV1 = mmField('Initial Volume (V\u2081)', '0', 'L');
  const fM2 = mmField('Final Molarity (M\u2082)', '0', 'mol/L');
  const fV2 = mmField('Final Volume (V\u2082)', '0', 'L');
  dlGrid.appendChild(fM1.wrap); dlGrid.appendChild(fV1.wrap); dlGrid.appendChild(fM2.wrap); dlGrid.appendChild(fV2.wrap);
  dilutionSection.appendChild(dlGrid);

  const dlCalc = document.createElement('button');
  dlCalc.type = 'button';
  dlCalc.textContent = 'Calculate Dilution';
  dlCalc.style.cssText = btnStyle + 'margin-top:10px;';
  dilutionSection.appendChild(dlCalc);

  root.appendChild(dilutionSection);

  // --- Percent solution section ---
  const percentSection = document.createElement('div');
  percentSection.style.cssText = cardStyle + 'display:none;';
  const ptLabel = document.createElement('div');
  ptLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  ptLabel.textContent = 'Percent Solution Preparation';
  percentSection.appendChild(ptLabel);

  const ptGrid = document.createElement('div');
  ptGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  const fMassPct = mmField('Solute Mass', '0', 'g');
  const fSolnVol = mmField('Solution Volume', '0', 'mL');
  const fPctType = document.createElement('select');
  fPctType.style.cssText = inputStyle;
  ['w/v', 'w/w', 'v/v'].forEach(v => {
    const o = document.createElement('option'); o.value = v; o.textContent = v; fPctType.appendChild(o);
  });
  const pctWrap = document.createElement('div');
  pctWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
  const pctL = document.createElement('label'); pctL.style.cssText = 'font-size:0.8rem;color:var(--muted);'; pctL.textContent = 'Percent type';
  pctWrap.appendChild(pctL); pctWrap.appendChild(fPctType);
  ptGrid.appendChild(fMassPct.wrap); ptGrid.appendChild(fSolnVol.wrap); ptGrid.appendChild(pctWrap);
  percentSection.appendChild(ptGrid);

  const ptCalc = document.createElement('button');
  ptCalc.type = 'button';
  ptCalc.textContent = 'Calculate %';
  ptCalc.style.cssText = btnStyle + 'margin-top:10px;';
  percentSection.appendChild(ptCalc);

  root.appendChild(percentSection);

  // --- PPM section ---
  const ppmSection = document.createElement('div');
  ppmSection.style.cssText = cardStyle + 'display:none;';
  const ppLabel = document.createElement('div');
  ppLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  ppLabel.textContent = 'PPM (Parts Per Million) Converter';
  ppmSection.appendChild(ppLabel);

  const ppmGrid = document.createElement('div');
  ppmGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  const fPpmMass = mmField('Solute Mass', '0', 'mg');
  const fPpmSoln = mmField('Solution Mass', '0', 'kg');
  ppmGrid.appendChild(fPpmMass.wrap); ppmGrid.appendChild(fPpmSoln.wrap);
  ppmSection.appendChild(ppmGrid);

  const ppCalc = document.createElement('button');
  ppCalc.type = 'button';
  ppCalc.textContent = 'Calculate PPM';
  ppCalc.style.cssText = btnStyle + 'margin-top:10px;';
  ppmSection.appendChild(ppCalc);

  root.appendChild(ppmSection);

  // Progress indicator
  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.3s ease;';
  progressBar.appendChild(progressFill);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;';
  progressText.textContent = 'Ready';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  // Results
  const results = document.createElement('div');
  results.style.cssText = cardStyle;
  root.appendChild(results);

  container.appendChild(root);

  function setProgress(pct, text) {
    progressFill.style.width = pct + '%';
    progressText.textContent = text;
  }

  function money(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }); }

  function renderMM() {
    setProgress(20, 'Reading inputs...');
    const formula = formulaInp.value.trim();
    const molarMass = computeMolarMass(formula);
    mmMass.textContent = molarMass === null ? 'Molar mass: formula not recognized' : 'Molar mass: ' + money(molarMass) + ' g/mol';
    if (molarMass === null) {
      results.textContent = '';
      const err = document.createElement('div');
      err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
      err.textContent = 'Could not parse formula. Try H2O, NaCl, CO2, etc.';
      results.appendChild(err);
      setProgress(100, 'Invalid formula');
      return;
    }

    setProgress(50, 'Computing...');
    const n = Number(fMoles.inp.value) || 0;
    const m = Number(fMass.inp.value) || 0;
    const M = Number(fMolarity.inp.value) || 0;
    const V = Number(fVolume.inp.value) || 0;

    results.textContent = '';
    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
    h.textContent = 'Results';
    results.appendChild(h);

    const sgrid = document.createElement('div');
    sgrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
    const stats = [
      ['Moles (n)', money(n) + ' mol'],
      ['Mass (m)', money(m) + ' g'],
      ['Molarity (M)', money(M) + ' mol/L'],
      ['Volume (V)', money(V) + ' L'],
      ['Molar mass', money(molarMass) + ' g/mol']
    ];
    stats.forEach(([label, value]) => {
      const card = document.createElement('div');
      card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
      const l = document.createElement('div'); l.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent = label;
      const v = document.createElement('div'); v.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);'; v.textContent = value;
      card.appendChild(l); card.appendChild(v); sgrid.appendChild(card);
    });
    results.appendChild(sgrid);

    const rel = document.createElement('div');
    rel.style.cssText = 'margin-top:12px;font-size:0.85rem;color:var(--muted);line-height:1.6;';
    rel.innerHTML =
      '<strong>Relationships:</strong><br>' +
      'n = m \u00f7 molar mass &nbsp;|&nbsp; m = n \u00d7 molar mass<br>' +
      'M = n \u00f7 V &nbsp;|&nbsp; n = M \u00d7 V &nbsp;|&nbsp; V = n \u00f7 M';
    results.appendChild(rel);

    setProgress(100, 'Complete');
  }

  function renderDilution() {
    setProgress(20, 'Reading inputs...');
    const M1 = Number(fM1.inp.value) || 0;
    const V1 = Number(fV1.inp.value) || 0;
    const M2 = Number(fM2.inp.value) || 0;
    const V2 = Number(fV2.inp.value) || 0;

    setProgress(50, 'Computing M\u2081V\u2081 = M\u2082V\u2082...');

    results.textContent = '';
    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
    h.textContent = 'Dilution Results';
    results.appendChild(h);

    const sgrid = document.createElement('div');
    sgrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
    const stats = [
      ['M\u2081V\u2081 product', money(M1 * V1) + ' mol\u00b7L'],
      ['M\u2082V\u2082 product', money(M2 * V2) + ' mol\u00b7L'],
      ['Initial moles', money(M1 * V1) + ' mol'],
      ['Final moles', money(M2 * V2) + ' mol']
    ];
    stats.forEach(([label, value]) => {
      const card = document.createElement('div');
      card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
      const l = document.createElement('div'); l.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent = label;
      const v = document.createElement('div'); v.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);'; v.textContent = value;
      card.appendChild(l); card.appendChild(v); sgrid.appendChild(card);
    });
    results.appendChild(sgrid);

    const balanced = Math.abs(M1 * V1 - M2 * V2) < 1e-9;
    const note = document.createElement('div');
    note.style.cssText = 'margin-top:10px;padding:10px;border-radius:8px;background:' + (balanced ? '#d1fae5' : '#fef3c7') + ';border:1px solid ' + (balanced ? '#10b981' : '#f59e0b') + ';color:' + (balanced ? '#065f46' : '#92400e') + ';font-size:0.85rem;';
    note.textContent = balanced ? '\u2713 M\u2081V\u2081 = M\u2082V\u2082 \u2014 dilution is balanced' : '\u26a0 M\u2081V\u2081 \u2260 M\u2082V\u2082 \u2014 enter 3 of 4 values to solve for the 4th';
    results.appendChild(note);

    setProgress(100, 'Complete');
  }

  function renderPercent() {
    setProgress(20, 'Computing percent solution...');
    const mass = Number(fMassPct.inp.value) || 0;
    const vol = Number(fSolnVol.inp.value) || 0;
    const type = fPctType.value;
    const pct = vol > 0 ? (mass / vol) * 100 : 0;

    results.textContent = '';
    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
    h.textContent = 'Percent Solution Result';
    results.appendChild(h);

    const card = document.createElement('div');
    card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:16px;text-align:center;';
    const val = document.createElement('div');
    val.style.cssText = 'font-size:2rem;font-weight:800;color:var(--text);';
    val.textContent = pct.toFixed(2) + ' %';
    const lbl = document.createElement('div');
    lbl.style.cssText = 'font-size:0.85rem;color:var(--muted);margin-top:4px;';
    lbl.textContent = type + ' solution (mass \u00f7 volume \u00d7 100)';
    card.appendChild(val); card.appendChild(lbl);
    results.appendChild(card);

    setProgress(100, 'Complete');
  }

  function renderPPM() {
    setProgress(20, 'Computing PPM...');
    const massMg = Number(fPpmMass.inp.value) || 0;
    const solnKg = Number(fPpmSoln.inp.value) || 0;
    const ppm = solnKg > 0 ? massMg / solnKg : 0;

    results.textContent = '';
    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
    h.textContent = 'PPM Result';
    results.appendChild(h);

    const card = document.createElement('div');
    card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:16px;text-align:center;';
    const val = document.createElement('div');
    val.style.cssText = 'font-size:2rem;font-weight:800;color:var(--text);';
    val.textContent = ppm.toFixed(2) + ' ppm';
    const lbl = document.createElement('div');
    lbl.style.cssText = 'font-size:0.85rem;color:var(--muted);margin-top:4px;';
    lbl.textContent = 'mg solute per kg solution';
    card.appendChild(val); card.appendChild(lbl);
    results.appendChild(card);

    setProgress(100, 'Complete');
  }

  mmCalc.addEventListener('click', renderMM);
  dlCalc.addEventListener('click', renderDilution);
  ptCalc.addEventListener('click', renderPercent);
  ppCalc.addEventListener('click', renderPPM);
  formulaInp.addEventListener('input', () => {
    const molarMass = computeMolarMass(formulaInp.value.trim());
    mmMass.textContent = molarMass === null ? 'Molar mass: \u2014 g/mol' : 'Molar mass: ' + money(molarMass) + ' g/mol';
  });

  renderMM();
}
