export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Electricity Bill &amp; Energy Cost Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Estimate your monthly electricity bill. Add appliances with their wattage, daily usage hours and days per month, then set your electricity rate per kWh. Everything runs locally in your browser.</p>
      </div>

      <!-- Electricity rate -->
      <div class="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Electricity rate per kWh</label>
          <div class="relative">
            <input type="number" id="rateInput" value="7" step="0.01" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none pr-10">
            <span class="absolute right-3 top-2.5 text-xs text-slate-500 dark:text-slate-400">₹ / kWh</span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Your utility rate per kilowatt-hour.</p>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Billing days</label>
          <div class="relative">
            <input type="number" id="daysInput" value="30" step="1" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Days in the billing cycle.</p>
        </div>
      </div>

      <!-- Appliances table -->
      <div class="mb-6">
        <div class="flex justify-between items-center mb-3">
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Appliances</label>
          <button id="addApplianceBtn" class="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition">Add appliance</button>
        </div>
        <div id="applianceList" class="space-y-3 border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50 dark:bg-slate-800/50">
          <!-- Rows added dynamically -->
        </div>
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating bill...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Result cards -->
      <div id="resultsSection" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Daily kWh</p>
          <p id="amtDailyKwh" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">0</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Monthly kWh</p>
          <p id="amtMonthlyKwh" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">0</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Estimated Bill</p>
          <p id="amtBill" class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">₹0</p>
        </div>
      </div>

      <!-- Breakdown Table -->
      <div id="breakdownWrap" class="hidden overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">Appliance</th>
              <th class="p-3">Wattage</th>
              <th class="p-3">Hours/day</th>
              <th class="p-3">Days/month</th>
              <th class="p-3">kWh/month</th>
              <th class="p-3">Cost</th>
              <th class="p-3 text-right">Action</th>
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
  const formatMoney = (v) => '₹' + Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const defaultAppliances = [
    { name: 'LED Bulb (10W)', watt: 10, hours: 5, days: 30 },
    { name: 'Ceiling Fan (75W)', watt: 75, hours: 8, days: 30 },
    { name: 'Refrigerator (150W)', watt: 150, hours: 24, days: 30 },
    { name: 'TV (100W)', watt: 100, hours: 4, days: 30 }
  ];

  let appliances = defaultAppliances.map(a => ({ ...a }));

  function renderAppliances() {
    const list = $('applianceList');
    list.innerHTML = appliances.map((app, idx) => `
      <div class="flex flex-col sm:flex-row gap-3 items-start sm:items-center p-3 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800">
        <div class="flex-1 min-w-0">
          <label class="block text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Appliance name</label>
          <input type="text" class="w-full px-2 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500" value="${app.name}" data-idx="${idx}" data-field="name">
        </div>
        <div class="w-full sm:w-24">
          <label class="block text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Watt (W)</label>
          <input type="number" class="w-full px-2 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500" value="${app.watt}" data-idx="${idx}" data-field="watt">
        </div>
        <div class="w-full sm:w-24">
          <label class="block text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Hrs/day</label>
          <input type="number" class="w-full px-2 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500" value="${app.hours}" data-idx="${idx}" data-field="hours">
        </div>
        <div class="w-full sm:w-24">
          <label class="block text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Days/mo</label>
          <input type="number" class="w-full px-2 py-1.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500" value="${app.days}" data-idx="${idx}" data-field="days">
        </div>
        <button class="w-full sm:w-auto px-3 py-1.5 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded border border-rose-200 dark:border-rose-800 text-xs font-medium hover:bg-rose-100 dark:hover:bg-rose-900/50 transition" data-idx="${idx}" onclick="removeAppliance(this)">Remove</button>
      </div>
    `).join('');

    list.querySelectorAll('input[data-field]').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.idx);
        const field = e.target.dataset.field;
        let val = e.target.value;
        if (field === 'name') appliances[idx][field] = val;
        else appliances[idx][field] = parseFloat(val) || 0;
        calculate();
      });
    });
  }

  window.removeAppliance = (btn) => {
    const idx = Number(btn.dataset.idx);
    appliances.splice(idx, 1);
    renderAppliances();
    calculate();
  };

  $('addApplianceBtn').addEventListener('click', () => {
    appliances.push({ name: 'New Appliance', watt: 100, hours: 4, days: 30 });
    renderAppliances();
    calculate();
  });

  function calculate() {
    const rate = parseFloat($('rateInput').value) || 0;
    const billingDays = parseFloat($('daysInput').value) || 30;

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

    let totalDailyKwh = 0;
    let totalMonthlyKwh = 0;
    let totalCost = 0;

    const rows = appliances.map(app => {
      const watts = app.watt || 0;
      const hours = app.hours || 0;
      const days = app.days || billingDays;
      const dailyKwh = (watts * hours) / 1000;
      const monthlyKwh = dailyKwh * days;
      const cost = monthlyKwh * rate;
      totalDailyKwh += dailyKwh;
      totalMonthlyKwh += monthlyKwh;
      totalCost += cost;
      return { app, dailyKwh, monthlyKwh, cost };
    });

    $('amtDailyKwh').textContent = formatNum(totalDailyKwh);
    $('amtMonthlyKwh').textContent = formatNum(totalMonthlyKwh);
    $('amtBill').textContent = formatMoney(totalCost);

    const tbody = $('breakdownBody');
    tbody.innerHTML = rows.map(r => `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
        <td class="p-3 font-medium text-slate-900 dark:text-white">${r.app.name}</td>
        <td class="p-3 font-mono">${formatNum(r.app.watt)} W</td>
        <td class="p-3 font-mono">${formatNum(r.app.hours)}</td>
        <td class="p-3 font-mono">${formatNum(r.app.days)}</td>
        <td class="p-3 font-mono">${formatNum(r.monthlyKwh)} kWh</td>
        <td class="p-3 font-semibold">${formatMoney(r.cost)}</td>
        <td class="p-3 text-right"></td>
      </tr>
    `).join('');
    $('breakdownWrap').classList.remove('hidden');
  }

  function exportCSV() {
    const rate = parseFloat($('rateInput').value) || 0;
    const billingDays = parseFloat($('daysInput').value) || 30;
    let csv = 'Appliance,Watt,Hrs/day,Days/month,kWh/month,Cost\n';
    let totalKwh = 0;
    let totalCost = 0;
    appliances.forEach(app => {
      const dailyKwh = (app.watt * app.hours) / 1000;
      const monthlyKwh = dailyKwh * app.days;
      const cost = monthlyKwh * rate;
      totalKwh += monthlyKwh;
      totalCost += cost;
      csv += `${app.name},${app.watt},${app.hours},${app.days},${monthlyKwh.toFixed(4)},${cost.toFixed(2)}\n`;
    });
    csv += `\nTotal,,,,${totalKwh.toFixed(4)},${totalCost.toFixed(2)}\n`;
    csv += `Rate per kWh,,,,,${rate.toFixed(2)}\n`;
    csv += `Billing days,,,,,${billingDays}\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = 'electricity-bill-calculator.csv';
    el.click();
    URL.revokeObjectURL(url);
  }

  function resetDefaults() {
    $('rateInput').value = '7';
    $('daysInput').value = '30';
    appliances = defaultAppliances.map(a => ({ ...a }));
    renderAppliances();
    calculate();
  }

  $('rateInput').addEventListener('input', calculate);
  $('daysInput').addEventListener('input', calculate);
  $('exportBtn').addEventListener('click', exportCSV);
  $('resetBtn').addEventListener('click', resetDefaults);

  renderAppliances();
  calculate();
}
