export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .gw-wrap { max-width: 900px; margin: 0 auto; font-family: inherit; color: inherit; }
    .gw-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .gw-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
    .gw-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .gw-field input, .gw-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .gw-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .gw-kpi { background: var(--card-bg, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); border-radius: 10px; padding: 14px; }
    .gw-kpi-label { font-size: 0.78rem; text-transform: uppercase; opacity: 0.75; }
    .gw-kpi-val { font-size: 1.4rem; font-weight: 700; margin-top: 4px; color: #2563eb; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'gw-wrap');
  container.appendChild(wrap);

  const card = el('div', 'gw-card');
  const grid = el('div', 'gw-grid');

  const makeField = (lbl, inp) => {
    const f = el('div', 'gw-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const unitSel = el('select');
  [['in', 'Inches (in)'], ['cm', 'Centimeters (cm)']].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    unitSel.appendChild(o);
  });

  const lInput = el('input');
  lInput.type = 'number';
  lInput.min = '1';
  lInput.value = '12';

  const wInput = el('input');
  wInput.type = 'number';
  wInput.min = '1';
  wInput.value = '9';

  const hInput = el('input');
  hInput.type = 'number';
  hInput.min = '1';
  hInput.value = '4';

  const qtyInput = el('input');
  qtyInput.type = 'number';
  qtyInput.min = '1';
  qtyInput.value = '5';

  grid.appendChild(makeField('Unit', unitSel));
  grid.appendChild(makeField('Box Length', lInput));
  grid.appendChild(makeField('Box Width', wInput));
  grid.appendChild(makeField('Box Height', hInput));
  grid.appendChild(makeField('Number of Boxes', qtyInput));
  card.appendChild(grid);
  wrap.appendChild(card);

  const resCard = el('div', 'gw-card');
  const kpis = el('div', 'gw-kpis');
  const kSheet = el('div', 'gw-kpi');
  const kTotal = el('div', 'gw-kpi');
  const kRolls = el('div', 'gw-kpi');
  kpis.appendChild(kSheet);
  kpis.appendChild(kTotal);
  kpis.appendChild(kRolls);
  resCard.appendChild(kpis);
  wrap.appendChild(resCard);

  function setKpi(box, lbl, val) {
    box.textContent = '';
    box.appendChild(el('div', 'gw-kpi-label', lbl));
    box.appendChild(el('div', 'gw-kpi-val', val));
  }

  function update() {
    const L = Math.max(1, parseFloat(lInput.value) || 1);
    const W = Math.max(1, parseFloat(wInput.value) || 1);
    const H = Math.max(1, parseFloat(hInput.value) || 1);
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    const u = unitSel.value;
    const overlap = u === 'cm' ? 5 : 2;

    // Sheet dimensions: Width = 2*(W+H) + overlap, Length = L + H + overlap
    const sheetW = 2 * (W + H) + overlap;
    const sheetL = L + H + overlap;
    const areaSqFt = u === 'cm' ? (sheetW * sheetL) / 929.0304 : (sheetW * sheetL) / 144;
    const totalSqFt = areaSqFt * qty;
    const rollsNeeded = Math.ceil(totalSqFt / 25); // standard 25 sq ft roll

    setKpi(kSheet, 'Cut Sheet Size (Per Box)', `${sheetW.toFixed(1)} × ${sheetL.toFixed(1)} ${u}`);
    setKpi(kTotal, 'Total Paper Needed', `${totalSqFt.toFixed(1)} sq ft`);
    setKpi(kRolls, 'Standard 25 sq ft Rolls', `${rollsNeeded} roll(s)`);
  }

  [unitSel, lInput, wInput, hInput, qtyInput].forEach(i => {
    i.addEventListener('input', update);
    i.addEventListener('change', update);
  });

  update();
}
