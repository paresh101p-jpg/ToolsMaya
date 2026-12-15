export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Ohm's Law Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Solve V = I × R and power P = I² × R. Pick what you want to find, enter any two values, and get the third instantly. Everything runs locally in your browser.</p>
      </div>

      <!-- Mode selector -->
      <div class="mb-6 flex flex-wrap gap-2">
        <button id="modeVoltage" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-blue-600 text-white font-medium text-sm transition">Voltage (V)</button>
        <button id="modeCurrent" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Current (I)</button>
        <button id="modeResistance" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Resistance (R)</button>
        <button id="modePower" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Power (P)</button>
      </div>

      <!-- Inputs (populated by mode) -->
      <div id="inputGroup" class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <!-- Populated dynamically -->
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating...</span>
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
  const formatNum = (v) => Number.isFinite(v) ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '—';

  let state = {
    mode: 'voltage',
    v: 12,
    i: 2,
    r: 6,
    p: 24
  };

  const modeLabels = {
    voltage: 'Voltage (V)',
    current: 'Current (I)',
    resistance: 'Resistance (R)',
    power: 'Power (P)'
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
      case 'voltage':
        html = inputHTML('Current (I)', 'inA', state.i, 'A', 'Current in amperes.') +
               inputHTML('Resistance (R)', 'inB', state.r, 'Ω', 'Resistance in ohms.');
        break;
      case 'current':
        html = inputHTML('Voltage (V)', 'inA', state.v, 'V', 'Voltage in volts.') +
               inputHTML('Resistance (R)', 'inB', state.r, 'Ω', 'Resistance in ohms.');
        break;
      case 'resistance':
        html = inputHTML('Voltage (V)', 'inA', state.v, 'V', 'Voltage in volts.') +
               inputHTML('Current (I)', 'inB', state.i, 'A', 'Current in amperes.');
        break;
      case 'power':
        html = inputHTML('Current (I)', 'inA', state.i, 'A', 'Current in amperes.') +
               inputHTML('Resistance (R)', 'inB', state.r, 'Ω', 'Resistance in ohms.');
        break;
    }
    g.innerHTML = html;
    ['inA', 'inB'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', calculate);
    });
  }

  function calculate() {
    const a = parseFloat(document.getElementById('inA')?.value) || 0;
    const b = parseFloat(document.getElementById('inB')?.value) || 0;
    state.a = a;
    state.b = b;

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
    let label = '';
    let formula = '';
    const rows = [];

    switch (state.mode) {
      case 'voltage': {
        result = a * b;
        label = `V = ${a} × ${b}`;
        formula = 'V = I × R';
        rows.push(['Step 1', `I = ${formatNum(a)} A`, formatNum(a) + ' A']);
        rows.push(['Step 2', `R = ${formatNum(b)} Ω`, formatNum(b) + ' Ω']);
        rows.push(['Step 3', `V = ${formatNum(a)} × ${formatNum(b)} = ${formatNum(result)} V`, formatNum(result) + ' V']);
        break;
      }
      case 'current': {
        result = b === 0 ? 0 : a / b;
        label = `I = ${a} / ${b}`;
        formula = 'I = V / R';
        rows.push(['Step 1', `V = ${formatNum(a)} V`, formatNum(a) + ' V']);
        rows.push(['Step 2', `R = ${formatNum(b)} Ω`, formatNum(b) + ' Ω']);
        rows.push(['Step 3', `I = ${formatNum(a)} / ${formatNum(b)} = ${formatNum(result)} A`, formatNum(result) + ' A']);
        break;
      }
      case 'resistance': {
        result = a === 0 ? 0 : a / b;
        label = `R = ${a} / ${b}`;
        formula = 'R = V / I';
        rows.push(['Step 1', `V = ${formatNum(a)} V`, formatNum(a) + ' V']);
        rows.push(['Step 2', `I = ${formatNum(b)} A`, formatNum(b) + ' A']);
        rows.push(['Step 3', `R = ${formatNum(a)} / ${formatNum(b)} = ${formatNum(result)} Ω`, formatNum(result) + ' Ω']);
        break;
      }
      case 'power': {
        result = a * a * b;
        label = `P = ${a}² × ${b}`;
        formula = 'P = I² × R';
        rows.push(['Step 1', `I = ${formatNum(a)} A`, formatNum(a) + ' A']);
        rows.push(['Step 2', `R = ${formatNum(b)} Ω`, formatNum(b) + ' Ω']);
        rows.push(['Step 3', `P = ${formatNum(a)}² × ${formatNum(b)} = ${formatNum(result)} W`, formatNum(result) + ' W']);
        break;
      }
    }

    $('resultCard').classList.remove('hidden');
    $('resultLabel').textContent = modeLabels[state.mode];
    const unit = state.mode === 'voltage' ? ' V' : state.mode === 'current' ? ' A' : state.mode === 'resistance' ? ' Ω' : ' W';
    $('resultValue').textContent = formatNum(result) + unit;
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
    const a = state.a;
    const b = state.b;
    let result = 0;
    let unit = '';
    switch (state.mode) {
      case 'voltage': result = a * b; unit = 'V'; break;
      case 'current': result = b === 0 ? 0 : a / b; unit = 'A'; break;
      case 'resistance': result = a === 0 ? 0 : a / b; unit = 'Ω'; break;
      case 'power': result = a * a * b; unit = 'W'; break;
    }
    let csv = 'Mode,Input A,Input B,Result,Unit\n';
    csv += `${modeLabels[state.mode]},${a},${b},${result},${unit}\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = 'ohms-law-calculator-result.csv';
    el.click();
    URL.revokeObjectURL(url);
  }

  function resetDefaults() {
    state.mode = 'voltage';
    state.v = 12;
    state.i = 2;
    state.r = 6;
    state.p = 24;
    setMode('voltage');
  }

  document.getElementById('modeVoltage').addEventListener('click', () => setMode('voltage'));
  document.getElementById('modeCurrent').addEventListener('click', () => setMode('current'));
  document.getElementById('modeResistance').addEventListener('click', () => setMode('resistance'));
  document.getElementById('modePower').addEventListener('click', () => setMode('power'));
  $('exportBtn').addEventListener('click', exportCSV);
  $('resetBtn').addEventListener('click', resetDefaults);

  setMode('voltage');
}
