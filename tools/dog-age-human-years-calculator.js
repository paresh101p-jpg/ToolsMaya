export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent">
          Dog Age to Human Years Calculator
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Convert your dog's age into human years with a size-aware, life-stage formula. Add a breed preset, see the senior threshold and life-stage progress. Free, private and 100% client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Your Dog's Details</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Breed Preset</label>
              <select id="da-breed" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"></select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Size Category</label>
              <select id="da-size" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500">
                <option value="small">Small — under 20 lb / 9 kg</option>
                <option value="medium" selected>Medium — 20-50 lb / 9-23 kg</option>
                <option value="large">Large — 50-100 lb / 23-45 kg</option>
                <option value="giant">Giant — over 100 lb / 45 kg</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Years Old</label>
                <input type="number" id="da-years" min="0" max="30" step="1" value="3" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500">
              </div>
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Months</label>
                <input type="number" id="da-months" min="0" max="11" step="1" value="0" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500">
              </div>
            </div>
            <button id="da-calc" class="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Calculate Human Age
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Result</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="da-progress-label">Waiting to calculate</span>
              <span id="da-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="da-progress-bar" class="bg-sky-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-center mb-4">
            <div class="text-xs text-slate-500">Human Age Equivalent</div>
            <div id="da-human" class="text-4xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">--</div>
            <div id="da-human-note" class="text-[11px] text-slate-400 mt-1">Enter your dog's age to see the result</div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Life Stage</div>
              <div id="da-stage" class="text-lg font-bold mt-1">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Senior At</div>
              <div id="da-senior" class="text-lg font-bold mt-1">--</div>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Life Journey</h2>
          <p class="text-xs text-slate-500 mb-2">Approximate position across an average lifespan for this size.</p>
          <div class="flex justify-between text-xs text-slate-500 mb-1">
            <span id="da-journey-label">Puppy</span>
            <span id="da-journey-pct">0%</span>
          </div>
          <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden mb-5">
            <div id="da-journey-bar" class="bg-gradient-to-r from-sky-400 to-blue-600 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Expected Lifespan</div>
              <div id="da-lifespan" class="text-lg font-bold">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Next Milestone</div>
              <div id="da-next" class="text-sm font-bold mt-1">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-4 leading-relaxed">A rough guide only. Ageing depends on breed, diet, exercise, healthcare and genetics — your vet knows your dog best.</p>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 class="text-xl font-bold mb-1">Year-by-Year Conversion Table</h2>
        <p class="text-xs sm:text-sm text-slate-500 mb-5">How each dog year maps to human years for the selected size.</p>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Dog Years</th>
                <th class="p-3">Human Years</th>
                <th class="p-3">Stage</th>
              </tr>
            </thead>
            <tbody id="da-table">
              <tr><td colspan="3" class="p-5 text-center text-slate-400">Calculate to see the full conversion table.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  const breeds = [
    { name: 'Mixed breed / choose size manually', size: '' },
    { name: 'Chihuahua', size: 'small' },
    { name: 'Toy Poodle', size: 'small' },
    { name: 'Yorkshire Terrier', size: 'small' },
    { name: 'Dachshund', size: 'small' },
    { name: 'Shih Tzu', size: 'small' },
    { name: 'French Bulldog', size: 'small' },
    { name: 'Beagle', size: 'medium' },
    { name: 'Cocker Spaniel', size: 'medium' },
    { name: 'Border Collie', size: 'medium' },
    { name: 'Australian Shepherd', size: 'medium' },
    { name: 'Siberian Husky', size: 'large' },
    { name: 'Labrador Retriever', size: 'large' },
    { name: 'Golden Retriever', size: 'large' },
    { name: 'German Shepherd', size: 'large' },
    { name: 'Boxer', size: 'large' },
    { name: 'Great Dane', size: 'giant' },
    { name: 'Saint Bernard', size: 'giant' },
    { name: 'Mastiff', size: 'giant' },
    { name: 'Newfoundland', size: 'giant' }
  ];

  const sizeInfo = {
    small: { perYear: 4, lifespan: 14, senior: 9 },
    medium: { perYear: 5, lifespan: 13, senior: 7 },
    large: { perYear: 6, lifespan: 11, senior: 6 },
    giant: { perYear: 7, lifespan: 9, senior: 5 }
  };

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmt(n) {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);
  }

  // First year = 15, second = 9, then a size-based increment per year.
  function humanAge(years, size) {
    const per = sizeInfo[size].perYear;
    if (years <= 1) return 15 * years;
    if (years <= 2) return 15 + 9 * (years - 1);
    return 24 + per * (years - 2);
  }

  function stageFor(years, size) {
    if (years < 1) return 'Puppy';
    if (years < 3) return 'Adolescent';
    if (years < sizeInfo[size].senior) return 'Adult';
    return 'Senior';
  }

  function renderTable(size) {
    const rows = [];
    for (let y = 1; y <= 15; y++) {
      const stage = stageFor(y, size);
      const cls = y % 2 === 0 ? 'bg-slate-50/50 dark:bg-slate-800/30' : '';
      rows.push('<tr class="border-b border-slate-100 dark:border-slate-800 ' + cls + '"><td class="p-3 font-medium">' + y + (y === 15 ? '+' : '') + '</td><td class="p-3 font-semibold text-sky-600 dark:text-sky-400">' + fmt(humanAge(y, size)) + '</td><td class="p-3 text-slate-500 dark:text-slate-400">' + stage + '</td></tr>');
    }
    $('da-table').innerHTML = rows.join('');
  }

  function calculate() {
    const years = parseFloat($('da-years').value);
    const months = parseFloat($('da-months').value);
    const size = $('da-size').value;
    if (!Number.isFinite(years) || years < 0 || !Number.isFinite(months) || months < 0) {
      $('da-progress-label').textContent = 'Enter a valid age';
      return;
    }
    const age = years + months / 12;
    const info = sizeInfo[size];
    const human = humanAge(age, size);
    const stage = stageFor(age, size);
    const pct = Math.max(0, Math.min(100, Math.round((age / info.lifespan) * 100)));
    const next = age < 1 ? '1 year (adolescent)' : age < info.senior ? info.senior + ' years (senior)' : 'Celebrate every year';

    $('da-human').textContent = fmt(human) + ' years';
    $('da-human-note').textContent = 'Dog age ' + fmt(age) + ' years (' + size + ' size)';
    $('da-stage').textContent = stage;
    $('da-senior').textContent = info.senior + ' years';
    $('da-lifespan').textContent = info.lifespan + ' yrs';
    $('da-next').textContent = next;
    $('da-journey-label').textContent = stage;
    $('da-journey-pct').textContent = pct + '%';
    $('da-journey-bar').style.width = pct + '%';
    renderTable(size);
  }

  function runProgress(done) {
    let pct = 0;
    $('da-progress-label').textContent = 'Converting dog years...';
    $('da-progress-bar').style.width = '0%';
    $('da-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('da-progress-bar').style.width = pct + '%';
      $('da-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        done();
        $('da-progress-label').textContent = 'Conversion complete';
      }
    }, 60);
  }

  $('da-breed').innerHTML = breeds.map((b) => '<option value="' + b.size + '">' + escapeHtml(b.name) + '</option>').join('');
  $('da-breed').addEventListener('change', () => {
    const size = $('da-breed').value;
    if (size) $('da-size').value = size;
  });
  $('da-size').addEventListener('change', () => { $('da-breed').value = ''; });
  $('da-calc').addEventListener('click', () => runProgress(calculate));

  calculate();
}
