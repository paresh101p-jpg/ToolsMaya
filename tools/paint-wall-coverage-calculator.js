export function mount(container) {
  const currencies = [
    ['USD', '$'], ['EUR', '€'], ['GBP', '£'], ['INR', '₹'],
    ['CAD', 'C$'], ['AUD', 'A$'], ['JPY', '¥'], ['AED', 'AED '],
    ['SGD', 'S$'], ['CHF', 'CHF '], ['CNY', '¥'], ['SAR', 'SAR ']
  ];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [code, sym] of opts.items) {
        const o = document.createElement('option');
        o.value = code;
        o.textContent = `${code} (${sym.trim()})`;
        if (code === val) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = 'number';
      el.value = String(val);
      if (opts.min !== undefined) el.min = String(opts.min);
      if (opts.step !== undefined) el.step = String(opts.step);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const currF = makeField('Currency', 'select', 'USD', { items: currencies });
  const lenF = makeField('Room Length (ft)', 'number', 14, { min: 1, step: 0.5 });
  const widF = makeField('Room Width (ft)', 'number', 12, { min: 1, step: 0.5 });
  const htF = makeField('Wall Height (ft)', 'number', 9, { min: 4, step: 0.5 });
  const doorsF = makeField('Doors (21 sq ft each)', 'number', 1, { min: 0, step: 1 });
  const winF = makeField('Windows (15 sq ft each)', 'number', 2, { min: 0, step: 1 });
  const coatsF = makeField('Number of Coats', 'number', 2, { min: 1, step: 1 });
  const priceF = makeField('Paint Price / Gallon', 'number', 42, { min: 0, step: 1 });

  grid.append(currF.wrap, lenF.wrap, widF.wrap, htF.wrap, doorsF.wrap, winF.wrap, coatsF.wrap, priceF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';
  const makeCard = (t) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    l.textContent = t;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(l, v);
    return { c, v };
  };

  const cArea = makeCard('Paintable Wall Area');
  const cGal = makeCard('Paint Needed (Gallons)');
  const cLit = makeCard('Paint Needed (Liters)');
  const cCost = makeCard('Estimated Paint Cost');
  cards.append(cArea.c, cGal.c, cLit.c, cCost.c);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Paint Shopping List';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const code = currF.el.value;
    const sym = (currencies.find(x => x[0] === code) || ['USD', '$'])[1];
    const fmt = (n) => `${sym}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const L = Math.max(1, Number(lenF.el.value) || 1);
    const W = Math.max(1, Number(widF.el.value) || 1);
    const H = Math.max(4, Number(htF.el.value) || 8);
    const doors = Math.max(0, Number(doorsF.el.value) || 0);
    const wins = Math.max(0, Number(winF.el.value) || 0);
    const coats = Math.max(1, Number(coatsF.el.value) || 1);
    const price = Math.max(0, Number(priceF.el.value) || 0);

    const grossSqFt = 2 * (L + W) * H;
    const netSqFt = Math.max(0, grossSqFt - doors * 21 - wins * 15);
    const totalCoverageSqFt = netSqFt * coats;
    const gallons = totalCoverageSqFt / 350;
    const liters = gallons * 3.78541;
    const cansToBuy = Math.ceil(gallons);
    const cost = cansToBuy * price;

    cArea.v.textContent = `${Math.round(netSqFt)} sq ft (${(netSqFt * 0.0929).toFixed(1)} m²)`;
    cGal.v.textContent = `${gallons.toFixed(2)} gal (Buy ${cansToBuy})`;
    cLit.v.textContent = `${liters.toFixed(1)} L`;
    cCost.v.textContent = fmt(cost);

    lastSummary = [
      `Paint Shopping List (${code})`,
      `Room: ${L}ft × ${W}ft × ${H}ft | Net Wall Area: ${Math.round(netSqFt)} sq ft`,
      `Coats: ${coats} | Paint Needed: ${gallons.toFixed(2)} gal (${liters.toFixed(1)} L)`,
      `Recommended Purchase: ${cansToBuy} gallon(s) | Est. Cost: ${fmt(cost)}`
    ].join('\n');
  };

  for (const f of [currF, lenF, widF, htF, doorsF, winF, coatsF, priceF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Paint Shopping List'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
