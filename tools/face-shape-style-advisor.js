export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Face Shape &amp; Style Advisor
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Measure your forehead, cheekbones, jawline and face length to find your face shape — then get matching hairstyles, beard styles, glasses frames, hats and grooming tips. 100% free, private and client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Face Measurements (cm)</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Forehead Width</label>
              <input type="number" id="fs-forehead" min="10" max="30" step="0.5" value="14.5" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <p class="text-[11px] text-slate-400 mt-1">Widest part of your forehead, hairline to hairline.</p>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Cheekbone Width</label>
              <input type="number" id="fs-cheekbones" min="10" max="30" step="0.5" value="14.0" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <p class="text-[11px] text-slate-400 mt-1">Across the highest point of both cheekbones.</p>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Jawline Width</label>
              <input type="number" id="fs-jawline" min="10" max="30" step="0.5" value="13.0" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <p class="text-[11px] text-slate-400 mt-1">Widest part of your jaw, below the ears.</p>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Face Length</label>
              <input type="number" id="fs-length" min="10" max="30" step="0.5" value="18.5" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <p class="text-[11px] text-slate-400 mt-1">Center of hairline to the bottom of your chin.</p>
            </div>
            <button id="fs-analyze" class="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Find My Face Shape
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Optional Budget</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Country / Currency</label>
              <select id="fs-currency" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="USD|$|United States">USD — United States ($)</option>
                <option value="EUR|€|Germany / Europe">EUR — Europe (€)</option>
                <option value="GBP|£|United Kingdom">GBP — United Kingdom (£)</option>
                <option value="INR|₹|India">INR — India (₹)</option>
                <option value="CAD|$|Canada">CAD — Canada ($)</option>
                <option value="AUD|$|Australia">AUD — Australia ($)</option>
                <option value="JPY|¥|Japan">JPY — Japan (¥)</option>
                <option value="AED|د.إ|UAE">AED — UAE (د.إ)</option>
                <option value="SAR|﷼|Saudi Arabia">SAR — Saudi Arabia (﷼)</option>
                <option value="SGD|$|Singapore">SGD — Singapore ($)</option>
                <option value="CHF|CHF|Switzerland">CHF — Switzerland</option>
                <option value="CNY|¥|China">CNY — China (¥)</option>
                <option value="BRL|R$|Brazil">BRL — Brazil (R$)</option>
                <option value="RUB|₽|Russia">RUB — Russia (₽)</option>
                <option value="IDR|Rp|Indonesia">IDR — Indonesia (Rp)</option>
                <option value="TRY|₺|Turkey">TRY — Turkey (₺)</option>
                <option value="VND|₫|Vietnam">VND — Vietnam (₫)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Estimated Product Spend (one-time)</label>
              <input type="number" id="fs-spend" min="0" step="1" value="60" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <p class="text-[11px] text-slate-400 mt-1">Haircut, trimmer, glasses or hat budget you have in mind.</p>
            </div>
            <button id="fs-clear" class="w-full py-2.5 px-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-lg text-sm transition-colors hover:bg-slate-200 dark:hover:bg-slate-700">
              ✕ Clear Results
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4 shrink-0">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="fs-progress-label">Waiting to analyze</span>
              <span id="fs-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden shrink-0">
              <div id="fs-progress-bar" class="bg-indigo-500 h-3 rounded-full transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center shrink-0 mb-auto">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Face Shape</div>
              <div id="fs-shape" class="text-xl font-bold text-indigo-600 dark:text-indigo-400">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Confidence</div>
              <div id="fs-confidence" class="text-sm font-bold">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-auto leading-relaxed">
            Measurements are compared against standard face-shape ratios. Results are a guide — personal style and comfort always come first.
          </p>
        </div>
      </div>

      <div id="fs-result" class="hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-1 flex items-center gap-2">
            <span id="fs-shape-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              <span id="fs-shape-icon">●</span>
              <span id="fs-shape-name">Face Shape</span>
            </span>
          </h2>
          <p class="text-slate-600 dark:text-slate-400 text-sm mb-5" id="fs-shape-description"></p>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Hairstyles</h3>
              <ul id="fs-hair" class="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-4"></ul>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Beard Styles</h3>
              <ul id="fs-beard" class="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-4"></ul>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Glasses Frames</h3>
              <ul id="fs-glasses" class="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-4"></ul>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Hats &amp; Caps</h3>
              <ul id="fs-hats" class="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-4"></ul>
            </div>
          </div>

          <div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3">Grooming Tips &amp; Mistakes to Avoid</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-100 dark:border-amber-800">
                <h4 class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-2 uppercase tracking-wider">Do</h4>
                <ul id="fs-tips" class="text-xs text-amber-700 dark:text-amber-400 space-y-2 list-disc pl-4"></ul>
              </div>
              <div class="bg-rose-50 dark:bg-rose-900/20 rounded-xl p-4 border border-rose-100 dark:border-rose-800">
                <h4 class="text-xs font-bold text-rose-800 dark:text-rose-300 mb-2 uppercase tracking-wider">Avoid</h4>
                <ul id="fs-mistakes" class="text-xs text-rose-700 dark:text-rose-400 space-y-2 list-disc pl-4"></ul>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-4">Measurements Summary</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm border-collapse min-w-[520px]">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <th class="p-3">Measurement</th>
                  <th class="p-3">Value (cm)</th>
                  <th class="p-3">Role in classification</th>
                </tr>
              </thead>
              <tbody id="fs-measurement-table">
              </tbody>
            </table>
          </div>
          <div class="mt-4">
            <button id="fs-copy" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
              Copy Summary
            </button>
          </div>
        </div>
      </div>

      <div id="fs-empty" class="text-center py-16">
        <p class="text-slate-500 dark:text-slate-400">Enter your measurements and click <strong>Find My Face Shape</strong> to get personalized style matches.</p>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const currencyParts = () => $('fs-currency').value.split('|');

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtCm(n) {
    return Number.isFinite(n) ? n.toFixed(1) : '—';
  }

  const SHAPE_DATA = {
    oval: {
      name: 'Oval',
      icon: '🥚',
      description: 'Balanced proportions — your face length is greater than cheekbone width, with a gently rounded jawline. The most versatile face shape for styles.',
      hair: ['Textured crop', 'Pompadour', 'Side part', 'Quiff', 'Medium length with layers'],
      beard: ['Short boxed beard', 'Stubble', 'Medium full beard', 'Circle beard'],
      glasses: ['Wayfarer', 'Aviator', 'Round frames', 'Geometric frames'],
      hats: ['Fedora', 'Flat cap', 'Beanie', 'Baseball cap'],
      tips: ['Almost any haircut works — experiment freely.', 'Keep sideburns in proportion to your face width.', 'Avoid overly heavy bangs that shorten the face visually.'],
      mistakes: ['Extremely long beards can overpower the narrow chin.', 'Very wide, blocky frames can look unbalanced.']
    },
    round: {
      name: 'Round',
      icon: '🍎',
      description: 'Face length and cheekbone width are nearly equal, with soft angles and a rounded chin. The goal is to add length and definition.',
      hair: ['High fade with volume on top', 'Pompadour', 'Spiky textured cut', 'Side-swept fringe', 'Angular undercut'],
      beard: ['Short boxed beard', 'Goatee', 'Anchor beard', 'Stubble with defined edges'],
      glasses: ['Rectangular frames', 'Wayfarer', 'Browline frames', 'Angular geometric'],
      hats: ['Fedora with a creased crown', 'Newsboy cap', 'Beanie worn high'],
      tips: ['Add height at the crown to visually lengthen the face.', 'Keep beard edges sharp and defined to add angles.', 'Avoid round, small frames that emphasize roundness.'],
      mistakes: ['Long, full hair on the sides can widen the face.', 'Chin straps and round beards add unwanted width.']
    },
    square: {
      name: 'Square',
      icon: '▣',
      description: 'Forehead, cheekbones and jawline are similar in width, with a strong, angular jawline. Softening the angles works best.',
      hair: ['Textured quiff', 'Side part with soft layers', 'Messy fringe', 'Medium length with movement', 'Undercut with length on top'],
      beard: ['Stubble', 'Short boxed beard', 'Circle beard', 'Van dyke'],
      glasses: ['Round frames', 'Oval frames', 'Aviator', 'Thin metal frames'],
      hats: ['Beanie', 'Flat cap', 'Fedora with a soft brim'],
      tips: ['Soften the jawline with layered cuts and light stubble.', 'Round or oval frames balance strong angles.', 'Keep the sides shorter to reduce width.'],
      mistakes: ['Very short, sharp haircuts can exaggerate squareness.', 'Thick, heavy rectangular frames can look boxy.']
    },
    rectangle: {
      name: 'Rectangle (Oblong)',
      icon: '◨',
      description: 'Face length is noticeably greater than width, with similar forehead, cheekbone and jawline widths. Add width, not length.',
      hair: ['Side part', 'Fringe or bangs', 'Medium length with volume at sides', 'Textured crop with width', 'Avoid very high fades'],
      beard: ['Full beard', 'Medium boxed beard', 'Hollywoodian', 'Beard with volume at the chin'],
      glasses: ['Wayfarer', 'Round frames', 'Bold decorative frames', 'Browline'],
      hats: ['Fedora with a wide brim', 'Bucket hat', 'Beanie worn low'],
      tips: ['Add volume at the sides to balance length.', 'Bangs or a fringe shorten the face visually.', 'Avoid very tall hairstyles that add height.'],
      mistakes: ['High-top fades and long spikes lengthen the face further.', 'Thin, narrow frames can emphasize length.']
    },
    heart: {
      name: 'Heart',
      icon: '♥',
      description: 'Forehead is the widest part, cheekbones are moderate, and the chin tapers to a narrower or pointed point. Balance the narrow chin.',
      hair: ['Side-swept fringe', 'Textured crop', 'Medium length with volume at the jaw', 'Layers around the chin', 'Avoid very short, tight cuts on top'],
      beard: ['Full beard', 'Medium boxed beard', 'Balbo', 'Beard with fullness at the chin'],
      glasses: ['Round frames', 'Aviator', 'Frames wider at the bottom', 'Light-colored thin frames'],
      hats: ['Fedora', 'Beanie', 'Baseball cap'],
      tips: ['Add volume around the jawline to balance the narrow chin.', 'A side-swept fringe softens a broad forehead.', 'Fuller beards add width at the bottom.'],
      mistakes: ['Very short hair on top emphasizes forehead width.', 'Pointy chins are highlighted by sharp, angular goatees.']
    },
    diamond: {
      name: 'Diamond',
      icon: '◆',
      description: 'Cheekbones are the widest point, with a narrower forehead and jawline and a pointed chin. Soften the cheekbones, add width at the forehead and chin.',
      hair: ['Fringe or bangs', 'Textured fringe', 'Medium length with volume at sides', 'Side part', 'Avoid very short sides'],
      beard: ['Full beard', 'Medium boxed beard', 'Beard with fullness at the chin', 'Stubble'],
      glasses: ['Oval frames', 'Round frames', 'Browline', 'Frames with detail on the top'],
      hats: ['Fedora', 'Flat cap', 'Beanie'],
      tips: ['Bangs reduce forehead narrowness and soften cheekbones.', 'Fuller hair at the sides balances wide cheekbones.', 'A beard adds width at the narrow jawline.'],
      mistakes: ['Very short, tight sides exaggerate cheekbone width.', 'Small, narrow frames can look unbalanced.']
    },
    triangle: {
      name: 'Triangle (Pear)',
      icon: '▼',
      description: 'Jawline is the widest part, with the forehead being the narrowest. Add width at the forehead and keep the jawline tidy.',
      hair: ['Volume on top', 'Pompadour', 'Quiff', 'Textured crop with height', 'Side-swept fringe', 'Avoid very short sides with long top'],
      beard: ['Stubble', 'Short beard with clean neckline', 'Goatee', 'Avoid full, wide beards'],
      glasses: ['Top-heavy frames', 'Browline', 'Wayfarer', 'Frames with detail at the top'],
      hats: ['Fedora with a pinched crown', 'Flat cap', 'Baseball cap'],
      tips: ['Height and volume on top balance a wide jawline.', 'Keep the neckline clean and the beard short.', 'Frames with detail at the top draw the eye upward.'],
      mistakes: ['Full, wide beards add width at the widest part.', 'Very short tops make the forehead look even narrower.']
    }
  };

  function classifyShape(f, c, j, l) {
    // Returns { shape, confidence: 0-100, reasons }
    const ratios = {};
    ratios.lengthToWidth = l / ((f + c + j) / 3);
    ratios.foreheadToJaw = f / j;
    ratios.cheekboneToJaw = c / j;
    ratios.foreheadToCheek = f / c;

    let shape = 'oval';
    let confidence = 70;
    const reasons = [];

    // Rectangle/Oblong: length clearly dominant
    if (ratios.lengthToWidth > 1.35) {
      shape = 'rectangle';
      confidence = 85;
      reasons.push('Face length is clearly greater than average width.');
    }
    // Square: widths similar, length not dominant
    else if (Math.abs(f - j) < 1.2 && Math.abs(c - j) < 1.2 && ratios.lengthToWidth <= 1.25) {
      shape = 'square';
      confidence = 80;
      reasons.push('Forehead, cheekbones and jawline are similar in width.');
    }
    // Heart: forehead widest, chin narrow
    else if (f > c && f > j && ratios.foreheadToJaw > 1.1) {
      shape = 'heart';
      confidence = 80;
      reasons.push('Forehead is wider than the jawline, tapering to the chin.');
    }
    // Triangle/Pear: jawline widest
    else if (j > f && j >= c && ratios.cheekboneToJaw < 1.05) {
      shape = 'triangle';
      confidence = 80;
      reasons.push('Jawline is wider than the forehead and cheekbones.');
    }
    // Diamond: cheekbones widest, forehead & jaw narrow
    else if (c > f && c > j && ratios.cheekboneToJaw > 1.08) {
      shape = 'diamond';
      confidence = 80;
      reasons.push('Cheekbones are the widest part of the face.');
    }
    // Round: length ~ width, soft
    else if (ratios.lengthToWidth >= 0.95 && ratios.lengthToWidth <= 1.2) {
      shape = 'round';
      confidence = 75;
      reasons.push('Face length and width are nearly equal with soft angles.');
    }
    else {
      shape = 'oval';
      confidence = 70;
      reasons.push('Balanced proportions with a gently rounded jawline.');
    }

    return { shape, confidence, reasons };
  }

  function bulletList(items) {
    return items.map((i) => '<li class="text-slate-600 dark:text-slate-400">' + escapeHtml(i) + '</li>').join('');
  }

  function renderResults(result, f, c, j, l, spend) {
    const data = SHAPE_DATA[result.shape];
    $('fs-shape').textContent = data.name;
    $('fs-shape-name').textContent = data.name;
    $('fs-shape-icon').textContent = data.icon;
    $('fs-shape-description').textContent = data.description;
    $('fs-confidence').textContent = result.confidence + '% match';
    $('fs-progress-value').textContent = '100%';
    $('fs-progress-label').textContent = 'Analysis complete — ' + data.name;

    $('fs-hair').innerHTML = bulletList(data.hair);
    $('fs-beard').innerHTML = bulletList(data.beard);
    $('fs-glasses').innerHTML = bulletList(data.glasses);
    $('fs-hats').innerHTML = bulletList(data.hats);
    $('fs-tips').innerHTML = bulletList(data.tips);
    $('fs-mistakes').innerHTML = bulletList(data.mistakes);

    const [code, symbol, country] = currencyParts();
    const safeSpend = Number.isFinite(spend) && spend > 0 ? spend : 0;
    const fmt = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
    const fmtCm1 = (n) => n.toFixed(1);

    const rows = [
      { label: 'Forehead width', value: fmtCm1(f), role: 'Widest forehead vs jawline (heart / diamond)' },
      { label: 'Cheekbone width', value: fmtCm1(c), role: 'Widest cheekbones (diamond) vs jawline (triangle)' },
      { label: 'Jawline width', value: fmtCm1(j), role: 'Wide jaw (square / triangle) vs narrow (heart / diamond)' },
      { label: 'Face length', value: fmtCm1(l), role: 'Long face (rectangle) vs short / round' },
      { label: 'Length-to-width ratio', value: ((f + c + j) / 3 > 0 ? (l / ((f + c + j) / 3)).toFixed(2) : '—'), role: 'Oblong vs round / oval' },
      { label: 'Estimated budget', value: symbol + ' ' + fmt(safeSpend), role: 'One-time grooming spend in ' + country }
    ];

    $('fs-measurement-table').innerHTML = rows.map((r) =>
      '<tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40">' +
      '<td class="p-3 font-medium">' + escapeHtml(r.label) + '</td>' +
      '<td class="p-3 font-mono text-slate-700 dark:text-slate-300">' + escapeHtml(r.value) + '</td>' +
      '<td class="p-3 text-slate-500 dark:text-slate-400 text-xs">' + escapeHtml(r.role) + '</td>' +
      '</tr>'
    ).join('');

    $('fs-result').classList.remove('hidden');
    $('fs-empty').classList.add('hidden');
    window.scrollTo({ top: $('fs-result').offsetTop - 100, behavior: 'smooth' });
  }

  function resetResults() {
    $('fs-result').classList.add('hidden');
    $('fs-empty').classList.remove('hidden');
    $('fs-progress-bar').style.width = '0%';
    $('fs-progress-value').textContent = '0%';
    $('fs-progress-label').textContent = 'Waiting to analyze';
    $('fs-shape').textContent = '--';
    $('fs-confidence').textContent = '--';
  }

  function analyze() {
    const f = parseFloat($('fs-forehead').value);
    const c = parseFloat($('fs-cheekbones').value);
    const j = parseFloat($('fs-jawline').value);
    const l = parseFloat($('fs-length').value);
    const spend = parseFloat($('fs-spend').value);

    if (!Number.isFinite(f) || !Number.isFinite(c) || !Number.isFinite(j) || !Number.isFinite(l) ||
        f <= 0 || c <= 0 || j <= 0 || l <= 0 || f > 35 || c > 35 || j > 35 || l > 35) {
      $('fs-progress-label').textContent = 'Enter valid measurements (1–35 cm)';
      $('fs-progress-value').textContent = '0%';
      $('fs-progress-bar').style.width = '0%';
      resetResults();
      return;
    }

    let pct = 0;
    $('fs-progress-label').textContent = 'Analyzing face proportions...';
    $('fs-progress-bar').style.width = '0%';
    $('fs-progress-value').textContent = '0%';

    const timer = setInterval(() => {
      pct += 10;
      $('fs-progress-bar').style.width = pct + '%';
      $('fs-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        const result = classifyShape(f, c, j, l);
        renderResults(result, f, c, j, l, spend);
        $('fs-progress-label').textContent = 'Analysis complete — ' + SHAPE_DATA[result.shape].name;
      }
    }, 60);
  }

  function clearAll() {
    $('fs-forehead').value = '';
    $('fs-cheekbones').value = '';
    $('fs-jawline').value = '';
    $('fs-length').value = '';
    resetResults();
  }

  $('fs-analyze').addEventListener('click', analyze);
  $('fs-clear').addEventListener('click', clearAll);
  $('fs-copy').addEventListener('click', () => {
    const rows = Array.from($('fs-measurement-table').querySelectorAll('tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td, th')).map((td) => td.textContent).join('\t')
    ).join('\n');
    const text = 'Face Shape: ' + $('fs-shape').textContent + '\nConfidence: ' + $('fs-confidence').textContent + '\n\n' + rows;
    navigator.clipboard.writeText(text).then(() => {
      const old = $('fs-copy').textContent;
      $('fs-copy').textContent = 'Copied!';
      setTimeout(() => { $('fs-copy').textContent = old; }, 1500);
    });
  });

  // Initial state
  resetResults();
}