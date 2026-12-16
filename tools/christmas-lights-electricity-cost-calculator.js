export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', sym: '$', rate: 0.16 },
    { code: 'EUR', sym: '€', rate: 0.28 },
    { code: 'GBP', sym: '£', rate: 0.24 },
    { code: 'INR', sym: '₹', rate: 7.5 },
    { code: 'CAD', sym: 'C$', rate: 0.14 },
    { code: 'AUD', sym: 'A$', rate: 0.30 },
    { code: 'JPY', sym: '¥', rate: 31 },
    { code: 'AED', sym: 'AED ', rate: 0.30 },
    { code: 'SGD', sym: 'S$', rate: 0.30 },
    { code: 'CHF', sym: 'CHF ', rate: 0.29 },
    { code: 'CNY', sym: '¥', rate: 0.55 },
    { code: 'SAR', sym: 'SAR ', rate: 0.18 }
  ];

  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .cl-wrap { max-width: 920px; margin: 0 auto; font-family: inherit; color: inherit; }
    .cl-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .cl-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; }
    .cl-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .cl-field input, .cl-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .cl-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .cl-kpi { background: var(--card-bg, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); border-radius: 10px; padding: 14px; }
    .cl-kpi-label { font-size: 0.78rem; text-transform: uppercase; opacity: 0.75; }
    .cl-kpi-val { font-size: 1.4rem; font-weight: 700; margin-top: 4px; color: #16a34a; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'cl-wrap');
  container.appendChild(wrap);

  const card = el('div', 'cl-card');
  const grid = el('div', 'cl-grid');

  const makeField = (lbl, inp) => {
    const f = el('div', 'cl-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const bulbSel = el('select');
  [['led', 'LED String Lights (~4.8W per 100 bulbs)'], ['incan', 'Incandescent (~40W per 100 bulbs)']].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    bulbSel.appendChild(o);
  });

  const strandsInput = el('input');
  strandsInput.type = 'number';
  strandsInput.min = '1';
  strandsInput.value = '6';

  const hoursInput = el('input');
  hoursInput.type = 'number';
  hoursInput.min = '1';
  hoursInput.max = '24';
  hoursInput.value = '6';

  const daysInput = el('input');
  daysInput.type = 'number';
  daysInput.min = '1';
  daysInput.max = '90';
  daysInput.value = '30';

  const currSel = el('select');
  CURRENCIES.forEach(c => {
    const o = el('option', '', `${c.code} (${c.sym.trim()})`);
    o.value = c.code;
    currSel.appendChild(o);
  });

  const rateInput = el('input');
  rateInput.type = 'number';
  rateInput.step = '0.01';
  rateInput.min = '0.01';
  rateInput.value = '0.16';

  grid.appendChild(makeField('Light Type', bulbSel));
  grid.appendChild(makeField('Number of Strands (100 bulbs each)', strandsInput));
  grid.appendChild(makeField('Hours Per Day', hoursInput));
  grid.appendChild(makeField('Days in Season', daysInput));
  grid.appendChild(makeField('Currency', currSel));
  grid.appendChild(makeField('Electricity Rate (per kWh)', rateInput));
  card.appendChild(grid);
  wrap.appendChild(card);

  const resCard = el('div', 'cl-card');
  const kpis = el('div', 'cl-kpis');
  const kKwh = el('div', 'cl-kpi');
  const kCost = el('div', 'cl-kpi');
  const kSave = el('div', 'cl-kpi');
  kpis.appendChild(kKwh);
  kpis.appendChild(kCost);
  kpis.appendChild(kSave);
  resCard.appendChild(kpis);
  wrap.appendChild(resCard);

  function setKpi(box, lbl, val) {
    box.textContent = '';
    box.appendChild(el('div', 'cl-kpi-label', lbl));
    box.appendChild(el('div', 'cl-kpi-val', val));
  }

  function update() {
    const wattsPerStrand = bulbSel.value === 'led' ? 4.8 : 40;
    const strands = Math.max(1, parseFloat(strandsInput.value) || 1);
    const hours = Math.max(1, parseFloat(hoursInput.value) || 1);
    const days = Math.max(1, parseFloat(daysInput.value) || 1);
    const rate = Math.max(0, parseFloat(rateInput.value) || 0);
    const curr = CURRENCIES.find(c => c.code === currSel.value) || CURRENCIES[0];

    const kwh = (wattsPerStrand * strands * hours * days) / 1000;
    const cost = kwh * rate;
    const incanCost = ((40 * strands * hours * days) / 1000) * rate;
    const savings = bulbSel.value === 'led' ? Math.max(0, incanCost - cost) : 0;

    setKpi(kKwh, 'Total Energy Used', `${kwh.toFixed(2)} kWh`);
    setKpi(kCost, 'Estimated Season Cost', `${curr.sym}${cost.toFixed(2)}`);
    setKpi(kSave, 'LED Savings vs Incandescent', `${curr.sym}${savings.toFixed(2)}`);
  }

  currSel.addEventListener('change', () => {
    const curr = CURRENCIES.find(c => c.code === currSel.value);
    if (curr) rateInput.value = String(curr.rate);
    update();
  });

  [bulbSel, strandsInput, hoursInput, daysInput, rateInput].forEach(i => {
    i.addEventListener('input', update);
    i.addEventListener('change', update);
  });

  update();
}
