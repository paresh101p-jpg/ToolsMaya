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
  infoTitle.textContent = 'Solar panel angle, made practical';
  infoTitle.style.cssText = 'font-weight:700;color:var(--accent,#a5b4fc);font-size:0.92rem;margin-bottom:4px;';
  const infoText = document.createElement('div');
  infoText.textContent = 'Enter your latitude and select a month or season. This tool estimates the best tilt angle for solar panels and gives a practical azimuth direction. Results are general guidance, not a site-specific engineering design.';
  infoText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  infoCard.appendChild(infoTitle);
  infoCard.appendChild(infoText);

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;
  const inTitle = document.createElement('div');
  inTitle.textContent = 'Your location & setup';
  inTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const latBox = document.createElement('div');
  latBox.style.cssText = 'display:grid;gap:6px;';
  const latLbl = document.createElement('label');
  latLbl.textContent = 'Latitude (degrees)';
  latLbl.style.cssText = labelStyle;
  const latInp = document.createElement('input');
  latInp.type = 'number';
  latInp.id = 'lat';
  latInp.placeholder = 'e.g. 28.6 (Delhi)';
  latInp.step = 'any';
  latInp.min = '-90';
  latInp.max = '90';
  latInp.style.cssText = inputStyle;
  latBox.appendChild(latLbl);
  latBox.appendChild(latInp);

  const monthBox = document.createElement('div');
  monthBox.style.cssText = 'display:grid;gap:6px;';
  const monthLbl = document.createElement('label');
  monthLbl.textContent = 'Month / goal';
  monthLbl.style.cssText = labelStyle;
  const monthSel = document.createElement('select');
  monthSel.id = 'month';
  monthSel.style.cssText = inputStyle;
  const months = ['Year-round fixed','January','February','March','April','May','June','July','August','September','October','November','December','Summer max','Winter max'];
  months.forEach((m, i) => {
    const o = document.createElement('option');
    o.value = String(i); // 0 year-round, 1-12 months, 13 summer, 14 winter
    o.textContent = m;
    monthSel.appendChild(o);
  });
  monthBox.appendChild(monthLbl);
  monthBox.appendChild(monthSel);

  const roofBox = document.createElement('div');
  roofBox.style.cssText = 'display:grid;gap:6px;';
  const roofLbl = document.createElement('label');
  roofLbl.textContent = 'Roof / mount type';
  roofLbl.style.cssText = labelStyle;
  const roofSel = document.createElement('select');
  roofSel.id = 'roof';
  roofSel.style.cssText = inputStyle;
  [['flat','Flat roof / adjustable mount'],['pitched','Pitched roof (fixed)'],['ground','Ground mount (adjustable)']].forEach(([v,t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    roofSel.appendChild(o);
  });
  roofBox.appendChild(roofLbl);
  roofBox.appendChild(roofSel);

  grid.appendChild(latBox);
  grid.appendChild(monthBox);
  grid.appendChild(roofBox);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.id = 'calcBtn';
  calcBtn.textContent = 'Calculate angle';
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

  // Progress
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

  // Results
  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;
  const outTitle = document.createElement('div');
  outTitle.textContent = 'Recommended angles';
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
  resGrid.appendChild(makeRes('Best tilt (selected)', 'resTilt'));
  resGrid.appendChild(makeRes('Year-round fixed', 'resYear'));
  resGrid.appendChild(makeRes('Summer / Winter', 'resSeason'));
  resGrid.appendChild(makeRes('Azimuth direction', 'resAz'));

  const noteBox = document.createElement('div');
  noteBox.style.cssText = 'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;margin-top:8px;display:grid;gap:6px;';
  const noteTitle = document.createElement('div');
  noteTitle.textContent = 'Practical note';
  noteTitle.style.cssText = 'font-weight:700;font-size:0.9rem;color:var(--text,#f3f4f6);';
  const noteText = document.createElement('div');
  noteText.id = 'resNote';
  noteText.textContent = '\u2014';
  noteText.style.cssText = 'font-size:0.88rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  noteBox.appendChild(noteTitle);
  noteBox.appendChild(noteText);

  const tableWrap = document.createElement('div');
  tableWrap.style.cssText = 'overflow-x:auto;margin-top:8px;';
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.85rem;min-width:420px;';
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  ['Month','Suggested tilt','Tip'].forEach(h => {
    const th = document.createElement('th');
    th.textContent = h;
    th.style.cssText = 'text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.15));color:var(--text-muted,#9aa4b2);';
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  const tbody = document.createElement('tbody');
  tbody.id = 'monthTable';
  table.appendChild(thead);
  table.appendChild(tbody);
  tableWrap.appendChild(table);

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
  outCard.appendChild(tableWrap);
  outCard.appendChild(actRow);

  wrap.appendChild(infoCard);
  wrap.appendChild(inCard);
  wrap.appendChild(progCard);
  wrap.appendChild(outCard);
  container.appendChild(wrap);

  const gEl = (id) => document.getElementById(id);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  // Seasonal adjustment factors (degrees) relative to latitude for Northern hemisphere.
  // Positive means tilt more (steeper) for winter sun, negative for summer.
  const monthAdjustN = [15, 15, 10, 0, -10, -15, -15, -10, 0, 10, 15, 15];
  // For Southern hemisphere, seasons are flipped.
  const monthAdjustS = [-15, -10, 0, 10, 15, 15, 15, 10, 0, -10, -15, -15];

  const calcTiltForMonth = (absLat, monthIndex, isNorth) => {
    const adj = isNorth ? monthAdjustN[monthIndex] : monthAdjustS[monthIndex];
    return clamp(absLat + adj, 0, 90);
  };

  const getYearRound = (absLat) => clamp(absLat * 0.87, 0, 90); // common practical rule
  const getSummer = (absLat) => clamp(absLat * 0.87 - 15, 0, 90);
  const getWinter = (absLat) => clamp(absLat * 0.87 + 15, 0, 90);

  const setText = (id, t) => { const el = gEl(id); if (el) el.textContent = t; };

  const clearResults = () => {
    setText('resTilt', '\u2014');
    setText('resYear', '\u2014');
    setText('resSeason', '\u2014');
    setText('resAz', '\u2014');
    setText('resNote', '\u2014');
    const tb = gEl('monthTable');
    if (tb) tb.replaceChildren();
  };

  const renderTable = (absLat, isNorth) => {
    const tb = gEl('monthTable');
    tb.replaceChildren();
    monthNames.forEach((name, idx) => {
      const tr = document.createElement('tr');
      const tilt = calcTiltForMonth(absLat, idx, isNorth);
      const tip = tilt > absLat + 5 ? 'Steeper for low winter sun' : (tilt < absLat - 5 ? 'Flatter for high summer sun' : 'Near latitude angle');
      [name, tilt.toFixed(1) + '\u00B0', tip].forEach((txt) => {
        const td = document.createElement('td');
        td.textContent = txt;
        td.style.cssText = 'padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));color:var(--text,#e5e7eb);';
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
  };

  const showProgress = (pct) => {
    progCard.style.display = '';
    gEl('progFill').style.width = pct + '%';
    gEl('progPct').textContent = pct + '%';
  };
  const hideProgress = () => { progCard.style.display = 'none'; };

  const compute = () => {
    const latVal = parseFloat(gEl('lat').value);
    if (isNaN(latVal) || latVal < -90 || latVal > 90) {
      clearResults();
      setText('resNote', 'Please enter a valid latitude between -90 and 90.');
      return;
    }
    const absLat = Math.abs(latVal);
    const isNorth = latVal >= 0;
    const monthVal = parseInt(gEl('month').value, 10);
    const roof = gEl('roof').value;

    const yearRound = getYearRound(absLat);
    const summer = getSummer(absLat);
    const winter = getWinter(absLat);

    let selectedTilt = yearRound;
    let selectedLabel = 'Year-round fixed';
    if (monthVal >= 1 && monthVal <= 12) {
      selectedTilt = calcTiltForMonth(absLat, monthVal - 1, isNorth);
      selectedLabel = monthNames[monthVal - 1];
    } else if (monthVal === 13) {
      selectedTilt = summer;
      selectedLabel = 'Summer max';
    } else if (monthVal === 14) {
      selectedTilt = winter;
      selectedLabel = 'Winter max';
    }

    const azimuth = isNorth ? '180\u00B0 (True South)' : '0\u00B0 (True North)';
    setText('resTilt', selectedTilt.toFixed(1) + '\u00B0');
    setText('resYear', yearRound.toFixed(1) + '\u00B0');
    setText('resSeason', summer.toFixed(1) + '\u00B0 / ' + winter.toFixed(1) + '\u00B0');
    setText('resAz', azimuth);

    let note = (isNorth ? 'Northern hemisphere' : 'Southern hemisphere') + ': face panels ' + (isNorth ? 'toward true south' : 'toward true north') + '. ';
    note += 'Selected goal (' + selectedLabel + ') suggests about ' + selectedTilt.toFixed(1) + '\u00B0 tilt. ';
    if (roof === 'pitched') {
      note += 'For a fixed pitched roof, choose the closest practical roof pitch and prioritize correct azimuth and shade-free placement.';
    } else if (roof === 'flat') {
      note += 'On a flat roof, adjustable mounts can use seasonal tilt (flatter in summer, steeper in winter) for better yield.';
    } else {
      note += 'Ground mounts make seasonal adjustment easiest\u2014use the monthly table below if you can adjust 2\u20134 times a year.';
    }
    setText('resNote', note);
    renderTable(absLat, isNorth);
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

  const copyText = () => {
    const lines = [
      'Solar Panel Tilt & Azimuth Angle Calculator \u2014 Tools Maya',
      'Latitude: ' + gEl('lat').value,
      'Month/goal: ' + gEl('month').options[gEl('month').selectedIndex].text,
      'Roof/mount: ' + gEl('roof').options[gEl('roof').selectedIndex].text,
      '',
      'Best tilt (selected): ' + gEl('resTilt').textContent,
      'Year-round fixed: ' + gEl('resYear').textContent,
      'Summer / Winter: ' + gEl('resSeason').textContent,
      'Azimuth direction: ' + gEl('resAz').textContent,
      '',
      'Note: ' + gEl('resNote').textContent,
      '',
      'General guidance only \u2014 not a site-specific engineering design.'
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
      'Solar Panel Tilt & Azimuth Angle Calculator \u2014 Tools Maya',
      '============================================================',
      'Latitude: ' + gEl('lat').value,
      'Month/goal: ' + gEl('month').options[gEl('month').selectedIndex].text,
      'Roof/mount: ' + gEl('roof').options[gEl('roof').selectedIndex].text,
      '',
      'Best tilt (selected): ' + gEl('resTilt').textContent,
      'Year-round fixed: ' + gEl('resYear').textContent,
      'Summer / Winter: ' + gEl('resSeason').textContent,
      'Azimuth direction: ' + gEl('resAz').textContent,
      '',
      'Note: ' + gEl('resNote').textContent,
      '',
      'General guidance only \u2014 not a site-specific engineering design.'
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'solar-tilt-angle-result.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => {
    gEl('lat').value = '';
    gEl('month').value = '0';
    gEl('roof').value = 'flat';
    clearResults();
    hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);

  [gEl('lat'), gEl('month'), gEl('roof')].forEach((el) => {
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  });
}
