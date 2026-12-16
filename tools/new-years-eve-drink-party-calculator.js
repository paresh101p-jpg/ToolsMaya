export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .nye-wrap { max-width: 900px; margin: 0 auto; font-family: inherit; color: inherit; }
    .nye-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .nye-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .nye-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .nye-field input { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .nye-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
    .nye-kpi { background: var(--card-bg, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); border-radius: 10px; padding: 14px; }
    .nye-kpi-label { font-size: 0.78rem; text-transform: uppercase; opacity: 0.75; }
    .nye-kpi-val { font-size: 1.4rem; font-weight: 700; margin-top: 4px; color: #7c3aed; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'nye-wrap');
  container.appendChild(wrap);

  const card = el('div', 'nye-card');
  const grid = el('div', 'nye-grid');

  const makeField = (lbl, inp) => {
    const f = el('div', 'nye-field');
    f.appendChild(el('label', '', lbl));
    f.appendChild(inp);
    return f;
  };

  const guestsInput = el('input');
  guestsInput.type = 'number';
  guestsInput.min = '2';
  guestsInput.value = '20';

  const hoursInput = el('input');
  hoursInput.type = 'number';
  hoursInput.min = '1';
  hoursInput.max = '12';
  hoursInput.value = '4';

  const drinksPerHr = el('input');
  drinksPerHr.type = 'number';
  drinksPerHr.min = '0.5';
  drinksPerHr.step = '0.5';
  drinksPerHr.value = '1.5';

  grid.appendChild(makeField('Total Guests', guestsInput));
  grid.appendChild(makeField('Party Duration (Hours)', hoursInput));
  grid.appendChild(makeField('Avg Drinks / Guest / Hour', drinksPerHr));
  card.appendChild(grid);
  wrap.appendChild(card);

  const resCard = el('div', 'nye-card');
  const kpis = el('div', 'nye-kpis');
  const kTotal = el('div', 'nye-kpi');
  const kChamp = el('div', 'nye-kpi');
  const kMix = el('div', 'nye-kpi');
  const kIce = el('div', 'nye-kpi');
  kpis.appendChild(kTotal);
  kpis.appendChild(kChamp);
  kpis.appendChild(kMix);
  kpis.appendChild(kIce);
  resCard.appendChild(kpis);
  wrap.appendChild(resCard);

  function setKpi(box, lbl, val) {
    box.textContent = '';
    box.appendChild(el('div', 'nye-kpi-label', lbl));
    box.appendChild(el('div', 'nye-kpi-val', val));
  }

  function update() {
    const g = Math.max(1, parseInt(guestsInput.value, 10) || 1);
    const h = Math.max(1, parseFloat(hoursInput.value) || 1);
    const rate = Math.max(0.5, parseFloat(drinksPerHr.value) || 1);

    const totalDrinks = Math.ceil(g * h * rate);
    const champagneBottles = Math.ceil(g / 6); // 6 flutes per 750ml bottle for midnight toast
    const mixerLiters = Math.ceil((totalDrinks * 0.2));
    const iceKg = Math.ceil(g * 0.7);

    setKpi(kTotal, 'Total Drinks Needed', `${totalDrinks} drinks`);
    setKpi(kChamp, 'Sparkling / Toast Bottles', `${champagneBottles} bottles`);
    setKpi(kMix, 'Soft Drinks & Mixers', `${mixerLiters} Liters`);
    setKpi(kIce, 'Ice Needed', `${iceKg} kg (${Math.ceil(iceKg * 2.2)} lbs)`);
  }

  [guestsInput, hoursInput, drinksPerHr].forEach(i => i.addEventListener('input', update));
  update();
}
