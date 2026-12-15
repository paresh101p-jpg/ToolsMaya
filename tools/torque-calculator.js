export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Torque Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Calculate torque (τ = F × r × sin θ). Pick what you want to find — torque, force, distance or angle — enter the other values, and get the result instantly with unit conversion. Everything runs locally in your browser.</p>
      </div>

      <!-- Mode selector -->
      <div class="mb-6 flex flex-wrap gap-2">
        <button id="modeTorque" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-blue-600 text-white font-medium text-sm transition">Torque (τ)</button>
        <button id="modeForce" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Force (F)</button>
        <button id="modeDistance" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Distance (r)</button>
        <button id="modeAngle" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Angle (θ)</button>
      </div>

      <!-- Unit selector -->
      <div class="mb-6 flex flex-wrap gap-2">
        <span class="text-sm font-medium text-slate-700 dark:text-slate-300">Torque unit:</span>
        <button id="unitNm" class="unit-btn px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-blue-600 text-white font-medium text-sm transition">N·m</button>
        <button id="unitLbft" class="unit-btn px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">lb·ft</button>
        <button id="unitKgfm" class="unit-btn px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">kgf·m</button>
      </div>

      <!-- Inputs (populated by mode) -->
      <div id="inputGroup" class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <!-- Populated dynamically -->
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating torque...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Result card -->
      <div id="resultCard" class="hidden mb-8 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
        <p id="resultLabel" class="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mb-1">Result</p>
        <p id="resultValue" class="text-4xl font-bold text-blue-600 dark:text-blue-400">0</p>
        <p id="resultFormula" class="text-xs text-slate-500 dark:text-slate-400 mt-2"></p>
      </div>

      <!-- Breakdown Table -->
      <div id="breakdownWrap" class="hidden overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">Step</th>
              <th class="p-3">Calculation</th>
              <th class="p-3">Result</th>
            </tr>
          </thead>
          <tbody id="breakdownBody" class="divide-y divide-slate-200 dark:divide-slate-800 text-sm text-slate-600 dark:text-slate-400">
            <!-- Populated dynamically -->
          </tbody>
        </table>
      </div>

      <!-- Export + Reset -->
      <div class="mt-6 flex gap-3">
        <button id="exportBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-6 rounded-xl transition">Export CSV</button>
        <button id="resetBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-6 rounded-xl transition">Reset</button>
      </div>
    </div>
  `;

  const $ = (id) => document.getElementById(id);
  const formatNum = (v) => Number.isFinite(v) ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '0';

  // Torque unit conversion factors (to N·m)
  const UNIT_TO_NM = { 'N·m': 1, 'lb·ft': 1.35582, 'kgf·m': 9.80665 };
  const NM_TO_UNIT = { 'N·m': 1, 'lb·ft': 0.737562, 'kgf·m': 0.101972 };

  let state = {
    mode: 'torque',
    unit: 'N·m',
    f: 10,      // Force (N)
    r: 0.5,     // Distance (m)
    theta: 90,  // Angle (deg)
    torque: 5   // Torque (N·m)
  };

  const modeLabels = {
    torque: 'Torque (τ)',
    force: 'Force (F)',
    distance: 'Distance (r)',
    angle: 'Angle (θ)'
  };

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.remove('border-blue-600', 'bg-blue-600', 'text-white');
      btn.classList.add('border-slate-300', 'bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
    });
    const active = document.getElementById('mode' + mode.charAt(0).toUpperCase() + mode.slice(1));
    if (active) {
      active.classList.remove('border-slate-300', 'bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
      active.classList.add('border-blue-600', 'bg-blue-600', 'text-white');
    }
    renderInputs();
    calculate();
  }

  function setUnit(unit) {
    state.unit = unit;
    document.querySelectorAll('.unit-btn').forEach(btn => {
      btn.classList.remove('border-blue-600', 'bg-blue-600', 'text-white');
      btn.classList.add('border-slate-300', 'bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
    });
    const active = document.getElementById('unit' + unit.replace(/[^a-z]/gi, ''));
    if (active) {
      active.classList.remove('border-slate-300', 'bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
      active.classList.add('border-blue-600', 'bg-blue-600', 'text-white');
    }
    calculate();
  }

  function inputHTML(label, id, value, unit, note) {
    return `
      <div class="space-y-2">
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">${label}</label>
        <div class="relative">
          <input type="number" id="${id}" value="${value}" step="0.01" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none pr-10">
          ${unit ? `<span class="absolute right-3 top-2.5 text-xs text-slate-500 dark:text-slate-400">${unit}</span>` : ''}
        </div>
        ${note ? `<p class="text-xs text-slate-500 dark:text-slate-400">${note}</p>` : ''}
      </div>
    `;
  }

  function renderInputs() {
    const g = $('inputGroup');
    let html = '';
    switch (state.mode) {
      case 'torque':
        html = inputHTML('Force (F)', 'inA', state.f, 'N', 'Applied force in newtons.') +
               inputHTML('Distance (r)', 'inB', state.r, 'm', 'Lever arm distance in meters.') +
               inputHTML('Angle (θ)', 'inC', state.theta, '°', 'Angle between force and lever arm (0–180°).');
        break;
      case 'force':
        html = inputHTML('Torque (τ)', 'inA', state.torque, state.unit, 'Torque value.') +
               inputHTML('Distance (r)', 'inB', state.r, 'm', 'Lever arm distance in meters.') +
               inputHTML('Angle (θ)', 'inC', state.theta, '°', 'Angle between force and lever arm (0–180°).');
        break;
      case 'distance':
        html = inputHTML('Torque (τ)', 'inA', state.torque, state.unit, 'Torque value.') +
               inputHTML('Force (F)', 'inB', state.f, 'N', 'Applied force in newtons.') +
               inputHTML('Angle (θ)', 'inC', state.theta, '°', 'Angle between force and lever arm (0–180°).');
        break;
      case 'angle':
        html = inputHTML('Torque (τ)', 'inA', state.torque, state.unit, 'Torque value.') +
               inputHTML('Force (F)', 'inB', state.f, 'N', 'Applied force in newtons.') +
               inputHTML('Distance (r)', 'inC', state.r, 'm', 'Lever arm distance in meters.');
        break;
    }
    g.innerHTML = html;
    ['inA', 'inB', 'inC'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', calculate);
    });
  }

  function calculate() {
    const a = parseFloat(document.getElementById('inA')?.value) || 0;
    const b = parseFloat(document.getElementById('inB')?.value) || 0;
    const c = parseFloat(document.getElementById('inC')?.value) || 0;

    const torqueNm = state.torque * UNIT_TO_NM[state.unit];

    const progressContainer = $('progressContainer');
    const progressBar = $('progressBar');
    const progressPct = $('progressPct');
    progressContainer.classList.remove('hidden');
    progressBar.style.width = '40%';
    progressPct.textContent = '40%';
    setTimeout(() => { progressBar.style.width = '80%'; progressPct.textContent = '80%'; }, 50);
    setTimeout(() => {
      progressBar.style.width = '100%';
      progressPct.textContent = '100%';
      setTimeout(() => { progressContainer.classList.add('hidden'); }, 300);
    }, 120);

    let result = 0;
    let resultUnit = '';
    let label = '';
    let formula = '';
    const rows = [];

    switch (state.mode) {
      case 'torque': {
        const thetaRad = (c * Math.PI) / 180;
        result = a * b * Math.sin(thetaRad);
        resultUnit = 'N·m';
        label = `τ = ${a} × ${b} × sin(${c}°)`;
        formula = 'τ = F × r × sin(θ)';
        rows.push(['Step 1', `sin(${c}°) = ${formatNum(Math.sin((c * Math.PI) / 180))}`, formatNum(Math.sin((c * Math.PI) / 180))]);
        rows.push(['Step 2', `${a} × ${b} = ${formatNum(a * b)}`, formatNum(a * b) + ' N·m']);
        rows.push(['Step 3', `${formatNum(a * b)} × ${formatNum(Math.sin((c * Math.PI) / 180))} = ${formatNum(result)} N·m`, formatNum(result) + ' N·m']);
        break;
      }
      case 'force': {
        const thetaRad = (c * Math.PI) / 180;
        const denom = b * Math.sin(thetaRad);
        result = denom === 0 ? 0 : torqueNm / denom;
        resultUnit = 'N';
        label = `F = ${torqueNm} / (${b} × sin(${c}°))`;
        formula = 'F = τ / (r × sin(θ))';
        rows.push(['Step 1', `τ = ${formatNum(torqueNm)} N·m`, formatNum(torqueNm) + ' N·m']);
        rows.push(['Step 2', `r × sin(θ) = ${formatNum(b)} × ${formatNum(Math.sin(thetaRad))} = ${formatNum(b * Math.sin(thetaRad))} m`, formatNum(b * Math.sin(thetaRad)) + ' m']);
        rows.push(['Step 3', `F = ${formatNum(torqueNm)} / ${formatNum(b * Math.sin(thetaRad))} = ${formatNum(result)} N`, formatNum(result) + ' N']);
        break;
      }
      case 'distance': {
        const thetaRad = (c * Math.PI) / 180;
        const denom = a * Math.sin(thetaRad);
        result = denom === 0 ? 0 : torqueNm / denom;
        resultUnit = 'm';
        label = `r = ${torqueNm} / (${a} × sin(${c}°))`;
        formula = 'r = τ / (F × sin(θ))';
        rows.push(['Step 1', `τ = ${formatNum(torqueNm)} N·m`, formatNum(torqueNm) + ' N·m']);
        rows.push(['Step 2', `F × sin(θ) = ${formatNum(a)} × ${formatNum(Math.sin(thetaRad))} = ${formatNum(a * Math.sin(thetaRad))} N`, formatNum(a * Math.sin(thetaRad)) + ' N']);
        rows.push(['Step 3', `r = ${formatNum(torqueNm)} / ${formatNum(a * Math.sin(thetaRad))} = ${formatNum(result)} m`, formatNum(result) + ' m']);
        break;
      }
      case 'angle': {
        const maxTorque = a * b;
        const ratio = maxTorque === 0 ? 0 : torqueNm / maxTorque;
        const clamped = Math.max(-1, Math.min(1, ratio));
        result = (Math.asin(clamped) * 180) / Math.PI;
        resultUnit = '°';
        label = `θ = arcsin(${torqueNm} / (${a} × ${b}))`;
        formula = 'θ = arcsin(τ / (F × r))';
        rows.push(['Step 1', `τ / (F × r) = ${formatNum(torqueNm)} / ${formatNum(maxTorque)} = ${formatNum(ratio)}`, formatNum(ratio)]);
        rows.push(['Step 2', `arcsin(${formatNum(clamped)}) = ${formatNum(result)}°`, formatNum(result) + '°']);
        if (ratio > 1 || ratio < -1) {
          label = 'Angle not possible';
          resultUnit = '';
          rows.push(['Note', 'τ exceeds F × r, so no real angle exists', '—']);
        }
        break;
      }
    }

    // Convert result to selected unit if torque mode
    let displayValue = result;
    if (state.mode === 'torque') {
      displayValue = result * NM_TO_UNIT[state.unit];
      resultUnit = state.unit;
    }

    $('resultCard').classList.remove('hidden');
    $('resultLabel').textContent = modeLabels[state.mode];
    $('resultValue').textContent = formatNum(displayValue) + (resultUnit ? ' ' + resultUnit : '');
    $('resultFormula').textContent = formula;

    const tbody = $('breakdownBody');
    tbody.innerHTML = rows.map(r => `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
        <td class="p-3 font-medium text-slate-900 dark:text-white">${r[0]}</td>
        <td class="p-3 font-mono">${r[1]}</td>
        <td class="p-3 font-semibold">${r[2]}</td>
      </tr>
    `).join('');
    $('breakdownWrap').classList.remove('hidden');
  }

  function exportCSV() {
    const a = parseFloat(document.getElementById('inA')?.value) || 0;
    const b = parseFloat(document.getElementById('inB')?.value) || 0;
    const c = parseFloat(document.getElementById('inC')?.value) || 0;
    const torqueNm = state.torque * UNIT_TO_NM[state.unit];

    let result = 0;
    let resultUnit = '';
    switch (state.mode) {
      case 'torque':
        result = a * b * Math.sin((c * Math.PI) / 180);
        resultUnit = state.unit;
        break;
      case 'force': {
        const denom = b * Math.sin((c * Math.PI) / 180);
        result = denom === 0 ? 0 : torqueNm / denom;
        resultUnit = 'N';
        break;
      }
      case 'distance': {
        const denom = a * Math.sin((c * Math.PI) / 180);
        result = denom === 0 ? 0 : torqueNm / denom;
        resultUnit = 'm';
        break;
      }
      case 'angle': {
        const maxTorque = a * b;
        const ratio = maxTorque === 0 ? 0 : torqueNm / maxTorque;
        const clamped = Math.max(-1, Math.min(1, ratio));
        result = (Math.asin(clamped) * 180) / Math.PI;
        resultUnit = '°';
        break;
      }
    }
    if (state.mode === 'torque') {
      result = result * NM_TO_UNIT[state.unit];
    }

    let csv = 'Mode,Input A,Input B,Input C,Result,Unit\n';
    csv += `${modeLabels[state.mode]},${a},${b},${c},${result.toFixed(4)},${resultUnit}\n`;
    csv += `Torque unit,${state.unit}\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = 'torque-calculator-result.csv';
    el.click();
    URL.revokeObjectURL(url);
  }

  function resetDefaults() {
    state.mode = 'torque';
    state.unit = 'N·m';
    state.f = 10;
    state.r = 0.5;
    state.theta = 90;
    state.torque = 5;
    setMode('torque');
    setUnit('N·m');
  }

  document.getElementById('modeTorque').addEventListener('click', () => setMode('torque'));
  document.getElementById('modeForce').addEventListener('click', () => setMode('force'));
  document.getElementById('modeDistance').addEventListener('click', () => setMode('distance'));
  document.getElementById('modeAngle').addEventListener('click', () => setMode('angle'));
  document.getElementById('unitNm').addEventListener('click', () => setUnit('N·m'));
  document.getElementById('unitLbft').addEventListener('click', () => setUnit('lb·ft'));
  document.getElementById('unitKgfm').addEventListener('click', () => setUnit('kgf·m'));
  $('exportBtn').addEventListener('click', exportCSV);
  $('resetBtn').addEventListener('click', resetDefaults);

  setMode('torque');
  setUnit('N·m');
}
