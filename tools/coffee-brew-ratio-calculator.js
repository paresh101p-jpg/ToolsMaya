export function mount(container) {
  const METHODS = [
    { id: 'v60', name: 'Pour-Over (V60 / Chemex — 1:16)', ratio: 16 },
    { id: 'french', name: 'French Press (1:15)', ratio: 15 },
    { id: 'aeropress', name: 'AeroPress (1:14)', ratio: 14 },
    { id: 'espresso', name: 'Espresso (1:2)', ratio: 2 },
    { id: 'coldbrew', name: 'Cold Brew Concentrate (1:8)', ratio: 8 },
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

  const methodSel = document.createElement('select');
  methodSel.style.cssText = inputStyle;
  METHODS.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name;
    methodSel.appendChild(opt);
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

  const coffeeGramsInp = makeNumberInput(18, 1, 500, 0.5);
  const ratioInp = makeNumberInput(16, 1, 30, 0.5);
  const tdsInp = makeNumberInput(1.38, 0.5, 15, 0.01);

  inputCard.appendChild(makeField('Brew Method Preset', methodSel));
  inputCard.appendChild(makeField('Coffee Dose (grams)', coffeeGramsInp));
  inputCard.appendChild(makeField('Water-to-Coffee Ratio (1 : X)', ratioInp));
  inputCard.appendChild(makeField('Target TDS (%)', tdsInp));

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

  const waterStat = makeStat('Total Water Needed');
  const bloomStat = makeStat('Bloom Water (2x Dose)');
  const bevStat = makeStat('Est. Beverage Weight');
  const extStat = makeStat('Extraction Yield (%)');

  [waterStat, bloomStat, bevStat, extStat].forEach((s) => grid.appendChild(s.box));

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Brew Recipe';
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

  function calculate() {
    const dose = Math.max(0.1, Number(coffeeGramsInp.value) || 18);
    const ratio = Math.max(1, Number(ratioInp.value) || 16);
    const tds = Math.max(0.1, Number(tdsInp.value) || 1.38);

    const totalWater = dose * ratio;
    const bloomWater = dose * 2;
    const bevWeight = Math.max(0, totalWater - dose * 2);
    const extYield = (bevWeight * tds) / dose;

    waterStat.valEl.textContent = `${totalWater.toFixed(0)} g`;
    bloomStat.valEl.textContent = `${bloomWater.toFixed(0)} g`;
    bevStat.valEl.textContent = `${bevWeight.toFixed(0)} g`;
    extStat.valEl.textContent = `${extYield.toFixed(1)}%`;

    lastSummary = [
      `Coffee Brew Recipe (${methodSel.options[methodSel.selectedIndex].text})`,
      `Dose: ${dose}g | Ratio: 1:${ratio}`,
      `Total Water: ${totalWater.toFixed(0)}g (Bloom: ${bloomWater.toFixed(0)}g)`,
      `Est. Beverage: ${bevWeight.toFixed(0)}g | TDS: ${tds}%`,
      `Extraction Yield: ${extYield.toFixed(1)}%`,
    ].join('\n');
  }

  methodSel.addEventListener('change', () => {
    const m = METHODS.find((x) => x.id === methodSel.value);
    if (m) ratioInp.value = String(m.ratio);
    calculate();
  });

  [coffeeGramsInp, ratioInp, tdsInp].forEach((el) => {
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
