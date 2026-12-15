export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Percentage Calculator (Multi-Mode)</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Work out percentages fast: X% of Y, X is what % of Y, percentage increase / decrease, and add / subtract a percent. Everything runs locally in your browser.</p>
      </div>

      <!-- Mode selector -->
      <div class="mb-6 flex flex-wrap gap-2">
        <button id="modePctOf" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-blue-600 text-white font-medium text-sm transition">X% of Y</button>
        <button id="modeXisPct" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">X is what % of Y</button>
        <button id="modeIncrease" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">% Increase</button>
        <button id="modeDecrease" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">% Decrease</button>
        <button id="modeAddPct" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Add P%</button>
        <button id="modeSubPct" class="mode-btn px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition">Subtract P%</button>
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
        <p id="resultNote" class="text-xs text-slate-500 dark:text-slate-400 mt-2"></p>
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
  const formatNum = (v) => Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const formatMoney = (v) => '$' + Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  let state = {
    mode: 'pctOf',
    a: 20,
    b: 200,
    pct: 15
  };

  const modeLabels = {
    pctOf: 'X% of Y',
    xisPct: 'X is what % of Y',
    increase: '% Increase',
    decrease: '% Decrease',
    addPct: 'Add P%',
    subPct: 'Subtract P%'
  };

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.remove('border-blue-600', 'bg-blue-600', 'text-white');
      btn.classList.add('border-slate-300', 'bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
    });
    const active = document.getElementById('mode' + mode);
    if (active) {
      active.classList.remove('border-slate-300', 'bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300');
      active.classList.add('border-blue-600', 'bg-blue-600', 'text-white');
    }
    renderInputs();
    calculate();
  }

  function inputHTML(label, id, value, suffix, note) {
    return `
      <div class="space-y-2">
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">${label}</label>
        <div class="relative">
          <input type="number" id="${id}" value="${value}" step="0.01" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none pr-10">
          ${suffix ? `<span class="absolute right-3 top-2.5 text-xs text-slate-500 dark:text-slate-400">${suffix}</span>` : ''}
        </div>
        ${note ? `<p class="text-xs text-slate-500 dark:text-slate-400">${note}</p>` : ''}
      </div>
    `;
  }

  function renderInputs() {
    const g = $('inputGroup');
    let html = '';
    switch (state.mode) {
      case 'pctOf':
        html = inputHTML('X (%)', 'inA', state.pct, '%', 'What percent of Y?') +
               inputHTML('Y (base value)', 'inB', state.a, '', 'The number to take the percentage of.');
        break;
      case 'xisPct':
        html = inputHTML('X (part)', 'inA', state.a, '', 'The part value.') +
               inputHTML('Y (whole)', 'inB', state.b, '', 'The total / whole value.');
        break;
      case 'increase':
        html = inputHTML('From (original)', 'inA', state.a, '', 'Starting value.') +
               inputHTML('To (new)', 'inB', state.b, '', 'New value after increase.');
        break;
      case 'decrease':
        html = inputHTML('From (original)', 'inA', state.a, '', 'Starting value.') +
               inputHTML('To (new)', 'inB', state.b, '', 'New value after decrease.');
        break;
      case 'addPct':
        html = inputHTML('Base value', 'inA', state.a, '', 'Starting value.') +
               inputHTML('Add (%)', 'inB', state.pct, '%', 'Percent to add.');
        break;
      case 'subPct':
        html = inputHTML('Base value', 'inA', state.a, '', 'Starting value.') +
               inputHTML('Subtract (%)', 'inB', state.pct, '%', 'Percent to subtract.');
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
    let note = '';
    const rows = [];

    switch (state.mode) {
      case 'pctOf': {
        result = (b * a) / 100;
        label = `${a}% of ${b}`;
        note = `Result: ${formatNum(result)}`;
        rows.push(['Step 1', `a ÷ 100 = ${a} / 100 = ${formatNum(a / 100)}`, formatNum(a / 100)]);
        rows.push(['Step 2', `${formatNum(a / 100)} × ${b} = ${formatNum(result)}`, formatNum(result)]);
        break;
      }
      case 'xisPct': {
        result = b === 0 ? 0 : (a / b) * 100;
        label = `${a} is what % of ${b}`;
        note = `Result: ${formatNum(result)}%`;
        rows.push(['Step 1', `${a} ÷ ${b} = ${formatNum(a / b)}`, formatNum(a / b)]);
        rows.push(['Step 2', `${formatNum(a / b)} × 100 = ${formatNum(result)}%`, formatNum(result) + '%']);
        break;
      }
      case 'increase': {
        result = a === 0 ? 0 : ((b - a) / a) * 100;
        label = `% increase from ${a} to ${b}`;
        note = `Result: ${formatNum(result)}%`;
        rows.push(['Step 1', `${b} − ${a} = ${formatNum(b - a)}`, formatNum(b - a)]);
        rows.push(['Step 2', `${formatNum(b - a)} ÷ ${a} × 100 = ${formatNum(result)}%`, formatNum(result) + '%']);
        break;
      }
      case 'decrease': {
        result = a === 0 ? 0 : ((a - b) / a) * 100;
        label = `% decrease from ${a} to ${b}`;
        note = `Result: ${formatNum(result)}%`;
        rows.push(['Step 1', `${a} − ${b} = ${formatNum(a - b)}`, formatNum(a - b)]);
        rows.push(['Step 2', `${formatNum(a - b)} ÷ ${a} × 100 = ${formatNum(result)}%`, formatNum(result) + '%']);
        break;
      }
      case 'addPct': {
        result = a + (a * b / 100);
        label = `${a} + ${b}%`;
        note = `Result: ${formatNum(result)}`;
        rows.push(['Step 1', `${a} × ${b}% = ${formatNum(a * b / 100)}`, formatNum(a * b / 100)]);
        rows.push(['Step 2', `${a} + ${formatNum(a * b / 100)} = ${formatNum(result)}`, formatNum(result)]);
        break;
      }
      case 'subPct': {
        result = a - (a * b / 100);
        label = `${a} − ${b}%`;
        note = `Result: ${formatNum(result)}`;
        rows.push(['Step 1', `${a} × ${b}% = ${formatNum(a * b / 100)}`, formatNum(a * b / 100)]);
        rows.push(['Step 2', `${a} − ${formatNum(a * b / 100)} = ${formatNum(result)}`, formatNum(result)]);
        break;
      }
    }

    $('resultCard').classList.remove('hidden');
    $('resultLabel').textContent = label;
    $('resultValue').textContent = state.mode === 'xisPct' || state.mode === 'increase' || state.mode === 'decrease' ? formatNum(result) + '%' : formatNum(result);
    $('resultNote').textContent = note;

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
    let csv = 'Mode,Input A,Input B,Result\\n';
    let result = 0;
    switch (state.mode) {
      case 'pctOf': result = (b * a) / 100; break;
      case 'xisPct': result = b === 0 ? 0 : (a / b) * 100; break;
      case 'increase': result = a === 0 ? 0 : ((b - a) / a) * 100; break;
      case 'decrease': result = a === 0 ? 0 : ((a - b) / a) * 100; break;
      case 'addPct': result = a + (a * b / 100); break;
      case 'subPct': result = a - (a * b / 100); break;
    }
    csv += `${modeLabels[state.mode]},${a},${b},${formatNum(result)}\\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = 'percentage-calculator-result.csv';
    el.click();
    URL.revokeObjectURL(url);
  }

  function resetDefaults() {
    state.mode = 'pctOf';
    state.a = 20;
    state.b = 200;
    state.pct = 15;
    setMode('pctOf');
  }

  document.getElementById('modePctOf').addEventListener('click', () => setMode('pctOf'));
  document.getElementById('modeXisPct').addEventListener('click', () => setMode('xisPct'));
  document.getElementById('modeIncrease').addEventListener('click', () => setMode('increase'));
  document.getElementById('modeDecrease').addEventListener('click', () => setMode('decrease'));
  document.getElementById('modeAddPct').addEventListener('click', () => setMode('addPct'));
  document.getElementById('modeSubPct').addEventListener('click', () => setMode('subPct'));
  $('exportBtn').addEventListener('click', exportCSV);
  $('resetBtn').addEventListener('click', resetDefaults);

  setMode('pctOf');
}
