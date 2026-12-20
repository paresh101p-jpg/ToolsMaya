function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const unitSel = el('select', inputCss);
  [['ft', 'Feet (sq ft)'], ['m', 'Meters (sq m)']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; unitSel.appendChild(o);
  });
  const lenIn = el('input', inputCss); lenIn.type = 'number'; lenIn.min = '1'; lenIn.value = '16';
  const widIn = el('input', inputCss); widIn.type = 'number'; widIn.min = '1'; widIn.value = '14';
  const ceilIn = el('input', inputCss); ceilIn.type = 'number'; ceilIn.min = '6'; ceilIn.step = '0.5'; ceilIn.value = '9';
  const sunSel = el('select', inputCss);
  [['0.9', 'Heavily Shaded (-10%)'], ['1.0', 'Average Sunlight'], ['1.1', 'Very Sunny (+10%)']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; if (v === '1.0') o.selected = true; sunSel.appendChild(o);
  });
  const peopleIn = el('input', inputCss); peopleIn.type = 'number'; peopleIn.min = '1'; peopleIn.value = '2';
  const kitchenSel = el('select', inputCss);
  [['0', 'Standard Room (Bedroom / Living)'], ['4000', 'Kitchen (+4,000 BTU)']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; kitchenSel.appendChild(o);
  });

  grid.append(
    field('Measurement Unit', unitSel),
    field('Room Length', lenIn),
    field('Room Width', widIn),
    field('Ceiling Height', ceilIn),
    field('Sun Exposure', sunSel),
    field('Occupants (People)', peopleIn),
    field('Room Type', kitchenSel)
  );

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'AC Size & BTU Room Cooling Calculator'), grid);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.25rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kArea = kpi('Room Area');
  const kBtu = kpi('Required BTU / hr');
  const kTon = kpi('AC Tonnage');
  const kKw = kpi('Cooling Capacity (kW)');
  kpiGrid.append(kArea.b, kBtu.b, kTon.b, kKw.b);

  const recBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.92rem;font-weight:600;');
  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Recommended Air Conditioner Size'), kpiGrid, recBox);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side HVAC sizing estimator based on ENERGY STAR guidelines.'));
  container.replaceChildren(wrap);

  function calc() {
    const isMetric = unitSel.value === 'm';
    const len = Math.max(1, Number(lenIn.value) || 1);
    const wid = Math.max(1, Number(widIn.value) || 1);
    const ceil = Math.max(1, Number(ceilIn.value) || (isMetric ? 2.7 : 9));

    const areaSqFt = isMetric ? len * wid * 10.7639 : len * wid;
    const ceilFt = isMetric ? ceil * 3.28084 : ceil;
    const people = Math.max(1, Number(peopleIn.value) || 1);
    const sunMult = Number(sunSel.value) || 1;
    const kitchenAdd = Number(kitchenSel.value) || 0;

    let btu = areaSqFt * 20;
    if (ceilFt > 8) btu *= ceilFt / 8;
    if (people > 2) btu += (people - 2) * 600;
    btu = btu * sunMult + kitchenAdd;

    const tons = btu / 12000;
    const kw = btu / 3412.14;
    const stdTon = tons <= 0.85 ? '0.75 Ton' : tons <= 1.15 ? '1.0 Ton' : tons <= 1.65 ? '1.5 Ton' : tons <= 2.2 ? '2.0 Ton' : `${(Math.ceil(tons * 2) / 2).toFixed(1)} Ton`;

    kArea.v.textContent = isMetric ? `${(len * wid).toFixed(1)} m²` : `${Math.round(areaSqFt)} ft²`;
    kBtu.v.textContent = `${Math.round(btu).toLocaleString('en-US')}`;
    kTon.v.textContent = `${tons.toFixed(2)} T`;
    kKw.v.textContent = `${kw.toFixed(2)} kW`;

    recBox.textContent = `Recommended Split/Window AC: ${stdTon} (${Math.round(btu / 1000) * 1000} BTU/hr class).`;
  }

  [unitSel, lenIn, widIn, ceilIn, sunSel, peopleIn, kitchenSel].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });

  calc();
}
