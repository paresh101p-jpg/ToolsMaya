export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-amber-500 to-rose-600 bg-clip-text text-transparent">
          Necklace Length &amp; Style Advisor
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Enter your neck measurement and neckline type to get the ideal necklace length (choker, princess, matinee, opera, rope) with style tips and inch/cm conversion. 100% free, private and client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Your Measurement</h2>
          <div class="space-y-4">
            <div class="flex items-center gap-2">
              <input type="number" id="nl-measure" placeholder="e.g. 13" step="0.5" min="8" max="30" class="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
              <select id="nl-unit" class="w-[110px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
                <option value="in">Inches</option>
                <option value="cm">Centimetres</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Neckline Type</label>
              <select id="nl-neckline" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500">
                <option value="crew">Crew / Round neck</option>
                <option value="vneck">V-neck</option>
                <option value="scoop">Scoop neck</option>
                <option value="offshoulder">Off-shoulder / Boat</option>
                <option value="strapless">Strapless</option>
              </select>
            </div>
            <button id="nl-advise" class="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Find My Length
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Length Guide</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            Standard necklace tiers by where they sit on the chest. Your neck measurement plus neckline determines the best fit.
          </p>
          <div class="space-y-3 text-xs sm:text-sm">
            <div class="flex items-start gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
              <span class="text-amber-600 dark:text-amber-400 shrink-0">🤍</span>
              <div class="text-slate-700 dark:text-slate-300 leading-relaxed"><strong>Choker (14–16″ / 35–40 cm)</strong> — sits high on the neck.</div>
            </div>
            <div class="flex items-start gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
              <span class="text-amber-600 dark:text-amber-400 shrink-0">👑</span>
              <div class="text-slate-700 dark:text-slate-300 leading-relaxed"><strong>Princess (18″ / 45 cm)</strong> — classic, sits at the collarbone.</div>
            </div>
            <div class="flex items-start gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
              <span class="text-amber-600 dark:text-amber-400 shrink-0">💎</span>
              <div class="text-slate-700 dark:text-slate-300 leading-relaxed"><strong>Matinee (20–24″ / 50–60 cm)</strong> — falls to the bust.</div>
            </div>
            <div class="flex items-start gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
              <span class="text-amber-600 dark:text-amber-400 shrink-0">🌙</span>
              <div class="text-slate-700 dark:text-slate-300 leading-relaxed"><strong>Opera (28–34″ / 70–85 cm)</strong> — long, over the bust.</div>
            </div>
            <div class="flex items-start gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
              <span class="text-amber-600 dark:text-amber-400 shrink-0">🔗</span>
              <div class="text-slate-700 dark:text-slate-300 leading-relaxed"><strong>Rope (36″+ / 90 cm+)</strong> — very long, can be doubled.</div>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4 shrink-0">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="nl-progress-label">Waiting to advise</span>
              <span id="nl-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden shrink-0">
              <div id="nl-progress-bar" class="bg-amber-500 h-3 rounded-full transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center shrink-0 mb-auto">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Recommended Length</div>
              <div id="nl-length" class="text-xl font-bold text-amber-600 dark:text-amber-400">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Unit</div>
              <div id="nl-unit-out" class="text-sm font-bold">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-auto leading-relaxed">
            This is a general guide — personal comfort and pendant weight also matter.
          </p>
        </div>
      </div>

      <div id="nl-result" class="hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-1 flex items-center gap-2">
            <span id="nl-length-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              <span id="nl-length-icon">🤍</span>
              <span id="nl-length-name">Recommended Length</span>
            </span>
          </h2>
          <p class="text-slate-600 dark:text-slate-400 text-sm mb-5" id="nl-length-description"></p>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Your Measurement</h3>
              <div class="text-lg font-mono text-slate-800 dark:text-slate-200" id="nl-measure-display"></div>
              <div class="text-[11px] text-slate-400 mt-1" id="nl-cm-display"></div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Neckline</h3>
              <div class="text-lg font-medium text-slate-800 dark:text-slate-200 capitalize" id="nl-neckline-display"></div>
            </div>
          </div>

          <div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3">Styling Tips</h3>
            <ul id="nl-tips" class="text-sm text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-5"></ul>
          </div>

          <div class="mt-4">
            <button id="nl-copy" class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors">
              Copy Advice
            </button>
          </div>
        </div>
      </div>

      <div id="nl-empty" class="text-center py-16">
        <p class="text-slate-500 dark:text-slate-400">Enter your neck measurement and neckline, then click <strong>Find My Length</strong>.</p>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const escapeHtml = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;');

  const LENGTHS = [
    { key: 'choker', label: 'Choker', inches: '14–16″', cm: '35–40 cm', icon: '🤍', sits: 'sits high on the neck, just above the collarbone' },
    { key: 'princess', label: 'Princess', inches: '18″', cm: '45 cm', icon: '👑', sits: 'sits right at the collarbone — the most versatile length' },
    { key: 'matinee', label: 'Matinee', inches: '20–24″', cm: '50–60 cm', icon: '💎', sits: 'falls to the top of the bust' },
    { key: 'opera', label: 'Opera', inches: '28–34″', cm: '70–85 cm', icon: '🌙', sits: 'falls below the bust, great over a neckline' },
    { key: 'rope', label: 'Rope', inches: '36″+', cm: '90 cm+', icon: '🔗', sits: 'very long, can be worn doubled or knotted' }
  ];

  const NECKLINE_LABELS = {
    crew: 'Crew / Round neck',
    vneck: 'V-neck',
    scoop: 'Scoop neck',
    offshoulder: 'Off-shoulder / Boat',
    strapless: 'Strapless'
  };

  const TIPS = {
    choker: ['Best with off-shoulder, boat and strapless necklines.', 'Avoid with high crew necks — it can look too tight.', 'Great for layering under longer chains.'],
    princess: ['Works with almost every neckline — crew, V-neck and scoop.', 'Classic pendant length; shows off a pendant at the collarbone.', 'Safe default if you are unsure.'],
    matinee: ['Nice with V-neck and scoop necks; lands at the bust.', 'Good for business or day wear.', 'Avoid very short chokers with this length together.'],
    opera: ['Best with strapless, off-shoulder or deep V-necklines.', 'Long enough to wear over a blouse or dress.', 'Can be doubled for a layered choker look.'],
    rope: ['Very long — can be doubled, knotted or worn as a lariat.', 'Great with strapless or one-shoulder gowns.', 'Not ideal with high crew necks.']
  };

  function classifyLength(neckInches, neckline) {
    // Add ease for comfort: necklace should be neck + 2-4 inches depending on tier target.
    // We pick a tier that sits comfortably below the neck measurement.
    let tier = 'princess';
    const slack = neckInches + 2;
    if (slack <= 16) tier = 'choker';
    else if (slack <= 19) tier = 'princess';
    else if (slack <= 25) tier = 'matinee';
    else if (slack <= 35) tier = 'opera';
    else tier = 'rope';

    // Neckline nudges
    if (neckline === 'strapless' || neckline === 'offshoulder') {
      if (tier === 'choker') tier = 'princess';
      if (tier === 'princess') tier = 'matinee';
    }
    if (neckline === 'crew') {
      if (tier === 'choker') tier = 'princess';
    }
    return tier;
  }

  function findLengthData(key) {
    return LENGTHS.find((l) => l.key === key) || LENGTHS[1];
  }

  function renderResults(result, neckInches, neckCm, neckline) {
    const data = findLengthData(result);
    $('nl-length').textContent = data.label;
    $('nl-length-name').textContent = data.label + ' necklace';
    $('nl-length-icon').textContent = data.icon;
    $('nl-length-description').textContent = data.label + ' (' + data.inches + ' / ' + data.cm + ') — ' + data.sits + '.';
    $('nl-measure-display').textContent = neckInches + '″';
    $('nl-cm-display').textContent = '(' + neckCm + ' cm)';
    $('nl-neckline-display').textContent = NECKLINE_LABELS[neckline] || neckline;
    $('nl-unit-out').textContent = data.inches + ' / ' + data.cm;
    $('nl-progress-value').textContent = '100%';
    $('nl-progress-label').textContent = 'Advice ready — ' + data.label;

    $('nl-tips').innerHTML = TIPS[result].map((t) => '<li class="text-slate-600 dark:text-slate-400">' + escapeHtml(t) + '</li>').join('');

    $('nl-result').classList.remove('hidden');
    $('nl-empty').classList.add('hidden');
    window.scrollTo({ top: $('nl-result').offsetTop - 100, behavior: 'smooth' });
  }

  function resetResults() {
    $('nl-result').classList.add('hidden');
    $('nl-empty').classList.remove('hidden');
    $('nl-progress-bar').style.width = '0%';
    $('nl-progress-value').textContent = '0%';
    $('nl-progress-label').textContent = 'Waiting to advise';
    $('nl-length').textContent = '--';
    $('nl-unit-out').textContent = '--';
  }

  function advise() {
    const raw = $('nl-measure').value;
    const unit = $('nl-unit').value;
    const neckline = $('nl-neckline').value;
    if (!raw || raw < 8 || raw > 30) {
      $('nl-progress-label').textContent = 'Enter a valid neck measurement (8–30)';
      return;
    }

    const neckInches = unit === 'in' ? parseFloat(raw) : parseFloat(raw) / 2.54;
    const neckCm = unit === 'in' ? parseFloat(raw) * 2.54 : parseFloat(raw);

    let pct = 0;
    $('nl-progress-label').textContent = 'Calculating your length...';
    $('nl-progress-bar').style.width = '0%';
    $('nl-progress-value').textContent = '0%';

    const timer = setInterval(() => {
      pct += 10;
      $('nl-progress-bar').style.width = pct + '%';
      $('nl-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        const result = classifyLength(neckInches, neckline);
        renderResults(result, neckInches.toFixed(1), neckCm.toFixed(1), neckline);
        $('nl-progress-label').textContent = 'Advice ready — ' + findLengthData(result).label;
      }
    }, 50);
  }

  function copyAdvice() {
    const data = findLengthData($('nl-length').textContent.toLowerCase().replace(' necklace', ''));
    const lines = [
      'Necklace Length Advice',
      '',
      'Neck measurement: ' + $('nl-measure-display').textContent + ' ' + $('nl-cm-display').textContent,
      'Neckline: ' + $('nl-neckline-display').textContent,
      'Recommended: ' + data.label + ' (' + data.inches + ' / ' + data.cm + ')',
      'Sits: ' + data.sits,
      '',
      'Styling tips:',
      ...TIPS[data.key].map((t) => '- ' + t)
    ].join('\n');
    navigator.clipboard.writeText(lines).then(() => {
      const btn = $('nl-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1500);
    });
  }

  $('nl-advise').addEventListener('click', advise);
  $('nl-measure').addEventListener('keydown', (e) => { if (e.key === 'Enter') advise(); });
  $('nl-copy').addEventListener('click', copyAdvice);

  resetResults();
}
