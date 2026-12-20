export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', symbol: '$' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'INR', symbol: '₹' },
    { code: 'CAD', symbol: 'CA$' },
    { code: 'AUD', symbol: 'A$' },
    { code: 'JPY', symbol: '¥' },
    { code: 'AED', symbol: 'AED ' },
    { code: 'SGD', symbol: 'S$' },
    { code: 'CHF', symbol: 'CHF ' },
    { code: 'BRL', symbol: 'R$' },
    { code: 'MXN', symbol: 'MX$' },
  ];

  const PLATFORMS = [
    { id: 'yt_dedicated', name: 'YouTube Dedicated Video', baseCpm: 28 },
    { id: 'yt_integration', name: 'YouTube 60s Integration', baseCpm: 18 },
    { id: 'tiktok_reel', name: 'TikTok / Shorts / Reels', baseCpm: 12 },
    { id: 'ig_carousel', name: 'Instagram Carousel + Story', baseCpm: 14 },
  ];

  const NICHES = [
    { id: 'finance', name: 'Finance / B2B / SaaS (1.5x)', mult: 1.5 },
    { id: 'tech', name: 'Tech / AI / Productivity (1.3x)', mult: 1.3 },
    { id: 'education', name: 'Education / Health (1.15x)', mult: 1.15 },
    { id: 'lifestyle', name: 'Lifestyle / Vlog / Beauty (1.0x)', mult: 1.0 },
    { id: 'gaming', name: 'Gaming / Entertainment (0.85x)', mult: 0.85 },
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inputCard = document.createElement('div');
  inputCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const currencySel = document.createElement('select');
  currencySel.style.cssText = inputStyle;
  CURRENCIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.code;
    opt.textContent = `${c.code} (${c.symbol.trim()})`;
    currencySel.appendChild(opt);
  });

  const platformSel = document.createElement('select');
  platformSel.style.cssText = inputStyle;
  PLATFORMS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    platformSel.appendChild(opt);
  });

  const nicheSel = document.createElement('select');
  nicheSel.style.cssText = inputStyle;
  NICHES.forEach((n) => {
    const opt = document.createElement('option');
    opt.value = n.id;
    opt.textContent = n.name;
    nicheSel.appendChild(opt);
  });

  function makeNumberInput(val, min, max, step) {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = String(val);
    if (min !== undefined) inp.min = String(min);
    if (max !== undefined) inp.max = String(max);
    if (step !== undefined) inp.step = String(step);
    inp.style.cssText = inputStyle;
    return inp;
  }

  const avgViewsInp = makeNumberInput(25000, 100, 50000000, 500);
  const engRateInp = makeNumberInput(4.5, 0.1, 40, 0.1);
  const rightsPctInp = makeNumberInput(25, 0, 200, 5);

  inputCard.appendChild(makeField('Currency', currencySel));
  inputCard.appendChild(makeField('Platform & Format', platformSel));
  inputCard.appendChild(makeField('Content Niche', nicheSel));
  inputCard.appendChild(makeField('Average Views per Video', avgViewsInp));
  inputCard.appendChild(makeField('Engagement Rate (%)', engRateInp));
  inputCard.appendChild(makeField('Usage Rights / Exclusivity (%)', rightsPctInp));

  const resultsCard = document.createElement('div');
  resultsCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.25rem;font-weight:700;color:var(--text,#f3f4f6);';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const baseStat = makeStat('Recommended Base Rate');
  const packageStat = makeStat('Total Package (with Rights)');
  const rangeStat = makeStat('Negotiation Range');
  const cpmStat = makeStat('Effective CPM');

  [baseStat, packageStat, rangeStat, cpmStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Rate Card';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  resultsCard.appendChild(grid);
  resultsCard.appendChild(actions);

  wrap.appendChild(inputCard);
  wrap.appendChild(resultsCard);
  container.replaceChildren(wrap);

  let lastSummary = '';

  function fmt(val, sym) {
    return sym + Math.round(val).toLocaleString('en-US');
  }

  function calculate() {
    const cur = CURRENCIES.find((c) => c.code === currencySel.value) || CURRENCIES[0];
    const plat = PLATFORMS.find((p) => p.id === platformSel.value) || PLATFORMS[0];
    const niche = NICHES.find((n) => n.id === nicheSel.value) || NICHES[0];
    const views = Math.max(0, Number(avgViewsInp.value) || 0);
    const eng = Math.max(0.1, Number(engRateInp.value) || 1);
    const rightsPct = Math.max(0, Number(rightsPctInp.value) || 0);

    const engBonus = Math.min(1.5, Math.max(0.8, 0.85 + eng * 0.05));
    const effectiveCpm = plat.baseCpm * niche.mult * engBonus;
    const baseRate = (views / 1000) * effectiveCpm;
    const totalPackage = baseRate * (1 + rightsPct / 100);
    const lowRange = totalPackage * 0.85;
    const highRange = totalPackage * 1.2;

    baseStat.valEl.textContent = fmt(baseRate, cur.symbol);
    packageStat.valEl.textContent = fmt(totalPackage, cur.symbol);
    rangeStat.valEl.textContent = `${fmt(lowRange, cur.symbol)} – ${fmt(highRange, cur.symbol)}`;
    cpmStat.valEl.textContent = `${cur.symbol}${effectiveCpm.toFixed(2)}`;

    lastSummary = [
      `Creator Sponsorship Rate Card (${cur.code})`,
      `Platform: ${plat.name}`,
      `Niche: ${niche.name}`,
      `Avg Views: ${views.toLocaleString('en-US')} | Engagement: ${eng}%`,
      `Base Rate: ${fmt(baseRate, cur.symbol)}`,
      `Total Package (+${rightsPct}% Rights): ${fmt(totalPackage, cur.symbol)}`,
      `Negotiation Range: ${fmt(lowRange, cur.symbol)} - ${fmt(highRange, cur.symbol)}`,
      `Effective CPM: ${cur.symbol}${effectiveCpm.toFixed(2)}`,
    ].join('\n');
  }

  [currencySel, platformSel, nicheSel, avgViewsInp, engRateInp, rightsPctInp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  calculate();
}
