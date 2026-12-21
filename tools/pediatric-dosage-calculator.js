export function mount(container) {
  container.replaceChildren(null);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:14px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;display:grid;gap:12px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  // ---- Disclaimer card ----
  const disCard = document.createElement('div');
  disCard.style.cssText = cardStyle + 'border-left:3px solid var(--danger,#ef4444);';
  const disTitle = document.createElement('div');
  disTitle.textContent = 'Educational reference only';
  disTitle.style.cssText = 'font-weight:700;color:var(--danger,#ef4444);font-size:0.9rem;margin-bottom:4px;';
  const disText = document.createElement('div');
  disText.textContent = 'This calculator helps estimate pediatric doses by weight. It is NOT a substitute for a clinician\u2019s judgment, hospital protocol, or the medicine\u2019s official label. Always verify the dose, concentration, and max dose with a pharmacist or doctor before giving any medicine to a child.';
  disText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disCard.appendChild(disTitle);
  disCard.appendChild(disText);

  // ---- Input card ----
  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;

  const inTitle = document.createElement('div');
  inTitle.textContent = 'Enter the details';
  inTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';

  const makeField = (id, label, placeholder, unit) => {
    const box = document.createElement('div');
    box.style.cssText = 'display:grid;gap:6px;';
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = labelStyle;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;align-items:flex-end;';
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.id = id;
    inp.placeholder = placeholder;
    inp.step = 'any';
    inp.min = '0';
    inp.style.cssText = inputStyle + 'flex:1;';
    const uni = document.createElement('span');
    uni.textContent = unit;
    uni.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);white-space:nowrap;';
    row.appendChild(inp);
    row.appendChild(uni);
    box.appendChild(lbl);
    box.appendChild(row);
    return box;
  };

  // Weight + unit toggle
  const weightBox = document.createElement('div');
  weightBox.style.cssText = 'display:grid;gap:6px;';
  const wlbl = document.createElement('label');
  wlbl.textContent = 'Child weight';
  wlbl.style.cssText = labelStyle;
  const wrow = document.createElement('div');
  wrow.style.cssText = 'display:flex;gap:8px;align-items:flex-end;';
  const wInp = document.createElement('input');
  wInp.type = 'number';
  wInp.id = 'weight';
  wInp.placeholder = 'e.g. 15';
  wInp.step = 'any';
  wInp.min = '0';
  wInp.style.cssText = inputStyle + 'flex:1;';
  const wUnit = document.createElement('select');
  wUnit.id = 'weightUnit';
  wUnit.style.cssText = inputStyle;
  const kgOpt = document.createElement('option'); kgOpt.value = 'kg'; kgOpt.textContent = 'kg';
  const lbOpt = document.createElement('option'); lbOpt.value = 'lb'; lbOpt.textContent = 'lb';
  wUnit.appendChild(kgOpt); wUnit.appendChild(lbOpt);
  wrow.appendChild(wInp); wrow.appendChild(wUnit);
  weightBox.appendChild(wlbl); weightBox.appendChild(wrow);

  const doseInp = makeField('dose', 'Dose per kg', 'e.g. 10', 'mg/kg');
  const concInp = makeField('conc', 'Concentration (optional)', 'e.g. 100', 'mg/ml');
  const maxInp = makeField('maxdose', 'Max dose cap (optional)', 'e.g. 500', 'mg');

  // Medicine preset
  const presetBox = document.createElement('div');
  presetBox.style.cssText = 'display:grid;gap:6px;';
  const plbl = document.createElement('label');
  plbl.textContent = 'Common medicine (preset dose)';
  plbl.style.cssText = labelStyle;
  const pSel = document.createElement('select');
  pSel.id = 'preset';
  pSel.style.cssText = inputStyle;
  const presets = [
    ['', 'Select\u2026'],
    ['acetaminophen', 'Acetaminophen/Paracetamol (15 mg/kg)'],
    ['ibuprofen', 'Ibuprofen (10 mg/kg)'],
    ['amoxicillin', 'Amoxicillin (40 mg/kg/day, divided)'],
    ['diphenhydramine', 'Diphenhydramine (1 mg/kg)'],
    ['custom', 'Custom (enter dose manually)']
  ];
  presets.forEach(([v, txt]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = txt; pSel.appendChild(o);
  });
  pSel.value = 'custom';
  presetBox.appendChild(plbl); presetBox.appendChild(pSel);

  grid.appendChild(weightBox);
  grid.appendChild(doseInp);
  grid.appendChild(concInp);
  grid.appendChild(maxInp);
  grid.appendChild(presetBox);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Calculate dose';
  calcBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.95rem;';
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;font-size:0.95rem;';
  btnRow.appendChild(calcBtn);
  btnRow.appendChild(clearBtn);

  inCard.appendChild(inTitle);
  inCard.appendChild(grid);
  inCard.appendChild(btnRow);

  // ---- Progress bar ----
  const progCard = document.createElement('div');
  progCard.style.cssText = cardStyle + 'display:none;';
  const progLabel = document.createElement('div');
  progLabel.textContent = 'Calculating\u2026';
  progLabel.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-bottom:6px;';
  const progTrack = document.createElement('div');
  progTrack.style.cssText = 'width:100%;height:8px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;';
  const progFill = document.createElement('div');
  progFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.5s ease;';
  progTrack.appendChild(progFill);
  const progPct = document.createElement('div');
  progPct.textContent = '0%';
  progPct.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);text-align:right;margin-top:4px;';
  progCard.appendChild(progLabel);
  progCard.appendChild(progTrack);
  progCard.appendChild(progPct);

  // ---- Output card ----
  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;
  const outTitle = document.createElement('div');
  outTitle.textContent = 'Result';
  outTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const resGrid = document.createElement('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  const makeRes = (label, valueId) => {
    const box = document.createElement('div');
    box.style.cssText = 'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:4px;';
    const lbl = document.createElement('div');
    lbl.textContent = label;
    lbl.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
    const val = document.createElement('div');
    val.id = valueId;
    val.textContent = '\u2014';
    val.style.cssText = 'font-size:1.35rem;font-weight:700;color:var(--accent,#6366f1);font-family:monospace;';
    box.appendChild(lbl);
    box.appendChild(val);
    return box;
  };
  const weightRes = makeRes('Weight (kg)', 'resWeight');
  const doseRes = makeRes('Total dose', 'resDose');
  const volRes = makeRes('Volume', 'resVol');
  const perDoseRes = makeRes('Per dose (if divided)', 'resPerDose');
  resGrid.appendChild(weightRes);
  resGrid.appendChild(doseRes);
  resGrid.appendChild(volRes);
  resGrid.appendChild(perDoseRes);

  const note = document.createElement('div');
  note.textContent = 'Note: if a max dose cap is set and the calculated dose exceeds it, the capped dose is shown.';
  note.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);margin-top:8px;line-height:1.4;';

  const actRow = document.createElement('div');
  actRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy result';
  copyBtn.style.cssText = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download result';
  dlBtn.style.cssText = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  actRow.appendChild(copyBtn);
  actRow.appendChild(dlBtn);

  outCard.appendChild(outTitle);
  outCard.appendChild(resGrid);
  outCard.appendChild(note);
  outCard.appendChild(actRow);

  wrap.appendChild(disCard);
  wrap.appendChild(inCard);
  wrap.appendChild(progCard);
  wrap.appendChild(outCard);
  container.appendChild(wrap);

  // ---- Logic ----
  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => {
    const v = parseFloat((el && el.value) || '');
    return isNaN(v) ? 0 : v;
  };
  const round2 = (v) => Math.round(v * 100) / 100;

  const PRESET_DOSE = {
    acetaminophen: 15,
    ibuprofen: 10,
    amoxicillin: 40,
    diphenhydramine: 1
  };

  const setResult = (id, text) => {
    const el = gEl(id);
    if (el) el.textContent = text;
  };
  const clearResults = () => {
    ['resWeight','resDose','resVol','resPerDose'].forEach((id) => setResult(id, '\u2014'));
  };

  const showProgress = (pct) => {
    progCard.style.display = '';
    progFill.style.width = pct + '%';
    progPct.textContent = pct + '%';
  };
  const hideProgress = () => { progCard.style.display = 'none'; };

  const compute = () => {
    const weight = fNum(gEl('weight'));
    const unit = gEl('weightUnit').value;
    const dosePerKg = fNum(gEl('dose'));
    const conc = fNum(gEl('conc'));
    const maxDose = fNum(gEl('maxdose'));
    const preset = gEl('preset').value;

    // Apply preset dose
    let effectiveDose = dosePerKg;
    if (preset && PRESET_DOSE[preset] !== undefined) {
      effectiveDose = PRESET_DOSE[preset];
      try { gEl('dose').value = String(effectiveDose); } catch {}
    }

    const weightKg = unit === 'lb' ? weight / 2.20462 : weight;

    clearResults();
    if (weight <= 0 || effectiveDose <= 0) {
      return;
    }

    let totalDose = weightKg * effectiveDose;
    let capped = false;
    if (maxDose > 0 && totalDose > maxDose) {
      totalDose = maxDose;
      capped = true;
    }

    let volume = '\u2014';
    if (conc > 0) {
      volume = round2(totalDose / conc) + ' ml';
    }

    const weightDisp = round2(weightKg) + ' kg' + (unit === 'lb' ? ' (' + weight.toFixed(1) + ' lb)' : '');
    setResult('resWeight', weightDisp);
    setResult('resDose', round2(totalDose) + ' mg' + (capped ? ' (capped)' : ''));
    setResult('resVol', volume);
    setResult('resPerDose', round2(totalDose) + ' mg per dose');
  };

  const runCalc = () => {
    showProgress(0);
    let p = 0;
    const tick = setInterval(() => {
      p += 20;
      showProgress(p);
      if (p >= 100) {
        clearInterval(tick);
        compute();
        setTimeout(hideProgress, 300);
      }
    }, 60);
  };

  const copyText = () => {
    const lines = [
      'Pediatric Weight-Based Dosage Calculator \u2014 Tools Maya',
      '================================================',
      'Weight: ' + gEl('weight').value + ' ' + gEl('weightUnit').value.toUpperCase(),
      'Dose per kg: ' + gEl('dose').value + ' mg/kg',
      'Concentration: ' + gEl('conc').value + ' mg/ml',
      'Max dose cap: ' + gEl('maxdose').value + ' mg',
      '',
      'Results:',
      '  Weight (kg): ' + gEl('resWeight').textContent,
      '  Total dose: ' + gEl('resDose').textContent,
      '  Volume: ' + gEl('resVol').textContent,
      '  Per dose: ' + gEl('resPerDose').textContent,
      '',
      'Educational reference only \u2014 verify with a clinician before dosing a child.'
    ].join('\n');
    navigator.clipboard.writeText(lines).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy result'; }, 1200);
    }).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = lines;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy result'; }, 1200);
    });
  };

  const downloadText = () => {
    const content = [
      'Pediatric Weight-Based Dosage Calculator \u2014 Tools Maya',
      '================================================',
      'Weight: ' + gEl('weight').value + ' ' + gEl('weightUnit').value.toUpperCase(),
      'Dose per kg: ' + gEl('dose').value + ' mg/kg',
      'Concentration: ' + gEl('conc').value + ' mg/ml',
      'Max dose cap: ' + gEl('maxdose').value + ' mg',
      '',
      'Results:',
      '  Weight (kg): ' + gEl('resWeight').textContent,
      '  Total dose: ' + gEl('resDose').textContent,
      '  Volume: ' + gEl('resVol').textContent,
      '  Per dose: ' + gEl('resPerDose').textContent,
      '',
      'Educational reference only \u2014 verify with a clinician before dosing a child.'
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pediatric-dosage-result.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => {
    gEl('weight').value = '';
    gEl('dose').value = '';
    gEl('conc').value = '';
    gEl('maxdose').value = '';
    gEl('preset').value = 'custom';
    clearResults();
    hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);

  [gEl('weight'), gEl('weightUnit'), gEl('dose'), gEl('conc'), gEl('maxdose'), gEl('preset')].forEach((el) => {
    el.addEventListener('input', compute);
  });
}
