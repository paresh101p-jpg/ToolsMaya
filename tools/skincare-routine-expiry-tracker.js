export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
          Skincare Routine Builder &amp; Product Expiry Tracker
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Build a simple morning and evening skincare plan for your skin type and concerns, then track when opened products expire using their PAO symbol. Free, private and 100% client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Build Your Routine</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Skin Type</label>
              <select id="sk-type" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="normal">Normal</option>
                <option value="oily">Oily</option>
                <option value="dry">Dry</option>
                <option value="combination">Combination</option>
                <option value="sensitive">Sensitive</option>
              </select>
            </div>
            <div>
              <span class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Main Concerns</span>
              <div class="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                <label class="flex items-center gap-2"><input type="checkbox" class="sk-concern rounded text-emerald-600" value="acne"> Acne</label>
                <label class="flex items-center gap-2"><input type="checkbox" class="sk-concern rounded text-emerald-600" value="aging"> Aging</label>
                <label class="flex items-center gap-2"><input type="checkbox" class="sk-concern rounded text-emerald-600" value="spots"> Dark spots</label>
                <label class="flex items-center gap-2"><input type="checkbox" class="sk-concern rounded text-emerald-600" value="dryness"> Dryness</label>
                <label class="flex items-center gap-2"><input type="checkbox" class="sk-concern rounded text-emerald-600" value="redness"> Redness</label>
                <label class="flex items-center gap-2"><input type="checkbox" class="sk-concern rounded text-emerald-600" value="texture"> Texture</label>
              </div>
            </div>
            <button id="sk-build" class="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Build My Routine
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Add an Opened Product</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Product Name</label>
              <input type="text" id="sk-product" maxlength="60" placeholder="e.g. Vitamin C serum" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Date Opened</label>
              <input type="date" id="sk-opened" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">PAO (Months After Opening)</label>
              <select id="sk-pao" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="3">3M — 3 months</option>
                <option value="6" selected>6M — 6 months</option>
                <option value="12">12M — 12 months</option>
                <option value="24">24M — 24 months</option>
              </select>
            </div>
            <button id="sk-add-product" class="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Add to Tracker
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="sk-progress-label">Waiting to build</span>
              <span id="sk-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="sk-progress-bar" class="bg-emerald-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">AM Steps</div>
              <div id="sk-am-count" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">PM Steps</div>
              <div id="sk-pm-count" class="text-2xl font-bold text-teal-600 dark:text-teal-400">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-4 leading-relaxed">
            This is a general educational guide, not medical advice. Patch-test new products and consult a dermatologist for persistent skin problems.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-1">Morning Routine</h2>
          <p class="text-xs sm:text-sm text-slate-500 mb-4">Protect and prepare your skin for the day.</p>
          <ol id="sk-am-list" class="space-y-2 text-sm">
            <li class="text-slate-400">Build a routine to see your steps.</li>
          </ol>
        </div>
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-1">Evening Routine</h2>
          <p class="text-xs sm:text-sm text-slate-500 mb-4">Cleanse, treat and repair overnight.</p>
          <ol id="sk-pm-list" class="space-y-2 text-sm">
            <li class="text-slate-400">Build a routine to see your steps.</li>
          </ol>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-5 gap-3 flex-wrap">
          <div>
            <h2 class="text-xl font-bold">Opened Product Expiry Tracker</h2>
            <p class="text-xs sm:text-sm text-slate-500">Based on the PAO symbol printed on the package.</p>
          </div>
          <button id="sk-clear" class="text-xs text-rose-600 dark:text-rose-400 hover:underline">Clear All</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[580px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Product</th>
                <th class="p-3">Opened</th>
                <th class="p-3">Expires</th>
                <th class="p-3">Status</th>
                <th class="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody id="sk-products">
              <tr><td colspan="5" class="p-5 text-center text-slate-400">No products tracked yet.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  $('sk-opened').value = todayISO();

  function stepsFor(type, concerns) {
    const has = (c) => concerns.includes(c);
    const am = ['Gentle cleanser or water rinse', 'Hydrating toner / essence'];
    const pm = ['Makeup remover or cleansing oil', 'Gentle facial cleanser', 'Hydrating toner / essence'];

    if (type === 'dry' || has('dryness')) {
      am.push('Hyaluronic acid serum on damp skin');
      pm.push('Moisture-rich serum');
    }
    if (has('spots') || has('aging')) am.push('Vitamin C serum');
    if (type === 'oily' || has('acne') || has('texture')) pm.push('Niacinamide or BHA treatment (2-3 times weekly)');
    if (has('redness') || type === 'sensitive') {
      am.push('Calming centella or azelaic serum');
      pm.push('Barrier-repair moisturizer with ceramides');
    } else {
      am.push('Antioxidant serum');
    }
    am.push('Lightweight moisturizer');
    pm.push('Moisturizer');
    am.push('Broad-spectrum SPF 30 or higher');
    return { am, pm };
  }

  function renderList(id, steps) {
    $(id).innerHTML = steps.map((s, i) => '<li class="flex gap-3 items-start bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg"><span class="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">' + (i + 1) + '</span><span>' + escapeHtml(s) + '</span></li>').join('');
  }

  function runProgress(done) {
    let pct = 0;
    $('sk-progress-label').textContent = 'Building your personalized routine...';
    $('sk-progress-bar').style.width = '0%';
    $('sk-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('sk-progress-bar').style.width = pct + '%';
      $('sk-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        done();
        $('sk-progress-label').textContent = 'Routine ready';
      }
    }, 60);
  }

  function build() {
    const type = $('sk-type').value;
    const concerns = Array.from(container.querySelectorAll('.sk-concern:checked')).map((el) => el.value);
    const plan = stepsFor(type, concerns);
    renderList('sk-am-list', plan.am);
    renderList('sk-pm-list', plan.pm);
    $('sk-am-count').textContent = plan.am.length;
    $('sk-pm-count').textContent = plan.pm.length;
  }

  let products = [];

  function renderProducts() {
    if (products.length === 0) {
      $('sk-products').innerHTML = '<tr><td colspan="5" class="p-5 text-center text-slate-400">No products tracked yet.</td></tr>';
      return;
    }
    const now = Date.now();
    const day = 86400000;
    const rows = products.map((p, idx) => {
      const expiry = new Date(p.opened);
      expiry.setMonth(expiry.getMonth() + p.pao);
      const days = Math.ceil((expiry.getTime() - now) / day);
      let status = 'Fresh';
      let cls = 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300';
      if (days < 0) {
        status = 'Expired';
        cls = 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300';
      } else if (days <= 30) {
        status = 'Use soon';
        cls = 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300';
      }
      return '<tr class="border-b border-slate-100 dark:border-slate-800"><td class="p-3 font-medium">' + escapeHtml(p.name) + '</td><td class="p-3">' + escapeHtml(p.opened) + '</td><td class="p-3">' + escapeHtml(expiry.toISOString().slice(0, 10)) + '</td><td class="p-3"><span class="px-2 py-1 rounded-full text-xs font-semibold ' + cls + '">' + status + ' (' + escapeHtml(days) + 'd)</span></td><td class="p-3 text-right"><button data-idx="' + idx + '" class="sk-remove text-slate-400 hover:text-rose-600">Remove</button></td></tr>';
    });
    $('sk-products').innerHTML = rows.join('');
    container.querySelectorAll('.sk-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        products.splice(parseInt(btn.getAttribute('data-idx'), 10), 1);
        renderProducts();
      });
    });
  }

  $('sk-build').addEventListener('click', () => runProgress(build));
  $('sk-add-product').addEventListener('click', () => {
    const name = $('sk-product').value.trim();
    const opened = $('sk-opened').value;
    const pao = parseInt($('sk-pao').value, 10);
    if (!name || !opened || !Number.isFinite(pao)) return;
    products.push({ name: name, opened: opened, pao: pao });
    $('sk-product').value = '';
    renderProducts();
  });
  $('sk-clear').addEventListener('click', () => {
    products = [];
    renderProducts();
  });

  build();
  renderProducts();
}
