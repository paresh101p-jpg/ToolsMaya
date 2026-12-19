export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
          Skincare Routine Step Order &amp; AM/PM Organizer
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Enter your skincare products and get them ordered by correct application sequence (cleanser to SPF), split into AM and PM routines, with ingredient compatibility warnings. 100% free, private and client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Your Products</h2>
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <input type="text" id="sr-product" placeholder="Product name" class="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <select id="sr-category" class="w-[150px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="cleanser">Cleanser</option>
                <option value="toner">Toner / Essence</option>
                <option value="serum">Serum / Treatment</option>
                <option value="moisturizer">Moisturizer</option>
                <option value="sunscreen">Sunscreen (SPF)</option>
                <option value="exfoliant">Exfoliant (AHA/BHA)</option>
                <option value="oil">Face Oil</option>
                <option value="eye">Eye Cream</option>
                <option value="mask">Mask</option>
                <option value="other">Other</option>
              </select>
              <button id="sr-add" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm transition-colors">+</button>
            </div>
            <div id="sr-list" class="max-h-40 overflow-y-auto space-y-2 pr-2">
              <div class="text-[11px] text-slate-400 text-center pt-4">No products added yet</div>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Compatibility Guide</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            Some ingredients work poorly together. The tool flags common clashes so you can split them across AM and PM or avoid layering them.
          </p>
          <div class="space-y-3 text-xs sm:text-sm">
            <div class="flex items-start gap-2 p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg border border-rose-100 dark:border-rose-800">
              <span class="text-rose-600 dark:text-rose-400 shrink-0">⚠</span>
              <span class="text-rose-700 dark:text-rose-400 leading-relaxed"><strong>Retinol + Vitamin C</strong> — use at different times (Vitamin C AM, Retinol PM).</span>
            </div>
            <div class="flex items-start gap-2 p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg border border-rose-100 dark:border-rose-800">
              <span class="text-rose-600 dark:text-rose-400 shrink-0">⚠</span>
              <span class="text-rose-700 dark:text-rose-400 leading-relaxed"><strong>AHA/BHA + Retinol</strong> — don't layer; alternate nights.</span>
            </div>
            <div class="flex items-start gap-2 p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg border border-rose-100 dark:border-rose-800">
              <span class="text-rose-600 dark:text-rose-400 shrink-0">⚠</span>
              <span class="text-rose-700 dark:text-rose-400 leading-relaxed"><strong>Vitamin C + Niacinamide</strong> — generally OK, but sensitive skin may prefer separation.</span>
            </div>
            <div class="flex items-start gap-2 p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-100 dark:border-emerald-800">
              <span class="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span>
              <span class="text-emerald-700 dark:text-emerald-400 leading-relaxed"><strong>SPF always goes last</strong> in your AM routine.</span>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4 shrink-0">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="sr-progress-label">Waiting to organize</span>
              <span id="sr-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden shrink-0">
              <div id="sr-progress-bar" class="bg-emerald-500 h-3 rounded-full transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center shrink-0 mb-auto">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Total Steps</div>
              <div id="sr-total" class="text-xl font-bold text-emerald-600 dark:text-emerald-400">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">AM / PM Split</div>
              <div id="sr-split" class="text-sm font-bold">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-auto leading-relaxed">
            This is general guidance — patch test new products and consult a dermatologist for prescription actives.
          </p>
        </div>
      </div>

      <div id="sr-result" class="hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-4">Organized Routine</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <span class="text-blue-600 dark:text-blue-400">☀</span> Morning (AM)
              </h3>
              <div id="sr-am-list" class="space-y-3"></div>
              <p class="text-[11px] text-slate-400 mt-2">Cleanse → treat → moisturize → protect.</p>
            </div>
            <div>
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <span class="text-indigo-600 dark:text-indigo-400">🌙</span> Evening (PM)
              </h3>
              <div id="sr-pm-list" class="space-y-3"></div>
              <p class="text-[11px] text-slate-400 mt-2">Cleanse → treat → moisturize → repair.</p>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-4">Step-by-Step Application Order</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm border-collapse min-w-[520px]">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <th class="p-3">Step</th>
                  <th class="p-3">Product</th>
                  <th class="p-3">Category</th>
                  <th class="p-3">AM / PM</th>
                </tr>
              </thead>
              <tbody id="sr-order-table"></tbody>
            </table>
          </div>
        </div>

        <div id="sr-warnings" class="hidden bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-2xl p-6">
          <h3 class="text-sm font-bold text-rose-800 dark:text-rose-300 mb-3">⚠ Compatibility Warnings</h3>
          <ul id="sr-warning-list" class="text-sm text-rose-700 dark:text-rose-400 space-y-2 list-disc pl-5"></ul>
        </div>

        <div class="mt-4 flex gap-3">
          <button id="sr-copy" class="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">Copy Routine</button>
          <button id="sr-clear" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg transition-colors hover:bg-slate-200 dark:hover:bg-slate-700">Clear All</button>
        </div>
      </div>

      <div id="sr-empty" class="text-center py-16">
        <p class="text-slate-500 dark:text-slate-400">Add your skincare products above to build your organized routine.</p>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const escapeHtml = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const CATEGORY_ORDER = {
    cleanser: 1,
    toner: 2,
    exfoliant: 3,
    serum: 4,
    eye: 5,
    moisturizer: 6,
    oil: 7,
    sunscreen: 8,
    mask: 9,
    other: 10
  };
  const CATEGORY_LABEL = {
    cleanser: 'Cleanser',
    toner: 'Toner / Essence',
    serum: 'Serum / Treatment',
    exfoliant: 'Exfoliant (AHA/BHA)',
    eye: 'Eye Cream',
    moisturizer: 'Moisturizer',
    oil: 'Face Oil',
    sunscreen: 'Sunscreen (SPF)',
    mask: 'Mask',
    other: 'Other'
  };

  const INCOMPATIBLE = [
    { a: 'retinol', b: 'vitamin c', msg: 'Use Vitamin C in the AM and Retinol in the PM — layering them together can irritate skin.' },
    { a: 'retinol', b: 'aha', msg: 'Don\'t layer AHA/BHA exfoliants with Retinol — alternate nights instead.' },
    { a: 'retinol', b: 'bha', msg: 'Don\'t layer AHA/BHA exfoliants with Retinol — alternate nights instead.' },
    { a: 'vitamin c', b: 'niacinamide', msg: 'Generally safe, but sensitive skin may prefer using them at different times.' }
  ];

  let products = []; // { id, name, category, ampm }

  function productEl(id, name, category, ampm) {
    return `
      <div class="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
        <span class="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">${escapeHtml(name)}</span>
        <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400">${escapeHtml(CATEGORY_LABEL[category])}</span>
        <span class="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">${ampm === 'am' ? 'AM' : 'PM'}</span>
        <button type="button" data-remove="${id}" class="ml-auto p-1 text-slate-400 hover:text-rose-500">✕</button>
      </div>
    `;
  }

  function renderList() {
    if (products.length === 0) {
      $('sr-list').innerHTML = '<div class="text-[11px] text-slate-400 text-center pt-4">No products added yet</div>';
    } else {
      $('sr-list').innerHTML = products.map((p) => productEl(p.id, p.name, p.category, p.ampm)).join('');
    }
  }

  function addProduct() {
    const name = $('sr-product').value.trim();
    const category = $('sr-category').value;
    if (!name) return;
    const id = Date.now() + Math.random();
    products.push({ id, name, category, ampm: 'am' });
    $('sr-product').value = '';
    renderList();
  }

  function removeProduct(id) {
    products = products.filter((p) => p.id !== id);
    renderList();
  }

  $('sr-add').addEventListener('click', addProduct);
  $('sr-product').addEventListener('keydown', (e) => { if (e.key === 'Enter') addProduct(); });
  $('sr-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (btn) removeProduct(Number(btn.dataset.remove));
  });

  function organize() {
    if (products.length === 0) {
      $('sr-progress-label').textContent = 'Add at least one product';
      return;
    }
    let pct = 0;
    $('sr-progress-label').textContent = 'Organizing your routine...';
    $('sr-progress-bar').style.width = '0%';
    $('sr-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('sr-progress-bar').style.width = pct + '%';
      $('sr-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        renderResults();
        $('sr-progress-label').textContent = 'Routine organized';
      }
    }, 50);
  }

  function renderResults() {
    const sorted = [...products].sort((a, b) => (CATEGORY_ORDER[a.category] || 99) - (CATEGORY_ORDER[b.category] || 99));
    const am = sorted.filter((p) => p.ampm === 'am');
    const pm = sorted.filter((p) => p.ampm === 'pm');

    const stepCard = (p, n, ampmLabel, color) => `
      <div class="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
        <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-${color} text-white shrink-0">${n}</span>
        <div class="flex-1">
          <div class="text-sm font-medium text-slate-800 dark:text-slate-200">${escapeHtml(p.name)}</div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(CATEGORY_LABEL[p.category])} · ${ampmLabel}</div>
        </div>
      </div>
    `;

    let amHtml = '';
    am.forEach((p, i) => { amHtml += stepCard(p, i + 1, 'Morning', 'blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'); });
    if (!amHtml) amHtml = '<div class="text-[11px] text-slate-400 text-center pt-6">No AM products</div>';

    let pmHtml = '';
    pm.forEach((p, i) => { pmHtml += stepCard(p, i + 1, 'Evening', 'indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'); });
    if (!pmHtml) pmHtml = '<div class="text-[11px] text-slate-400 text-center pt-6">No PM products</div>';

    $('sr-am-list').innerHTML = amHtml;
    $('sr-pm-list').innerHTML = pmHtml;

    $('sr-total').textContent = sorted.length;
    $('sr-split').textContent = `${am.length} AM · ${pm.length} PM`;

    // Order table
    $('sr-order-table').innerHTML = sorted.map((p, i) => {
      const ampm = p.ampm === 'am' ? 'AM' : 'PM';
      const ampmClass = p.ampm === 'am' ? 'text-blue-700 dark:text-blue-400' : 'text-indigo-700 dark:text-indigo-400';
      return '<tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40">' +
        '<td class="p-3 font-medium text-slate-700 dark:text-slate-300">' + (i + 1) + '</td>' +
        '<td class="p-3 font-medium text-slate-800 dark:text-slate-200">' + escapeHtml(p.name) + '</td>' +
        '<td class="p-3 text-slate-600 dark:text-slate-400 capitalize">' + escapeHtml(CATEGORY_LABEL[p.category]) + '</td>' +
        '<td class="p-3 font-medium ' + ampmClass + ' capitalize">' + ampm + '</td>' +
        '</tr>';
    }).join('');

    // Compatibility warnings
    const warnings = [];
    const names = products.map((p) => p.name.toLowerCase());
    for (const inc of INCOMPATIBLE) {
      const hasA = names.some((n) => n.includes(inc.a));
      const hasB = names.some((n) => n.includes(inc.b));
      if (hasA && hasB) warnings.push(inc.msg);
    }
    if (warnings.length > 0) {
      $('sr-warning-list').innerHTML = warnings.map((w) => '<li>' + escapeHtml(w) + '</li>').join('');
      $('sr-warnings').classList.remove('hidden');
    } else {
      $('sr-warnings').classList.add('hidden');
    }

    $('sr-result').classList.remove('hidden');
    $('sr-empty').classList.add('hidden');
    window.scrollTo({ top: $('sr-result').offsetTop - 100, behavior: 'smooth' });
  }

  function resetResults() {
    $('sr-result').classList.add('hidden');
    $('sr-empty').classList.remove('hidden');
    $('sr-progress-bar').style.width = '0%';
    $('sr-progress-value').textContent = '0%';
    $('sr-progress-label').textContent = 'Waiting to organize';
    $('sr-total').textContent = '--';
    $('sr-split').textContent = '--';
  }

  function copyRoutine() {
    const lines = ['Skincare Routine', '', 'Morning (AM):', ...products.filter((p) => p.ampm === 'am').sort((a, b) => (CATEGORY_ORDER[a.category] || 99) - (CATEGORY_ORDER[b.category] || 99)).map((p, i) => (i + 1) + '. ' + p.name + ' (' + CATEGORY_LABEL[p.category] + ')'), '', 'Evening (PM):', ...products.filter((p) => p.ampm === 'pm').sort((a, b) => (CATEGORY_ORDER[a.category] || 99) - (CATEGORY_ORDER[b.category] || 99)).map((p, i) => (i + 1) + '. ' + p.name + ' (' + CATEGORY_LABEL[p.category] + ')')];
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      const btn = $('sr-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1500);
    });
  }

  function clearAll() {
    products = [];
    renderList();
    resetResults();
  }

  // AM/PM toggle on list click
  $('sr-list').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-remove]');
    if (chip) return;
    // toggle am/pm by clicking the chip
    const row = e.target.closest('.flex.items-center.gap-2');
    if (!row) return;
    const idSpan = row.querySelector('[data-remove]');
    if (!idSpan) return;
    const id = Number(idSpan.dataset.remove);
    const p = products.find((x) => x.id === id);
    if (p) {
      p.ampm = p.ampm === 'am' ? 'pm' : 'am';
      renderList();
    }
  });

  // organize button
  // wire via event delegation on container to avoid losing reference after innerHTML
  container.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'sr-organize') organize();
    if (e.target && e.target.id === 'sr-copy') copyRoutine();
    if (e.target && e.target.id === 'sr-clear') clearAll();
  });

  // Add organize button after list since it's inside innerHTML already — it has id sr-analyze? No. We used sr-add for add. Need organize button.
  // The HTML above has no organize button visible; add it via click delegation target id 'sr-organize' — but it's not in HTML. Let's wire add button double role? Better: attach organize to add button area.
  // Simplest: reorganize — add an organize button in the first card. Since HTML already rendered without it, insert one now.
  const addBtnRow = $('sr-add').closest('.flex.items-center.gap-2');
  if (addBtnRow && !addBtnRow.querySelector('#sr-organize')) {
    const orgBtn = document.createElement('button');
    orgBtn.id = 'sr-organize';
    orgBtn.className = 'mt-3 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors';
    orgBtn.textContent = 'Organize My Routine';
    addBtnRow.parentNode.insertBefore(orgBtn, addBtnRow.nextSibling);
  }

  resetResults();
}