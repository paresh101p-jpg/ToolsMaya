export function mount(container) {
  const CURRENCIES = [
    ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
    ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
    ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
    ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
    ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
  ];
  let CUR = 'USD';
  function money(n) {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n) || 0);
    } catch { return CUR + ' ' + (Number(n) || 0).toFixed(2); }
  }
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <!-- Currency -->
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">
        <label style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Currency</label>
        <select id="drip-currency" style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#0f172a;font-size:0.86rem;box-sizing:border-box;"></select>
      </div>
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Dividend Yield & Reinvestment (DRIP) Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Calculate your long-term dividend growth, compound returns, and portfolio value with DRIP enabled.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Investment</label>
            <input type="number" id="initialInvestment" value="10000" min="0" step="100" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Stock Price</label>
            <input type="number" id="stockPrice" value="50" min="1" step="0.5" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Annual Dividend Per Share</label>
            <input type="number" id="annualDividend" value="2.00" min="0" step="0.05" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          </div>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Monthly Contribution</label>
            <input type="number" id="monthlyContribution" value="300" min="0" step="50" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Expected Annual Stock Growth Rate (%)</label>
            <input type="number" id="stockGrowth" value="5.0" min="-20" max="50" step="0.5" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Annual Dividend Growth Rate (%)</label>
            <input type="number" id="dividendGrowth" value="4.0" min="0" max="30" step="0.5" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Investment Horizon (Years)</label>
          <input type="number" id="investmentYears" value="15" min="1" max="50" step="1" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
        </div>
        <div class="flex items-center pt-6">
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id="dripEnabled" checked class="sr-only peer">
            <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
            <span class="ml-3 text-sm font-medium text-slate-700 dark:text-slate-300">Enable Dividend Reinvestment (DRIP)</span>
          </label>
        </div>
      </div>

      <div class="flex items-center gap-4 mb-8">
        <button id="calculateBtn" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-xl transition shadow-sm">Calculate DRIP Growth</button>
        <button id="exportBtn" class="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-6 rounded-xl transition">Export CSV</button>
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Processing compound simulation...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Results Summary Cards -->
      <div id="resultsSection" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Final Portfolio Value</p>
          <p id="finalVal" class="text-2xl font-bold text-slate-900 dark:text-white mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Total Dividends Earned</p>
          <p id="totalDividends" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">$0.00</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Ending Annual Income</p>
          <p id="endingIncome" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">$0.00</p>
        </div>
      </div>

      <!-- Yearly Breakdown Table -->
      <div class="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">Year</th>
              <th class="p-3">Share Price</th>
              <th class="p-3">Shares Held</th>
              <th class="p-3">Portfolio Value</th>
              <th class="p-3">Annual Dividends</th>
              <th class="p-3">Dividend Income / Mo</th>
            </tr>
          </thead>
          <tbody id="breakdownBody" class="divide-y divide-slate-200 dark:divide-slate-800 text-sm text-slate-600 dark:text-slate-400">
            <!-- Populated dynamically -->
          </tbody>
        </table>
      </div>
    </div>
  `;

  let lastTableData = [];

  const dripCurSel = document.getElementById('drip-currency');
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code;
    o.textContent = `${code} — ${name}`;
    dripCurSel.appendChild(o);
  });
  dripCurSel.value = CUR;
  dripCurSel.addEventListener('change', () => { CUR = dripCurSel.value; calculate(); });

  function calculate() {
    const initialInvestment = parseFloat(document.getElementById('initialInvestment').value) || 0;
    let stockPrice = parseFloat(document.getElementById('stockPrice').value) || 1;
    let annualDividend = parseFloat(document.getElementById('annualDividend').value) || 0;
    const monthlyContribution = parseFloat(document.getElementById('monthlyContribution').value) || 0;
    const stockGrowth = (parseFloat(document.getElementById('stockGrowth').value) || 0) / 100;
    const dividendGrowth = (parseFloat(document.getElementById('dividendGrowth').value) || 0) / 100;
    const years = parseInt(document.getElementById('investmentYears').value) || 10;
    const dripEnabled = document.getElementById('dripEnabled').checked;

    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const progressPct = document.getElementById('progressPct');
    progressContainer.classList.remove('hidden');
    progressBar.style.width = '30%';
    progressPct.textContent = '30%';

    setTimeout(() => {
      progressBar.style.width = '70%';
      progressPct.textContent = '70%';
    }, 50);

    setTimeout(() => {
      progressBar.style.width = '100%';
      progressPct.textContent = '100%';
      setTimeout(() => {
        progressContainer.classList.add('hidden');
      }, 400);
    }, 150);

    let shares = initialInvestment / stockPrice;
    let totalDividendsEarned = 0;
    lastTableData = [];

    let currentPrice = stockPrice;
    let currentDiv = annualDividend;

    for (let yr = 1; yr <= years; yr++) {
      let yearDividends = 0;
      
      for (let m = 1; m <= 12; m++) {
        if (m === 1 && yr > 1) {
          currentPrice *= (1 + stockGrowth);
          currentDiv *= (1 + dividendGrowth);
        }
        
        if (monthlyContribution > 0) {
          shares += monthlyContribution / currentPrice;
        }

        let monthlyDivPayment = (shares * currentDiv) / 12;
        yearDividends += monthlyDivPayment;
        totalDividendsEarned += monthlyDivPayment;

        if (dripEnabled) {
          shares += monthlyDivPayment / currentPrice;
        }
      }

      let portfolioValue = shares * currentPrice;
      let endingAnnualIncome = shares * currentDiv;

      lastTableData.push({
        year: yr,
        price: currentPrice.toFixed(2),
        shares: shares.toFixed(2),
        value: portfolioValue.toFixed(2),
        dividends: yearDividends.toFixed(2),
        monthlyIncome: (endingAnnualIncome / 12).toFixed(2)
      });
    }

    if (lastTableData.length > 0) {
      const finalRow = lastTableData[lastTableData.length - 1];
      document.getElementById('finalVal').textContent = money(Number(finalRow.value));
      document.getElementById('totalDividends').textContent = money(Number(totalDividendsEarned));
      document.getElementById('endingIncome').textContent = money(Number(finalRow.monthlyIncome));

      const tbody = document.getElementById('breakdownBody');
      tbody.innerHTML = lastTableData.map(row => `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
          <td class="p-3 font-medium text-slate-900 dark:text-white">Year ${row.year}</td>
          <td class="p-3">${money(row.price)}</td>
          <td class="p-3">${row.shares}</td>
          <td class="p-3 font-semibold text-slate-900 dark:text-white">${money(Number(row.value))}</td>
          <td class="p-3 text-emerald-600 dark:text-emerald-400">${money(row.dividends)}</td>
          <td class="p-3 text-blue-600 dark:text-blue-400">${money(row.monthlyIncome)}/mo</td>
        </tr>
      `).join('');
    }
  }

  function exportCSV() {
    if (!lastTableData.length) return;
    let csv = 'Year,Stock Price,Shares Held,Portfolio Value,Annual Dividends,Monthly Income\n';
    lastTableData.forEach(r => {
      csv += `${r.year},${r.price},${r.shares},${r.value},${r.dividends},${r.monthlyIncome}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dividend-drip-projection.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById('calculateBtn').addEventListener('click', calculate);
  document.getElementById('exportBtn').addEventListener('click', exportCSV);

  calculate();
}
