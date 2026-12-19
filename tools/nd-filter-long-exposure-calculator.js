export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
          ND Filter &amp; Long Exposure Calculator
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Calculate the new shutter speed when you add an ND filter (3, 6, 10 stops or custom) to your base exposure — perfect for long exposure photography. 100% free, private and client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Your Exposure</h2>
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <input type="number" id="nd-base" placeholder="e.g. 1/125" step="any" min="0" class="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <select id="nd-base-unit" class="w-[110px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="sec">Seconds</option>
                <option value="fraction">Fraction (1/x s)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">ND Filter Strength</label>
              <select id="nd-stops" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="3">3 stops (ND8)</option>
                <option value="6">6 stops (ND64)</option>
                <option value="10">10 stops (ND1000)</option>
                <option value="custom">Custom stops</option>
              </select>
            </div>
            <div id="nd-custom-stops-wrap" class="hidden">
              <input type="number" id="nd-custom-stops" placeholder="Stops" step="0.1" min="0" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input type="number" id="nd-aperture" placeholder="f-stop (opt.)" step="0.1" min="0" class="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <input type="number" id="nd-iso" placeholder="ISO (opt.)" step="1" min="0" class="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <button id="nd-calc" class="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Calculate Exposure
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">ND Reference</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            Each stop of ND filter halves the light, so you double the shutter speed. Common strengths for long exposure:
          </p>
          <div class="space-y-2 text-xs sm:text-sm">
            <div class="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span class="text-slate-700 dark:text-slate-300">ND2 (1 stop)</span>
              <span class="text-indigo-600 dark:text-indigo-400 font-mono">×2 shutter</span>
            </div>
            <div class="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span class="text-slate-700 dark:text-slate-300">ND4 (2 stops)</span>
              <span class="text-indigo-600 dark:text-indigo-400 font-mono">×4 shutter</span>
            </div>
            <div class="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span class="text-slate-700 dark:text-slate-300">ND8 (3 stops)</span>
              <span class="text-indigo-600 dark:text-indigo-400 font-mono">×8 shutter</span>
            </div>
            <div class="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span class="text-slate-700 dark:text-slate-300">ND64 (6 stops)</span>
              <span class="text-indigo-600 dark:text-indigo-400 font-mono">×64 shutter</span>
            </div>
            <div class="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span class="text-slate-700 dark:text-slate-300">ND1000 (10 stops)</span>
              <span class="text-indigo-600 dark:text-indigo-400 font-mono">×1024 shutter</span>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4 shrink-0">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="nd-progress-label">Waiting</span>
              <span id="nd-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden shrink-0">
              <div id="nd-progress-bar" class="bg-indigo-500 h-3 rounded-full transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-auto leading-relaxed">
            All calculation happens in your browser — nothing is uploaded.
          </p>
        </div>
      </div>

      <div id="nd-result" class="hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-1 flex items-center gap-2">
            <span id="nd-result-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              <span id="nd-result-icon">⏱</span>
              <span id="nd-result-name">New Shutter Speed</span>
            </span>
          </h2>
          <p class="text-slate-600 dark:text-slate-400 text-sm mb-5" id="nd-result-description"></p>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Base Exposure</h3>
              <div class="text-lg font-mono text-slate-800 dark:text-slate-200" id="nd-base-display"></div>
              <div class="text-[11px] text-slate-400 mt-1" id="nd-stops-display"></div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">With ND Filter</h3>
              <div class="text-2xl font-mono font-bold text-indigo-600 dark:text-indigo-400" id="nd-new-display"></div>
            </div>
          </div>

          <div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3">Exposure Time Table</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm border-collapse">
                <thead>
                  <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                    <th class="p-3">ND Strength</th>
                    <th class="p-3">New Shutter Speed</th>
                  </tr>
                </thead>
                <tbody id="nd-table-body"></tbody>
              </table>
            </table>
          </div>

          <div class="mt-4">
            <button id="nd-copy" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
              Copy Result
            </button>
          </div>
        </div>
      </div>

      <div id="nd-empty" class="text-center py-16">
        <p class="text-slate-500 dark:text-slate-400">Enter your base shutter speed and ND filter strength, then click <strong>Calculate Exposure</strong>.</p>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const escapeHtml = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;');

  const ND_STOPS = [1, 2, 3, 4, 6, 10];

  function parseBaseSeconds() {
    const raw = $('nd-base').value.trim();
    const unit = $('nd-base-unit').value;
    if (!raw) return null;
    const v = parseFloat(raw);
    if (isNaN(v) || v <= 0) return null;
    return unit === 'fraction' ? 1 / v : v;
  }

  function formatSeconds(s) {
    if (s >= 1) {
      if (s >= 60) {
        const m = Math.floor(s / 60);
        const rem = s % 60;
        return m + 'm ' + rem.toFixed(1) + 's';
      }
      return s.toFixed(2) + ' s';
    }
    // fraction form
    const denom = Math.round(1 / s);
    return '1/' + denom + ' s';
  }

  function classifyStops() {
    const sel = $('nd-stops').value;
    if (sel === 'custom') {
      const c = parseFloat($('nd-custom-stops').value);
      return isNaN(c) || c < 0 ? 0 : c;
    }
    return parseFloat(sel);
  }

  function renderResults(baseSec, stops) {
    const mult = Math.pow(2, stops);
    const newSec = baseSec * mult;
    $('nd-base-display').textContent = formatSeconds(baseSec);
    $('nd-stops-display').textContent = stops + ' stop ND (×' + mult + ' light reduction)';
    $('nd-new-display').textContent = formatSeconds(newSec);
    $('nd-progress-value').textContent = '100%';
    $('nd-progress-label').textContent = 'Calculation complete';

    // table
    $('nd-table-body').innerHTML = ND_STOPS.map((st) => {
      const m = Math.pow(2, st);
      const ns = baseSec * m;
      return '<tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40">' +
        '<td class="p-3 font-medium text-slate-800 dark:text-slate-200">ND' + (m) + ' (' + st + ' stop' + (st === 1 ? '' : 's') + ')</td>' +
        '<td class="p-3 font-mono text-indigo-600 dark:text-indigo-400">' + formatSeconds(ns) + '</td>' +
        '</tr>';
    }).join('');

    $('nd-result').classList.remove('hidden');
    $('nd-empty').classList.add('hidden');
    window.scrollTo({ top: $('nd-result').offsetTop - 100, behavior: 'smooth' });
  }

  function resetResults() {
    $('nd-result').classList.add('hidden');
    $('nd-empty').classList.remove('hidden');
    $('nd-progress-bar').style.width = '0%';
    $('nd-progress-value').textContent = '0%';
    $('nd-progress-label').textContent = 'Waiting';
  }

  function calc() {
    const baseSec = parseBaseSeconds();
    if (!baseSec) {
      $('nd-progress-label').textContent = 'Enter a valid base shutter speed';
      return;
    }
    const stops = classifyStops();
    if (stops <= 0) {
      $('nd-progress-label').textContent = 'Enter valid ND stops';
      return;
    }

    let pct = 0;
    $('nd-progress-label').textContent = 'Calculating exposure...';
    $('nd-progress-bar').style.width = '0%';
    $('nd-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('nd-progress-bar').style.width = pct + '%';
      $('nd-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        renderResults(baseSec, stops);
        $('nd-progress-label').textContent = 'Calculation complete';
      }
    }, 45);
  }

  function copyResult() {
    const lines = [
      'ND Filter & Long Exposure Calculator',
      '',
      'Base exposure: ' + $('nd-base-display').textContent,
      'ND filter: ' + $('nd-stops-display').textContent,
      'New shutter speed: ' + $('nd-new-display').textContent,
      '',
      'Exposure time table:',
    ];
    const rows = $('nd-table-body').querySelectorAll('tr');
    rows.forEach((r) => {
      const cells = r.querySelectorAll('td');
      if (cells.length === 2) lines.push('- ' + cells[0].textContent + ': ' + cells[1].textContent);
    });
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      const btn = $('nd-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1500);
    });
  }

  $('nd-calc').addEventListener('click', calc);
  $('nd-base').addEventListener('keydown', (e) => { if (e.key === 'Enter') calc(); });
  $('nd-stops').addEventListener('change', (e) => {
    $('nd-custom-stops-wrap').classList.toggle('hidden', e.target.value !== 'custom');
  });
  $('nd-copy').addEventListener('click', copyResult);

  resetResults();
}
