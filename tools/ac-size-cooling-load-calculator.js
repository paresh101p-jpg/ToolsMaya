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
  infoTitle.textContent = 'Right-size your AC, without the sales pitch';
  infoTitle.style.cssText = 'font-weight:700;color:var(--accent,#a5b4fc);font-size:0.92rem;margin-bottom:4px;';
  const infoText = document.createElement('div');
  infoText.textContent = 'An undersized AC runs nonstop; an oversized one short-cycles and wastes power. This estimator uses a common HVAC cooling-load method with your room size, sun, insulation, people, and devices. It is a planning estimate, not a Manual J engineering calculation.';
  infoText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  infoCard.appendChild(infoTitle);
  infoCard.appendChild(infoText);

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;
  const inTitle = document.createElement('div');
  inTitle.textContent = 'Room & usage details';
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

  const lenInp = makeField('len', 'Room length', 'e.g. 15', 'ft', 15);
  const widInp = makeField('wid', 'Room width', 'e.g. 12', 'ft', 12);
  const htInp = makeField('ht', 'Ceiling height', '8', 'ft', 8);
  const sunSel = makeSelect('sun', 'Sun exposure', [['low','Shaded / little sun'],['medium','Some afternoon sun'],['high','Strong direct sun all day']]);
  const insSel = makeSelect('ins', 'Insulation', [['poor','Poor / old windows'],['average','Average'],['good','Good / double glazed']]);
  const winInp = makeField('win', 'Number of windows', 'e.g. 2', 'windows', 2);
  const pplInp = makeField('ppl', 'People in room', 'e.g. 3', 'people', 3);
  const devInp = makeField('dev', 'Heat-generating devices', 'e.g. 2', 'devices', 2);
  const zoneSel = makeSelect('zone', 'Climate', [['mild','Mild / coastal'],['hot','Hot summer'],['veryhot','Very hot & humid']]);
  const hoursInp = makeField('hours', 'AC run hours / day', 'e.g. 8', 'hr/day', 8);
  const curSel = makeSelect('cur', 'Currency', [['USD','USD ($)'],['EUR','EUR (€)'],['GBP','GBP (£)'],['INR','INR (₹)'],['CAD','CAD (C$)'],['AUD','AUD (A$)'],['JPY','JPY (¥)'],['AED','AED (د.إ)'],['SGD','SGD (S$)'],['CHF','CHF (Fr)'],['CNY','CNY (¥)'],['SAR','SAR (﷼)'],['BRL','BRL (R$)']]);
  const rateInp = makeField('rate', 'Electricity rate', 'e.g. 0.15', 'per kWh', 0.15);

  [lenInp, widInp, htInp, sunSel, insSel, winInp, pplInp, devInp, zoneSel, hoursInp, curSel, rateInp].forEach(el => grid.appendChild(el));

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.id = 'calcBtn';
  calcBtn.textContent = 'Calculate AC size';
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
  outTitle.textContent = 'Recommended AC size';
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
    val.style.cssText = 'font-size:1.3rem;font-weight:700;color:var(--accent,#6366f1);font-family:monospace;';
    box.appendChild(lbl);
    box.appendChild(val);
    return box;
  };
  resGrid.appendChild(makeRes('Cooling load', 'resBtu'));
  resGrid.appendChild(makeRes('AC capacity', 'resTon'));
  resGrid.appendChild(makeRes('Monthly energy', 'resKwh'));
  resGrid.appendChild(makeRes('Est. monthly cost', 'resCost'));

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
  disc.textContent = 'Estimates use a simplified cooling-load method. For a real installation, ask for a Manual J load calculation that accounts for walls, windows, orientation, ducts, and local climate.';

  wrap.appendChild(infoCard);
  wrap.appendChild(inCard);
  wrap.appendChild(progCard);
  wrap.appendChild(outCard);
  wrap.appendChild(disc);
  container.appendChild(wrap);

  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => { const v = parseFloat((el && el.value) || ''); return isNaN(v) ? 0 : v; };
  const setText = (id, t) => { const el = gEl(id); if (el) el.textContent = t; };

  const SUN = { low: 0.9, medium: 1.0, high: 1.15 };
  const INS = { poor: 1.15, average: 1.0, good: 0.88 };
  const ZONE = { mild: 0.9, hot: 1.0, veryhot: 1.12 };

  const clearResults = () => {
    ['resBtu','resTon','resKwh','resCost','resNote'].forEach(id => setText(id, '\u2014'));
  };

  const showProgress = (pct) => {
    progCard.style.display = '';
    gEl('progFill').style.width = pct + '%';
    gEl('progPct').textContent = pct + '%';
  };
  const hideProgress = () => { progCard.style.display = 'none'; };

  const standardTon = (tons) => {
    const steps = [0.5, 0.75, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5];
    for (const s of steps) if (tons <= s + 0.15) return s;
    return Math.ceil(tons * 2) / 2;
  };

  const compute = () => {
    const len = fNum(gEl('len'));
    const wid = fNum(gEl('wid'));
    const ht = fNum(gEl('ht')) || 8;
    const sun = SUN[gEl('sun').value] || 1;
    const ins = INS[gEl('ins').value] || 1;
    const win = fNum(gEl('win'));
    const ppl = fNum(gEl('ppl'));
    const dev = fNum(gEl('dev'));
    const zone = ZONE[gEl('zone').value] || 1;
    const hours = fNum(gEl('hours'));
    const rate = fNum(gEl('rate'));

    clearResults();
    if (len <= 0 || wid <= 0) {
      setText('resNote', 'Enter a valid room length and width to see the estimate.');
      return;
    }

    const area = len * wid;
    let btu = area * 20;                       // baseline per sq ft
    btu *= (ht / 8);                           // taller rooms need more
    btu *= sun * ins * zone;
    btu += win * 1000;                         // each window
    btu += ppl * 600;                          // each person
    btu += dev * 500;                          // each heat source

    const tons = btu / 12000;
    const rec = standardTon(tons);

    // Energy: ~0.75 kW electrical input per ton of cooling, run hours/day * 30
    const kw = rec * 0.75;
    const kwh = kw * hours * 30;
    const cost = kwh * rate;
    const cur = gEl('cur').value;

    setText('resBtu', Math.round(btu).toLocaleString() + ' BTU/hr');
    setText('resTon', rec + ' ton (' + (rec * 12000).toLocaleString() + ' BTU)');
    setText('resKwh', Math.round(kwh).toLocaleString() + ' kWh/mo');
    setText('resCost', cur + ' ' + cost.toFixed(2) + '/mo');

    let note = 'Room ' + area.toFixed(0) + ' sq ft with ' + ht + ' ft ceilings needs about ' + Math.round(btu).toLocaleString() + ' BTU/hr (' + tons.toFixed(2) + ' tons). ';
    note += 'Recommended standard size: ' + rec + ' ton. ';
    if (tons > rec) note += 'Load is slightly above this size; a half-step up may be safer in peak heat. ';
    note += 'Cost estimate assumes ' + hours + ' hr/day at ' + cur + ' ' + rate + '/kWh.';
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
    'AC Size & Cooling Load Calculator \u2014 Tools Maya',
    '',
    'Room: ' + gEl('len').value + ' x ' + gEl('wid').value + ' ft, ' + gEl('ht').value + ' ft ceiling',
    'Sun: ' + gEl('sun').options[gEl('sun').selectedIndex].text,
    'Insulation: ' + gEl('ins').options[gEl('ins').selectedIndex].text,
    'Windows: ' + gEl('win').value + ' | People: ' + gEl('ppl').value + ' | Devices: ' + gEl('dev').value,
    'Climate: ' + gEl('zone').options[gEl('zone').selectedIndex].text + ' | Run hours/day: ' + gEl('hours').value,
    '',
    'Cooling load: ' + gEl('resBtu').textContent,
    'Recommended AC: ' + gEl('resTon').textContent,
    'Monthly energy: ' + gEl('resKwh').textContent,
    'Est. cost: ' + gEl('resCost').textContent,
    '',
    gEl('resNote').textContent,
    '',
    'Planning estimate only \u2014 confirm with a Manual J load calculation.'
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
    a.download = 'ac-size-result.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => {
    ['len','wid','win','ppl','dev','hours'].forEach(id => { gEl(id).value = ''; });
    gEl('ht').value = '8';
    gEl('rate').value = '';
    gEl('sun').value = 'low';
    gEl('ins').value = 'average';
    gEl('zone').value = 'hot';
    gEl('cur').value = 'USD';
    clearResults();
    hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);

  ['len','wid','ht','sun','ins','win','ppl','dev','zone','hours','cur','rate'].forEach((id) => {
    const el = gEl(id);
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  });
}
