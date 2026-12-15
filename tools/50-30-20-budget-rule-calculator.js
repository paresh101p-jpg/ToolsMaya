export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">50/30/20 Budget Rule Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Split your monthly after-tax income into needs (50%), wants (30%) and savings/debt (20%). Adjust the percentages to fit your life.</p>
      </div>

      <!-- Income -->
      <div class="mb-6">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Monthly After-Tax Income</label>
        <div class="relative">
          <input type="number" id="monthlyIncome" value="5000" min="0" step="100" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none pr-10">
          <span class="absolute right-3 top-2.5 text-xs text-slate-500 dark:text-slate-400" id="incomeCurrencyLabel">USD</span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Take-home pay after taxes and deductions.</p>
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

      <!-- Percentages -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="space-y-3">
          <div class="flex justify-between items-baseline">
            <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Needs</label>
            <span id="pctNeeds" class="text-sm font-mono text-blue-600 dark:text-blue-400">50%</span>
          </div>
          <input type="range" id="pctNeedsInput" min="0" max="100" step="5" value="50" class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600">
          <p class="text-xs text-slate-500 dark:text-slate-400">Rent, groceries, utilities, transport, insurance, minimum debt payments.</p>
        </div>
        <div class="space-y-3">
          <div class="flex justify-between items-baseline">
            <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Wants</label>
            <span id="pctWants" class="text-sm font-mono text-purple-600 dark:text-purple-400">30%</span>
          </div>
          <input type="range" id="pctWantsInput" min="0" max="100" step="5" value="30" class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600">
          <p class="text-xs text-slate-500 dark:text-slate-400">Dining out, entertainment, hobbies, subscriptions, shopping.</p>
        </div>
        <div class="space-y-3">
          <div class="flex justify-between items-baseline">
            <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Savings / Debt</label>
            <span id="pctSavings" class="text-sm font-mono text-emerald-600 dark:text-emerald-400">20%</span>
          </div>
          <input type="range" id="pctSavingsInput" min="0" max="100" step="5" value="20" class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600">
          <p class="text-xs text-slate-500 dark:text-slate-400">Emergency fund, retirement, extra debt payments, investments.</p>
        </div>
      </div>

      <!-- Total check -->
      <div id="totalCheck" class="mb-6 p-3 rounded-lg border text-sm text-center">
        <span id="totalPct" class="font-medium">Total: 100%</span>
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating budget split...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Results Summary Cards -->
      <div id="resultsSection" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Needs (50%)</p>
          <p id="amtNeeds" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Wants (30%)</p>
          <p id="amtWants" class="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Savings / Debt (20%)</p>
          <p id="amtSavings" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">$0.00</p>
        </div>
      </div>

      <!-- Breakdown Table -->
      <div class="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">Category</th>
              <th class="p-3">Percentage</th>
              <th class="p-3">Monthly Amount</th>
              <th class="p-3">Annual Amount</th>
              <th class="p-3">Weekly Amount</th>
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
    income: 5000,
    currency: 'USD',
    needs: 50,
    wants: 30,
    savings: 20
  };

  function clampPct() {
    let total = state.needs + state.wants + state.savings;
    // Keep within 0-100 individually and warn if total != 100
    state.needs = Math.min(100, Math.max(0, state.needs));
    state.wants = Math.min(100, Math.max(0, state.wants));
    state.savings = Math.min(100, Math.max(0, state.savings));
  }

  function readInputs() {
    state.income = parseFloat($('monthlyIncome').value) || 0;
    state.currency = $('currencySelect').value;
    state.needs = parseInt($('pctNeedsInput').value) || 0;
    state.wants = parseInt($('pctWantsInput').value) || 0;
    state.savings = parseInt($('pctSavingsInput').value) || 0;
    clampPct();
  }

  function updateLabels() {
    $('pctNeeds').textContent = state.needs + '%';
    $('pctWants').textContent = state.wants + '%';
    $('pctSavings').textContent = state.savings + '%';
    const total = state.needs + state.wants + state.savings;
    const totalEl = $('totalPct');
    totalEl.textContent = 'Total: ' + total + '%';
    totalEl.className = 'font-medium ' + (total === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400');
    const check = $('totalCheck');
    check.className = 'mb-6 p-3 rounded-lg border text-sm text-center ' + (total === 100 ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-900/10' : 'border-rose-200 dark:border-rose-800 bg-rose-50/30 dark:bg-rose-900/10');
    $('incomeCurrencyLabel').textContent = state.currency;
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

    const sym = currencyMap[state.currency] || '$';
    const income = state.income;
    const needsAmt = income * (state.needs / 100);
    const wantsAmt = income * (state.wants / 100);
    const savingsAmt = income * (state.savings / 100);

    $('amtNeeds').textContent = formatMoney(needsAmt, state.currency);
    $('amtWants').textContent = formatMoney(wantsAmt, state.currency);
    $('amtSavings').textContent = formatMoney(savingsAmt, state.currency);

    const rows = [
      { cat: 'Needs', pct: state.needs, amt: needsAmt, color: 'text-blue-600 dark:text-blue-400' },
      { cat: 'Wants', pct: state.wants, amt: wantsAmt, color: 'text-purple-600 dark:text-purple-400' },
      { cat: 'Savings / Debt', pct: state.savings, amt: savingsAmt, color: 'text-emerald-600 dark:text-emerald-400' }
    ];

    const tbody = $('breakdownBody');
    tbody.innerHTML = rows.map(r => {
      const weekly = r.amt / 4.33;
      return `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
          <td class="p-3 font-medium text-slate-900 dark:text-white">${r.cat}</td>
          <td class="p-3 font-mono">${r.pct}%</td>
          <td class="p-3 font-semibold">${formatMoney(r.amt, state.currency)}</td>
          <td class="p-3">${formatMoney(r.amt * 12, state.currency)}</td>
          <td class="p-3">${formatMoney(weekly, state.currency)}</td>
        </tr>
      `;
    }).join('');
  }

  function exportCSV() {
    const sym = currencyMap[state.currency] || '$';
    let csv = 'Category,Percentage,Monthly Amount,Annual Amount,Weekly Amount\n';
    const rows = [
      { cat: 'Needs', pct: state.needs, amt: state.income * (state.needs / 100) },
      { cat: 'Wants', pct: state.wants, amt: state.income * (state.wants / 100) },
      { cat: 'Savings / Debt', pct: state.savings, amt: state.income * (state.savings / 100) }
    ];
    rows.forEach(r => {
      csv += `${r.cat},${r.pct}%,${formatMoney(r.amt, state.currency)},${formatMoney(r.amt * 12, state.currency)},${formatMoney(r.amt / 4.33, state.currency)}\n`;
    });
    csv += `\nTotal Income,,${formatMoney(state.income, state.currency)},${formatMoney(state.income * 12, state.currency)},${formatMoney(state.income / 4.33, state.currency)}\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '50-30-20-budget-plan.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetDefaults() {
    state.income = 5000;
    state.needs = 50;
    state.wants = 30;
    state.savings = 20;
    $('monthlyIncome').value = '5000';
    $('pctNeedsInput').value = '50';
    $('pctWantsInput').value = '30';
    $('pctSavingsInput').value = '20';
    calculate();
  }

  $('monthlyIncome').addEventListener('input', calculate);
  $('currencySelect').addEventListener('change', calculate);
  $('pctNeedsInput').addEventListener('input', calculate);
  $('pctWantsInput').addEventListener('input', calculate);
  $('pctSavingsInput').addEventListener('input', calculate);
  $('exportBtn').addEventListener('click', exportCSV);
  $('resetBtn').addEventListener('click', resetDefaults);

  calculate();
}
