export function mount(container) {
  container.replaceChildren();

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:14px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;display:grid;gap:12px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  // ---- Disclaimer card ----
  const disCard = document.createElement('div');
  disCard.style.cssText = cardStyle + 'border-left:3px solid var(--warning,#f59e0b);';
  const disTitle = document.createElement('div');
  disTitle.textContent = 'Estimate only \u2014 not a verified carbon audit';
  disTitle.style.cssText = 'font-weight:700;color:var(--warning,#f59e0b);font-size:0.9rem;margin-bottom:4px;';
  const disText = document.createElement('div');
  disText.textContent = 'Results are approximate estimates using standard emission factors. For certified reporting use a professional carbon accounting service.';
  disText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disCard.appendChild(disTitle);
  disCard.appendChild(disText);

  // ---- Input card ----
  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;

  const inTitle = document.createElement('div');
  inTitle.textContent = 'Enter your household details';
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

  const elecInp = makeField('elec', 'Monthly electricity (kWh)', 'e.g. 300', 'kWh/mo');
  const gasInp = makeField('gas', 'Monthly natural gas (therms)', 'e.g. 50', 'therms/mo');
  const oilInp = makeField('oil', 'Monthly heating oil (gallons)', 'e.g. 40', 'gal/mo');
  const carInp = makeField('car', 'Monthly car mileage', 'e.g. 800', 'mi/mo');
  const flightInp = makeField('flight', 'Yearly flight hours', 'e.g. 10', 'hr/yr');
  const meatInp = makeField('meat', 'Meat servings per week', 'e.g. 12', 'servings/wk');

  grid.appendChild(elecInp);
  grid.appendChild(gasInp);
  grid.appendChild(oilInp);
  grid.appendChild(carInp);
  grid.appendChild(flightInp);
  grid.appendChild(meatInp);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Calculate footprint';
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
  outTitle.textContent = 'Annual Carbon Footprint';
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
  const homeRes = makeRes('Home energy', 'resHome');
  const travelRes = makeRes('Travel & transport', 'resTravel');
  const foodRes = makeRes('Food & diet', 'resFood');
  const totalRes = makeRes('Total CO2e/yr', 'resTotal');
  resGrid.appendChild(homeRes);
  resGrid.appendChild(travelRes);
  resGrid.appendChild(foodRes);
  resGrid.appendChild(totalRes);

  const cmpRow = document.createElement('div');
  cmpRow.style.cssText = 'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;margin-top:8px;display:grid;gap:6px;';
  const cmpTitle = document.createElement('div');
  cmpTitle.textContent = 'Comparison';
  cmpTitle.style.cssText = 'font-weight:700;font-size:0.9rem;color:var(--text,#f3f4f6);';
  const cmpText = document.createElement('div');
  cmpText.id = 'resComparison';
  cmpText.textContent = '\u2014';
  cmpText.style.cssText = 'font-size:0.88rem;color:var(--text-muted,#9aa4b2);line-height:1.45;';
  cmpRow.appendChild(cmpTitle);
  cmpRow.appendChild(cmpText);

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
  outCard.appendChild(cmpRow);
  outCard.appendChild(actRow);

  wrap.appendChild(disCard);
  wrap.appendChild(inCard);
  wrap.appendChild(progCard);
  wrap.appendChild(outCard);
  container.appendChild(wrap);

  // ---- Logic (100% client-side) ----
  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => {
    const v = parseFloat((el && el.value) || '');
    return isNaN(v) ? 0 : v;
  };

  // Emission factors (kg CO2e per unit, annualized where noted)
  const EF = {
    elec: 0.45,   // kg CO2e per kWh (grid average)
    gas: 5.3,     // kg CO2e per therm
    oil: 10.2,    // kg CO2e per gallon
    car: 0.21,    // kg CO2e per mile (avg passenger vehicle)
    flight: 90,   // kg CO2e per flight hour
    meat: 6.0,    // kg CO2e per meat serving (weekly * 52)
  };

  // Averages (kg CO2e per household per year)
  const AVG = { global: 4000, us: 16000, in: 2000, br: 2300, ru: 11000 };

  const setResult = (id, text) => {
    const el = gEl(id);
    if (el) el.textContent = text;
  };

  const clearResults = () => {
    ['resHome','resTravel','resFood','resTotal','resComparison'].forEach((id) => setResult(id, '\u2014'));
  };

  const showProgress = (pct) => {
    progCard.style.display = '';
    progFill.style.width = pct + '%';
    progPct.textContent = pct + '%';
  };

  const hideProgress = () => { progCard.style.display = 'none'; };

  const compute = () => {
    const elec = fNum(gEl('elec'));   // kWh/mo
    const gas = fNum(gEl('gas'));     // therms/mo
    const oil = fNum(gEl('oil'));     // gal/mo
    const car = fNum(gEl('car'));     // mi/mo
    const flight = fNum(gEl('flight')); // hr/yr
    const meat = fNum(gEl('meat'));   // servings/wk

    clearResults();

    const home = (elec * EF.elec + gas * EF.gas + oil * EF.oil) * 12;
    const travel = car * EF.car * 12 + flight * EF.flight;
    const food = meat * EF.meat * 52;
    const total = home + travel + food;

    setResult('resHome', home.toFixed(1) + ' kg CO2e');
    setResult('resTravel', travel.toFixed(1) + ' kg CO2e');
    setResult('resFood', food.toFixed(1) + ' kg CO2e');
    setResult('resTotal', total.toFixed(0) + ' kg CO2e/yr');

    // Comparison text
    const lines = [];
    Object.entries(AVG).forEach(([key, avg]) => {
      const pct = ((total / avg) * 100).toFixed(0);
      const label = key === 'global' ? 'Global avg' : key.toUpperCase();
      lines.push(label + ': ' + pct + '% of avg');
    });
    gEl('resComparison').textContent = lines.join('   \u2022   ');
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
      'Household Carbon Footprint Calculator \u2014 Tools Maya',
      '',
      'Home energy: ' + gEl('resHome').textContent,
      'Travel & transport: ' + gEl('resTravel').textContent,
      'Food & diet: ' + gEl('resFood').textContent,
      'Total: ' + gEl('resTotal').textContent,
      '',
      'Comparison: ' + gEl('resComparison').textContent,
      '',
      'Estimate only \u2014 not a verified carbon audit.'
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
      'Household Carbon Footprint Calculator \u2014 Tools Maya',
      '================================================',
      'Home energy (kg CO2e/yr): ' + gEl('resHome').textContent,
      'Travel & transport (kg CO2e/yr): ' + gEl('resTravel').textContent,
      'Food & diet (kg CO2e/yr): ' + gEl('resFood').textContent,
      'Total CO2e/yr: ' + gEl('resTotal').textContent,
      '',
      'Comparison: ' + gEl('resComparison').textContent,
      '',
      'Estimate only \u2014 not a verified carbon audit.'
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'carbon-footprint-result.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => {
    gEl('elec').value = '';
    gEl('gas').value = '';
    gEl('oil').value = '';
    gEl('car').value = '';
    gEl('flight').value = '';
    gEl('meat').value = '';
    clearResults();
    hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);

  // Live recompute while typing
  [gEl('elec'), gEl('gas'), gEl('oil'), gEl('car'), gEl('flight'), gEl('meat')].forEach((el) => {
    el.addEventListener('input', compute);
  });
}
