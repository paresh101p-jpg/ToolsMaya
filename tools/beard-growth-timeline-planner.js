export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
          Beard Growth Timeline &amp; Trimming Planner
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Estimate how long your beard will take to reach a target length, see milestone projections, build a trimming schedule and track grooming costs in your local currency. 100% private and client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Beard Details</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Current Length (mm)</label>
              <input type="number" id="beard-current" min="0" max="300" step="0.5" value="2" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Target Length (mm)</label>
              <input type="number" id="beard-target" min="1" max="300" step="0.5" value="50" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Growth Rate (mm / month)</label>
              <select id="beard-rate" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
                <option value="9">Slow — 9 mm/month</option>
                <option value="12" selected>Average — 12 mm/month</option>
                <option value="15">Fast — 15 mm/month</option>
                <option value="18">Very fast — 18 mm/month</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Start Date</label>
              <input type="date" id="beard-start" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Grooming Budget</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Country / Currency</label>
              <select id="beard-currency" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
                <option value="USD|$|United States">USD — United States ($)</option>
                <option value="EUR|€|Germany / Europe">EUR — Europe (€)</option>
                <option value="GBP|£|United Kingdom">GBP — United Kingdom (£)</option>
                <option value="INR|₹|India">INR — India (₹)</option>
                <option value="CAD|$|Canada">CAD — Canada ($)</option>
                <option value="AUD|$|Australia">AUD — Australia ($)</option>
                <option value="JPY|¥|Japan">JPY — Japan (¥)</option>
                <option value="AED|د.إ|UAE">AED — UAE (د.إ)</option>
                <option value="SAR|﷼|Saudi Arabia">SAR — Saudi Arabia (﷼)</option>
                <option value="SGD|$|Singapore">SGD — Singapore ($)</option>
                <option value="CHF|CHF|Switzerland">CHF — Switzerland</option>
                <option value="CNY|¥|China">CNY — China (¥)</option>
                <option value="BRL|R$|Brazil">BRL — Brazil (R$)</option>
                <option value="RUB|₽|Russia">RUB — Russia (₽)</option>
                <option value="IDR|Rp|Indonesia">IDR — Indonesia (Rp)</option>
                <option value="TRY|₺|Turkey">TRY — Turkey (₺)</option>
                <option value="VND|₫|Vietnam">VND — Vietnam (₫)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Monthly Product Spend</label>
              <input type="number" id="beard-spend" min="0" step="1" value="25" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Goal Style</label>
              <select id="beard-style" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
                <option value="stubble">Light Stubble (1-3 mm)</option>
                <option value="short">Short Boxed (3-10 mm)</option>
                <option value="medium">Medium Full (10-30 mm)</option>
                <option value="long">Long Full (30+ mm)</option>
              </select>
            </div>
            <button id="beard-generate" class="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Generate My Growth Plan
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="beard-progress-label">Waiting to calculate</span>
              <span id="beard-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="beard-progress-bar" class="bg-amber-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Time to Goal</div>
              <div id="beard-time" class="text-xl font-bold text-amber-600 dark:text-amber-400">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Goal Date</div>
              <div id="beard-date" class="text-sm font-bold mt-1">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Total Cost</div>
              <div id="beard-cost" class="text-lg font-bold">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Trim Cycle</div>
              <div id="beard-trim" class="text-lg font-bold">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-4 leading-relaxed">
            Estimates use an average growth rate of about 12 mm per month. Individual results vary with genetics, age, health and grooming habits.
          </p>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 class="text-xl font-bold mb-1">Growth Milestones &amp; Care Schedule</h2>
        <p class="text-xs sm:text-sm text-slate-500 mb-5">Projected beard length at each checkpoint with the right care action.</p>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[560px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Checkpoint</th>
                <th class="p-3">Projected Length</th>
                <th class="p-3">Stage</th>
                <th class="p-3">Care Action</th>
              </tr>
            </thead>
            <tbody id="beard-milestones">
              <tr><td colspan="4" class="p-5 text-center text-slate-400">Generate a plan to see your personalized timeline.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const currencyParts = () => $('beard-currency').value.split('|');

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function currentDate() {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  }

  $('beard-start').value = currentDate();

  function stageFor(length) {
    if (length < 3) return 'Light stubble';
    if (length < 10) return 'Short stubble';
    if (length < 30) return 'Medium beard';
    return 'Long beard';
  }

  function careFor(length) {
    if (length < 3) return 'Keep the neckline clean; moisturize daily.';
    if (length < 10) return 'Shape cheeks and neckline; use a soft boar brush.';
    if (length < 30) return 'Trim split ends every 3-4 weeks; apply beard oil.';
    return 'Wide-tooth comb, deep conditioning and regular end trims.';
  }

  function trimCycle(style) {
    if (style === 'stubble') return 'Every 2-3 days';
    if (style === 'short') return 'Every 1-2 weeks';
    if (style === 'medium') return 'Every 3-4 weeks';
    return 'Every 4-6 weeks';
  }

  function calculate() {
    const current = parseFloat($('beard-current').value);
    const target = parseFloat($('beard-target').value);
    const rate = parseFloat($('beard-rate').value);
    const spend = parseFloat($('beard-spend').value);
    const style = $('beard-style').value;
    const [code, symbol, country] = currencyParts();

    if (!Number.isFinite(current) || !Number.isFinite(target) || !Number.isFinite(rate) || current < 0 || target <= 0 || rate <= 0) {
      $('beard-progress-label').textContent = 'Enter valid beard measurements';
      $('beard-progress-value').textContent = '0%';
      $('beard-progress-bar').style.width = '0%';
      return;
    }

    const growthNeeded = target > current ? target - current : 0;
    const months = growthNeeded / rate;
    const weeks = Math.ceil(months * 4.345);
    const startDate = new Date($('beard-start').value || currentDate());
    const goalDate = new Date(startDate.getTime());
    goalDate.setMonth(goalDate.getMonth() + Math.round(months));

    const safeSpend = Number.isFinite(spend) && spend > 0 ? spend : 0;
    const totalCost = safeSpend * months;
    const fmt = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);

    $('beard-time').textContent = months === 0 ? 'Reached' : (months < 1 ? fmt(weeks) + ' wk' : fmt(months) + ' mo');
    $('beard-date').textContent = goalDate.toISOString().slice(0, 10);
    $('beard-cost').textContent = symbol + fmt(Math.round(totalCost));
    $('beard-trim').textContent = trimCycle(style);

    const checkpoints = [0.25, 1, 2, 3, 6, 12];
    const rows = checkpoints.map((m) => {
      const projected = current + rate * m;
      const date = new Date(startDate.getTime());
      date.setMonth(date.getMonth() + Math.round(m));
      const label = m < 1 ? '1 week' : m === 1 ? '1 month' : fmt(m) + ' months';
      const stage = stageFor(projected);
      const action = careFor(projected);
      return '<tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40"><td class="p-3 font-medium">' + escapeHtml(label) + '<div class="text-[11px] text-slate-400">' + escapeHtml(date.toISOString().slice(0, 10)) + '</div></td><td class="p-3 font-semibold text-amber-600 dark:text-amber-400">' + escapeHtml(fmt(projected)) + ' mm</td><td class="p-3">' + escapeHtml(stage) + '</td><td class="p-3 text-slate-500 dark:text-slate-400">' + escapeHtml(action) + '</td></tr>';
    });
    $('beard-milestones').innerHTML = rows.join('');

    return { code: code, country: country, symbol: symbol, months: months, totalCost: totalCost };
  }

  $('beard-generate').addEventListener('click', () => {
    let pct = 0;
    $('beard-progress-label').textContent = 'Building your growth timeline...';
    $('beard-progress-bar').style.width = '0%';
    $('beard-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('beard-progress-bar').style.width = pct + '%';
      $('beard-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        const result = calculate();
        if (result) {
          $('beard-progress-label').textContent = 'Plan ready for ' + escapeHtml(result.country) + ' (' + escapeHtml(result.code) + ')';
        }
      }
    }, 60);
  });

  calculate();
}
