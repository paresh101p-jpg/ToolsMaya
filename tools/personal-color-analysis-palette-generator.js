export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-pink-500 to-rose-600 bg-clip-text text-transparent">
          Personal Color Analysis &amp; Seasonal Palette
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Discover your seasonal color type (Spring, Summer, Autumn, Winter) from your skin undertone, hair color, eye color, vein color and jewelry preference — then get a matching clothing, makeup and hair color palette. 100% free, private and client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Your Features</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Skin Undertone</label>
              <select id="pc-undertone" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="warm">Warm — golden, peachy or yellow undertones</option>
                <option value="cool">Cool — pink, red or bluish undertones</option>
                <option value="neutral">Neutral — mix of warm and cool</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Hair Color</label>
              <select id="pc-hair" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="dark">Dark brown or black</option>
                <option value="medium">Medium brown or dark blonde</option>
                <option value="light">Light blonde or light brown</option>
                <option value="red">Red, auburn or strawberry blonde</option>
                <option value="gray">Gray, silver or white</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Eye Color</label>
              <select id="pc-eyes" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="dark">Dark brown</option>
                <option value="medium">Hazel, green or light brown</option>
                <option value="light">Blue, gray or light green</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Vein Color (wrist)</label>
              <select id="pc-veins" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="green">Green (warm)</option>
                <option value="blue">Blue or purple (cool)</option>
                <option value="mixed">Blue-green mix (neutral)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Jewelry That Looks Best</label>
              <select id="pc-jewelry" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="gold">Gold (warm)</option>
                <option value="silver">Silver or white gold (cool)</option>
                <option value="both">Both look equally good (neutral)</option>
              </select>
            </div>
            <button id="pc-analyze" class="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Find My Season
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">How It Works</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            Answer five quick questions about your natural coloring. The tool compares your answers against seasonal color analysis rules and assigns you one of four types — each with a curated palette that makes your skin glow and your features stand out.
          </p>
          <div class="space-y-3">
            <div class="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
              <span class="text-rose-600 dark:text-rose-400 text-xl shrink-0">1</span>
              <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Pick your undertone, hair, eyes, veins and jewelry.</strong>
              </div>
            </div>
            <div class="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
              <span class="text-rose-600 dark:text-rose-400 text-xl shrink-0">2</span>
              <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Get your seasonal type — Spring, Summer, Autumn or Winter.</strong>
              </div>
            </div>
            <div class="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
              <span class="text-rose-600 dark:text-rose-400 text-xl shrink-0">3</span>
              <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Copy hex codes for clothes, makeup and hair.</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4 shrink-0">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="pc-progress-label">Waiting to analyze</span>
              <span id="pc-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden shrink-0">
              <div id="pc-progress-bar" class="bg-rose-500 h-3 rounded-full transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center shrink-0 mb-auto">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Seasonal Type</div>
              <div id="pc-season" class="text-xl font-bold text-rose-600 dark:text-rose-400">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Confidence</div>
              <div id="pc-confidence" class="text-sm font-bold">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-auto leading-relaxed">
            Color analysis is a guide, not a rule. Wear what makes you feel confident — your personal preference matters most.
          </p>
        </div>
      </div>

      <div id="pc-result" class="hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-1 flex items-center gap-2">
            <span id="pc-season-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              <span id="pc-season-icon">◆</span>
              <span id="pc-season-name">Seasonal Type</span>
            </span>
          </h2>
          <p class="text-slate-600 dark:text-slate-400 text-sm mb-5" id="pc-season-description"></p>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Clothing Colors</h3>
              <div id="pc-clothing" class="grid grid-cols-2 gap-2"></div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Makeup Colors</h3>
              <div id="pc-makeup" class="grid grid-cols-2 gap-2"></div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Hair Colors</h3>
              <div id="pc-hair-colors" class="grid grid-cols-2 gap-2"></div>
            </div>
          </div>

          <div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3">Styling Tips</h3>
            <ul id="pc-tips" class="text-sm text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-5"></ul>
          </div>

          <div class="mt-4">
            <button id="pc-copy" class="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg transition-colors">
              Copy Palette
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-4">Your Answers Summary</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm border-collapse min-w-[520px]">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <th class="p-3">Feature</th>
                  <th class="p-3">Your Selection</th>
                </tr>
              </thead>
              <tbody id="pc-answer-table"></tbody>
            </table>
          </div>
        </div>
      </div>

      <div id="pc-empty" class="text-center py-16">
        <p class="text-slate-500 dark:text-slate-400">Answer the questions and click <strong>Find My Season</strong> to get your personal color palette.</p>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const SEASON_DATA = {
    spring: {
      name: 'Spring',
      icon: '🌱',
      description: 'Warm and bright — your coloring has golden warmth with clear, light features. Warm, bright colors make you glow.',
      clothing: ['Peach', 'Coral', 'Camel', 'Aqua', 'Golden yellow', 'Warm turquoise', 'Light tan'],
      makeup: ['Peach blush', 'Coral lipstick', 'Warm bronze', 'Light golden eyeshadow'],
      hair: ['Golden blonde', 'Light caramel', 'Honey brown', 'Copper'],
      tips: ['Choose warm, clear colors over muted or dusty tones.', 'Avoid icy pastels and deep charcoal — they can wash you out.', 'Gold jewelry flatters you most.', 'Bright warm reds and greens are your power colors.'],
      hexes: ['#FFA07A', '#FFD700', '#F5DEB3', '#7FFFD4', '#DEB887', '#98FB98']
    },
    summer: {
      name: 'Summer',
      icon: '☁',
      description: 'Cool and soft — your coloring has muted, delicate tones with a pink or blue base. Soft, cool colors harmonize beautifully.',
      clothing: ['Lavender', 'Powder blue', 'Soft rose', 'Mint green', 'Dusty blue', 'Cool gray', 'Rose quartz'],
      makeup: ['Mauve lipstick', 'Soft pink blush', 'Cool taupe eyeshadow', 'Rose lip gloss'],
      hair: ['Ash blonde', 'Cool brown', 'Platinum', 'Mushroom brown'],
      tips: ['Choose soft, muted colors with cool undertones.', 'Avoid bright orange and warm yellow — they clash with your cool base.', 'Silver jewelry flatters you most.', 'Dusty rose and periwinkle are your power colors.'],
      hexes: ['#E6E6FA', '#B0C4DE', '#DDA0DD', '#98FF98', '#B0E0E6', '#C8A2C8']
    },
    autumn: {
      name: 'Autumn',
      icon: '🍂',
      description: 'Warm and muted — your coloring has rich golden warmth with deep, earthy features. Warm, deep colors bring out your glow.',
      clothing: ['Olive green', 'Burnt orange', 'Mustard yellow', 'Camel', 'Terracotta', 'Deep teal', 'Chocolate brown'],
      makeup: ['Terracotta lipstick', 'Warm bronze', 'Copper eyeshadow', 'Deep berry blush'],
      hair: ['Auburn', 'Chestnut', 'Golden brown', 'Cinnamon'],
      tips: ['Choose rich, warm earth tones with depth.', 'Avoid bright pink and icy blue — they can look harsh against your warmth.', 'Gold and bronze jewelry flatters you most.', 'Olive green and rust are your power colors.'],
      hexes: ['#808000', '#D2691E', '#DAA520', '#DEB887', '#E9967A', '#008080']
    },
    winter: {
      name: 'Winter',
      icon: '❄',
      description: 'Cool and vivid — your coloring has strong contrast with cool undertones. Bold, high-contrast colors make you pop.',
      clothing: ['Royal blue', 'Emerald green', 'True red', 'Pure white', 'Black', 'Deep purple', 'Cool gray'],
      makeup: ['Cherry red lipstick', 'Cool berry blush', 'Deep plum eyeshadow', 'Cool pink gloss'],
      hair: ['Jet black', 'Ash brown', 'Platinum blonde', 'Blue-black'],
      tips: ['Choose bold, saturated colors with high contrast.', 'Avoid muted earth tones and warm beige — they can dull you.', 'Silver and white gold jewelry flatters you most.', 'Royal blue and emerald are your power colors.'],
      hexes: ['#0000FF', '#008000', '#DC143C', '#FFFFFF', '#000000', '#4B0082']
    }
  };

  function classifySeason(undertone, hair, eyes, veins, jewelry) {
    let warm = 0;
    let cool = 0;
    let neutral = 0;

    if (undertone === 'warm') warm += 2; else if (undertone === 'cool') cool += 2; else neutral += 1;
    if (hair === 'dark' || hair === 'red') warm += 1;
    else if (hair === 'light') cool += 1;
    else neutral += 1;
    if (eyes === 'dark') warm += 1;
    else if (eyes === 'light') cool += 1;
    else neutral += 1;
    if (veins === 'green') warm += 2; else if (veins === 'blue') cool += 2; else neutral += 1;
    if (jewelry === 'gold') warm += 2; else if (jewelry === 'silver') cool += 2; else neutral += 1;

    const total = warm + cool + neutral;
    let season = 'spring';
    let confidence = 60;

    if (cool > warm && cool > neutral) {
      season = eyes === 'light' && hair === 'light' ? 'summer' : 'winter';
      confidence = cool / total * 100;
    } else if (warm > cool && warm > neutral) {
      season = hair === 'light' ? 'spring' : 'autumn';
      confidence = warm / total * 100;
    } else {
      season = undertone === 'warm' ? 'spring' : 'summer';
      confidence = 55;
    }

    confidence = Math.min(95, Math.max(50, Math.round(confidence)));
    return { season, confidence };
  }

  function colorSwatches(hexes, labels) {
    return hexes.map((hex, i) => {
      const label = escapeHtml(labels[i] || hex);
      return `
        <div class="flex flex-col items-center gap-1">
          <div class="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm" style="background-color:${escapeHtml(hex)}"></div>
          <span class="text-[10px] text-slate-500 dark:text-slate-400 text-center leading-tight">${label}</span>
          <span class="text-[9px] text-slate-400 dark:text-slate-500">${escapeHtml(hex)}</span>
        </div>
      `;
    }).join('');
  }

  function renderResults(result, answers) {
    const data = SEASON_DATA[result.season];
    if (!data) {
      $('pc-result').classList.add('hidden');
      $('pc-empty').classList.remove('hidden');
      $('pc-progress-label').textContent = 'Analysis could not complete — please try again.';
      return;
    }
    $('pc-season').textContent = data.name;
    $('pc-season-name').textContent = data.name;
    $('pc-season-icon').textContent = data.icon;
    $('pc-season-description').textContent = data.description;
    $('pc-confidence').textContent = result.confidence + '% match';
    $('pc-progress-value').textContent = '100%';
    $('pc-progress-label').textContent = 'Analysis complete — ' + data.name;

    $('pc-clothing').innerHTML = colorSwatches(data.hexes, data.clothing);
    $('pc-makeup').innerHTML = colorSwatches(data.hexes, data.makeup);
    $('pc-hair-colors').innerHTML = colorSwatches(data.hexes, data.hair);
    $('pc-tips').innerHTML = data.tips.map((t) => '<li class="text-slate-600 dark:text-slate-400">' + escapeHtml(t) + '</li>').join('');

    const rows = [
      { label: 'Skin undertone', value: answers.undertone },
      { label: 'Hair color', value: answers.hair },
      { label: 'Eye color', value: answers.eyes },
      { label: 'Vein color', value: answers.veins },
      { label: 'Jewelry preference', value: answers.jewelry }
    ];

    $('pc-answer-table').innerHTML = rows.map((r) =>
      '<tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40">' +
      '<td class="p-3 font-medium">' + escapeHtml(r.label) + '</td>' +
      '<td class="p-3 text-slate-700 dark:text-slate-300 capitalize">' + escapeHtml(r.value) + '</td>' +
      '</tr>'
    ).join('');

    $('pc-result').classList.remove('hidden');
    $('pc-empty').classList.add('hidden');
    window.scrollTo({ top: $('pc-result').offsetTop - 100, behavior: 'smooth' });
  }

  function resetResults() {
    $('pc-result').classList.add('hidden');
    $('pc-empty').classList.remove('hidden');
    $('pc-progress-bar').style.width = '0%';
    $('pc-progress-value').textContent = '0%';
    $('pc-progress-label').textContent = 'Waiting to analyze';
    $('pc-season').textContent = '--';
    $('pc-confidence').textContent = '--';
  }

  function analyze() {
    const answers = {
      undertone: $('pc-undertone').value,
      hair: $('pc-hair').value,
      eyes: $('pc-eyes').value,
      veins: $('pc-veins').value,
      jewelry: $('pc-jewelry').value
    };

    let pct = 0;
    $('pc-progress-label').textContent = 'Analyzing your coloring...';
    $('pc-progress-bar').style.width = '0%';
    $('pc-progress-value').textContent = '0%';

    const timer = setInterval(() => {
      pct += 10;
      $('pc-progress-bar').style.width = pct + '%';
      $('pc-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        const result = classifySeason(answers.undertone, answers.hair, answers.eyes, answers.veins, answers.jewelry);
        renderResults(result, answers);
        const seasonData = SEASON_DATA[result.season];
        $('pc-progress-label').textContent = 'Analysis complete — ' + (seasonData ? seasonData.name : result.season);
      }
    }, 60);
  }

  function copyPalette() {
    const data = SEASON_DATA[$('pc-season').textContent.toLowerCase()];
    if (!data) {
      return; // No result analyzed yet — nothing to copy.
    }
    const lines = [
      'Season: ' + data.name,
      'Confidence: ' + $('pc-confidence').textContent,
      '',
      'Clothing: ' + data.clothing.join(', '),
      'Makeup: ' + data.makeup.join(', '),
      'Hair: ' + data.hair.join(', '),
      '',
      'Hex codes: ' + data.hexes.join(', ')
    ].join('\n');
    navigator.clipboard.writeText(lines).then(() => {
      const btn = $('pc-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1500);
    });
  }

  $('pc-analyze').addEventListener('click', analyze);
  $('pc-copy').addEventListener('click', copyPalette);

  resetResults();
}