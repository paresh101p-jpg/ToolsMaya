export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-emerald-500 to-green-600 bg-clip-text text-transparent">
          Grocery Unit Price Comparison Calculator
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Compare pack sizes properly — see the true price per kilogram, litre or item, and instantly spot the best value. Add items in grams, kilograms, ounces, pounds, millilitres or litres. Free, private and 100% client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm lg:col-span-2">
          <h2 class="text-lg font-bold mb-4">Add Items to Compare</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[540px]">
              <thead>
                <tr class="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th class="p-2">Product</th>
                  <th class="p-2">Price</th>
                  <th class="p-2">Quantity</th>
                  <th class="p-2">Unit</th>
                  <th class="p-2"></th>
                </tr>
              </thead>
              <tbody id="up-rows"></tbody>
            </table>
          </div>
          <div class="flex flex-wrap gap-3 mt-4">
            <button id="up-add" class="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-medium rounded-lg text-sm transition-colors">+ Add Item</button>
            <button id="up-compare" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">Compare Prices</button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Settings &amp; Result</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Currency</label>
              <select id="up-currency" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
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
            <div>
              <div class="flex justify-between text-xs text-slate-500 mb-1">
                <span id="up-progress-label">Waiting to compare</span>
                <span id="up-progress-value">0%</span>
              </div>
              <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                <div id="up-progress-bar" class="bg-emerald-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
              </div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-center">
              <div class="text-xs text-slate-500">Best Value</div>
              <div id="up-best" class="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">--</div>
              <div id="up-best-note" class="text-[11px] text-slate-400 mt-1">Compare items to see the winner</div>
            </div>
            <p class="text-[11px] text-slate-400 leading-relaxed">Unit prices are normalized to cost per kilogram, litre or single item so you can compare different pack sizes fairly.</p>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 class="text-xl font-bold mb-1">Unit Price Results</h2>
        <p class="text-xs sm:text-sm text-slate-500 mb-5">Lower unit price means better value. Best in each measurement type is highlighted.</p>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[560px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Product</th>
                <th class="p-3">Pack Size</th>
                <th class="p-3">Price</th>
                <th class="p-3">Unit Price</th>
                <th class="p-3">Verdict</th>
              </tr>
            </thead>
            <tbody id="up-results">
              <tr><td colspan="5" class="p-5 text-center text-slate-400">Add items and click Compare Prices.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  const units = [
    { code: 'g', label: 'g', type: 'mass', factor: 0.001, base: 'kg' },
    { code: 'kg', label: 'kg', type: 'mass', factor: 1, base: 'kg' },
    { code: 'oz', label: 'oz', type: 'mass', factor: 0.0283495, base: 'kg' },
    { code: 'lb', label: 'lb', type: 'mass', factor: 0.453592, base: 'kg' },
    { code: 'ml', label: 'ml', type: 'volume', factor: 0.001, base: 'L' },
    { code: 'L', label: 'L', type: 'volume', factor: 1, base: 'L' },
    { code: 'fl oz', label: 'fl oz', type: 'volume', factor: 0.0295735, base: 'L' },
    { code: 'each', label: 'each', type: 'count', factor: 1, base: 'item' }
  ];

  const unitOptions = units.map((u) => '<option value="' + u.code + '">' + u.label + '</option>').join('');
  const defaults = [
    { name: 'Pasta 500 g', price: 2.49, qty: 500, unit: 'g' },
    { name: 'Pasta 1 kg', price: 4.29, qty: 1, unit: 'kg' },
    { name: 'Olive oil 750 ml', price: 9.99, qty: 750, unit: 'ml' }
  ];

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function addRow(values) {
    const v = values || { name: '', price: '', qty: '', unit: 'g' };
    const tr = document.createElement('tr');
    tr.className = 'border-b border-slate-100 dark:border-slate-800';
    tr.innerHTML = '<td class="p-2"><input type="text" class="up-name w-full px-2 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500" maxlength="40" placeholder="Product name"></td>' +
      '<td class="p-2"><input type="number" class="up-price w-20 px-2 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500" min="0" step="0.01" placeholder="0.00"></td>' +
      '<td class="p-2"><input type="number" class="up-qty w-20 px-2 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500" min="0" step="0.01" placeholder="0"></td>' +
      '<td class="p-2"><select class="up-unit px-2 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500">' + unitOptions + '</select></td>' +
      '<td class="p-2"><button type="button" class="up-remove text-slate-400 hover:text-rose-600 text-xs">Remove</button></td>';
    tr.querySelector('.up-name').value = v.name;
    tr.querySelector('.up-price').value = v.price;
    tr.querySelector('.up-qty').value = v.qty;
    tr.querySelector('.up-unit').value = v.unit;
    tr.querySelector('.up-remove').addEventListener('click', () => {
      tr.remove();
      if ($('up-rows').children.length === 0) addRow();
      compare();
    });
    $('up-rows').appendChild(tr);
  }

  function collect() {
    return Array.from($('up-rows').children).map((tr) => {
      const name = tr.querySelector('.up-name').value.trim() || 'Item';
      const price = parseFloat(tr.querySelector('.up-price').value);
      const qty = parseFloat(tr.querySelector('.up-qty').value);
      const unit = units.find((u) => u.code === tr.querySelector('.up-unit').value);
      return { name, price, qty, unit };
    });
  }

  function compare() {
    const [code, symbol] = $('up-currency').value.split('|');
    const items = collect().filter((i) => Number.isFinite(i.price) && Number.isFinite(i.qty) && i.price > 0 && i.qty > 0);
    if (items.length === 0) {
      $('up-results').innerHTML = '<tr><td colspan="5" class="p-5 text-center text-slate-400">Enter valid prices and quantities.</td></tr>';
      $('up-best').textContent = '--';
      return;
    }
    const bestByType = {};
    items.forEach((i) => {
      const baseQty = i.qty * i.unit.factor;
      i.unitPrice = i.price / baseQty;
      i.base = i.unit.base;
      i.type = i.unit.type;
      if (!bestByType[i.type] || i.unitPrice < bestByType[i.type].unitPrice) bestByType[i.type] = i;
    });

    const fmt = (n) => symbol + new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    const rows = items.map((i) => {
      const best = bestByType[i.type] === i;
      const cls = best ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : '';
      return '<tr class="border-b border-slate-100 dark:border-slate-800 ' + cls + '"><td class="p-3 font-medium">' + escapeHtml(i.name) + '</td><td class="p-3">' + escapeHtml(i.qty + ' ' + i.unit.label) + '</td><td class="p-3">' + escapeHtml(fmt(i.price)) + '</td><td class="p-3 font-semibold text-emerald-600 dark:text-emerald-400">' + escapeHtml(fmt(i.unitPrice)) + ' / ' + escapeHtml(i.base) + '</td><td class="p-3">' + (best ? '<span class="px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-200 text-xs font-semibold">Best value</span>' : '<span class="text-slate-400 text-xs">Compare</span>') + '</td></tr>';
    });
    $('up-results').innerHTML = rows.join('');

    const winners = Object.values(bestByType);
    const cheapest = winners.reduce((a, b) => a.unitPrice < b.unitPrice ? a : b, winners[0]);
    $('up-best').textContent = cheapest.name;
    $('up-best-note').textContent = fmt(cheapest.unitPrice) + ' per ' + cheapest.base + ' (' + code + ')';
  }

  function runProgress() {
    let pct = 0;
    $('up-progress-label').textContent = 'Comparing unit prices...';
    $('up-progress-bar').style.width = '0%';
    $('up-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('up-progress-bar').style.width = pct + '%';
      $('up-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        compare();
        $('up-progress-label').textContent = 'Comparison ready';
      }
    }, 60);
  }

  $('up-add').addEventListener('click', () => addRow());
  $('up-compare').addEventListener('click', runProgress);
  $('up-currency').addEventListener('change', compare);

  defaults.forEach(addRow);
  compare();
}
