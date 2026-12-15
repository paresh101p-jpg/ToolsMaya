export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">401(k) Contribution &amp; Match Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Work out how much you and your employer contribute to your 401(k) each year, and see the impact on your take-home pay. Everything runs locally in your browser.</p>
      </div>

      <!-- Salary -->
      <div class="mb-6">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Annual Salary</label>
        <div class="relative">
          <input type="number" id="annualSalary" value="75000" min="0" step="1000" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none pr-10">
          <span class="absolute right-3 top-2.5 text-xs text-slate-500 dark:text-slate-400" id="salaryCurrencyLabel">USD</span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Gross annual salary before tax.</p>
      </div>

      <!-- Currency -->
      <div class="mb-6 flex items-center gap-3">
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Currency</label>
        <select id="currencySelect" class="px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm">
          <option value="USD">USD ($)</option>
          <option value="EUR">EUR (€)</option>
          <option value="GBP">GBP (£)</option>
          <option value="INR">INR (₹)</option>
          <option value="CAD">CAD (C$)</option>
          <option value="AUD">AUD (A$)</option>
          <option value="JPY">JPY (¥)</option>
          <option value="AED">AED (د.إ)</option>
          <option value="SGD">SGD (S$)</option>
          <option value="CHF">CHF (Fr.)</option>
          <option value="CNY">CNY (¥)</option>
          <option value="SAR">SAR (ر.س)</option>
        </select>
      </div>

      <!-- Your contribution -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="space-y-3">
          <div class="flex justify-between items-baseline">
            <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Your 401(k) Contribution %</label>
            <span id="pctYou" class="text-sm font-mono text-blue-600 dark:text-blue-400">8%</span>
          </div>
          <input type="range" id="pctYouInput" min="0" max="100" step="1" value="8" class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600">
          <p class="text-xs text-slate-500 dark:text-slate-400">Percentage of salary you contribute each pay period.</p>
        </div>
        <div class="space-y-3">
          <div class="flex justify-between items-baseline">
            <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Employer Match %</label>
            <span id="pctMatch" class="text-sm font-mono text-purple-600 dark:text-purple-400">50%</span>
          </div>
          <input type="range" id="pctMatchInput" min="0" max="100" step="1" value="50" class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600">
          <p class="text-xs text-slate-500 dark:text-slate-400">Employer matches this % of your contribution.</p>
        </div>
      </div>

      <!-- Match limit -->
      <div class="mb-6 space-y-3">
        <div class="flex justify-between items-baseline">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Employer Match Limit (% of salary)</label>
          <span id="pctLimit" class="text-sm font-mono text-emerald-600 dark:text-emerald-400">6%</span>
        </div>
        <input type="range" id="pctLimitInput" min="0" max="100" step="1" value="6" class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600">
        <p class="text-xs text-slate-500 dark:text-slate-400">Employer matches only up to this % of your salary.</p>
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating 401(k)...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Results Summary Cards -->
      <div id="resultsSection" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Your Annual Contribution</p>
          <p id="amtYou" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Employer Match</p>
          <p id="amtMatch" class="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Total 401(k) / Year</p>
          <p id="amtTotal" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">$0.00</p>
        </div>
      </div>

      <!-- Breakdown Table -->
      <div class="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">Item</th>
              <th class="p-3">Per Pay Period</th>
              <th class="p-3">Monthly</th>
              <th class="p-3">Annual</th>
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
        <button id="resetBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-6 rounded-xl transition">Reset to Defaults</button>
      </div>
    </div>
  `;

  const $ = (id) => document.getElementById(id);
  const currencyMap = {
    USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'C$', AUD: 'A$', JPY: '¥',
    AED: 'د.إ', SGD: 'S$', CHF: 'Fr.', CNY: '¥', SAR: 'ر.س'
  };
  const formatMoney = (v, cur) => {
    const sym = currencyMap[cur] || '$';
    return sym + Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  let state = {
    salary: 75000,
    currency: 'USD',
    pctYou: 8,
    pctMatch: 50,
    pctLimit: 6
  };

  function readInputs() {
    state.salary = parseFloat($('annualSalary').value) || 0;
    state.currency = $('currencySelect').value;
    state.pctYou = parseFloat($('pctYouInput').value) || 0;
    state.pctMatch = parseFloat($('pctMatchInput').value) || 0;
    state.pctLimit = parseFloat($('pctLimitInput').value) || 0;
    state.pctYou = Math.min(100, Math.max(0, state.pctYou));
    state.pctMatch = Math.min(100, Math.max(0, state.pctMatch));
    state.pctLimit = Math.min(100, Math.max(0, state.pctLimit));
  }

  function updateLabels() {
    $('pctYou').textContent = state.pctYou + '%';
    $('pctMatch').textContent = state.pctMatch + '%';
    $('pctLimit').textContent = state.pctLimit + '%';
    $('salaryCurrencyLabel').textContent = state.currency;
  }

  function calculate() {
    readInputs();
    updateLabels();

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

    const salary = state.salary;
    const youPct = state.pctYou / 100;
    const matchPct = state.pctMatch / 100;
    const limitPct = state.pctLimit / 100;

    // Your contribution
    const youAmt = salary * youPct;
    // Employer matches matchPct of your contribution, capped at limitPct of salary
    const matchCap = salary * limitPct;
    const matchAmt = Math.min(youAmt * matchPct, matchCap);
    const totalAmt = youAmt + matchAmt;

    const periodsPerYear = 12;
    $('amtYou').textContent = formatMoney(youAmt, state.currency);
    $('amtMatch').textContent = formatMoney(matchAmt, state.currency);
    $('amtTotal').textContent = formatMoney(totalAmt, state.currency);

    const sym = currencyMap[state.currency] || '$';
    const rows = [
      { label: 'Your contribution', per: youAmt / 12, month: youAmt / 12, year: youAmt, color: 'text-blue-600 dark:text-blue-400' },
      { label: 'Employer match', per: matchAmt / 12, month: matchAmt / 12, year: matchAmt, color: 'text-purple-600 dark:text-purple-400' },
      { label: 'Total 401(k)', per: totalAmt / 12, month: totalAmt / 12, year: totalAmt, color: 'text-emerald-600 dark:text-emerald-400', bold: true },
      { label: 'Take-home after 401(k)', per: (salary - youAmt) / 12, month: (salary - youAmt) / 12, year: salary - youAmt, color: 'text-slate-600 dark:text-slate-400' }
    ];

    const tbody = $('breakdownBody');
    tbody.innerHTML = rows.map(r => `
      <tr class="${r.bold ? 'font-semibold bg-slate-50/50 dark:bg-slate-800/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}">
        <td class="p-3 font-medium text-slate-900 dark:text-white">${r.label}</td>
        <td class="p-3 font-mono">${formatMoney(r.per, state.currency)}</td>
        <td class="p-3 font-mono">${formatMoney(r.month, state.currency)}</td>
        <td class="p-3 font-semibold">${formatMoney(r.year, state.currency)}</td>
      </tr>
    `).join('');
  }

  function exportCSV() {
    const salary = state.salary;
    const youPct = state.pctYou / 100;
    const matchPct = state.pctMatch / 100;
    const limitPct = state.pctLimit / 100;
    const youAmt = salary * youPct;
    const matchCap = salary * limitPct;
    const matchAmt = Math.min(youAmt * matchPct, matchCap);
    const totalAmt = youAmt + matchAmt;

    let csv = 'Item,Per Pay Period (monthly),Monthly,Annual\\n';
    csv += `Your contribution,${formatMoney(youAmt / 12, state.currency)},${formatMoney(youAmt / 12, state.currency)},${formatMoney(youAmt, state.currency)}\\n`;
    csv += `Employer match,${formatMoney(matchAmt / 12, state.currency)},${formatMoney(matchAmt / 12, state.currency)},${formatMoney(matchAmt, state.currency)}\\n`;
    csv += `Total 401(k),${formatMoney(totalAmt / 12, state.currency)},${formatMoney(totalAmt / 12, state.currency)},${formatMoney(totalAmt, state.currency)}\\n`;
    csv += `Take-home after 401(k),${formatMoney((salary - youAmt) / 12, state.currency)},${formatMoney((salary - youAmt) / 12, state.currency)},${formatMoney(salary - youAmt, state.currency)}\\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '401k-contribution-match-plan.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetDefaults() {
    state.salary = 75000;
    state.pctYou = 8;
    state.pctMatch = 50;
    state.pctLimit = 6;
    $('annualSalary').value = '75000';
    $('pctYouInput').value = '8';
    $('pctMatchInput').value = '50';
    $('pctLimitInput').value = '6';
    calculate();
  }

  $('annualSalary').addEventListener('input', calculate);
  $('currencySelect').addEventListener('change', calculate);
  $('pctYouInput').addEventListener('input', calculate);
  $('pctMatchInput').addEventListener('input', calculate);
  $('pctLimitInput').addEventListener('input', calculate);
  $('exportBtn').addEventListener('click', exportCSV);
  $('resetBtn').addEventListener('click', resetDefaults);

  calculate();
}
