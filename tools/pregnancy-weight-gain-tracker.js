/*
 * Pregnancy Weight Gain Tracker — 100% client-side.
 * IOM 2009 weight-gain ranges by pre-pregnancy BMI, singleton or twin
 * pregnancy, metric / imperial units, week-by-week target weight, a weekly
 * weight log kept in localStorage and a live progress bar.
 * No uploads, no sign-up, no ads, no dynamic code execution, no innerHTML.
 * General information only — not medical advice.
 */

const STORAGE_KEY = 'toolsmaya_pwgt_log_v1';

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const buttonStyle = 'padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.85rem;';
const primaryButtonStyle = buttonStyle + 'background:var(--accent,#6366f1);color:#fff;border-color:var(--accent,#6366f1);';
const sectionStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const labelStyle = 'font-size:0.85rem;display:block;margin-bottom:6px;color:var(--text);';
const hintStyle = 'font-size:0.8rem;opacity:0.7;color:var(--muted);';

// IOM 2009 total weight-gain recommendations (singleton pregnancy, pre-pregnancy BMI).
const SINGLETON = [
  { maxBmi: 18.5, label: 'Underweight', lb: [28, 40], kg: [12.5, 18], weeklyLb: 1.0, weeklyKg: 0.5 },
  { maxBmi: 24.9, label: 'Normal weight', lb: [25, 35], kg: [11.5, 16], weeklyLb: 1.0, weeklyKg: 0.45 },
  { maxBmi: 29.9, label: 'Overweight', lb: [15, 25], kg: [7, 11.5], weeklyLb: 0.6, weeklyKg: 0.28 },
  { maxBmi: Infinity, label: 'Obese', lb: [11, 20], kg: [5, 9], weeklyLb: 0.5, weeklyKg: 0.22 },
];

// IOM 2009 total weight-gain recommendations (twin pregnancy).
const TWINS = [
  { maxBmi: 24.9, label: 'Normal weight', lb: [37, 54], kg: [17, 25], weeklyLb: 1.5, weeklyKg: 0.68 },
  { maxBmi: 29.9, label: 'Overweight', lb: [31, 50], kg: [14, 23], weeklyLb: 1.25, weeklyKg: 0.57 },
  { maxBmi: Infinity, label: 'Obese', lb: [25, 42], kg: [11, 19], weeklyLb: 1.0, weeklyKg: 0.45 },
  { maxBmi: -1, label: 'Underweight', lb: null, kg: null, weeklyLb: null, weeklyKg: null },
];

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function lbToKg(lb) {
  return lb * 0.453592;
}

function kgToLb(kg) {
  return kg / 0.453592;
}

function bmiCategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

function rangeFor(table, bmi, twins) {
  if (twins) {
    const row = table.find((r) => r.maxBmi !== -1 && bmi <= r.maxBmi) || table[table.length - 2];
    return row;
  }
  return table.find((r) => bmi <= r.maxBmi) || table[table.length - 1];
}

function fmtLb(n) {
  return n.toFixed(1) + ' lb';
}
function fmtKg(n) {
  return n.toFixed(1) + ' kg';
}

