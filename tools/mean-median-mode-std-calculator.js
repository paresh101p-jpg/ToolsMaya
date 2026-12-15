export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div class="text-center mb-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Mean, Median, Mode &amp; Std Dev Calculator</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">Enter a list of numbers (comma, space or newline separated) and get count, sum, mean, median, mode, min, max, range, variance and standard deviation. Everything runs locally in your browser.</p>
      </div>

      <!-- Input -->
      <div class="mb-6">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Enter numbers</label>
        <textarea id="numbersInput" rows="6" placeholder="e.g. 12, 15, 22, 8, 15, 30, 7, 15
One number per line, or separated by commas or spaces" class="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"></textarea>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Separate numbers by commas, spaces or new lines. Non-numeric values are ignored.</p>
      </div>

      <!-- Import + Clear -->
      <div class="mb-6 flex gap-3">
        <input type="file" id="fileInput" accept=".csv,.txt" class="hidden">
        <button id="importBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-2 px-4 rounded-lg transition text-sm">Import CSV / TXT</button>
        <button id="clearBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-2 px-4 rounded-lg transition text-sm">Clear</button>
      </div>

      <!-- Live Progress -->
      <div id="progressContainer" class="hidden mb-8">
        <div class="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
          <span id="progressText">Calculating statistics...</span>
          <span id="progressPct">100%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div id="progressBar" class="bg-blue-600 h-2.5 rounded-full w-full transition-all duration-300"></div>
        </div>
      </div>

      <!-- Results Summary Cards -->
      <div id="resultsSection" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Count</p>
          <p id="amtCount" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">0</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Mean</p>
          <p id="amtMean" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">0</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Median</p>
          <p id="amtMedian" class="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">0</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Mode</p>
          <p id="amtMode" class="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">0</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Std Dev (sample)</p>
          <p id="amtStd" class="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">0</p>
        </div>
        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Range</p>
          <p id="amtRange" class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">0</p>
        </div>
      </div>

      <!-- Breakdown Table -->
      <div id="breakdownWrap" class="hidden overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th class="p-3">Statistic</th>
              <th class="p-3">Value</th>
              <th class="p-3">Formula</th>
            </tr>
          </thead>
          <tbody id="breakdownBody" class="divide-y divide-slate-200 dark:divide-slate-800 text-sm text-slate-600 dark:text-slate-400">
            <!-- Populated dynamically -->
          </tbody>
        </table>
      </div>

      <!-- Sorted data preview -->
      <div id="sortedWrap" class="hidden mt-6">
        <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mb-2">Sorted data (first 50)</p>
        <div id="sortedData" class="text-sm text-slate-600 dark:text-slate-400 break-words p-3 bg-slate-50 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-800"></div>
      </div>

      <!-- Export -->
      <div class="mt-6 flex gap-3">
        <button id="exportBtn" class="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-6 rounded-xl transition">Export CSV</button>
      </div>
    </div>
  `;

  const $ = (id) => document.getElementById(id);
  const formatNum = (v) => Number.isFinite(v) ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '—';

  let state = { numbers: [] };

  function parseNumbers(text) {
    if (!text) return [];
    const raw = text.split(/[,\s\n\r]+/).map(s => s.trim()).filter(s => s !== '');
    const nums = raw.map(s => parseFloat(s)).filter(n => Number.isFinite(n));
    return nums;
  }

  function mean(arr) { return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0; }
  function median(arr) {
    if (!arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
  }
  function mode(arr) {
    if (!arr.length) return [];
    const freq = {};
    arr.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
    let maxFreq = 0;
    Object.values(freq).forEach(f => { if (f > maxFreq) maxFreq = f; });
    if (maxFreq <= 1) return [];
    return Object.keys(freq).filter(v => freq[v] === maxFreq).map(Number).sort((a, b) => a - b);
  }
  function variance(arr, sample) {
    if (arr.length < 2) return 0;
    const m = mean(arr);
    const sq = arr.reduce((a, b) => a + Math.pow(b - m, 2), 0);
    return sq / (sample ? arr.length - 1 : arr.length);
  }
  function stdDev(arr, sample) { return Math.sqrt(variance(arr, sample)); }

  function calculate() {
    const text = $('numbersInput').value;
    const nums = parseNumbers(text);
    state.numbers = nums;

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

    const n = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mn = mean(nums);
    const med = median(nums);
    const mods = mode(nums);
    const minV = n ? Math.min(...nums) : 0;
    const maxV = n ? Math.max(...nums) : 0;
    const rangeV = maxV - minV;
    const varPop = variance(nums, false);
    const varSam = variance(nums, true);
    const stdPop = stdDev(nums, false);
    const stdSam = stdDev(nums, true);

    $('amtCount').textContent = n;
    $('amtMean').textContent = formatNum(mn);
    $('amtMedian').textContent = formatNum(med);
    $('amtMode').textContent = mods.length ? mods.join(', ') : '—';
    $('amtStd').textContent = formatNum(stdSam);

    const sortedWrap = $('sortedWrap');
    if (n) {
      sortedWrap.classList.remove('hidden');
      $('sortedData').textContent = nums.slice().sort((a, b) => a - b).slice(0, 50).join(', ') + (n > 50 ? ` … (+${n - 50} more)` : '');
    } else {
      sortedWrap.classList.add('hidden');
    }

    const tbody = $('breakdownBody');
    tbody.innerHTML = `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Count</td><td class="p-3 font-mono">${n}</td><td class="p-3">N numbers entered</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Sum</td><td class="p-3 font-mono">${formatNum(sum)}</td><td class="p-3">Σx</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Mean (average)</td><td class="p-3 font-mono">${formatNum(mn)}</td><td class="p-3">Σx / N</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Median</td><td class="p-3 font-mono">${formatNum(med)}</td><td class="p-3">Middle value of sorted data</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Mode</td><td class="p-3 font-mono">${mods.length ? mods.join(', ') : 'No mode'}</td><td class="p-3">Most frequent value(s)</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Min</td><td class="p-3 font-mono">${formatNum(minV)}</td><td class="p-3">Smallest value</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Max</td><td class="p-3 font-mono">${formatNum(maxV)}</td><td class="p-3">Largest value</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Range</td><td class="p-3 font-mono">${formatNum(rangeV)}</td><td class="p-3">Max − Min</td></tr>
      <tr class="font-semibold bg-slate-50/50 dark:bg-slate-800/30"><td class="p-3 font-medium">Variance (sample)</td><td class="p-3 font-mono">${formatNum(varSam)}</td><td class="p-3">Σ(x − mean)² / (N − 1)</td></tr>
      <tr class="font-semibold bg-slate-50/50 dark:bg-slate-800/30"><td class="p-3 font-medium">Std Dev (sample)</td><td class="p-3 font-mono">${formatNum(stdSam)}</td><td class="p-3">√Variance (sample)</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Variance (population)</td><td class="p-3 font-mono">${formatNum(varPop)}</td><td class="p-3">Σ(x − mean)² / N</td></tr>
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50"><td class="p-3 font-medium">Std Dev (population)</td><td class="p-3 font-mono">${formatNum(stdPop)}</td><td class="p-3">√Variance (population)</td></tr>
    `;
    $('breakdownWrap').classList.remove('hidden');
  }

  function exportCSV() {
    const nums = state.numbers;
    if (!nums.length) return;
    const mn = mean(nums);
    const med = median(nums);
    const mods = mode(nums);
    const minV = Math.min(...nums);
    const maxV = Math.max(...nums);
    const stdSam = stdDev(nums, true);
    const varSam = variance(nums, true);
    const stdPop = stdDev(nums, false);
    const varPop = variance(nums, false);
    let csv = 'Statistic,Value\\n';
    csv += `Count,${nums.length}\\n`;
    csv += `Sum,${nums.reduce((a, b) => a + b, 0)}\\n`;
    csv += `Mean,${mn}\\n`;
    csv += `Median,${med}\\n`;
    csv += `Mode,${mods.length ? mods.join(';') : 'None'}\\n`;
    csv += `Min,${minV}\\n`;
    csv += `Max,${maxV}\\n`;
    csv += `Range,${maxV - minV}\\n`;
    csv += `Variance (sample),${varSam}\\n`;
    csv += `Std Dev (sample),${stdSam}\\n`;
    csv += `Variance (population),${varPop}\\n`;
    csv += `Std Dev (population),${stdPop}\\n`;
    csv += '\\nData,Value\\n';
    nums.forEach(v => csv += `,${v}\\n`);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = 'statistics-result.csv';
    el.click();
    URL.revokeObjectURL(url);
  }

  function clearAll() {
    $('numbersInput').value = '';
    state.numbers = [];
    $('amtCount').textContent = '0';
    $('amtMean').textContent = '0';
    $('amtMedian').textContent = '0';
    $('amtMode').textContent = '—';
    $('amtStd').textContent = '0';
    $('sortedWrap').classList.add('hidden');
    $('breakdownWrap').classList.add('hidden');
  }

  $('numbersInput').addEventListener('input', calculate);
  $('importBtn').addEventListener('click', () => { $('fileInput').click(); });
  $('fileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      $('numbersInput').value = ev.target.result;
      calculate();
    };
    reader.readAsText(file);
  });
  $('clearBtn').addEventListener('click', clearAll);
  $('exportBtn').addEventListener('click', exportCSV);

  calculate();
}
