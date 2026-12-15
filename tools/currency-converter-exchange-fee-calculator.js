export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Currency Converter &amp; Exchange Fee Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Convert between currencies using your own exchange rate, and see exactly how much you get after foreign transaction / card fees. Everything runs locally in your browser.</p>
      </div>

      <!-- Convert from -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">From Currency</label>
          <select id="fromCurrency" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm">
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
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">To Currency</label>
          <select id="toCurrency" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm">
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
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
      </div>

      <!-- Amount + rate -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Amount</label>
          <input type="number" id="amount" value="1000" min="0" step="0.01" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Exchange Rate (1 From = ? To)</label>
          <input type="number" id="exchangeRate" value="83.50" min="0" step="0.0001" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Exchange Fee %</label>
          <input type="number" id="feePct" value="3" min="0" step="0.1" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          <p class="text-xs text-slate-500 dark:text-slate-400">Foreign transaction / card fee on the converted amount.</p>
        </div>
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating conversion...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Results Summary Cards -->
      <div id="resultsSection" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Converted Amount</p>
          <p id="amtConverted" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">₹0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Exchange Fee</p>
          <p id="amtFee" class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">₹0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Net Amount You Get</p>
          <p id="amtNet" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">₹0.00</p>
        </div>
      </div>

      <!-- Breakdown Table -->
      <div class="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">Item</th>
              <th class="p-3">Amount</th>
              <th class="p-3">Currency</th>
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
    from: 'USD',
    to: 'INR',
    amount: 1000,
    rate: 83.50,
    feePct: 3
  };

  function readInputs() {
    state.from = $('fromCurrency').value;
    state.to = $('toCurrency').value;
    state.amount = parseFloat($('amount').value) || 0;
    state.rate = parseFloat($('exchangeRate').value) || 0;
    state.feePct = parseFloat($('feePct').value) || 0;
  }

  function calculate() {
    readInputs();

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

    const gross = state.amount * state.rate;
    const fee = gross * (state.feePct / 100);
    const net = gross - fee;

    $('amtConverted').textContent = formatMoney(gross, state.to);
    $('amtFee').textContent = formatMoney(fee, state.to);
    $('amtNet').textContent = formatMoney(net, state.to);

    const tbody = $('breakdownBody');
    tbody.innerHTML = `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
        <td class="p-3 font-medium text-slate-900 dark:text-white">Source amount</td>
        <td class="p-3 font-mono">${formatMoney(state.amount, state.from)}</td>
        <td class="p-3">${state.from}</td>
      </tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
        <td class="p-3 font-medium text-slate-900 dark:text-white">Converted (gross)</td>
        <td class="p-3 font-mono">${formatMoney(gross, state.to)}</td>
        <td class="p-3">${state.to}</td>
      </tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
        <td class="p-3 font-medium text-slate-900 dark:text-white">Exchange fee (${state.feePct}%)</td>
        <td class="p-3 font-mono text-rose-600 dark:text-rose-400">${formatMoney(fee, state.to)}</td>
        <td class="p-3">${state.to}</td>
      </tr>
      <tr class="font-semibold bg-slate-50/50 dark:bg-slate-800/30">
        <td class="p-3 font-medium text-slate-900 dark:text-white">Net amount you receive</td>
        <td class="p-3 font-mono text-blue-600 dark:text-blue-400">${formatMoney(net, state.to)}</td>
        <td class="p-3">${state.to}</td>
      </tr>
    `;
  }

  function exportCSV() {
    const gross = state.amount * state.rate;
    const fee = gross * (state.feePct / 100);
    const net = gross - fee;
    let csv = 'Item,Amount,Currency\\n';
    csv += `Source amount,${formatMoney(state.amount, state.from)},${state.from}\\n`;
    csv += `Exchange rate,${state.rate},1 ${state.from} = ${state.rate} ${state.to}\\n`;
    csv += `Converted (gross),${formatMoney(gross, state.to)},${state.to}\\n`;
    csv += `Exchange fee (${state.feePct}%),${formatMoney(fee, state.to)},${state.to}\\n`;
    csv += `Net amount,${formatMoney(net, state.to)},${state.to}\\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'currency-conversion-fee-plan.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetDefaults() {
    state.from = 'USD';
    state.to = 'INR';
    state.amount = 1000;
    state.rate = 83.50;
    state.feePct = 3;
    $('fromCurrency').value = 'USD';
    $('toCurrency').value = 'INR';
    $('amount').value = '1000';
    $('exchangeRate').value = '83.50';
    $('feePct').value = '3';
    calculate();
  }

  $('fromCurrency').addEventListener('change', calculate);
  $('toCurrency').addEventListener('change', calculate);
  $('amount').addEventListener('input', calculate);
  $('exchangeRate').addEventListener('input', calculate);
  $('feePct').addEventListener('input', calculate);
  $('exportBtn').addEventListener('click', exportCSV);
  $('resetBtn').addEventListener('click', resetDefaults);

  calculate();
}
