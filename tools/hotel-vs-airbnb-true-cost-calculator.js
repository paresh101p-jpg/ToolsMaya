/*
 * Hotel vs Airbnb True Cost & Resort Fee Calculator — 100% client-side.
 * Compares total stay cost including hidden resort fees, cleaning fees,
 * service fees, parking, and occupancy taxes across 16 global currencies.
 * Nothing is uploaded, no sign-up, no ads.
 */

const CURRENCIES = {
  USD: { symbol: '$', decimals: 2, label: 'USD ($) — United States' },
  EUR: { symbol: '€', decimals: 2, label: 'EUR (€) — Eurozone' },
  GBP: { symbol: '£', decimals: 2, label: 'GBP (£) — United Kingdom' },
  INR: { symbol: '₹', decimals: 0, label: 'INR (₹) — India' },
  CAD: { symbol: 'C$', decimals: 2, label: 'CAD (C$) — Canada' },
  AUD: { symbol: 'A$', decimals: 2, label: 'AUD (A$) — Australia' },
  JPY: { symbol: '¥', decimals: 0, label: 'JPY (¥) — Japan' },
  AED: { symbol: 'AED ', decimals: 2, label: 'AED — UAE' },
  SGD: { symbol: 'S$', decimals: 2, label: 'SGD (S$) — Singapore' },
  CHF: { symbol: 'CHF ', decimals: 2, label: 'CHF — Switzerland' },
  CNY: { symbol: '¥', decimals: 2, label: 'CNY (¥) — China' },
  SAR: { symbol: 'SAR ', decimals: 2, label: 'SAR — Saudi Arabia' },
  THB: { symbol: '฿', decimals: 0, label: 'THB (฿) — Thailand' },
  VND: { symbol: '₫', decimals: 0, label: 'VND (₫) — Vietnam' },
  BRL: { symbol: 'R$', decimals: 2, label: 'BRL (R$) — Brazil' },
  TRY: { symbol: '₺', decimals: 2, label: 'TRY (₺) — Turkey' }
};

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style') {
      node.style.cssText = v;
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v !== undefined && v !== null) {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

function fmtMoney(amount, code) {
  const cfg = CURRENCIES[code] || CURRENCIES.USD;
  const val = Number.isFinite(amount) ? amount : 0;
  return `${cfg.symbol}${val.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals
  })}`;
}

export function mount(root) {
  const state = {
    currency: 'USD',
    nights: 5,
    hotelNightly: 180,
    hotelResortFee: 35,
    hotelParking: 25,
    hotelTaxPct: 14,
    airbnbNightly: 155,
    airbnbCleaning: 95,
    airbnbServicePct: 14.2,
    airbnbTaxPct: 12
  };

  const inputCss =
    'width:100%;padding:9px 11px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
  const labelCss = 'font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;font-weight:600;';
  const btnCss =
    'padding:9px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;cursor:pointer;font-weight:600;';
  const cardCss =
    'border:1px solid var(--border-outer);border-radius:12px;padding:16px;background:var(--surface,var(--bg));margin-bottom:16px;';

  const progressWrap = el('div', { style: 'display:none;margin-top:10px;' });
  const progressBarOuter = el('div', {
    style: 'width:100%;height:10px;background:var(--border-outer);border-radius:999px;overflow:hidden;'
  });
  const progressBarInner = el('div', {
    style: 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.15s ease;'
  });
  const progressText = el('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:4px;' }, '0%');
  progressBarOuter.appendChild(progressBarInner);
  progressWrap.appendChild(progressBarOuter);
  progressWrap.appendChild(progressText);

  function compute() {
    const n = Math.max(1, state.nights);
    const hotelBase = state.hotelNightly * n;
    const hotelResort = state.hotelResortFee * n;
    const hotelPark = state.hotelParking * n;
    const hotelTax = (hotelBase + hotelResort) * (state.hotelTaxPct / 100);
    const hotelTotal = hotelBase + hotelResort + hotelPark + hotelTax;

    const airbnbBase = state.airbnbNightly * n;
    const airbnbService = (airbnbBase + state.airbnbCleaning) * (state.airbnbServicePct / 100);
    const airbnbTax = (airbnbBase + state.airbnbCleaning) * (state.airbnbTaxPct / 100);
    const airbnbTotal = airbnbBase + state.airbnbCleaning + airbnbService + airbnbTax;

    return {
      n,
      hotelBase,
      hotelResort,
      hotelPark,
      hotelTax,
      hotelTotal,
      hotelPerNight: hotelTotal / n,
      airbnbBase,
      airbnbCleaning: state.airbnbCleaning,
      airbnbService,
      airbnbTax,
      airbnbTotal,
      airbnbPerNight: airbnbTotal / n,
      diff: Math.abs(hotelTotal - airbnbTotal),
      winner: hotelTotal <= airbnbTotal ? 'Hotel' : 'Airbnb / Rental'
    };
  }

  function exportCSV() {
    progressWrap.style.display = 'block';
    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + 25);
      progressBarInner.style.width = `${pct}%`;
      progressText.textContent = `Generating comparison CSV... ${pct}%`;
      if (pct < 100) {
        setTimeout(step, 55);
      } else {
        setTimeout(() => {
          const r = compute();
          const rows = [
            ['Nights', r.n],
            ['Currency', state.currency],
            ['Cheaper Option', `${r.winner} (saves ${fmtMoney(r.diff, state.currency)})`],
            [],
            ['Cost Item', 'Hotel', 'Airbnb / Rental'],
            ['Base Nightly Total', r.hotelBase.toFixed(2), r.airbnbBase.toFixed(2)],
            ['Resort / Cleaning Fee', r.hotelResort.toFixed(2), r.airbnbCleaning.toFixed(2)],
            ['Parking / Service Fee', r.hotelPark.toFixed(2), r.airbnbService.toFixed(2)],
            ['Taxes', r.hotelTax.toFixed(2), r.airbnbTax.toFixed(2)],
            ['True Total', r.hotelTotal.toFixed(2), r.airbnbTotal.toFixed(2)],
            ['True Per-Night', r.hotelPerNight.toFixed(2), r.airbnbPerNight.toFixed(2)]
          ];
          const csv = rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = el('a', { href: url, download: `hotel-vs-airbnb-${r.n}nights.csv` });
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          progressWrap.style.display = 'none';
          progressBarInner.style.width = '0%';
        }, 120);
      }
    };
    step();
  }

  const resultsWrap = el('div');

  function renderResults() {
    const r = compute();
    resultsWrap.replaceChildren(
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:12px;' }, [
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Hotel True Total'),
          el('div', { style: 'font-size:1.25rem;font-weight:700;' }, fmtMoney(r.hotelTotal, state.currency)),
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, `${fmtMoney(r.hotelPerNight, state.currency)} / night`)
        ]),
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Airbnb True Total'),
          el('div', { style: 'font-size:1.25rem;font-weight:700;' }, fmtMoney(r.airbnbTotal, state.currency)),
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, `${fmtMoney(r.airbnbPerNight, state.currency)} / night`)
        ]),
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Best Value'),
          el('div', { style: 'font-size:1.2rem;font-weight:700;color:#10b981;' }, r.winner),
          el('div', { style: 'font-size:0.78rem;color:#10b981;' }, `Saves ${fmtMoney(r.diff, state.currency)}`)
        ])
      ])
    );
  }

  function numInput(key) {
    return el('input', {
      type: 'number',
      min: '0',
      step: 'any',
      value: String(state[key]),
      style: inputCss,
      onInput: (e) => {
        state[key] = Math.max(0, Number(e.target.value) || 0);
        renderResults();
      }
    });
  }

  const currSelect = el('select', {
    style: inputCss,
    onChange: (e) => {
      state.currency = e.target.value;
      renderResults();
    }
  }, Object.entries(CURRENCIES).map(([code, cfg]) =>
    el('option', { value: code, selected: code === state.currency ? 'selected' : null }, cfg.label)
  ));

  root.replaceChildren(
    el('div', {}, [
      el('div', { style: cardCss }, [
        el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '1. Stay Length & Global Currency'),
        el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;' }, [
          el('div', {}, [el('label', { style: labelCss }, 'Currency (16 Global)'), currSelect]),
          el('div', {}, [el('label', { style: labelCss }, 'Number of Nights'), numInput('nights')])
        ])
      ]),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;' }, [
        el('div', { style: cardCss }, [
          el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '2. Hotel Costs'),
          el('div', { style: 'display:grid;gap:10px;' }, [
            el('div', {}, [el('label', { style: labelCss }, 'Nightly Rate'), numInput('hotelNightly')]),
            el('div', {}, [el('label', { style: labelCss }, 'Resort / Amenity Fee (per night)'), numInput('hotelResortFee')]),
            el('div', {}, [el('label', { style: labelCss }, 'Parking (per night)'), numInput('hotelParking')]),
            el('div', {}, [el('label', { style: labelCss }, 'Hotel & Occupancy Tax (%)'), numInput('hotelTaxPct')])
          ])
        ]),
        el('div', { style: cardCss }, [
          el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '3. Airbnb / Vacation Rental Costs'),
          el('div', { style: 'display:grid;gap:10px;' }, [
            el('div', {}, [el('label', { style: labelCss }, 'Nightly Rate'), numInput('airbnbNightly')]),
            el('div', {}, [el('label', { style: labelCss }, 'Cleaning Fee (one-time)'), numInput('airbnbCleaning')]),
            el('div', {}, [el('label', { style: labelCss }, 'Service Fee (%)'), numInput('airbnbServicePct')]),
            el('div', {}, [el('label', { style: labelCss }, 'Occupancy Tax (%)'), numInput('airbnbTaxPct')])
          ])
        ])
      ]),
      el('div', { style: cardCss }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;' }, [
          el('h3', { style: 'margin:0;font-size:1.05rem;' }, '4. True Cost Comparison'),
          el('button', { type: 'button', style: btnCss, onClick: exportCSV }, 'Export CSV Report')
        ]),
        progressWrap,
        resultsWrap
      ])
    ])
  );

  renderResults();
}
