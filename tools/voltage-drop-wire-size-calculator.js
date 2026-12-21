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
  infoTitle.textContent = 'Pick a wire size that actually delivers the power';
  infoTitle.style.cssText = 'font-weight:700;color:var(--accent,#a5b4fc);font-size:0.92rem;margin-bottom:4px;';
  const infoText = document.createElement('div');
  infoText.textContent = 'Long cable runs lose voltage as heat. Too much drop means dim lights, weak motors, and wasted power. Enter your voltage, load current, one-way distance, and wire size to see the drop—and the smallest wire that keeps it under your 3% or 5% limit.';
  infoText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  infoCard.appendChild(infoTitle);
  infoCard.appendChild(infoText);

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;
  const inTitle = document.createElement('div');
  inTitle.textContent = 'Circuit details';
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

  const WIRES = {
    imperial: [
      ['0.518','AWG 20 (0.52 mm\u00B2)'], ['0.823','AWG 18 (0.82 mm\u00B2)'],
      ['1.31','AWG 16 (1.31 mm\u00B2)'], ['2.08','AWG 14 (2.08 mm\u00B2)'],
      ['3.31','AWG 12 (3.31 mm\u00B2)'], ['5.26','AWG 10 (5.26 mm\u00B2)'],
      ['8.37','AWG 8 (8.37 mm\u00B2)'], ['13.3','AWG 6 (13.3 mm\u00B2)'],
      ['21.2','AWG 4 (21.2 mm\u00B2)'], ['33.6','AWG 2 (33.6 mm\u00B2)'],
      ['53.5','AWG 1/0 (53.5 mm\u00B2)'], ['67.4','AWG 2/0 (67.4 mm\u00B2)'],
      ['85.0','AWG 3/0 (85.0 mm\u00B2)'], ['107','AWG 4/0 (107 mm\u00B2)']
    ],
    metric: [
      ['1.5','1.5 mm\u00B2 (~AWG 15)'], ['2.5','2.5 mm\u00B2 (~AWG 13)'],
      ['4','4 mm\u00B2 (~AWG 11)'], ['6','6 mm\u00B2 (~AWG 9)'],
      ['10','10 mm\u00B2 (~AWG 7)'], ['16','16 mm\u00B2 (~AWG 5)'],
      ['25','25 mm\u00B2 (~AWG 3)'], ['35','35 mm\u00B2 (~AWG 2)'],
      ['50','50 mm\u00B2 (~AWG 1/0)'], ['70','70 mm\u00B2 (~AWG 2/0)'],
      ['95','95 mm\u00B2 (~AWG 3/0)']
    ]
  };

  const unitSel = makeSelect('units', 'Unit system', [['imperial','Imperial (ft, AWG)'],['metric','Metric (m, mm\u00B2)']]);
  const voltInp = makeField('volt', 'Source voltage', 'e.g. 120', 'V', 120);
  const currInp = makeField('curr', 'Load current', 'e.g. 15', 'A', 15);
  const lenInp = makeField('len', 'One-way wire length', 'e.g. 50', 'ft', 50);

  const wireBox = document.createElement('div');
  wireBox.style.cssText = 'display:grid;gap:6px;';
  const wireLbl = document.createElement('label');
  wireLbl.textContent = 'Wire size';
  wireLbl.style.cssText = labelStyle;
  const wireSel = document.createElement('select');
  wireSel.id = 'wire';
  wireSel.style.cssText = inputStyle;
  WIRES.imperial.forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = t; wireSel.appendChild(o);
  });
  wireBox.appendChild(wireLbl);
  wireBox.appendChild(wireSel);

  const matSel = makeSelect('mat', 'Conductor material', [['cu','Copper'],['al','Aluminium']]);
  const typeSel = makeSelect('type', 'Circuit type', [['dc','DC / 2-wire'],['1ph','AC single-phase'],['3ph','AC three-phase']]);
  const pfInp = makeField('pf', 'Power factor (AC)', 'e.g. 0.9', '0-1', 0.9);
  const limitSel = makeSelect('limit', 'Max drop limit', [['3','3% (branch circuits)'],['5','5% (feeders)'],['2','2% (sensitive loads)']]);

  [unitSel, voltInp, currInp, lenInp, wireBox, matSel, typeSel, pfInp, limitSel].forEach(el => grid.appendChild(el));

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.id = 'calcBtn';
  calcBtn.textContent = 'Calculate drop';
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
  outTitle.textContent = 'Voltage drop results';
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
  resGrid.appendChild(makeRes('Voltage drop', 'resDrop'));
  resGrid.appendChild(makeRes('Drop percent', 'resPct'));
  resGrid.appendChild(makeRes('Voltage at load', 'resAtLoad'));
  resGrid.appendChild(makeRes('Min. recommended size', 'resRec'));

  const noteBox = document.createElement('div');
  noteBox.style.cssText = 'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;margin-top:8px;display:grid;gap:6px;';
  const noteTitle = document.createElement('div');
  noteTitle.textContent = 'Sizing note';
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
  disc.textContent = 'Resistance-based estimate at conductor operating temperature. Long AC runs also have reactance; for motors, long feeders, or code compliance, use a full engineering calculation and follow your local electrical code.';

  wrap.appendChild(infoCard);
  wrap.appendChild(inCard);
  wrap.appendChild(progCard);
  wrap.appendChild(outCard);
  wrap.appendChild(disc);
  container.appendChild(wrap);

  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => { const v = parseFloat((el && el.value) || ''); return isNaN(v) ? 0 : v; };
  const setText = (id, t) => { const el = gEl(id); if (el) el.textContent = t; };
  const RHO = { cu: 0.021, al: 0.034 }; // ohm·mm²/m at operating temperature

  const clearResults = () => ['resDrop','resPct','resAtLoad','resRec','resNote'].forEach(id => setText(id, '\u2014'));

  const showProgress = (pct) => {
    progCard.style.display = '';
    gEl('progFill').style.width = pct + '%';
    gEl('progPct').textContent = pct + '%';
  };
  const hideProgress = () => { progCard.style.display = 'none'; };

  const refreshWires = () => {
    const system = gEl('units').value;
    const sel = gEl('wire');
    const prev = sel.value;
    sel.replaceChildren();
    WIRES[system].forEach(([v, t]) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = t; sel.appendChild(o);
    });
    if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
    gEl('lenUnit').textContent = system === 'metric' ? 'm' : 'ft';
  };

  const compute = () => {
    refreshWires();
    const V = fNum(gEl('volt'));
    const I = fNum(gEl('curr'));
    const len = fNum(gEl('len'));
    const area = parseFloat(gEl('wire').value) || 1;
    const rho = RHO[gEl('mat').value] || RHO.cu;
    const type = gEl('type').value;
    const pf = Math.max(0.1, Math.min(1, fNum(gEl('pf')) || 1));
    const limit = parseFloat(gEl('limit').value) || 3;
    const system = gEl('units').value;
    const lenM = system === 'metric' ? len : len * 0.3048;

    clearResults();
    if (V <= 0 || I <= 0 || len <= 0) {
      setText('resNote', 'Enter a positive voltage, current, and one-way length to see the estimate.');
      return;
    }

    const factor = type === '3ph' ? Math.sqrt(3) : 2;
    const vd = factor * lenM * I * rho / area;
    const pct = vd / V * 100;
    const vLoad = V - vd;
    const conductors = type === '3ph' ? 3 : 2;
    const lossW = conductors * I * I * rho * lenM / area;

    const allowable = V * limit / 100;
    const neededArea = factor * lenM * I * rho / allowable;
    const rec = WIRES[system].find(([a]) => parseFloat(a) >= neededArea) || WIRES[system][WIRES[system].length - 1];

    setText('resDrop', vd.toFixed(2) + ' V');
    setText('resPct', pct.toFixed(2) + '%');
    setText('resAtLoad', vLoad.toFixed(2) + ' V');
    setText('resRec', rec[1]);

    const ok = pct <= limit;
    let note = ok ? 'OK: drop is within your ' + limit + '% limit. ' : 'TOO HIGH: drop exceeds your ' + limit + '% limit. ';
    note += 'Power lost as heat \u2248 ' + lossW.toFixed(1) + ' W. ';
    note += 'Minimum area for ' + limit + '% is ' + neededArea.toFixed(2) + ' mm\u00B2. ';
    if (type !== 'dc') note += 'Power factor ' + pf.toFixed(2) + ' gives ~' + (V * I * pf / 1000).toFixed(2) + ' kW real power. ';
    note += 'Use the one-way cable length.';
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
    'Voltage Drop & Wire Size Calculator \u2014 Tools Maya',
    '',
    'Voltage: ' + gEl('volt').value + ' V | Current: ' + gEl('curr').value + ' A',
    'One-way length: ' + gEl('len').value + ' ' + gEl('lenUnit').textContent,
    'Wire: ' + gEl('wire').options[gEl('wire').selectedIndex].text,
    'Material: ' + gEl('mat').options[gEl('mat').selectedIndex].text,
    'Circuit: ' + gEl('type').options[gEl('type').selectedIndex].text,
    'Limit: ' + gEl('limit').options[gEl('limit').selectedIndex].text,
    '',
    'Voltage drop: ' + gEl('resDrop').textContent + ' (' + gEl('resPct').textContent + ')',
    'Voltage at load: ' + gEl('resAtLoad').textContent,
    'Minimum recommended size: ' + gEl('resRec').textContent,
    '',
    gEl('resNote').textContent,
    '',
    'Estimate only \u2014 follow local electrical code for final design.'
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
    a.download = 'voltage-drop-wire-size-result.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => {
    ['volt','curr','len','pf'].forEach(id => { gEl(id).value = ''; });
    gEl('units').value = 'imperial';
    gEl('mat').value = 'cu';
    gEl('type').value = 'dc';
    gEl('limit').value = '3';
    refreshWires();
    clearResults();
    hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);

  ['volt','curr','len','wire','mat','type','pf','limit','units'].forEach((id) => {
    const el = gEl(id);
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  });
  refreshWires();
}
