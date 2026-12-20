const VOLUME_ML = {
  tsp: 4.92892,
  tbsp: 14.7868,
  fl_oz: 29.5735,
  cup_us: 236.588,
  pint_us: 473.176,
  quart_us: 946.353,
  gal_us: 3785.41,
  ml: 1,
  liter: 1000
};

const WEIGHT_G = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592
};

const INGREDIENTS = [
  { id: 'water', name: 'Water / Liquid (1.00 g/ml)', density: 1.0 },
  { id: 'milk', name: 'Whole Milk (1.03 g/ml)', density: 1.03 },
  { id: 'flour', name: 'All-Purpose Flour (0.53 g/ml)', density: 0.53 },
  { id: 'sugar', name: 'Granulated Sugar (0.85 g/ml)', density: 0.85 },
  { id: 'brown_sugar', name: 'Brown Sugar, Packed (0.93 g/ml)', density: 0.93 },
  { id: 'powder_sugar', name: 'Powdered Sugar (0.56 g/ml)', density: 0.56 },
  { id: 'butter', name: 'Butter (0.96 g/ml)', density: 0.96 },
  { id: 'oil', name: 'Vegetable / Olive Oil (0.92 g/ml)', density: 0.92 },
  { id: 'honey', name: 'Honey / Maple Syrup (1.42 g/ml)', density: 1.42 },
  { id: 'rice', name: 'Uncooked White Rice (0.85 g/ml)', density: 0.85 },
  { id: 'oats', name: 'Rolled Oats (0.38 g/ml)', density: 0.38 },
  { id: 'cocoa', name: 'Cocoa Powder (0.42 g/ml)', density: 0.42 }
];

