export function mount(container) {
  const ZONES = [
    { zone: 'Z1', name: 'Active Recovery', minPct: 0, maxPct: 55, purpose: 'Easy spinning, recovery between hard efforts' },
    { zone: 'Z2', name: 'Endurance', minPct: 56, maxPct: 75, purpose: 'Aerobic base, fat oxidation, long steady rides' },
    { zone: 'Z3', name: 'Tempo', minPct: 76, maxPct: 90, purpose: 'Sustained aerobic pressure, gran fondo pace' },
    { zone: 'Z4', name: 'Lactate Threshold', minPct: 91, maxPct: 105, purpose: 'FTP building, time-trial & sustained climb pace' },
    { zone: 'Z5', name: 'VO2 Max', minPct: 106, maxPct: 120, purpose: '3–8 min maximal aerobic intervals' },
    { zone: 'Z6', name: 'Anaerobic Capacity', minPct: 121, maxPct: 150, purpose: '30s–2 min hard surges & short punchy climbs' },
    { zone: 'Z7', name: 'Neuromuscular Power', minPct: 151, maxPct: null, purpose: '5–15s max sprints (not FTP-limited)' }
  ];

  const WKG_TIERS = {
    male: [
      { label: 'World Class', min: 5.7, cat: 'Pro / Cat 1+' },
      { label: 'Exceptional', min: 5.0, cat: 'Cat 1 / Elite' },
      { label: 'Very Good', min: 4.3, cat: 'Cat 2' },
      { label: 'Good', min: 3.6, cat: 'Cat 3' },
      { label: 'Moderate', min: 2.9, cat: 'Cat 4' },
      { label: 'Fair', min: 2.2, cat: 'Cat 5 / Novice' },
      { label: 'Untrained', min: 0, cat: 'Beginner' }
    ],
    female: [
      { label: 'World Class', min: 5.0, cat: 'Pro / Cat 1+' },
      { label: 'Exceptional', min: 4.3, cat: 'Cat 1 / Elite' },
      { label: 'Very Good', min: 3.7, cat: 'Cat 2' },
      { label: 'Good', min: 3.1, cat: 'Cat 3' },
      { label: 'Moderate', min: 2.5, cat: 'Cat 4' },
      { label: 'Fair', min: 1.9, cat: 'Cat 5 / Novice' },
      { label: 'Untrained', min: 0, cat: 'Beginner' }
    ]
  };

  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .ftp-wrap { max-width: 960px; margin: 0 auto; font-family: inherit; color: inherit; }
    .ftp-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .ftp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .ftp-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px; opacity: 0.9; }
    .ftp-field input, .ftp-field select { width: 100%; padding: 10px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.95rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .ftp-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; align-items: center; }
    .ftp-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
    .ftp-btn-primary { background: #2563eb; color: #fff; }
    .ftp-btn-secondary { background: var(--border-color, #e2e8f0); color: inherit; }
    .ftp-progress-wrap { display: none; margin-top: 12px; }
    .ftp-progress-bar { width: 100%; height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .ftp-progress-fill { height: 100%; width: 0%; background: #2563eb; transition: width 0.15s ease; }
    .ftp-progress-text { font-size: 0.8rem; margin-top: 4px; opacity: 0.8; }
    .ftp-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .ftp-kpi { background: var(--card-bg, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); border-radius: 10px; padding: 14px; }
    .ftp-kpi-label { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.75; }
    .ftp-kpi-val { font-size: 1.45rem; font-weight: 700; margin-top: 4px; color: #2563eb; }
    .ftp-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .ftp-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; min-width: 560px; }
    .ftp-table th, .ftp-table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border-color, #e2e8f0); }
    .ftp-table th { font-weight: 600; font-size: 0.82rem; text-transform: uppercase; opacity: 0.8; }
    .ftp-badge { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; background: rgba(37,99,235,0.12); color: #2563eb; }
    .ftp-error { color: #dc2626; font-size: 0.88rem; margin-top: 8px; display: none; }
  `;
  container.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'ftp-wrap';
  container.appendChild(wrap);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Input Card
  const inputCard = el('div', 'ftp-card');
  const grid = el('div', 'ftp-grid');

  function makeField(labelText, inputEl) {
    const f = el('div', 'ftp-field');
    const lbl = el('label', '', labelText);
    f.appendChild(lbl);
    f.appendChild(inputEl);
    return f;
  }

  const testTypeSel = el('select');
  [
    ['direct', 'Direct FTP (Watts)'],
    ['20min', '20-Min Test (Avg Watts × 0.95)'],
    ['8min', '8-Min Test (Avg Watts × 0.90)'],
    ['ramp', 'Ramp Test (Max 1-Min Watts × 0.75)']
  ].forEach(([val, txt]) => {
    const opt = el('option', '', txt);
    opt.value = val;
    testTypeSel.appendChild(opt);
  });

  const powerInput = el('input');
  powerInput.type = 'number';
  powerInput.min = '40';
  powerInput.max = '700';
  powerInput.value = '250';

  const weightInput = el('input');
  weightInput.type = 'number';
  weightInput.min = '30';
  weightInput.max = '400';
  weightInput.step = '0.1';
  weightInput.value = '72';

  const unitSel = el('select');
  [['kg', 'Kilograms (kg)'], ['lbs', 'Pounds (lbs)']].forEach(([val, txt]) => {
    const opt = el('option', '', txt);
    opt.value = val;
    unitSel.appendChild(opt);
  });

  const genderSel = el('select');
  [['male', 'Male'], ['female', 'Female']].forEach(([val, txt]) => {
    const opt = el('option', '', txt);
    opt.value = val;
    genderSel.appendChild(opt);
  });

  const climbDistInput = el('input');
  climbDistInput.type = 'number';
  climbDistInput.min = '0.5';
  climbDistInput.max = '100';
  climbDistInput.step = '0.1';
  climbDistInput.value = '10';

  const climbGradeInput = el('input');
  climbGradeInput.type = 'number';
  climbGradeInput.min = '1';
  climbGradeInput.max = '25';
  climbGradeInput.step = '0.5';
  climbGradeInput.value = '7';

  const climbPctInput = el('input');
  climbPctInput.type = 'number';
  climbPctInput.min = '50';
  climbPctInput.max = '120';
  climbPctInput.value = '95';

  grid.appendChild(makeField('FTP Test Method', testTypeSel));
  grid.appendChild(makeField('Test Power (Watts)', powerInput));
  grid.appendChild(makeField('Rider Weight', weightInput));
  grid.appendChild(makeField('Weight Unit', unitSel));
  grid.appendChild(makeField('Rider Category', genderSel));
  grid.appendChild(makeField('Climb Distance (km)', climbDistInput));
  grid.appendChild(makeField('Avg Climb Grade (%)', climbGradeInput));
  grid.appendChild(makeField('Target Climb Effort (% FTP)', climbPctInput));

  inputCard.appendChild(grid);

  const actions = el('div', 'ftp-actions');
  const calcBtn = el('button', 'ftp-btn ftp-btn-primary', 'Calculate Power Zones');
  const copyBtn = el('button', 'ftp-btn ftp-btn-secondary', 'Copy Summary');
  const csvBtn = el('button', 'ftp-btn ftp-btn-secondary', 'Download CSV');
  actions.appendChild(calcBtn);
  actions.appendChild(copyBtn);
  actions.appendChild(csvBtn);
  inputCard.appendChild(actions);

  const errBox = el('div', 'ftp-error');
  inputCard.appendChild(errBox);

  const progWrap = el('div', 'ftp-progress-wrap');
  const progBar = el('div', 'ftp-progress-bar');
  const progFill = el('div', 'ftp-progress-fill');
  progBar.appendChild(progFill);
  const progText = el('div', 'ftp-progress-text', 'Calculating: 0%');
  progWrap.appendChild(progBar);
  progWrap.appendChild(progText);
  inputCard.appendChild(progWrap);

  wrap.appendChild(inputCard);

  // Results Card
  const resultsCard = el('div', 'ftp-card');
  const kpis = el('div', 'ftp-kpis');
  const kpiFtp = el('div', 'ftp-kpi');
  const kpiWkg = el('div', 'ftp-kpi');
  const kpiRank = el('div', 'ftp-kpi');
  const kpiClimb = el('div', 'ftp-kpi');

  function setKpi(box, label, value) {
    box.textContent = '';
    box.appendChild(el('div', 'ftp-kpi-label', label));
    box.appendChild(el('div', 'ftp-kpi-val', value));
  }

  kpis.appendChild(kpiFtp);
  kpis.appendChild(kpiWkg);
  kpis.appendChild(kpiRank);
  kpis.appendChild(kpiClimb);
  resultsCard.appendChild(kpis);

  const tableWrap = el('div', 'ftp-table-wrap');
  const table = el('table', 'ftp-table');
  const thead = el('thead');
  const headRow = el('tr');
  ['Zone', 'Name', '% FTP', 'Watts', 'W/kg', 'Training Purpose'].forEach(h => {
    headRow.appendChild(el('th', '', h));
  });
  thead.appendChild(headRow);
  const tbody = el('tbody');
  table.appendChild(thead);
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  resultsCard.appendChild(tableWrap);
  wrap.appendChild(resultsCard);

  let lastState = null;

  function compute() {
    errBox.style.display = 'none';
    const rawPower = parseFloat(powerInput.value);
    const rawWeight = parseFloat(weightInput.value);
    const distKm = parseFloat(climbDistInput.value) || 10;
    const gradePct = parseFloat(climbGradeInput.value) || 7;
    const climbEffort = parseFloat(climbPctInput.value) || 95;

    if (!Number.isFinite(rawPower) || rawPower <= 0 || !Number.isFinite(rawWeight) || rawWeight <= 0) {
      errBox.textContent = 'Please enter valid positive numbers for power and rider weight.';
      errBox.style.display = 'block';
      return null;
    }

    const mult = testTypeSel.value === '20min' ? 0.95 : testTypeSel.value === '8min' ? 0.90 : testTypeSel.value === 'ramp' ? 0.75 : 1.0;
    const ftp = Math.round(rawPower * mult);
    const weightKg = unitSel.value === 'lbs' ? rawWeight * 0.45359237 : rawWeight;
    const wkg = ftp / weightKg;

    const tiers = WKG_TIERS[genderSel.value] || WKG_TIERS.male;
    const tier = tiers.find(t => wkg >= t.min) || tiers[tiers.length - 1];

    // Climb time estimate: P = (m_total * g * (grade + Crr)) * v  (with bike+gear ~ 8.5 kg, Crr = 0.004)
    const totalMass = weightKg + 8.5;
    const climbWatts = ftp * (climbEffort / 100);
    const slope = gradePct / 100;
    const force = totalMass * 9.80665 * (slope + 0.004);
    const speedMs = Math.max(1.0, climbWatts / force);
    const climbMinutes = (distKm * 1000) / speedMs / 60;
    const hrs = Math.floor(climbMinutes / 60);
    const mins = Math.round(climbMinutes % 60);
    const climbStr = hrs > 0 ? `${hrs}h ${mins}m` : `${mins} min`;

    const rows = ZONES.map(z => {
      const minW = Math.round((ftp * z.minPct) / 100);
      const maxW = z.maxPct ? Math.round((ftp * z.maxPct) / 100) : null;
      const wattsStr = maxW ? `${minW}–${maxW} W` : `${minW}+ W`;
      const wkgStr = maxW
        ? `${(minW / weightKg).toFixed(2)}–${(maxW / weightKg).toFixed(2)}`
        : `${(minW / weightKg).toFixed(2)}+`;
      const pctStr = z.maxPct ? `${z.minPct}–${z.maxPct}%` : `>${z.minPct}%`;
      return { ...z, pctStr, wattsStr, wkgStr };
    });

    lastState = { ftp, weightKg, wkg, tier, climbStr, distKm, gradePct, rows };
    return lastState;
  }

  function renderResults(state) {
    if (!state) return;
    setKpi(kpiFtp, 'Estimated FTP', `${state.ftp} W`);
    setKpi(kpiWkg, 'Power-to-Weight', `${state.wkg.toFixed(2)} W/kg`);
    setKpi(kpiRank, 'Rider Benchmark', `${state.tier.label} (${state.tier.cat})`);
    setKpi(kpiClimb, `${state.distKm}km @ ${state.gradePct}% Climb`, state.climbStr);

    tbody.textContent = '';
    state.rows.forEach(r => {
      const tr = el('tr');
      const tdZone = el('td');
      tdZone.appendChild(el('span', 'ftp-badge', r.zone));
      tr.appendChild(tdZone);
      tr.appendChild(el('td', '', r.name));
      tr.appendChild(el('td', '', r.pctStr));
      tr.appendChild(el('td', '', r.wattsStr));
      tr.appendChild(el('td', '', r.wkgStr));
      tr.appendChild(el('td', '', r.purpose));
      tbody.appendChild(tr);
    });
  }

  function runWithProgress(onDone) {
    progWrap.style.display = 'block';
    let pct = 0;
    progFill.style.width = '0%';
    progText.textContent = 'Calculating: 0%';
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 25);
      progFill.style.width = `${pct}%`;
      progText.textContent = pct < 100 ? `Calculating: ${pct}%` : 'Done: 100%';
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          progWrap.style.display = 'none';
        }, 500);
        onDone();
      }
    }, 45);
  }

  calcBtn.addEventListener('click', () => {
    const state = compute();
    if (state) runWithProgress(() => renderResults(state));
  });

  copyBtn.addEventListener('click', async () => {
    const state = lastState || compute();
    if (!state) return;
    const lines = [
      `Cycling FTP: ${state.ftp} W (${state.wkg.toFixed(2)} W/kg — ${state.tier.label})`,
      `Climb Est (${state.distKm}km @ ${state.gradePct}%): ${state.climbStr}`,
      ...state.rows.map(r => `${r.zone} ${r.name} (${r.pctStr}): ${r.wattsStr} | ${r.wkgStr} W/kg`)
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 1500);
    } catch {
      errBox.textContent = 'Clipboard permission denied. Please use Download CSV instead.';
      errBox.style.display = 'block';
    }
  });

  csvBtn.addEventListener('click', () => {
    const state = lastState || compute();
    if (!state) return;
    const csvRows = [
      ['Zone', 'Name', 'Percent FTP', 'Watts', 'W/kg', 'Purpose'].join(','),
      ...state.rows.map(r => [r.zone, `"${r.name}"`, r.pctStr, r.wattsStr, r.wkgStr, `"${r.purpose}"`].join(','))
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cycling-ftp-zones-${state.ftp}w.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  [testTypeSel, powerInput, weightInput, unitSel, genderSel, climbDistInput, climbGradeInput, climbPctInput].forEach(inp => {
    inp.addEventListener('input', () => {
      const state = compute();
      if (state) renderResults(state);
    });
  });

  renderResults(compute());
}
