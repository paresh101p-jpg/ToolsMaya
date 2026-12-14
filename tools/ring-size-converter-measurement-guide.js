export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">
          Ring Size Converter &amp; Measurement Guide
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Convert ring sizes between US, UK, EU, Japan, China and India, or find your size from a diameter, circumference or string measurement in millimetres. Free, private and 100% client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Convert a Ring Size</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">From Size System</label>
              <select id="rs-from" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"></select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Your Size</label>
              <select id="rs-size" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"></select>
            </div>
            <button id="rs-convert" class="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Convert Size
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Find Size From Measurement</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Measurement Type</label>
              <select id="rs-measure-type" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="diameter">Inner diameter (mm)</option>
                <option value="circumference">Inner circumference (mm)</option>
                <option value="string">String / paper strip length (mm)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Measured Length</label>
              <input type="number" id="rs-measure" min="10" max="90" step="0.1" value="17.3" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
            </div>
            <button id="rs-find" class="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Find My Ring Size
            </button>
            <p class="text-[11px] text-slate-400 leading-relaxed">Measure a finger when it is warm, wrap a thin string snugly and mark the overlap, then measure that length in millimetres.</p>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Result</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="rs-progress-label">Waiting to convert</span>
              <span id="rs-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="rs-progress-bar" class="bg-rose-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center mb-3">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Diameter</div>
              <div id="rs-diameter" class="text-lg font-bold text-rose-600 dark:text-rose-400">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Circumference</div>
              <div id="rs-circumference" class="text-lg font-bold text-amber-600 dark:text-amber-400">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 leading-relaxed">Sizes vary slightly between brands and countries. Use this as a starting point and confirm with a physical ring sizer when possible.</p>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-5 gap-3 flex-wrap">
          <div>
            <h2 class="text-xl font-bold">Equivalent Ring Sizes Worldwide</h2>
            <p class="text-xs sm:text-sm text-slate-500" id="rs-result-caption">Choose a size and click Convert Size.</p>
          </div>
          <span id="rs-badge" class="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300">No selection</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[620px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Country / System</th>
                <th class="p-3">Equivalent Size</th>
                <th class="p-3">Region</th>
              </tr>
            </thead>
            <tbody id="rs-results">
              <tr><td colspan="3" class="p-5 text-center text-slate-400">Your converted sizes will appear here.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  // Index-aligned standard ring size chart (US numeric sizes 3-13 in half steps).
  const usSizes = ['3', '3.5', '4', '4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12', '12.5', '13'];
  const ukSizes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U'];
  const euSizes = ['44', '45', '46', '47', '48', '49', '51', '52', '54', '55', '56', '57', '59', '60', '62', '63', '64', '66', '67', '68', '70'];
  const jpSizes = ['4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24'];
  const cnSizes = ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28'];
  const inSizes = ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28'];
  const diameters = [14.1, 14.5, 14.9, 15.3, 15.7, 16.1, 16.5, 16.9, 17.3, 17.7, 18.1, 18.5, 18.9, 19.3, 19.7, 20.2, 20.6, 21.0, 21.4, 21.8, 22.2];

  const systems = [
    { code: 'US', label: 'US', region: 'United States', values: usSizes },
    { code: 'UK', label: 'UK', region: 'United Kingdom', values: ukSizes },
    { code: 'EU', label: 'EU', region: 'Europe', values: euSizes },
    { code: 'JP', label: 'JP', region: 'Japan', values: jpSizes },
    { code: 'CN', label: 'CN', region: 'China', values: cnSizes },
    { code: 'IN', label: 'IN', region: 'India', values: inSizes }
  ];

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function circumferenceOf(index) {
    return Math.round(Math.PI * diameters[index] * 10) / 10;
  }

  function refreshSizes() {
    const code = $('rs-from').value;
    const values = systems.find((s) => s.code === code).values;
    const prev = $('rs-size').value;
    $('rs-size').innerHTML = values.map((v) => '<option value="' + v + '">' + v + '</option>').join('');
    if (values.includes(prev)) $('rs-size').value = prev;
  }

  function renderConverted(code, size) {
    const system = systems.find((s) => s.code === code);
    const index = system.values.indexOf(size);
    if (index < 0) return;
    const rows = systems.map((s) => {
      const highlight = s.code === code;
      const cls = highlight ? 'bg-rose-50/70 dark:bg-rose-950/30 font-semibold' : '';
      return '<tr class="border-b border-slate-100 dark:border-slate-800 ' + cls + '"><td class="p-3">' + escapeHtml(s.region) + ' (' + escapeHtml(s.code) + ')</td><td class="p-3 text-rose-600 dark:text-rose-400">' + escapeHtml(s.values[index]) + '</td><td class="p-3 text-slate-500 dark:text-slate-400">' + escapeHtml(highlight ? 'Source size' : 'Equivalent') + '</td></tr>';
    });
    $('rs-results').innerHTML = rows.join('');
    $('rs-result-caption').textContent = code + ' size ' + size + ' converted across 6 international systems.';
    $('rs-badge').textContent = code + ' ' + size;
    $('rs-diameter').textContent = diameters[index].toFixed(1) + ' mm';
    $('rs-circumference').textContent = circumferenceOf(index).toFixed(1) + ' mm';
  }

  function runProgress(label, done) {
    let pct = 0;
    $('rs-progress-label').textContent = label;
    $('rs-progress-bar').style.width = '0%';
    $('rs-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('rs-progress-bar').style.width = pct + '%';
      $('rs-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        done();
      }
    }, 60);
  }

  function findFromMeasurement() {
    const value = parseFloat($('rs-measure').value);
    const type = $('rs-measure-type').value;
    if (!Number.isFinite(value) || value <= 0) {
      $('rs-progress-label').textContent = 'Enter a valid measurement';
      return;
    }
    const target = type === 'diameter' ? value : value / Math.PI;
    let nearest = 0;
    let best = Infinity;
    diameters.forEach((d, i) => {
      const diff = Math.abs(d - target);
      if (diff < best) { best = diff; nearest = i; }
    });
    runProgress('Matching your measurement...', () => {
      renderConverted('US', usSizes[nearest]);
      $('rs-progress-label').textContent = 'Closest match found';
    });
  }

  $('rs-from').innerHTML = systems.map((s) => '<option value="' + s.code + '">' + s.label + ' — ' + s.region + '</option>').join('');
  $('rs-from').addEventListener('change', refreshSizes);
  $('rs-convert').addEventListener('click', () => {
    runProgress('Converting across 6 size systems...', () => {
      renderConverted($('rs-from').value, $('rs-size').value);
      $('rs-progress-label').textContent = 'Conversion complete';
    });
  });
  $('rs-find').addEventListener('click', findFromMeasurement);
  $('rs-measure-type').addEventListener('change', () => {
    const type = $('rs-measure-type').value;
    $('rs-measure').value = type === 'diameter' ? '17.3' : '54.4';
  });

  refreshSizes();
  renderConverted('US', '7');
}
