export function mount(container) {
  container.replaceChildren();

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
  disText.textContent = 'This tool helps learn IV drip-rate math. It is NOT a substitute for clinical verification, hospital protocol, or a clinician\u2019s judgment. Always double-check doses and rates before patient care.';
  disText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disCard.appendChild(disTitle);
  disCard.appendChild(disText);

  // ---- Input card ----
  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;

  const inTitle = document.createElement('div');
  inTitle.textContent = 'Enter what you know';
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

  const volInp = makeField('vol', 'Volume (ml)', 'e.g. 1000', 'ml');
  const hrInp = makeField('hr', 'Time \u2014 hours', '0', 'hr');
  const minInp = makeField('min', 'Time \u2014 minutes', '0', 'min');
  const dfBox = document.createElement('div');
  dfBox.style.cssText = 'display:grid;gap:6px;';
  const dflbl = document.createElement('label');
  dflbl.textContent = 'Drop factor';
  dflbl.style.cssText = labelStyle;
  const dfSel = document.createElement('select');
  dfSel.id = 'dfSel';
  dfSel.style.cssText = inputStyle;
  [10, 15, 20, 60].forEach((v) => {
    const o = document.createElement('option');
    o.value = String(v);
    o.textContent = v + ' gtt/ml' + (v === 60 ? ' (micro)' : '');
    dfSel.appendChild(o);
  });
  dfBox.appendChild(dflbl);
  dfBox.appendChild(dfSel);

  grid.appendChild(volInp);
  grid.appendChild(hrInp);
  grid.appendChild(minInp);
  grid.appendChild(dfBox);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Calculate drip rate';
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
  const dripRes = makeRes('Drip rate', 'resDrip');
  const flowRes = makeRes('Flow rate', 'resFlow');
  const timeRes = makeRes('Infusion time', 'resTime');
  const volRes = makeRes('Total volume', 'resVol');
  resGrid.appendChild(dripRes);
  resGrid.appendChild(flowRes);
  resGrid.appendChild(timeRes);
  resGrid.appendChild(volRes);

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
  outCard.appendChild(actRow);

  wrap.appendChild(disCard);
  wrap.appendChild(inCard);
  wrap.appendChild(progCard);
  wrap.appendChild(outCard);
  container.appendChild(wrap);

  // ---- Logic (100% client-side, no TextEncoder dependency) ----
  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => {
    const v = parseFloat((el && el.value) || '');
    return isNaN(v) ? 0 : v;
  };

  const setResult = (id, text) => {
    const el = gEl(id);
    if (el) el.textContent = text;
  };

  const clearResults = () => {
    ['resDrip','resFlow','resTime','resVol'].forEach((id) => setResult(id, '\u2014'));
  };

  const showProgress = (pct) => {
    progCard.style.display = '';
    progFill.style.width = pct + '%';
    progPct.textContent = pct + '%';
  };

  const hideProgress = () => { progCard.style.display = 'none'; };

  const compute = () => {
    const vol = fNum(gEl('vol'));
    const hrs = fNum(gEl('hr'));
    const mins = fNum(gEl('min'));
    const df = parseFloat(gEl('dfSel').value) || 15;

    const totalMins = hrs * 60 + mins;
    clearResults();

    if (vol > 0 && totalMins > 0) {
      // Drip rate (gtt/min) = (volume * dropFactor) / total minutes
      const drip = (vol * df) / totalMins;
      // Flow rate (ml/hr) = volume / hours
      const flow = hrs > 0 ? vol / hrs : (drip * 60) / df;
      // Infusion time (hr) = volume / flow
      const it = flow > 0 ? vol / flow : 0;
      setResult('resDrip', drip.toFixed(1) + ' gtt/min');
      setResult('resFlow', flow.toFixed(2) + ' ml/hr');
      setResult('resTime', totalMins + ' min (' + it.toFixed(2) + ' hr)');
      setResult('resVol', vol.toFixed(0) + ' ml');
    } else if (vol > 0 && hrs > 0) {
      const flow = vol / hrs;
      const drip = (flow * df) / 60;
      const itMins = (vol / flow) * 60;
      setResult('resDrip', drip.toFixed(1) + ' gtt/min');
      setResult('resFlow', flow.toFixed(2) + ' ml/hr');
      setResult('resTime', itMins.toFixed(0) + ' min (' + hrs.toFixed(2) + ' hr)');
      setResult('resVol', vol.toFixed(0) + ' ml');
    }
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
      'IV Drip Rate & Infusion Time Calculator \u2014 Tools Maya',
      'Volume: ' + gEl('vol').value + ' ml',
      'Time: ' + gEl('hr').value + ' hr ' + gEl('min').value + ' min',
      'Drop factor: ' + gEl('dfSel').value + ' gtt/ml',
      '',
      'Drip rate: ' + gEl('resDrip').textContent,
      'Flow rate: ' + gEl('resFlow').textContent,
      'Infusion time: ' + gEl('resTime').textContent,
      'Total volume: ' + gEl('resVol').textContent,
      '',
      'Educational reference only \u2014 verify clinically before patient care.'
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
      'IV Drip Rate & Infusion Time Calculator \u2014 Tools Maya',
      '================================================',
      'Volume (ml): ' + gEl('vol').value,
      'Time (hr): ' + gEl('hr').value,
      'Time (min): ' + gEl('min').value,
      'Drop factor (gtt/ml): ' + gEl('dfSel').value,
      '',
      'Results:',
      '  Drip rate: ' + gEl('resDrip').textContent,
      '  Flow rate: ' + gEl('resFlow').textContent,
      '  Infusion time: ' + gEl('resTime').textContent,
      '  Total volume: ' + gEl('resVol').textContent,
      '',
      'Educational reference only \u2014 verify clinically before patient care.'
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'iv-drip-rate-result.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => {
    gEl('vol').value = '';
    gEl('hr').value = '';
    gEl('min').value = '';
    gEl('dfSel').value = '15';
    clearResults();
    hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);

  // Live recompute while typing
  [gEl('vol'), gEl('hr'), gEl('min'), gEl('dfSel')].forEach((el) => {
    el.addEventListener('input', compute);
  });
}