export function mount(container) {
  container.textContent = '';
  const metric = document.createElement('input');
  metric.type = 'radio';
  metric.name = 'pwgt-unit';
  metric.value = 'metric';
  metric.checked = true;
  const imp = document.createElement('input');
  imp.type = 'radio';
  imp.name = 'pwgt-unit';
  imp.value = 'imperial';

  const weightInp = document.createElement('input');
  weightInp.type = 'number';
  weightInp.step = '0.1';
  weightInp.min = '0';
  weightInp.placeholder = metric.checked ? 'Weight (kg)' : 'Weight (lb)';

  const heightInp = document.createElement('input');
  heightInp.type = 'number';
  heightInp.step = '0.1';
  heightInp.min = '0';
  heightInp.placeholder = metric.checked ? 'Height (cm)' : 'Height (in)';

  const unitLabelKg = document.createElement('span');
  unitLabelKg.textContent = 'kg';
  const unitLabelCm = document.createElement('span');
  unitLabelCm.textContent = 'cm';

  const typeSel = document.createElement('select');
  const singleOpt = document.createElement('option');
  singleOpt.value = 'single';
  singleOpt.textContent = 'Single pregnancy';
  const twinOpt = document.createElement('option');
  twinOpt.value = 'twins';
  twinOpt.textContent = 'Twins';
  typeSel.appendChild(singleOpt);
  typeSel.appendChild(twinOpt);

  const weekInp = document.createElement('input');
  weekInp.type = 'number';
  weekInp.min = '1';
  weekInp.max = '42';
  weekInp.value = '12';
  const currentWeightInp = document.createElement('input');
  currentWeightInp.type = 'number';
  currentWeightInp.step = '0.1';
  currentWeightInp.min = '0';
  currentWeightInp.placeholder = 'Current weight (optional)';

  const resultBmi = document.createElement('div');
  resultBmi.style.fontSize = '2.6rem';
  resultBmi.style.fontWeight = '800';
  resultBmi.textContent = '—';
  const resultBmiLabel = document.createElement('div');
  resultBmiLabel.style.fontSize = '0.8rem';
  resultBmiLabel.style.opacity = '0.75';
  resultBmiLabel.textContent = 'Pre-pregnancy BMI';
  const resultCat = document.createElement('div');
  resultCat.style.fontSize = '1rem';
  resultCat.style.fontWeight = '700';
  resultCat.textContent = '—';
  const resultGain = document.createElement('div');
  resultGain.style.fontSize = '1.5rem';
  resultGain.style.fontWeight = '800';
  resultGain.textContent = '—';
  const resultGainLabel = document.createElement('div');
  resultGainLabel.style.fontSize = '0.78rem';
  resultGainLabel.style.opacity = '0.75';
  resultGainLabel.textContent = 'Recommended total gain';
  const resultWeekly = document.createElement('div');
  resultWeekly.style.fontSize = '0.9rem';
  resultWeekly.style.opacity = '0.85';
  resultWeekly.textContent = '—';
  const resultTarget = document.createElement('div');
  resultTarget.style.fontSize = '1.5rem';
  resultTarget.style.fontWeight = '800';
  resultTarget.textContent = '—';
  const resultTargetLabel = document.createElement('div');
  resultTargetLabel.style.fontSize = '0.78rem';
  resultTargetLabel.style.opacity = '0.75';
  resultTargetLabel.textContent = 'Suggested weight at current week';
  const resultPct = document.createElement('div');
  resultPct.style.fontSize = '0.85rem';
  resultPct.style.opacity = '0.8';
  resultPct.textContent = '—';

  const progressWrap = document.createElement('div');
  progressWrap.style.height = '10px';
  progressWrap.style.borderRadius = '999px';
  progressWrap.style.overflow = 'hidden';
  progressWrap.style.background = 'var(--border-outer)';
  progressWrap.style.marginTop = '8px';
  const progressFill = document.createElement('div');
  progressFill.style.height = '100%';
  progressFill.style.width = '0%';
  progressFill.style.background = 'var(--accent,#6366f1)';
  progressFill.style.transition = 'width 0.3s ease';
  progressWrap.appendChild(progressFill);

  const logList = document.createElement('div');
  logList.style.display = 'grid';
  logList.style.gap = '8px';

  function setUnit() {
    if (metric.checked) {
      weightInp.placeholder = 'Weight (kg)';
      heightInp.placeholder = 'Height (cm)';
      unitLabelKg.textContent = 'kg';
      unitLabelCm.textContent = 'cm';
      currentWeightInp.placeholder = 'Current weight (kg)';
    } else {
      weightInp.placeholder = 'Weight (lb)';
      heightInp.placeholder = 'Height (in)';
      unitLabelKg.textContent = 'lb';
      unitLabelCm.textContent = 'in';
      currentWeightInp.placeholder = 'Current weight (lb)';
    }
    compute();
    renderLog();
  }

  metric.addEventListener('change', setUnit);
  imp.addEventListener('change', setUnit);

  function compute() {
    const weight = parseFloat(weightInp.value);
    const height = parseFloat(heightInp.value);
    const twins = typeSel.value === 'twins';
    const week = Math.min(42, Math.max(1, parseInt(weekInp.value, 10) || 1));
    const currentWeight = parseFloat(currentWeightInp.value);

    resultBmi.textContent = '—';
    resultCat.textContent = '—';
    resultGain.textContent = '—';
    resultWeekly.textContent = '—';
    resultTarget.textContent = '—';
    resultPct.textContent = '—';
    progressFill.style.width = '0%';

    if (!weight || !height) {
      return;
    }

    const useMetric = metric.checked;
    const weightKg = useMetric ? weight : lbToKg(weight);
    const heightM = useMetric ? height / 100 : height * 0.0254;
    const bmi = round2(weightKg / (heightM * heightM));
    const cat = bmiCategory(bmi);
    const table = twins ? TWINS : SINGLETON;
    const row = rangeFor(table, bmi, twins);

    resultBmi.textContent = String(bmi);
    resultCat.textContent = cat;

    let gainLb, gainKg, weeklyLb, weeklyKg;
    if (twins && row.lb === null) {
      resultGain.textContent = 'See your provider';
      resultGainLabel.textContent = 'Twin gain (underweight)';
      resultWeekly.textContent = 'IOM gives no fixed range — ask your clinician';
      resultTarget.textContent = '—';
      resultPct.textContent = '—';
      progressFill.style.width = '0%';
      return;
    }
    gainLb = row.lb;
    gainKg = row.kg;
    weeklyLb = row.weeklyLb;
    weeklyKg = row.weeklyKg;

    const gainText = useMetric
      ? `${fmtKg(gainKg[0])} – ${fmtKg(gainKg[1])}`
      : `${fmtLb(gainLb[0])} – ${fmtLb(gainLb[1])}`;
    resultGain.textContent = gainText;
    resultWeekly.textContent = useMetric
      ? `≈ ${fmtKg(weeklyKg)} / week (2nd–3rd trimester)`
      : `≈ ${fmtLb(weeklyLb)} / week (2nd–3rd trimester)`;

    // Suggested weight at current week: minimal gain in 1st trimester, then linear.
    const firstTriLb = 4.5;
    const firstTriKg = 2.0;
    let targetLb, targetKg;
    if (week <= 13) {
      const frac = week / 13;
      targetLb = weight + firstTriLb * frac;
      targetKg = weightKg + firstTriKg * frac;
    } else {
      const baseLb = weight + firstTriLb;
      const baseKg = weightKg + firstTriKg;
      targetLb = baseLb + weeklyLb * (week - 13);
      targetKg = baseKg + weeklyKg * (week - 13);
    }
    resultTarget.textContent = useMetric ? fmtKg(targetKg) : fmtLb(targetLb);

    if (currentWeight) {
      const currentGainLb = useMetric ? kgToLb(currentWeight - weightKg) : currentWeight - weight;
      const midLb = (gainLb[0] + gainLb[1]) / 2;
      const pct = Math.max(0, Math.min(100, Math.round((currentGainLb / midLb) * 100)));
      resultPct.textContent = pct + '% of mid-range goal';
      progressFill.style.width = pct + '%';
    }
  }

  [weightInp, heightInp, typeSel, weekInp, currentWeightInp].forEach((el) => {
    el.addEventListener('input', compute);
  });

  function loadLog() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }
  function saveLog(log) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(log.slice(-60)));
    } catch (e) {
      // storage unavailable — silently skip
    }
  }

  const logWeekInp = document.createElement('input');
  logWeekInp.type = 'number';
  logWeekInp.min = '1';
  logWeekInp.max = '42';
  logWeekInp.value = String(weekInp.value);
  const logWeightInp = document.createElement('input');
  logWeightInp.type = 'number';
  logWeightInp.step = '0.1';
  logWeightInp.min = '0';
  logWeightInp.placeholder = 'Weight';
  const logAddBtn = document.createElement('button');
  logAddBtn.type = 'button';
  logAddBtn.textContent = 'Add to log';
  logAddBtn.style.cssText = primaryButtonStyle;
  const logClearBtn = document.createElement('button');
  logClearBtn.type = 'button';
  logClearBtn.textContent = 'Clear log';
  logClearBtn.style.cssText = buttonStyle;

  function renderLog() {
    logList.textContent = '';
    const log = loadLog();
    const useMetric = metric.checked;
    log.slice().reverse().forEach((entry) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);font-size:0.85rem;';
      const left = document.createElement('span');
      left.textContent = `Week ${entry.week} · ${entry.date}`;
      const right = document.createElement('span');
      right.textContent = useMetric ? fmtKg(entry.weightKg) : fmtLb(kgToLb(entry.weightKg));
      row.appendChild(left);
      row.appendChild(right);
      logList.appendChild(row);
    });
    if (log.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size:0.8rem;opacity:0.65;color:var(--muted);padding:10px;text-align:center;';
      empty.textContent = 'No weekly entries yet. Add your weight each visit.';
      logList.appendChild(empty);
    }
  }

  weekInp.addEventListener('change', () => {
    logWeekInp.value = weekInp.value;
  });
  logAddBtn.addEventListener('click', () => {
    const week = Math.min(42, Math.max(1, parseInt(logWeekInp.value, 10) || 1));
    const weightVal = parseFloat(logWeightInp.value);
    if (!weightVal) return;
    const weightKg = metric.checked ? weightVal : lbToKg(weightVal);
    const log = loadLog();
    log.push({ week, weightKg: round2(weightKg), date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
    saveLog(log);
    logWeightInp.value = '';
    renderLog();
    compute();
  });
  logClearBtn.addEventListener('click', () => {
    saveLog([]);
    renderLog();
  });

  weekInp.addEventListener('input', compute);

  const printBtn = document.createElement('button');
  printBtn.type = 'button';
  printBtn.textContent = 'Print';
  printBtn.style.cssText = buttonStyle;
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset';
  resetBtn.style.cssText = buttonStyle;
  printBtn.addEventListener('click', () => window.print());
  resetBtn.addEventListener('click', () => {
    weightInp.value = '';
    heightInp.value = '';
    currentWeightInp.value = '';
    weekInp.value = '12';
    logWeekInp.value = '12';
    resultBmi.textContent = '—';
    resultCat.textContent = '—';
    resultGain.textContent = '—';
    resultWeekly.textContent = '—';
    resultTarget.textContent = '—';
    resultPct.textContent = '—';
    progressFill.style.width = '0%';
  });

  // Build UI
  const row1 = document.createElement('div');
  row1.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;';
  const unitBox = document.createElement('div');
  unitBox.style.cssText = 'display:flex;align-items:center;gap:6px;border:1px solid var(--border-outer);border-radius:8px;padding:6px 10px;background:var(--bg);';
  const metricWrap = document.createElement('label');
  metricWrap.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:0.85rem;cursor:pointer;margin:0;';
  metricWrap.appendChild(metric);
  const metricText = document.createTextNode('Metric');
  metricWrap.appendChild(metricText);
  const impWrap = document.createElement('label');
  impWrap.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:0.85rem;cursor:pointer;margin:0;';
  impWrap.appendChild(imp);
  const impText = document.createTextNode('Imperial');
  impWrap.appendChild(impText);
  unitBox.appendChild(metricWrap);
  unitBox.appendChild(impWrap);
  row1.appendChild(unitBox);

  const typeWrap = document.createElement('div');
  typeWrap.style.cssText = 'margin-left:auto;';
  const typeLabel = document.createElement('label');
  typeLabel.style.cssText = labelStyle;
  typeLabel.textContent = 'Pregnancy type';
  typeLabel.appendChild(typeSel);
  typeWrap.appendChild(typeLabel);
  row1.appendChild(typeWrap);

  const inputs = document.createElement('div');
  inputs.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;';
  const wBox = document.createElement('div');
  const wLabel = document.createElement('label');
  wLabel.style.cssText = labelStyle;
  wLabel.textContent = 'Pre-pregnancy weight';
  wLabel.appendChild(weightInp);
  const wUnit = document.createElement('span');
  wUnit.style.cssText = hintStyle;
  wUnit.textContent = unitLabelKg.textContent;
  wBox.appendChild(wLabel);
  wBox.appendChild(wUnit);
  const hBox = document.createElement('div');
  const hLabel = document.createElement('label');
  hLabel.style.cssText = labelStyle;
  hLabel.textContent = 'Height';
  hLabel.appendChild(heightInp);
  const hUnit = document.createElement('span');
  hUnit.style.cssText = hintStyle;
  hUnit.textContent = unitLabelCm.textContent;
  hBox.appendChild(hLabel);
  hBox.appendChild(hUnit);
  const wkBox = document.createElement('div');
  const wkLabel = document.createElement('label');
  wkLabel.style.cssText = labelStyle;
  wkLabel.textContent = 'Pregnancy week';
  wkLabel.appendChild(weekInp);
  const wkUnit = document.createElement('span');
  wkUnit.style.cssText = hintStyle;
  wkUnit.textContent = '1–42';
  wkBox.appendChild(wkLabel);
  wkBox.appendChild(wkUnit);
  const cwBox = document.createElement('div');
  const cwLabel = document.createElement('label');
  cwLabel.style.cssText = labelStyle;
  cwLabel.textContent = 'Current weight';
  cwLabel.appendChild(currentWeightInp);
  const cwUnit = document.createElement('span');
  cwUnit.style.cssText = hintStyle;
  cwUnit.textContent = currentWeightInp.placeholder;
  cwBox.appendChild(cwLabel);
  cwBox.appendChild(cwUnit);
  inputs.appendChild(wBox);
  inputs.appendChild(hBox);
  inputs.appendChild(wkBox);
  inputs.appendChild(cwBox);

  unitLabelKg.textContent = 'kg';
  unitLabelCm.textContent = 'cm';

  const resultsGrid = document.createElement('div');
  resultsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;align-items:end;';
  const card = (title, value, unit, hint) => {
    const c = document.createElement('div');
    c.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;';
    const t = document.createElement('div');
    t.style.cssText = 'font-size:0.75rem;opacity:0.7;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px;';
    t.textContent = title;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.5rem;font-weight:800;line-height:1.2;';
    v.textContent = value;
    const u = document.createElement('div');
    u.style.cssText = 'font-size:0.78rem;opacity:0.75;margin-top:4px;';
    u.textContent = unit;
    c.appendChild(t);
    c.appendChild(v);
    c.appendChild(u);
    if (hint) {
      const h = document.createElement('div');
      h.style.cssText = hintStyle;
      h.textContent = hint;
      c.appendChild(h);
    }
    return c;
  };
  resultsGrid.appendChild(card('BMI', '—', '', resultBmiLabel.textContent));
  resultsGrid.appendChild(card('Category', '—', '', ''));
  resultsGrid.appendChild(card('Total gain', '—', '', resultGainLabel.textContent));
  resultsGrid.appendChild(card('Weekly rate', '—', '', ''));
  resultsGrid.appendChild(card('Weight at week', '—', '', resultTargetLabel.textContent));
  resultsGrid.appendChild(card('Progress', '—', '', resultPct.textContent));

  const resultSection = document.createElement('section');
  resultSection.style.cssText = sectionStyle;
  const rsHead = document.createElement('div');
  rsHead.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;';
  const rsTitle = document.createElement('h3');
  rsTitle.style.cssText = 'margin:0;font-size:1rem;';
  rsTitle.textContent = 'Your weight-gain plan';
  rsHead.appendChild(rsTitle);
  const rsDesc = document.createElement('p');
  rsDesc.style.cssText = 'font-size:0.82rem;color:var(--muted);margin:0 0 12px;line-height:1.5;';
  rsDesc.textContent = 'Ranges follow the U.S. Institute of Medicine (IOM) 2009 guidelines for total weight gain during pregnancy, based on your pre-pregnancy BMI.';
  resultSection.appendChild(rsHead);
  resultSection.appendChild(rsDesc);
  resultSection.appendChild(resultsGrid);
  resultSection.appendChild(progressWrap);

  const inputsSection = document.createElement('section');
  inputsSection.style.cssText = sectionStyle;
  const isHead = document.createElement('div');
  isHead.style.cssText = 'margin-bottom:10px;';
  const isTitle = document.createElement('h3');
  isTitle.style.cssText = 'margin:0 0 6px;font-size:1rem;';
  isTitle.textContent = 'Your details';
  isHead.appendChild(isTitle);
  inputsSection.appendChild(isHead);
  inputsSection.appendChild(row1);
  inputsSection.appendChild(inputs);

  const logSection = document.createElement('section');
  logSection.style.cssText = sectionStyle;
  const lsHead = document.createElement('div');
  lsHead.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;';
  const lsTitle = document.createElement('h3');
  lsTitle.style.cssText = 'margin:0;font-size:1rem;';
  lsTitle.textContent = 'Weekly weight log';
  lsHead.appendChild(lsTitle);
  const logControls = document.createElement('div');
  logControls.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;';
  logControls.appendChild(logWeekInp);
  logControls.appendChild(logWeightInp);
  logControls.appendChild(logAddBtn);
  logControls.appendChild(logClearBtn);
  lsHead.appendChild(logControls);
  logSection.appendChild(lsHead);
  logSection.appendChild(logList);

  const footer = document.createElement('section');
  footer.style.cssText = sectionStyle + 'padding:12px;';
  const footNote = document.createElement('p');
  footNote.style.cssText = 'font-size:0.8rem;color:var(--muted);margin:0 0 10px;line-height:1.5;';
  footNote.textContent = 'Estimates use IOM 2009 guidelines. Twin ranges for underweight BMI are not fixed by IOM — confirm with your clinician. This tool is for general information only, not medical advice. Your log stays in your browser (localStorage) and is never uploaded.';
  const footBtns = document.createElement('div');
  footBtns.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
  footBtns.appendChild(printBtn);
  footBtns.appendChild(resetBtn);
  footer.appendChild(footNote);
  footer.appendChild(footBtns);

  container.appendChild(inputsSection);
  container.appendChild(resultSection);
  container.appendChild(logSection);
  container.appendChild(footer);

  setUnit();
  compute();
  renderLog();
}