const UNIT_LABELS = {
  tsp: 'Teaspoons (tsp)',
  tbsp: 'Tablespoons (tbsp)',
  fl_oz: 'US Fluid Ounces (fl oz)',
  cup_us: 'US Cups',
  pint_us: 'US Pints',
  quart_us: 'US Quarts',
  gal_us: 'US Gallons',
  ml: 'Milliliters (mL)',
  liter: 'Liters (L)',
  g: 'Grams (g)',
  kg: 'Kilograms (kg)',
  oz: 'Ounces (oz)',
  lb: 'Pounds (lb)'
};

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:960px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  // Main converter card
  const mainCard = el('div', cardCss + 'display:grid;gap:14px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');

  function field(label, ctrl) {
    const d = el('div');
    d.append(el('label', labelCss, label), ctrl);
    return d;
  }

  const amountIn = el('input', inputCss);
  amountIn.type = 'number'; amountIn.min = '0'; amountIn.step = 'any'; amountIn.value = '1';

  const fromSel = el('select', inputCss);
  const toSel = el('select', inputCss);
  Object.entries(UNIT_LABELS).forEach(([k, v]) => {
    const o1 = el('option', '', v); o1.value = k; if (k === 'cup_us') o1.selected = true;
    const o2 = el('option', '', v); o2.value = k; if (k === 'g') o2.selected = true;
    fromSel.appendChild(o1);
    toSel.appendChild(o2);
  });

  const ingSel = el('select', inputCss);
  INGREDIENTS.forEach((ing) => {
    const o = el('option', '', ing.name);
    o.value = ing.id;
    if (ing.id === 'flour') o.selected = true;
    ingSel.appendChild(o);
  });

  const multSel = el('select', inputCss);
  [['0.5', '0.5× (Half Batch)'], ['1', '1× (Standard)'], ['2', '2× (Double)'], ['3', '3× (Triple)'], ['4', '4× (Quadruple)']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; if (v === '1') o.selected = true;
    multSel.appendChild(o);
  });

  grid.append(
    field('Amount', amountIn),
    field('From Unit', fromSel),
    field('To Unit', toSel),
    field('Ingredient (for Volume ↔ Weight)', ingSel),
    field('Recipe Multiplier', multSel)
  );

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const swapBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', '⇄ Swap Units');
  swapBtn.type = 'button';
  const copyBtn = el('button', 'padding:9px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Copy Result');
  copyBtn.type = 'button';
  btnRow.append(swapBtn, copyBtn);

  const resBox = el('div', 'padding:14px 16px;border-radius:12px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:1.25rem;font-weight:700;');
  const tableWrap = el('div', 'overflow-x:auto;');
  const table = el('table', 'width:100%;border-collapse:collapse;font-size:0.88rem;min-width:420px;');
  tableWrap.appendChild(table);

  mainCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'US Cooking & Baking Measurement Converter'), grid, btnRow, resBox, tableWrap);

  // Oven Temp Card
  const tempCard = el('div', cardCss + 'display:grid;gap:12px;');
  const tempGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;');
  const fIn = el('input', inputCss); fIn.type = 'number'; fIn.value = '350';
  const cIn = el('input', inputCss); cIn.type = 'number'; cIn.value = '177';
  const gasOut = el('div', 'padding:10px 12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));font-weight:700;', 'Gas Mark 4');
  tempGrid.append(field('Fahrenheit (°F)', fIn), field('Celsius (°C)', cIn), field('UK Gas Mark', gasOut));
  tempCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Oven Temperature Converter (°F ↔ °C ↔ Gas Mark)'), tempGrid);

  wrap.append(mainCard, tempCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side kitchen converter with ingredient density support.'));
  container.replaceChildren(wrap);

  function toMl(val, unit, density) {
    if (VOLUME_ML[unit] !== undefined) return val * VOLUME_ML[unit];
    const grams = val * (WEIGHT_G[unit] || 1);
    return density > 0 ? grams / density : grams;
  }

  function fromMl(ml, unit, density) {
    if (VOLUME_ML[unit] !== undefined) return ml / VOLUME_ML[unit];
    const grams = ml * density;
    return grams / (WEIGHT_G[unit] || 1);
  }

  function fmt(n) {
    if (!Number.isFinite(n)) return '0';
    if (n >= 100) return n.toFixed(1).replace(/\.0$/, '');
    if (n >= 10) return n.toFixed(2).replace(/\.00$/, '');
    return n.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  }

  function update() {
    const raw = Math.max(0, Number(amountIn.value) || 0);
    const mult = Number(multSel.value) || 1;
    const val = raw * mult;
    const from = fromSel.value;
    const to = toSel.value;
    const ing = INGREDIENTS.find((i) => i.id === ingSel.value) || INGREDIENTS[0];

    const ml = toMl(val, from, ing.density);
    const out = fromMl(ml, to, ing.density);
    resBox.textContent = `${fmt(val)} ${UNIT_LABELS[from]} = ${fmt(out)} ${UNIT_LABELS[to]}`;

    const tbody = el('tbody');
    ['tsp', 'tbsp', 'fl_oz', 'cup_us', 'ml', 'g', 'oz', 'lb'].forEach((u, idx) => {
      const tr = el('tr', idx % 2 === 0 ? 'background:rgba(255,255,255,0.02);' : '');
      tr.append(
        el('td', 'padding:7px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));color:var(--text-muted,#9aa4b2);', UNIT_LABELS[u]),
        el('td', 'padding:7px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));text-align:right;font-weight:600;', fmt(fromMl(ml, u, ing.density)))
      );
      tbody.appendChild(tr);
    });
    table.replaceChildren(tbody);
  }

  function updateGas(f) {
    const mark = Math.round((f - 250) / 25);
    gasOut.textContent = mark < 1 ? 'Below Gas 1' : mark > 10 ? 'Gas Mark 10+' : `Gas Mark ${mark}`;
  }

  fIn.addEventListener('input', () => {
    const f = Number(fIn.value);
    if (Number.isFinite(f)) {
      cIn.value = String(Math.round(((f - 32) * 5) / 9));
      updateGas(f);
    }
  });
  cIn.addEventListener('input', () => {
    const c = Number(cIn.value);
    if (Number.isFinite(c)) {
      const f = Math.round((c * 9) / 5 + 32);
      fIn.value = String(f);
      updateGas(f);
    }
  });

  [amountIn, fromSel, toSel, ingSel, multSel].forEach((n) => {
    n.addEventListener('input', update);
    n.addEventListener('change', update);
  });

  swapBtn.addEventListener('click', () => {
    const tmp = fromSel.value;
    fromSel.value = toSel.value;
    toSel.value = tmp;
    update();
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(resBox.textContent).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1200);
    }).catch(() => {});
  });

  update();
}
