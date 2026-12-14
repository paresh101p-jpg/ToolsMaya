export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-indigo-500 to-violet-600 bg-clip-text text-transparent">
          International Clothing Size Converter
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Convert clothing sizes between US, UK, EU, Italy, Japan, Korea, India, Brazil and Russia for women, men and kids. Find your best-fit size from body measurements too. Free, private and 100% client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Convert a Size</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Department</label>
              <select id="cs-dept" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="kids">Kids</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">From Size System</label>
              <select id="cs-from" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"></select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Your Size</label>
              <select id="cs-size" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"></select>
            </div>
            <button id="cs-convert" class="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Convert Size
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Find Size From Measurements</h2>
          <p class="text-xs text-slate-500 mb-4">Enter body measurements in centimetres for a recommended women's dress size.</p>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Bust / Chest (cm)</label>
              <input type="number" id="cs-bust" min="50" max="200" step="0.5" value="88" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Waist (cm)</label>
              <input type="number" id="cs-waist" min="40" max="200" step="0.5" value="70" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Hips (cm)</label>
              <input type="number" id="cs-hips" min="50" max="200" step="0.5" value="94" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <button id="cs-find" class="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Find My Best Fit
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="cs-progress-label">Waiting to convert</span>
              <span id="cs-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="cs-progress-bar" class="bg-indigo-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-center mb-4">
            <div class="text-xs text-slate-500">Recommended International Size</div>
            <div id="cs-recommend" class="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">--</div>
            <div id="cs-recommend-note" class="text-[11px] text-slate-400 mt-1">Enter measurements to see a suggestion</div>
          </div>
          <p class="text-[11px] text-slate-400 leading-relaxed">
            Size labels vary by brand and fit. Use these conversions as a starting point and always check the retailer's own size chart when ordering.
          </p>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-5 gap-3 flex-wrap">
          <div>
            <h2 class="text-xl font-bold">Equivalent Sizes Worldwide</h2>
            <p class="text-xs sm:text-sm text-slate-500" id="cs-result-caption">Choose a size and click Convert Size.</p>
          </div>
          <span id="cs-badge" class="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300">No selection</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[640px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Country / System</th>
                <th class="p-3">Equivalent Size</th>
                <th class="p-3">Region</th>
              </tr>
            </thead>
            <tbody id="cs-results">
              <tr><td colspan="3" class="p-5 text-center text-slate-400">Your converted sizes will appear here.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  const systems = [
    { code: 'US', label: 'US', region: 'United States' },
    { code: 'UK', label: 'UK', region: 'United Kingdom' },
    { code: 'EU', label: 'EU', region: 'Europe' },
    { code: 'IT', label: 'IT', region: 'Italy' },
    { code: 'JP', label: 'JP', region: 'Japan' },
    { code: 'KR', label: 'KR', region: 'South Korea' },
    { code: 'IN', label: 'IN', region: 'India' },
    { code: 'BR', label: 'BR', region: 'Brazil' },
    { code: 'RU', label: 'RU', region: 'Russia' }
  ];

  const charts = {
    women: {
      US: ['0', '2', '4', '6', '8', '10', '12', '14', '16'],
      UK: ['4', '6', '8', '10', '12', '14', '16', '18', '20'],
      EU: ['32', '34', '36', '38', '40', '42', '44', '46', '48'],
      IT: ['38', '40', '42', '44', '46', '48', '50', '52', '54'],
      JP: ['5', '7', '9', '11', '13', '15', '17', '19', '21'],
      KR: ['44', '46', '48', '50', '52', '54', '56', '58', '60'],
      IN: ['32', '34', '36', '38', '40', '42', '44', '46', '48'],
      BR: ['36', '38', '40', '42', '44', '46', '48', '50', '52'],
      RU: ['40', '42', '44', '46', '48', '50', '52', '54', '56']
    },
    men: {
      US: ['14', '14.5', '15', '15.5', '16', '16.5', '17', '17.5', '18'],
      UK: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
      EU: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
      IT: ['45', '46', '47', '48', '49', '50', '51', '52', '53'],
      JP: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
      KR: ['90', '95', '100', '105', '110', '115', '120', '125', '130'],
      IN: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
      BR: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
      RU: ['36', '37', '38', '39', '40', '41', '42', '43', '44']
    },
    kids: {
      US: ['2T', '3T', '4T', '5', '6', '7', '8'],
      UK: ['2', '3', '4', '5', '6', '7', '8'],
      EU: ['92', '98', '104', '110', '116', '122', '128'],
      IT: ['2', '3', '4', '5', '6', '7', '8'],
      JP: ['90', '100', '110', '120', '130', '140', '150'],
      KR: ['90', '100', '110', '120', '130', '140', '150'],
      IN: ['2', '3', '4', '5', '6', '7', '8'],
      BR: ['2', '3', '4', '5', '6', '7', '8'],
      RU: ['2', '3', '4', '5', '6', '7', '8']
    }
  };

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function refreshSystems() {
    const dept = $('cs-dept').value;
    const from = $('cs-from');
    const prev = from.value;
    from.innerHTML = systems.map((s) => '<option value="' + s.code + '">' + s.label + ' — ' + s.region + '</option>').join('');
    if (charts[dept][prev]) from.value = prev;
    refreshSizes();
  }

  function refreshSizes() {
    const dept = $('cs-dept').value;
    const code = $('cs-from').value;
    const sizeSelect = $('cs-size');
    const prev = sizeSelect.value;
    sizeSelect.innerHTML = charts[dept][code].map((v) => '<option value="' + v + '">' + v + '</option>').join('');
    if (charts[dept][code].includes(prev)) sizeSelect.value = prev;
  }

  function renderConverted(dept, fromCode, size) {
    const values = charts[dept][fromCode];
    const index = values.indexOf(size);
    if (index < 0) return;
    const rows = systems.map((s) => {
      const target = charts[dept][s.code][index];
      const highlight = s.code === fromCode;
      const cls = highlight ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold' : '';
      return '<tr class="border-b border-slate-100 dark:border-slate-800 ' + cls + '"><td class="p-3">' + escapeHtml(s.region) + ' (' + escapeHtml(s.code) + ')</td><td class="p-3 text-indigo-600 dark:text-indigo-400">' + escapeHtml(target) + '</td><td class="p-3 text-slate-500 dark:text-slate-400">' + escapeHtml(s.code === fromCode ? 'Source size' : 'Equivalent') + '</td></tr>';
    });
    $('cs-results').innerHTML = rows.join('');
    $('cs-result-caption').textContent = dept.charAt(0).toUpperCase() + dept.slice(1) + ' size ' + size + ' (' + fromCode + ') converted across 9 systems.';
    $('cs-badge').textContent = fromCode + ' ' + size;
  }

  function runProgress(label, done) {
    let pct = 0;
    $('cs-progress-label').textContent = label;
    $('cs-progress-bar').style.width = '0%';
    $('cs-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('cs-progress-bar').style.width = pct + '%';
      $('cs-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        done();
      }
    }, 60);
  }

  function recommend() {
    const bust = parseFloat($('cs-bust').value);
    const waist = parseFloat($('cs-waist').value);
    const hips = parseFloat($('cs-hips').value);
    if (![bust, waist, hips].every((n) => Number.isFinite(n) && n > 0)) {
      $('cs-recommend').textContent = '--';
      $('cs-recommend-note').textContent = 'Enter valid measurements in cm.';
      return;
    }
    const primary = (bust + hips) / 2;
    const table = [
      { max: 82, index: 0 }, { max: 87, index: 1 }, { max: 92, index: 2 },
      { max: 97, index: 3 }, { max: 102, index: 4 }, { max: 107, index: 5 },
      { max: 112, index: 6 }, { max: 117, index: 7 }, { max: 999, index: 8 }
    ];
    let idx = table.find((r) => primary <= r.max).index;
    if (waist > primary * 0.82) idx = Math.min(8, idx + 1);
    const us = charts.women.US[idx];
    $('cs-recommend').textContent = 'US ' + us + ' / EU ' + charts.women.EU[idx];
    $('cs-recommend-note').textContent = 'Based on bust ' + bust + ' cm, waist ' + waist + ' cm, hips ' + hips + ' cm';
    runProgress('Finding your best fit...', () => renderConverted('women', 'US', us));
  }

  $('cs-dept').addEventListener('change', refreshSystems);
  $('cs-from').addEventListener('change', refreshSizes);
  $('cs-convert').addEventListener('click', () => {
    runProgress('Converting across 9 size systems...', () => {
      renderConverted($('cs-dept').value, $('cs-from').value, $('cs-size').value);
      $('cs-progress-label').textContent = 'Conversion complete';
    });
  });
  $('cs-find').addEventListener('click', recommend);

  refreshSystems();
  renderConverted('women', 'US', '8');
}
