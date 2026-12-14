export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-violet-500 to-purple-600 bg-clip-text text-transparent">
          Vacation Rental Host Earnings Calculator
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Estimate what your Airbnb, VRBO or vacation rental could actually earn each month: gross revenue, platform fees, taxes, cleaning income and fixed costs, in your local currency. Private and 100% client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Listing &amp; Occupancy</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Nightly Rate</label>
              <input type="number" id="vr-rate" min="0" step="1" value="120" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Occupancy Rate (%)</label>
              <input type="number" id="vr-occ" min="0" max="100" step="1" value="65" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Average Stay (nights)</label>
              <input type="number" id="vr-stay" min="1" max="60" step="1" value="3" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Cleaning Fee per Booking</label>
              <input type="number" id="vr-clean" min="0" step="1" value="35" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Fees &amp; Costs</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Platform Fee (%)</label>
              <input type="number" id="vr-fee" min="0" max="50" step="0.5" value="15" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Occupancy Tax (%)</label>
              <input type="number" id="vr-tax" min="0" max="40" step="0.5" value="10" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Monthly Fixed Costs</label>
              <input type="number" id="vr-fixed" min="0" step="1" value="900" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Currency</label>
              <select id="vr-currency" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="USD|$">USD — United States ($)</option>
                <option value="EUR|€">EUR — Europe (€)</option>
                <option value="GBP|£">GBP — United Kingdom (£)</option>
                <option value="INR|₹">INR — India (₹)</option>
                <option value="CAD|$">CAD — Canada ($)</option>
                <option value="AUD|$">AUD — Australia ($)</option>
                <option value="JPY|¥">JPY — Japan (¥)</option>
                <option value="AED|د.إ">AED — UAE (د.إ)</option>
                <option value="SGD|$">SGD — Singapore ($)</option>
                <option value="BRL|R$">BRL — Brazil (R$)</option>
              </select>
            </div>
            <button id="vr-calc" class="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Calculate My Earnings
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Result</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="vr-progress-label">Waiting to calculate</span>
              <span id="vr-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="vr-progress-bar" class="bg-violet-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-center mb-4">
            <div class="text-xs text-slate-500">Estimated Monthly Net</div>
            <div id="vr-monthly" class="text-4xl font-extrabold text-violet-600 dark:text-violet-400 mt-1">--</div>
            <div id="vr-monthly-note" class="text-[11px] text-slate-400 mt-1">After fees, taxes and fixed costs</div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Annual Net</div>
              <div id="vr-annual" class="text-lg font-bold">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Net / Booked Night</div>
              <div id="vr-pernight" class="text-lg font-bold">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-4 leading-relaxed">Estimates only. Actual earnings depend on demand, seasonality, ratings, local rules and how you manage the property.</p>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 class="text-xl font-bold mb-1">Monthly Earnings Breakdown</h2>
        <p class="text-xs sm:text-sm text-slate-500 mb-5" id="vr-caption">Calculate to see your detailed breakdown.</p>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Line Item</th>
                <th class="p-3">Amount</th>
                <th class="p-3">Note</th>
              </tr>
            </thead>
            <tbody id="vr-table">
              <tr><td colspan="3" class="p-5 text-center text-slate-400">Your breakdown will appear here.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const num = (id) => parseFloat($(id).value) || 0;

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function calculate() {
    const rate = num('vr-rate');
    const occ = Math.min(100, Math.max(0, num('vr-occ')));
    const stay = Math.max(1, num('vr-stay'));
    const clean = num('vr-clean');
    const feePct = num('vr-fee');
    const taxPct = num('vr-tax');
    const fixed = num('vr-fixed');
    const [code, symbol] = $('vr-currency').value.split('|');

    const fmt = (n) => symbol + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(n));
    const bookedNights = 30 * occ / 100;
    const bookings = bookedNights / stay;
    const rentRevenue = bookedNights * rate;
    const cleaningRevenue = bookings * clean;
    const gross = rentRevenue + cleaningRevenue;
    const platformFee = gross * feePct / 100;
    const tax = gross * taxPct / 100;
    const netBeforeFixed = gross - platformFee - tax;
    const monthlyNet = netBeforeFixed - fixed;
    const annualNet = monthlyNet * 12;
    const perNight = bookedNights > 0 ? monthlyNet / bookedNights : 0;

    const rows = [
      ['Booked nights / month', bookedNights.toFixed(1) + ' nights', '30 days × ' + occ + '% occupancy'],
      ['Estimated bookings / month', bookings.toFixed(1), 'Average stay ' + stay + ' nights'],
      ['Nightly rental revenue', fmt(rentRevenue), 'Positive'],
      ['Cleaning fee revenue', fmt(cleaningRevenue), 'Positive'],
      ['Gross revenue', fmt(gross), 'Total incoming'],
      ['Platform fee (' + feePct + '%)', '-' + fmt(platformFee), 'Deduction'],
      ['Occupancy tax (' + taxPct + '%)', '-' + fmt(tax), 'Deduction'],
      ['Fixed monthly costs', '-' + fmt(fixed), 'Mortgage, utilities, management'],
      ['Net per booked night', fmt(perNight), 'After all costs']
    ];
    $('vr-table').innerHTML = rows.map((r) => '<tr class="border-b border-slate-100 dark:border-slate-800"><td class="p-3 font-medium">' + escapeHtml(r[0]) + '</td><td class="p-3 font-semibold ' + (r[2] === 'Positive' ? 'text-emerald-600 dark:text-emerald-400' : r[2] === 'Deduction' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200') + '">' + escapeHtml(r[1]) + '</td><td class="p-3 text-slate-500 dark:text-slate-400">' + escapeHtml(r[2]) + '</td></tr>').join('');

    $('vr-monthly').textContent = fmt(monthlyNet);
    $('vr-monthly').className = 'text-4xl font-extrabold mt-1 ' + (monthlyNet >= 0 ? 'text-violet-600 dark:text-violet-400' : 'text-rose-600 dark:text-rose-400');
    $('vr-annual').textContent = fmt(annualNet);
    $('vr-pernight').textContent = fmt(perNight);
    $('vr-caption').textContent = 'Breakdown in ' + code + ' based on ' + bookedNights.toFixed(1) + ' booked nights per month.';
  }

  function runProgress(done) {
    let pct = 0;
    $('vr-progress-label').textContent = 'Estimating your earnings...';
    $('vr-progress-bar').style.width = '0%';
    $('vr-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('vr-progress-bar').style.width = pct + '%';
      $('vr-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        done();
        $('vr-progress-label').textContent = 'Estimate ready';
      }
    }, 60);
  }

  $('vr-calc').addEventListener('click', () => runProgress(calculate));

  calculate();
}
