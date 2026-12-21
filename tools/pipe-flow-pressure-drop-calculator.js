export function mount(container) {
  container.replaceChildren();

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:14px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;display:grid;gap:12px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const infoCard = document.createElement('div');
  infoCard.style.cssText = cardStyle + 'border-left:3px solid var(--accent,#6366f1);';
  const infoTitle = document.createElement('div');
  infoTitle.textContent = 'Water flow & pressure loss, without the spreadsheet';
  infoTitle.style.cssText = 'font-weight:700;color:var(--accent,#a5b4fc);font-size:0.92rem;margin-bottom:4px;';
  const infoText = document.createElement('div');
  infoText.textContent = 'Pipe size, flow rate, length, material, and water temperature all affect how much pressure you lose along a run. This tool computes velocity, flow regime, friction factor, and head loss using both Darcy–Weisbach and Hazen–Williams. Estimates assume clean, full-bore water pipes.';
  infoText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  infoCard.appendChild(infoTitle);
  infoCard.appendChild(infoText);

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;
  const inTitle = document.createElement('div');
  inTitle.textContent = 'Pipe setup';
  inTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';

  const makeField = (id, label, placeholder, unit, val) => {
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
    if (val !== undefined) inp.value = String(val);
    inp.style.cssText = inputStyle + 'flex:1;';
    const uni = document.createElement('span');
    uni.id = id + 'Unit';
    uni.textContent = unit;
    uni.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);white-space:nowrap;';
    row.appendChild(inp);
    row.appendChild(uni);
    box.appendChild(lbl);
    box.appendChild(row);
    return box;
  };

  const makeSelect = (id, label, opts) => {
    const box = document.createElement('div');
    box.style.cssText = 'display:grid;gap:6px;';
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = labelStyle;
    const sel = document.createElement('select');
    sel.id = id;
    sel.style.cssText = inputStyle;
    opts.forEach(([v, t]) => {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = t;
      sel.appendChild(o);
    });
    box.appendChild(lbl);
    box.appendChild(sel);
    return box;
  };

  const unitSel = makeSelect('units', 'Unit system', [['imperial','Imperial (in, ft, GPM)'],['metric','Metric (mm, m, LPM)']]);
  const diaInp = makeField('dia', 'Pipe inner diameter', 'e.g. 0.75', 'in', 0.75);
  const lenInp = makeField('len', 'Pipe length', 'e.g. 50', 'ft', 50);
  const flowInp = makeField('flow', 'Flow rate', 'e.g. 10', 'GPM', 10);
  const matSel = makeSelect('mat', 'Pipe material', [
    ['150','PVC / CPVC (C=150)'],
    ['140','PEX (C=140)'],
    ['130','Copper (C=130)'],
    ['120','Steel (C=120)'],
    ['100','Cast iron (C=100, older)'],
    ['120','Galvanized iron (C=120)']
  ]);
  const tempInp = makeField('temp', 'Water temperature', 'e.g. 60', '\u00B0F', 60);

  [unitSel, diaInp, lenInp, flowInp, matSel, tempInp].forEach(el => grid.appendChild(el));

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.id = 'calcBtn';
  calcBtn.textContent = 'Calculate pressure drop';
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

  const progCard = document.createElement('div');
  progCard.style.cssText = cardStyle + 'display:none;';
  const progLabel = document.createElement('div');
  progLabel.textContent = 'Calculating\u2026';
  progLabel.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-bottom:6px;';
  const progTrack = document.createElement('div');
  progTrack.style.cssText = 'width:100%;height:8px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;';
  const progFill = document.createElement('div');
  progFill.id = 'progFill';
  progFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.4s ease;';
  progTrack.appendChild(progFill);
  const progPct = document.createElement('div');
  progPct.id = 'progPct';
  progPct.textContent = '0%';
  progPct.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);text-align:right;margin-top:4px;';
  progCard.appendChild(progLabel);
  progCard.appendChild(progTrack);
  progCard.appendChild(progPct);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;
  const outTitle = document.createElement('div');
  outTitle.textContent = 'Flow & pressure results';
  outTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const resGrid = document.createElement('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px;';
  const makeRes = (label, valueId) => {
    const box = document.createElement('div');
    box.style.cssText = 'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:4px;';
    const lbl = document.createElement('div');
    lbl.textContent = label;
    lbl.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
    const val = document.createElement('div');
    val.id = valueId;
    val.textContent = '\u2014';
    val.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--accent,#6366f1);font-family:monospace;';
    box.appendChild(lbl);
    box.appendChild(val);
    return box;
  };
  resGrid.appendChild(makeRes('Flow velocity', 'resVel'));
  resGrid.appendChild(makeRes('Reynolds number', 'resRe'));
  resGrid.appendChild(makeRes('Head loss (Darcy)', 'resHead'));
  resGrid.appendChild(makeRes('Pressure drop', 'resDrop'));

  const noteBox = document.createElement('div');
  noteBox.style.cssText = 'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;margin-top:8px;display:grid;gap:6px;';
  const noteTitle = document.createElement('div');
  noteTitle.textContent = 'Method comparison';
  noteTitle.style.cssText = 'font-weight:700;font-size:0.9rem;color:var(--text,#f3f4f6);';
  const noteText = document.createElement('div');
  noteText.id = 'resNote';
  noteText.textContent = '\u2014';
  noteText.style.cssText = 'font-size:0.88rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  noteBox.appendChild(noteTitle);
  noteBox.appendChild(noteText);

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
  outCard.appendChild(noteBox);
  outCard.appendChild(actRow);

  const disc = document.createElement('div');
  disc.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disc.textContent = 'Simplified engineering estimates for clean water in full-bore pipes. Fittings, bends, valves, elevations, and scale buildup add extra loss. For critical systems, consult a licensed plumber or engineer.';

  wrap.appendChild(infoCard);
  wrap.appendChild(inCard);
  wrap.appendChild(progCard);
  wrap.appendChild(outCard);
  wrap.appendChild(disc);
  container.appendChild(wrap);

  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => { const v = parseFloat((el && el.value) || ''); return isNaN(v) ? 0 : v; };
  const setText = (id, t) => { const el = gEl(id); if (el) el.textContent = t; };

  const clearResults = () => ['resVel','resRe','resHead','resDrop','resNote'].forEach(id => setText(id, '\u2014'));

  const showProgress = (pct) => {
    progCard.style.display = '';
    gEl('progFill').style.width = pct + '%';
    gEl('progPct').textContent = pct + '%';
  };
  const hideProgress = () => { progCard.style.display = 'none'; };

  const updateUnits = () => {
    const metric = gEl('units').value === 'metric';
    gEl('diaUnit').textContent = metric ? 'mm' : 'in';
    gEl('lenUnit').textContent = metric ? 'm' : 'ft';
    gEl('flowUnit').textContent = metric ? 'LPM' : 'GPM';
    gEl('tempUnit').textContent = metric ? '\u00B0C' : '\u00B0F';
  };

  const frictionFactor = (Re) => {
    if (Re < 1) return 0;
    if (Re < 2000) return 64 / Re;                       // laminar
    if (Re < 4000) {                                     // transitional: blend
      const lam = 64 / 2000;
      const turb = 0.316 / Math.pow(4000, 0.25);
      const t = (Re - 2000) / 2000;
      return lam + (turb - lam) * t;
    }
    if (Re < 100000) return 0.316 / Math.pow(Re, 0.25);  // Blasius
    return 0.184 / Math.pow(Re, 0.2);                     // turbulent
  };

  const compute = () => {
    updateUnits();
    const metric = gEl('units').value === 'metric';
    const dia = fNum(gEl('dia'));
    const len = fNum(gEl('len'));
    const flow = fNum(gEl('flow'));
    const C = parseFloat(gEl('mat').value) || 130;
    const temp = fNum(gEl('temp'));

    clearResults();
    if (dia <= 0 || len <= 0 || flow <= 0) {
      setText('resNote', 'Enter positive diameter, length, and flow rate to see results.');
      return;
    }

    // Convert to SI base
    const dM = metric ? dia / 1000 : dia * 0.0254;
    const lM = metric ? len : len * 0.3048;
    const qM3s = metric ? flow / 60000 : flow * 0.0000630902; // GPM -> m^3/s
    const tC = metric ? temp : (temp - 32) * 5 / 9;

    const area = Math.PI * (dM / 2) * (dM / 2);
    const v = qM3s / area;                                  // m/s
    // Kinematic viscosity of water vs temp (approximate), m^2/s
    const nu = 1.79e-6 * Math.exp(-0.0225 * Math.max(0, Math.min(100, tC)));
    const Re = v * dM / nu;
    const f = frictionFactor(Re);

    // Darcy–Weisbach head loss (m of water)
    const hfDW = f * (lM / dM) * (v * v / (2 * 9.80665));
    // Hazen–Williams head loss (m of water), SI form
    const hfHW = 10.67 * lM * Math.pow(qM3s, 1.852) / (Math.pow(C, 1.852) * Math.pow(dM, 4.87));

    // Pressure drop from Darcy head loss
    const bar = hfDW * 0.0980665;
    const psi = bar * 14.5038;
    const kPa = bar * 100;

    const regime = Re < 2000 ? 'laminar' : (Re < 4000 ? 'transitional' : 'turbulent');

    if (metric) {
      setText('resVel', v.toFixed(2) + ' m/s');
      setText('resHead', hfDW.toFixed(2) + ' m');
      setText('resDrop', bar.toFixed(3) + ' bar (' + kPa.toFixed(0) + ' kPa)');
    } else {
      setText('resVel', (v * 3.28084).toFixed(2) + ' ft/s');
      setText('resHead', (hfDW * 3.28084).toFixed(1) + ' ft');
      setText('resDrop', psi.toFixed(2) + ' psi');
    }
    setText('resRe', Math.round(Re).toLocaleString() + ' (' + regime + ')');

    const dwHead = metric ? hfDW.toFixed(2) + ' m' : (hfDW * 3.28084).toFixed(1) + ' ft';
    const hwHead = metric ? hfHW.toFixed(2) + ' m' : (hfHW * 3.28084).toFixed(1) + ' ft';
    let note = 'Darcy friction factor f = ' + f.toFixed(4) + ' at Re \u2248 ' + Math.round(Re).toLocaleString() + ' (' + regime + '). ';
    note += 'Head loss: Darcy–Weisbach ' + dwHead + ', Hazen–Williams ' + hwHead + '. ';
    note += 'Friction factor assumes smooth/typical pipe; rough or scaled pipe increases loss. Keep velocity under ~5 ft/s (1.5 m/s) for quiet residential plumbing.';
    setText('resNote', note);
  };

  const runCalc = () => {
    showProgress(0);
    let p = 0;
    const tick = setInterval(() => {
      p += 25;
      showProgress(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(tick);
        compute();
        setTimeout(hideProgress, 300);
      }
    }, 60);
  };

  const reportLines = () => [
    'Pipe Flow & Pressure Drop Calculator \u2014 Tools Maya',
    '',
    'Unit system: ' + gEl('units').options[gEl('units').selectedIndex].text,
    'Diameter: ' + gEl('dia').value + ' ' + gEl('diaUnit').textContent,
    'Length: ' + gEl('len').value + ' ' + gEl('lenUnit').textContent,
    'Flow: ' + gEl('flow').value + ' ' + gEl('flowUnit').textContent,
    'Material: ' + gEl('mat').options[gEl('mat').selectedIndex].text,
    'Temperature: ' + gEl('temp').value + ' ' + gEl('tempUnit').textContent,
    '',
    'Velocity: ' + gEl('resVel').textContent,
    'Reynolds: ' + gEl('resRe').textContent,
    'Head loss (Darcy): ' + gEl('resHead').textContent,
    'Pressure drop: ' + gEl('resDrop').textContent,
    '',
    gEl('resNote').textContent,
    '',
    'Simplified estimate \u2014 verify critical systems with a professional.'
  ].join('\n');

  const copyText = () => {
    const lines = reportLines();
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
    const content = reportLines().replace(' \u2014 Tools Maya', '\n============================================');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pipe-flow-pressure-drop-result.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => {
    ['dia','len','flow','temp'].forEach(id => { gEl(id).value = ''; });
    gEl('units').value = 'imperial';
    gEl('mat').value = '150';
    updateUnits();
    clearResults();
    hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);

  ['dia','len','flow','mat','temp','units'].forEach((id) => {
    const el = gEl(id);
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  });
  updateUnits();
}
