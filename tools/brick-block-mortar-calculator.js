const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) - United States' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Eurozone' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - United Kingdom' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) - India' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$) - Canada' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$) - Australia' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) - Japan' },
  { code: 'AED', symbol: 'AED ', label: 'AED - UAE' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$) - Singapore' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF - Switzerland' },
  { code: 'CNY', symbol: '¥', label: 'CNY (¥) - China' },
  { code: 'SAR', symbol: 'SAR ', label: 'SAR - Saudi Arabia' }
];

const BRICK_PRESETS = {
  us_std: { name: 'US Modular Brick (7.625 × 2.25 in)', perSqFt: 6.75 },
  uk_std: { name: 'UK Standard Brick (215 × 65 mm)', perSqFt: 5.57 },
  in_std: { name: 'India Standard Brick (190 × 90 mm)', perSqFt: 4.65 },
  cmu_8x16: { name: 'Concrete Block CMU (8 × 16 in)', perSqFt: 1.125 }
};

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:880px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:12px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label); o.value = c.code; curSel.appendChild(o);
  });
  const presetSel = el('select', inputCss);
  Object.entries(BRICK_PRESETS).forEach(([k, v]) => {
    const o = el('option', '', v.name); o.value = k; presetSel.appendChild(o);
  });
  const unitSel = el('select', inputCss);
  [['ft', 'Feet (ft)'], ['m', 'Meters (m)']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; unitSel.appendChild(o);
  });
  const lenIn = el('input', inputCss); lenIn.type = 'number'; lenIn.min = '1'; lenIn.value = '20';
  const htIn = el('input', inputCss); htIn.type = 'number'; htIn.min = '1'; htIn.value = '10';
  const wasteIn = el('input', inputCss); wasteIn.type = 'number'; wasteIn.min = '0'; wasteIn.max = '30'; wasteIn.value = '10';
  const unitCostIn = el('input', inputCss); unitCostIn.type = 'number'; unitCostIn.min = '0'; unitCostIn.step = '0.05'; unitCostIn.value = '0.85';

  grid.append(
    field('Currency', curSel),
    field('Brick / Block Size', presetSel),
    field('Unit', unitSel),
    field('Wall Length', lenIn),
    field('Wall Height', htIn),
    field('Wastage Allowance (%)', wasteIn),
    field('Cost per Brick / Block', unitCostIn)
  );

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Brick, Block & Mortar Quantity Calculator'), grid);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.25rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kArea = kpi('Wall Area');
  const kBricks = kpi('Bricks / Blocks Needed');
  const kMortar = kpi('Est. Mortar Bags (80 lb)');
  const kCost = kpi('Est. Material Cost');
  kpiGrid.append(kArea.b, kBricks.b, kMortar.b, kCost.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;');
  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Material Estimate'), kpiGrid, noteBox);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side masonry estimator. 12 global currencies supported.'));
  container.replaceChildren(wrap);

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function calc() {
    const isMetric = unitSel.value === 'm';
    const len = Math.max(0.5, Number(lenIn.value) || 1);
    const ht = Math.max(0.5, Number(htIn.value) || 1);
    const areaSqFt = isMetric ? len * ht * 10.7639 : len * ht;
    const waste = 1 + Math.max(0, Number(wasteIn.value) || 0) / 100;
    const preset = BRICK_PRESETS[presetSel.value] || BRICK_PRESETS.us_std;

    const totalUnits = Math.ceil(areaSqFt * preset.perSqFt * waste);
    const mortarBags = Math.ceil(totalUnits / (presetSel.value === 'cmu_8x16' ? 13 : 35));
    const unitCost = Math.max(0, Number(unitCostIn.value) || 0);
    const totalCost = totalUnits * unitCost;

    kArea.v.textContent = isMetric ? `${(len * ht).toFixed(1)} m²` : `${Math.round(areaSqFt)} ft²`;
    kBricks.v.textContent = totalUnits.toLocaleString('en-US');
    kMortar.v.textContent = `${mortarBags} bags`;
    kCost.v.textContent = fmt(totalCost);
    noteBox.textContent = `Includes ${Math.round((waste - 1) * 100)}% wastage allowance for ${preset.name}. Total brick/block cost only (excludes mortar, sand, and labor).`;
  }

  [curSel, presetSel, unitSel, lenIn, htIn, wasteIn, unitCostIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });

  calc();
}
