export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Crypto DCA & Profit Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Work out your average cost, total coins, current value and profit/loss across multiple crypto purchases. 100% private — runs in your browser.</p>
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

      <!-- Purchase entries -->
      <div class="space-y-3 mb-6">
        <div class="flex items-center gap-2">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Purchases</h2>
          <button id="addPurchaseBtn" class="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded">+ Add Purchase</button>
        </div>
        <div id="purchaseList" class="space-y-2">
          <!-- entries added dynamically -->
        </div>
        <p id="emptyHint" class="text-xs text-slate-500 dark:text-slate-400 mt-2">Add at least one purchase to calculate.</p>
      </div>

      <!-- Current price -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Crypto Price</label>
          <div class="relative">
            <input type="number" id="currentPrice" value="0" min="0" step="any" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none pr-10">
            <span class="absolute right-3 top-2.5 text-xs text-slate-500 dark:text-slate-400" id="currencyLabel">USD</span>
          </div>
        </div>
        <div class="flex items-end">
          <button id="calculateBtn" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-xl transition shadow-sm">Calculate DCA & Profit</button>
        </div>
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating DCA...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Results Summary Cards -->
      <div id="resultsSection" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Average Cost / Coin</p>
          <p id="avgCost" class="text-2xl font-bold text-slate-900 dark:text-white mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Total Invested</p>
          <p id="totalInvested" class="text-2xl font-bold text-slate-900 dark:text-white mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Total Coins</p>
          <p id="totalCoins" class="text-2xl font-bold text-slate-900 dark:text-white mt-1">0.0000</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Current Value</p>
          <p id="currentValue" class="text-2xl font-bold text-slate-900 dark:text-white mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Profit / Loss</p>
          <p id="profitLoss" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Return %</p>
          <p id="returnPct" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">0.00%</p>
        </div>
      </div>

      <!-- Breakdown Table -->
      <div class="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">#</th>
              <th class="p-3">Amount Invested</th>
              <th class="p-3">Price at Purchase</th>
              <th class="p-3">Coins Bought</th>
              <th class="p-3">Cost Basis</th>
              <th class="p-3">Current Value</th>
              <th class="p-3">Profit / Loss</th>
            </tr>
          </thead>
          <tbody id="breakdownBody" class="divide-y divide-slate-200 dark:divide-slate-800 text-sm text-slate-600 dark:text-slate-400">
            <!-- Populated dynamically -->
          </tbody>
        </table>
      </div>

      <!-- Export -->
      <div class="mt-6 flex gap-3">
        <button id="exportBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-6 rounded-xl transition">Export CSV</button>
        <button id="clearBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-6 rounded-xl transition">Clear All</button>
      </div>
    </div>
  `;

  let entries = []; // { id, amount, price }
  let lastRows = [];

  const currencyMap = {
    USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'C$', AUD: 'A$', JPY: '¥',
    AED: 'د.إ', SGD: 'S$', CHF: 'Fr.', CNY: '¥', SAR: 'ر.س'
  };

  const $ = (id) => document.getElementById(id);
  const formatMoney = (v, cur) => {
    const sym = currencyMap[cur] || '$';
    return sym + Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  const formatCoins = (v) => Number(v).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 8 });

  function addEntry() {
    const id = Date.now() + Math.random();
    entries.push({ id, amount: '', price: '' });
    renderEntries();
  }

  function removeEntry(id) {
    entries = entries.filter(e => e.id !== id);
    renderEntries();
    if (entries.length === 0) calculate();
  }

  function updateEntry(id, field, value) {
    entries = entries.map(e => e.id === id ? { ...e, [field]: value } : e);
    calculate();
  }

  function renderEntries() {
    const list = $('purchaseList');
    const hint = $('emptyHint');
    if (entries.length === 0) {
      hint.classList.remove('hidden');
      list.innerHTML = '';
      return;
    }
    hint.classList.add('hidden');
    list.innerHTML = entries.map((e, i) => `
      <div class="bg-slate-50 dark:bg-slate-800/30 p-3 rounded-lg border border-slate-200 dark:border-slate-800/50 flex items-center gap-3">
        <span class="text-xs font-medium text-slate-500 dark:text-slate-500 w-4 text-center">#${i + 1}</span>
        <input type="number" class="flex-1 px-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Amount invested" value="${e.amount}" data-id="${e.id}" data-field="amount">
        <span class="text-xs text-slate-400 dark:text-slate-500">@</span>
        <input type="number" class="w-32 px-2.5 py-2 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Price/coin" value="${e.price}" data-id="${e.id}" data-field="price">
        <button class="text-slate-400 hover:text-red-500" data-id="${e.id}" title="Remove">✕</button>
      </div>
    `).join('');

    list.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', (ev) => {
        const id = Number(inp.dataset.id);
        const field = inp.dataset.field;
        updateEntry(id, field, inp.value);
      });
    });
    list.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        removeEntry(Number(btn.dataset.id));
      });
    });
  }

  function calculate() {
    const currentPrice = parseFloat($('currentPrice').value) || 0;
    const cur = $('currencySelect').value;
    const sym = currencyMap[cur] || '$';

    const progressContainer = $('progressContainer');
    const progressBar = $('progressBar');
    const progressPct = $('progressPct');
    progressContainer.classList.remove('hidden');
    progressBar.style.width = '35%';
    progressPct.textContent = '35%';

    setTimeout(() => { progressBar.style.width = '75%'; progressPct.textContent = '75%'; }, 40);
    setTimeout(() => {
      progressBar.style.width = '100%';
      progressPct.textContent = '100%';
      setTimeout(() => { progressContainer.classList.add('hidden'); }, 300);
    }, 120);

    let totalInvested = 0;
    let totalCoins = 0;
    lastRows = [];

    entries.forEach((e, i) => {
      const amt = parseFloat(e.amount) || 0;
      const px = parseFloat(e.price) || 0;
      const coins = px > 0 ? amt / px : 0;
      totalInvested += amt;
      totalCoins += coins;
      lastRows.push({ n: i + 1, amt, px, coins });
    });

    const avgCost = totalCoins > 0 ? totalInvested / totalCoins : 0;
    const currentValue = totalCoins * currentPrice;
    const profitLoss = currentValue - totalInvested;
    const returnPct = totalInvested > 0 ? (profitLoss / totalInvested) * 100 : 0;

    $('avgCost').textContent = formatMoney(avgCost, cur);
    $('totalInvested').textContent = formatMoney(totalInvested, cur);
    $('totalCoins').textContent = formatCoins(totalCoins);
    $('currentValue').textContent = formatMoney(currentValue, cur);
    $('profitLoss').textContent = formatMoney(profitLoss, cur);
    $('profitLoss').className = `text-2xl font-bold mt-1 ${profitLoss >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`;
    $('returnPct').textContent = returnPct.toFixed(2) + '%';
    $('returnPct').className = `text-2xl font-bold mt-1 ${returnPct >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-rose-600 dark:text-rose-400'}`;
    $('currencyLabel').textContent = cur;

    const tbody = $('breakdownBody');
    tbody.innerHTML = lastRows.map(r => {
      const coinVal = r.coins * currentPrice;
      const pl = coinVal - r.amt;
      return `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
          <td class="p-3 font-medium text-slate-900 dark:text-white">Purchase #${r.n}</td>
          <td class="p-3">${formatMoney(r.amt, cur)}</td>
          <td class="p-3">${formatMoney(r.px, cur)}</td>
          <td class="p-3 font-mono">${formatCoins(r.coins)}</td>
          <td class="p-3">${formatMoney(r.amt, cur)}</td>
          <td class="p-3">${formatMoney(coinVal, cur)}</td>
          <td class="p-3 font-medium ${pl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">${formatMoney(pl, cur)}</td>
        </tr>
      `;
    }).join('');
  }

  function exportCSV() {
    if (lastRows.length === 0) return;
    const cur = $('currencySelect').value;
    const sym = currencyMap[cur] || '$';
    let csv = `Purchase,Amount Invested (${cur}),Price at Purchase (${cur}),Coins Bought,Cost Basis (${cur}),Current Value (${cur}),Profit/Loss (${cur})\n`;
    lastRows.forEach(r => {
      const coinVal = r.coins * (parseFloat($('currentPrice').value) || 0);
      const pl = coinVal - r.amt;
      csv += `#${r.n},${formatMoney(r.amt, cur)},${formatMoney(r.px, cur)},${formatCoins(r.coins)},${formatMoney(r.amt, cur)},${formatMoney(coinVal, cur)},${formatMoney(pl, cur)}\n`;
    });
    const totals = {
      invested: entries.reduce((s, e) => s + (parseFloat(e.amount) || 0), 0),
      coins: entries.reduce((s, e) => s + ((parseFloat(e.price) || 0) > 0 ? (parseFloat(e.amount) || 0) / (parseFloat(e.price) || 0) : 0), 0)
    };
    const curPrice = parseFloat($('currentPrice').value) || 0;
    const currentValue = totals.coins * curPrice;
    csv += `\nTOTALS,,,,${formatCoins(totals.coins)},${formatMoney(currentValue, cur)},${formatMoney(currentValue - totals.invested, cur)}\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crypto-dca-profit-calculation.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearAll() {
    entries = [];
    $('currentPrice').value = '0';
    renderEntries();
    calculate();
  }

  $('addPurchaseBtn').addEventListener('click', addEntry);
  $('calculateBtn').addEventListener('click', calculate);
  $('exportBtn').addEventListener('click', exportCSV);
  $('clearBtn').addEventListener('click', clearAll);
  $('currencySelect').addEventListener('change', calculate);
  $('currentPrice').addEventListener('input', calculate);

  addEntry();
  calculate();
}
