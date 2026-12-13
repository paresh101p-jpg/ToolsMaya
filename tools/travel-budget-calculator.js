/*
 * Travel Budget & Trip Cost Calculator — 100% client-side.
 * Builds a trip budget from flights, accommodation, food, local transport,
 * activities and a miscellaneous buffer. Shows total cost, per-person and
 * per-day cost, with multi-currency support, CSV export and a shareable link.
 * Nothing is uploaded, no sign-up, no ads.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';
const btnStyle =
  'padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;';
const selectStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const CURRENCIES = {
  usd: { symbol: '$', locale: 'en-US', fractionalDigits: 2, label: 'US Dollar ($)' },
  inr: { symbol: '\u20b9', locale: 'en-IN', fractionalDigits: 0, label: 'Indian Rupee (\u20b9)' },
  eur: { symbol: '\u20ac', locale: 'en-EU', fractionalDigits: 2, label: 'Euro (\u20ac)' },
  gbp: { symbol: '\u00a3', locale: 'en-GB', fractionalDigits: 2, label: 'British Pound (\u00a3)' },
  aud: { symbol: 'A$', locale: 'en-AU', fractionalDigits: 2, label: 'Australian Dollar (A$)' },
  cad: { symbol: 'C$', locale: 'en-CA', fractionalDigits: 2, label: 'Canadian Dollar (C$)' },
  sgd: { symbol: 'S$', locale: 'en-SG', fractionalDigits: 2, label: 'Singapore Dollar (S$)' },
  aed: { symbol: 'AED', locale: 'en-AE', fractionalDigits: 2, label: 'UAE Dirham (AED)' },
  jpy: { symbol: '\u00a5', locale: 'ja-JP', fractionalDigits: 0, label: 'Japanese Yen (\u00a5)' }
};

function money(n, cfg) {
  n = Number.isFinite(n) ? n : 0;
  const intl = new Intl.NumberFormat(cfg.locale, {
    minimumFractionDigits: cfg.fractionalDigits,
    maximumFractionDigits: cfg.fractionalDigits,
    useGrouping: true
  });
  return cfg.symbol + ' ' + intl.format(n);
}

function el(tag, props, children) {
  const node = document.createElement(tag);
  if (props) {
    Object.entries(props).forEach(([k, v]) => {
      if (k === 'style' && typeof v === 'object') {
        Object.assign(node.style, v);
      } else if (k === 'dataset') {
        Object.entries(v).forEach(([dk, dv]) => { node.dataset[dk] = dv; });
      } else {
        node[k] = v;
      }
    });
  }
  if (children) {
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
  }
  return node;
}

function field(label, id, type, value, min, step, extra) {
  return el('div', {}, [
    el('label', { style: labelStyle }, label),
    el('input', {
      id,
      type,
      min,
      step,
      value,
      style: inputStyle,
      ...(extra || {})
    })
  ]);
}

function currencySelect(id, value) {
  const options = Object.entries(CURRENCIES).map(([k, c]) =>
    el('option', { value: k, selected: k === value }, c.label));
  return el('div', {}, [
    el('label', { style: labelStyle }, 'Currency'),
    el('select', { id, style: selectStyle }, options)
  ]);
}

export function mount(container) {
  while (container.firstChild) container.removeChild(container.firstChild);
  container.style.display = 'grid';
  container.style.gap = '16px';
  container.style.width = '100%';
  container.style.minWidth = '0';

  // About
  const about = el('section', {
    style: 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;'
  }, [
    el('p', {
      style: 'margin:0;color:var(--muted);font-size:0.88rem;'
    }, 'Travel budget & trip cost calculator · Flights, accommodation, food, local transport, activities & buffer · Multi-currency · CSV export · Shareable link · 100% local, no uploads.')
  ]);
  container.appendChild(about);

  // Inputs section
  const inputsSec = el('section', {
    style: 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;'
  });
  const inputsH = el('h3', {
    style: 'margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;'
  }, [
    el('svg', {
      width: 18, height: 18, fill: 'none', stroke: 'currentColor',
      'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }, el('path', { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2 2z' })),
    el('span', {}, 'Trip Details')
  ]);
  inputsSec.appendChild(inputsH);
  const inputsGrid = el('div', {
    style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;'
  });
  inputsGrid.appendChild(field('Destination', 'tb-dest', 'text', 'Paris, France', '', '', { placeholder: 'e.g. Paris, France' }));
  inputsGrid.appendChild(field('Travelers', 'tb-travelers', 'number', '2', '1', '1'));
  inputsGrid.appendChild(field('Trip Duration (Days)', 'tb-days', 'number', '5', '1', '1'));
  inputsGrid.appendChild(currencySelect('tb-currency', 'usd'));
  inputsGrid.appendChild(field('Flights / Transport ($)', 'tb-flights', 'number', '400', '0', '1'));
  inputsGrid.appendChild(field('Accommodation per Night ($)', 'tb-hotel', 'number', '120', '0', '1'));
  inputsGrid.appendChild(field('Food per Person / Day ($)', 'tb-food', 'number', '40', '0', '1'));
  inputsGrid.appendChild(field('Local Transport per Day ($)', 'tb-local', 'number', '25', '0', '1'));
  inputsGrid.appendChild(field('Activities & Entertainment ($)', 'tb-activities', 'number', '150', '0', '1'));
  inputsGrid.appendChild(field('Misc. Buffer (%)', 'tb-buffer', 'number', '10', '0', '0.5', { max: '100' }));
  inputsSec.appendChild(inputsGrid);
  container.appendChild(inputsSec);

  // Results section
  const resSec = el('section', {
    style: 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;'
  });
  const resH = el('h3', {
    style: 'margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;'
  }, [
    el('svg', {
      width: 18, height: 18, fill: 'none', stroke: 'currentColor',
      'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }, el('polyline', { points: '22 12 18 12 15 21 9 3 6 12 2 12' })),
    el('span', {}, 'Budget Breakdown')
  ]);
  resSec.appendChild(resH);

  const cards = el('div', {
    style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;min-width:0;'
  });
  const card = (label, id, color) => el('div', {
    style: 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;'
  }, [
    el('div', { style: 'font-size:0.8rem;color:var(--muted);' }, label),
    el('div', { id, style: 'font-size:1.5rem;font-weight:700;' + (color ? 'color:' + color + ';' : '') }, '--')
  ]);
  cards.appendChild(card('Total Trip Cost', 'tb-total', '#10b981'));
  cards.appendChild(card('Cost per Person', 'tb-per-person', ''));
  cards.appendChild(card('Cost per Day', 'tb-per-day', ''));
  cards.appendChild(card('Accommodation Total', 'tb-hotel-total', ''));
  cards.appendChild(card('Food Total', 'tb-food-total', ''));
  cards.appendChild(card('Local Transport Total', 'tb-local-total', ''));
  resSec.appendChild(cards);

  const status = el('p', {
    id: 'tb-status',
    style: 'font-size:0.8rem;color:var(--muted);margin-top:8px;min-height:1.2em;'
  });
  resSec.appendChild(status);

  const btns = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;min-width:0;' });
  const btn = (id, text) => el('button', { id, style: btnStyle }, text);
  btns.appendChild(btn('tb-copy', 'Copy'));
  btns.appendChild(btn('tb-export', 'Export CSV'));
  btns.appendChild(btn('tb-share', 'Share Link'));
  btns.appendChild(btn('tb-print', 'Print'));
  btns.appendChild(btn('tb-reset', 'Clear'));
  resSec.appendChild(btns);
  container.appendChild(resSec);

  // Breakdown table section
  const tableSec = el('section', {
    style: 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;'
  });
  const tableH = el('h3', { style: 'margin:0 0 10px;font-size:1.05rem;' }, 'Line-Item Breakdown');
  tableSec.appendChild(tableH);
  const wrap = el('div', { style: 'overflow-x:auto;min-width:0;' });
  const table = el('table', {
    style: 'width:100%;border-collapse:collapse;font-size:0.85rem;'
  });
  const thead = el('thead', [
    el('tr', {
      style: 'border-bottom:2px solid var(--border-outer);'
    }, [
      el('th', { style: 'text-align:left;padding:6px 4px;color:var(--muted);' }, 'Item'),
      el('th', { style: 'text-align:right;padding:6px 4px;color:var(--muted);' }, 'Amount')
    ])
  ]);
  const tbody = el('tbody', { id: 'tb-breakdown' });
  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  tableSec.appendChild(wrap);
  container.appendChild(tableSec);

  // ---- logic ----
  const q = (s) => container.querySelector(s);

  function getCurrency() {
    return CURRENCIES[q('#tb-currency').value] || CURRENCIES.usd;
  }

  function readInputs() {
    return {
      destination: q('#tb-dest').value || '',
      travelers: Math.max(1, Number(q('#tb-travelers').value) || 1),
      days: Math.max(1, Number(q('#tb-days').value) || 1),
      currency: getCurrency(),
      flights: Number(q('#tb-flights').value) || 0,
      hotelPerNight: Number(q('#tb-hotel').value) || 0,
      foodPerPersonDay: Number(q('#tb-food').value) || 0,
      localPerDay: Number(q('#tb-local').value) || 0,
      activities: Number(q('#tb-activities').value) || 0,
      bufferPct: Math.max(0, Math.min(100, Number(q('#tb-buffer').value) || 0))
    };
  }

  function compute(p) {
    const hotelTotal = p.hotelPerNight * p.days;
    const foodTotal = p.foodPerPersonDay * p.travelers * p.days;
    const localTotal = p.localPerDay * p.days;
    const activitiesTotal = p.activities;
    const subtotal = p.flights + hotelTotal + foodTotal + localTotal + activitiesTotal;
    const buffer = subtotal * (p.bufferPct / 100);
    const total = subtotal + buffer;
    const perPerson = p.travelers ? total / p.travelers : total;
    const perDay = p.days ? total / p.days : total;
    return {
      destination: p.destination,
      travelers: p.travelers,
      days: p.days,
      currency: p.currency,
      flights: p.flights,
      hotelTotal,
      foodTotal,
      localTotal,
      activitiesTotal,
      subtotal,
      buffer,
      total,
      perPerson,
      perDay
    };
  }

  function render(r) {
    const cfg = r.currency;
    q('#tb-total').textContent = money(r.total, cfg);
    q('#tb-per-person').textContent = money(r.perPerson, cfg);
    q('#tb-per-day').textContent = money(r.perDay, cfg);
    q('#tb-hotel-total').textContent = money(r.hotelTotal, cfg);
    q('#tb-food-total').textContent = money(r.foodTotal, cfg);
    q('#tb-local-total').textContent = money(r.localTotal, cfg);

    const st = q('#tb-status');
    st.style.color = 'var(--badge-text, #065f46)';
    st.textContent =
      'Total: ' + money(r.total, cfg) +
      ' · Per person: ' + money(r.perPerson, cfg) +
      ' · Per day: ' + money(r.perDay, cfg);

    const tbody = q('#tb-breakdown');
    tbody.textContent = '';
    const rows = [
      { label: 'Flights / Transport', value: r.flights },
      { label: 'Accommodation (' + r.days + ' nights)', value: r.hotelTotal },
      { label: 'Food & Drink (' + r.travelers + ' travelers × ' + r.days + ' days)', value: r.foodTotal },
      { label: 'Local Transport (' + r.days + ' days)', value: r.localTotal },
      { label: 'Activities & Entertainment', value: r.activitiesTotal },
      { label: 'Misc. Buffer (' + r.bufferPct + '%)', value: r.buffer }
    ];
    for (const row of rows) {
      const tr = el('tr', {
        style: 'border-bottom:1px solid var(--border-outer);'
      }, [
        el('td', { style: 'padding:6px 4px;color:var(--text);' }, row.label),
        el('td', { style: 'padding:6px 4px;color:var(--text);text-align:right;' }, money(row.value, cfg))
      ]);
      tbody.appendChild(tr);
    }
    const trTotal = el('tr', {
      style: 'border-top:2px solid var(--border-outer);font-weight:700;'
    }, [
      el('td', { style: 'padding:8px 4px;color:var(--text);' }, 'Total Trip Cost'),
      el('td', { style: 'padding:8px 4px;color:var(--text);text-align:right;' }, money(r.total, cfg))
    ]);
    tbody.appendChild(trTotal);
  }

  function runAll() {
    render(compute(readInputs()));
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#tb-copy').addEventListener('click', () => {
    const r = compute(readInputs());
    const cfg = r.currency;
    const txt =
      'Travel Budget — ' + r.destination + ' · ' + r.travelers + ' traveler' + (r.travelers === 1 ? '' : 's') +
      ' · ' + r.days + ' day' + (r.days === 1 ? '' : 's') + '\n' +
      'Total: ' + money(r.total, cfg) + ' | Per person: ' + money(r.perPerson, cfg) +
      ' | Per day: ' + money(r.perDay, cfg) + '\n' +
      'Flights: ' + money(r.flights, cfg) + ' | Accommodation: ' + money(r.hotelTotal, cfg) +
      ' | Food: ' + money(r.foodTotal, cfg) + ' | Local transport: ' + money(r.localTotal, cfg) +
      ' | Activities: ' + money(r.activitiesTotal, cfg) + ' | Buffer: ' + money(r.buffer, cfg);
    navigator.clipboard.writeText(txt).then(() => {
      q('#tb-status').style.color = 'var(--badge-text, #065f46)';
      q('#tb-status').textContent = 'Result copied to clipboard.';
    });
  });

  q('#tb-export').addEventListener('click', () => {
    const r = compute(readInputs());
    const cfg = r.currency;
    let csv = 'Item,Amount\n';
    csv += 'Flights / Transport,' + Number(r.flights.toFixed(2)) + '\n';
    csv += 'Accommodation,' + Number(r.hotelTotal.toFixed(2)) + '\n';
    csv += 'Food & Drink,' + Number(r.foodTotal.toFixed(2)) + '\n';
    csv += 'Local Transport,' + Number(r.localTotal.toFixed(2)) + '\n';
    csv += 'Activities & Entertainment,' + Number(r.activitiesTotal.toFixed(2)) + '\n';
    csv += 'Misc. Buffer,' + Number(r.buffer.toFixed(2)) + '\n';
    csv += 'Total Trip Cost,' + Number(r.total.toFixed(2)) + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'travel-budget-' + (r.destination || 'trip').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    q('#tb-status').style.color = 'var(--badge-text, #065f46)';
    q('#tb-status').textContent = 'Budget exported to CSV.';
  });

  q('#tb-share').addEventListener('click', () => {
    const p = readInputs();
    const hash = '#tb=' + btoa(JSON.stringify({
      dest: p.destination,
      travelers: p.travelers,
      days: p.days,
      currency: p.currency.symbol === undefined ? p.currency : 'usd',
      flights: p.flights,
      hotel: p.hotelPerNight,
      food: p.foodPerPersonDay,
      local: p.localPerDay,
      activities: p.activities,
      buffer: p.bufferPct
    }));
    const shareUrl = location.origin + location.pathname + hash;
    navigator.clipboard.writeText(shareUrl).then(() => {
      q('#tb-status').style.color = 'var(--badge-text, #065f46)';
      q('#tb-status').textContent = 'Shareable trip link copied to clipboard.';
    });
  });

  // Restore from shareable link hash
  try {
    const m = location.hash.match(/#tb=([^#]*)/);
    if (m) {
      const p = JSON.parse(atob(m[1]));
      if (p.dest != null) q('#tb-dest').value = p.dest;
      if (p.travelers != null) q('#tb-travelers').value = p.travelers;
      if (p.days != null) q('#tb-days').value = p.days;
      if (p.currency && CURRENCIES[p.currency]) q('#tb-currency').value = p.currency;
      if (p.flights != null) q('#tb-flights').value = p.flights;
      if (p.hotel != null) q('#tb-hotel').value = p.hotel;
      if (p.food != null) q('#tb-food').value = p.food;
      if (p.local != null) q('#tb-local').value = p.local;
      if (p.activities != null) q('#tb-activities').value = p.activities;
      if (p.buffer != null) q('#tb-buffer').value = p.buffer;
    }
  } catch (e) {
    // ignore bad hash
  }

  q('#tb-print').addEventListener('click', () => { window.print(); });

  q('#tb-reset').addEventListener('click', () => {
    q('#tb-dest').value = 'Paris, France';
    q('#tb-travelers').value = '2';
    q('#tb-days').value = '5';
    q('#tb-currency').value = 'usd';
    q('#tb-flights').value = '400';
    q('#tb-hotel').value = '120';
    q('#tb-food').value = '40';
    q('#tb-local').value = '25';
    q('#tb-activities').value = '150';
    q('#tb-buffer').value = '10';
    runAll();
    q('#tb-status').textContent = '';
  });

  runAll();
}
