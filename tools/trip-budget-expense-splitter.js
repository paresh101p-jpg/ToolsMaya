/*
 * Trip Budget & Group Expense Splitter — 100% client-side.
 * Split group travel expenses across friends, calculate who owes whom
 * (minimum-transfer settlement algorithm), track trip budget vs actuals,
 * support 16 global currencies, and export CSV/JSON reports with live progress.
 * Nothing is uploaded, no sign-up, no ads, no innerHTML with untrusted input.
 */

const CURRENCIES = {
  USD: { symbol: '$', rateToUSD: 1, decimals: 2, label: 'USD ($) — United States' },
  EUR: { symbol: '€', rateToUSD: 1.08, decimals: 2, label: 'EUR (€) — Eurozone' },
  GBP: { symbol: '£', rateToUSD: 1.27, decimals: 2, label: 'GBP (£) — United Kingdom' },
  INR: { symbol: '₹', rateToUSD: 0.0118, decimals: 0, label: 'INR (₹) — India' },
  CAD: { symbol: 'C$', rateToUSD: 0.72, decimals: 2, label: 'CAD (C$) — Canada' },
  AUD: { symbol: 'A$', rateToUSD: 0.65, decimals: 2, label: 'AUD (A$) — Australia' },
  JPY: { symbol: '¥', rateToUSD: 0.0066, decimals: 0, label: 'JPY (¥) — Japan' },
  AED: { symbol: 'AED ', rateToUSD: 0.272, decimals: 2, label: 'AED — UAE' },
  SGD: { symbol: 'S$', rateToUSD: 0.74, decimals: 2, label: 'SGD (S$) — Singapore' },
  CHF: { symbol: 'CHF ', rateToUSD: 1.13, decimals: 2, label: 'CHF — Switzerland' },
  CNY: { symbol: '¥', rateToUSD: 0.138, decimals: 2, label: 'CNY (¥) — China' },
  SAR: { symbol: 'SAR ', rateToUSD: 0.266, decimals: 2, label: 'SAR — Saudi Arabia' },
  THB: { symbol: '฿', rateToUSD: 0.029, decimals: 0, label: 'THB (฿) — Thailand' },
  VND: { symbol: '₫', rateToUSD: 0.000039, decimals: 0, label: 'VND (₫) — Vietnam' },
  BRL: { symbol: 'R$', rateToUSD: 0.175, decimals: 2, label: 'BRL (R$) — Brazil' },
  TRY: { symbol: '₺', rateToUSD: 0.029, decimals: 2, label: 'TRY (₺) — Turkey' }
};

const CATEGORIES = [
  'Accommodation',
  'Flights & Transport',
  'Food & Dining',
  'Activities & Tours',
  'Shopping & Souvenirs',
  'Other'
];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style') {
      node.style.cssText = v;
    } else if (k === 'className') {
      node.className = v;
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

function fmtMoney(amount, currencyCode) {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const val = Number.isFinite(amount) ? amount : 0;
  return `${cfg.symbol}${val.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals
  })}`;
}

function convertCurrency(amount, fromCode, toCode) {
  if (fromCode === toCode) return amount;
  const from = CURRENCIES[fromCode] || CURRENCIES.USD;
  const to = CURRENCIES[toCode] || CURRENCIES.USD;
  const usd = amount * from.rateToUSD;
  return usd / to.rateToUSD;
}

function computeSettlements(members, expenses, baseCurrency) {
  const paid = {};
  const owed = {};
  members.forEach((m) => {
    paid[m] = 0;
    owed[m] = 0;
  });

  let totalBase = 0;
  const byCategory = {};
  CATEGORIES.forEach((c) => { byCategory[c] = 0; });

  expenses.forEach((exp) => {
    const amtBase = convertCurrency(exp.amount, exp.currency, baseCurrency);
    totalBase += amtBase;
    byCategory[exp.category] = (byCategory[exp.category] || 0) + amtBase;

    if (paid[exp.paidBy] !== undefined) {
      paid[exp.paidBy] += amtBase;
    }
    const splitList = exp.splitAmong.length > 0 ? exp.splitAmong : members;
    const share = amtBase / splitList.length;
    splitList.forEach((m) => {
      if (owed[m] !== undefined) owed[m] += share;
    });
  });

  const balances = members.map((m) => ({
    name: m,
    paid: paid[m],
    owed: owed[m],
    net: paid[m] - owed[m]
  }));

  // Greedy minimum-transfer settlement
  const debtors = balances
    .filter((b) => b.net < -0.005)
    .map((b) => ({ name: b.name, amt: -b.net }))
    .sort((a, b) => b.amt - a.amt);
  const creditors = balances
    .filter((b) => b.net > 0.005)
    .map((b) => ({ name: b.name, amt: b.net }))
    .sort((a, b) => b.amt - a.amt);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    if (pay > 0.005) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: pay
      });
    }
    debtors[i].amt -= pay;
    creditors[j].amt -= pay;
    if (debtors[i].amt < 0.005) i++;
    if (creditors[j].amt < 0.005) j++;
  }

  return { totalBase, byCategory, balances, transfers };
}

export function mount(root) {
  const state = {
    tripName: 'Tokyo & Kyoto Group Trip',
    baseCurrency: 'USD',
    budgetCap: 3000,
    members: ['Alex', 'Maya', 'Sam'],
    expenses: [
      { id: 1, title: 'Shinjuku Hotel (3 Nights)', amount: 540, currency: 'USD', paidBy: 'Alex', category: 'Accommodation', splitAmong: ['Alex', 'Maya', 'Sam'] },
      { id: 2, title: 'Sushi Dinner', amount: 18000, currency: 'JPY', paidBy: 'Maya', category: 'Food & Dining', splitAmong: ['Alex', 'Maya', 'Sam'] },
      { id: 3, title: 'Shinkansen Tickets', amount: 270, currency: 'USD', paidBy: 'Sam', category: 'Flights & Transport', splitAmong: ['Alex', 'Maya', 'Sam'] }
    ],
    nextId: 4
  };

  const inputCss =
    'width:100%;padding:9px 11px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
  const labelCss = 'font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;font-weight:600;';
  const btnCss =
    'padding:9px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;cursor:pointer;font-weight:600;';
  const primaryBtnCss =
    'padding:9px 16px;border:none;border-radius:8px;background:var(--accent,#6366f1);color:#fff;font-size:0.88rem;cursor:pointer;font-weight:600;';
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

  function runWithProgress(label, callback) {
    progressWrap.style.display = 'block';
    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + 25);
      progressBarInner.style.width = `${pct}%`;
      progressText.textContent = `${label} ${pct}%`;
      if (pct < 100) {
        setTimeout(step, 55);
      } else {
        setTimeout(() => {
          callback();
          progressWrap.style.display = 'none';
          progressBarInner.style.width = '0%';
        }, 120);
      }
    };
    step();
  }

  function exportCSV() {
    runWithProgress('Generating CSV report...', () => {
      const { totalBase, balances, transfers } = computeSettlements(state.members, state.expenses, state.baseCurrency);
      const rows = [
        ['Trip Name', state.tripName],
        ['Base Currency', state.baseCurrency],
        ['Total Spent', totalBase.toFixed(2)],
        ['Budget Cap', state.budgetCap.toFixed(2)],
        [],
        ['Expense Title', 'Category', 'Amount', 'Currency', 'Paid By', 'Split Among'],
        ...state.expenses.map((e) => [
          e.title,
          e.category,
          e.amount,
          e.currency,
          e.paidBy,
          e.splitAmong.join(' | ')
        ]),
        [],
        ['Member', 'Paid', 'Owed', 'Net Balance'],
        ...balances.map((b) => [b.name, b.paid.toFixed(2), b.owed.toFixed(2), b.net.toFixed(2)]),
        [],
        ['From', 'To', `Amount (${state.baseCurrency})`],
        ...transfers.map((t) => [t.from, t.to, t.amount.toFixed(2)])
      ];
      const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = el('a', { href: url, download: `${state.tripName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-expenses.csv` });
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  function exportJSON() {
    runWithProgress('Preparing JSON backup...', () => {
      const payload = {
        ...state,
        settlements: computeSettlements(state.members, state.expenses, state.baseCurrency)
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = el('a', { href: url, download: `${state.tripName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-backup.json` });
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  const contentWrap = el('div');

  function render() {
    contentWrap.replaceChildren();

    const { totalBase, byCategory, balances, transfers } = computeSettlements(
      state.members,
      state.expenses,
      state.baseCurrency
    );
    const remaining = state.budgetCap - totalBase;
    const pctUsed = state.budgetCap > 0 ? Math.min(100, Math.round((totalBase / state.budgetCap) * 100)) : 0;

    // 1. Trip Settings Card
    const tripInput = el('input', {
      type: 'text',
      value: state.tripName,
      style: inputCss,
      onInput: (e) => { state.tripName = e.target.value || 'My Trip'; }
    });

    const baseSelect = el(
      'select',
      {
        style: inputCss,
        onChange: (e) => {
          state.baseCurrency = e.target.value;
          render();
        }
      },
      Object.entries(CURRENCIES).map(([code, cfg]) =>
        el('option', { value: code, selected: code === state.baseCurrency ? 'selected' : null }, cfg.label)
      )
    );

    const budgetInput = el('input', {
      type: 'number',
      min: '0',
      step: 'any',
      value: String(state.budgetCap),
      style: inputCss,
      onInput: (e) => {
        state.budgetCap = Math.max(0, Number(e.target.value) || 0);
        renderSummaryOnly();
      }
    });

    const settingsGrid = el('div', {
      style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;'
    }, [
      el('div', {}, [el('label', { style: labelCss }, 'Trip Name'), tripInput]),
      el('div', {}, [el('label', { style: labelCss }, 'Base Currency (16 Global)'), baseSelect]),
      el('div', {}, [el('label', { style: labelCss }, `Total Budget (${state.baseCurrency})`), budgetInput])
    ]);

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '1. Trip Setup & Global Currency'),
      settingsGrid
    ]));

    // 2. Members Card
    const memberInput = el('input', {
      type: 'text',
      placeholder: 'Add traveler name (e.g. Priya)',
      style: `${inputCss}flex:1;min-width:160px;`
    });
    const addMemberBtn = el('button', {
      type: 'button',
      style: primaryBtnCss,
      onClick: () => {
        const name = memberInput.value.trim();
        if (name && !state.members.includes(name)) {
          state.members.push(name);
          render();
        }
      }
    }, '+ Add Traveler');

    const memberChips = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;' },
      state.members.map((m) =>
        el('span', {
          style: 'display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;border:1px solid var(--border-outer);font-size:0.85rem;'
        }, [
          m,
          state.members.length > 1
            ? el('button', {
                type: 'button',
                title: `Remove ${m}`,
                style: 'border:none;background:transparent;color:var(--muted);cursor:pointer;font-weight:700;padding:0 2px;',
                onClick: () => {
                  state.members = state.members.filter((x) => x !== m);
                  state.expenses.forEach((exp) => {
                    exp.splitAmong = exp.splitAmong.filter((x) => x !== m);
                  });
                  render();
                }
              }, '×')
            : null
        ])
      )
    );

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 10px 0;font-size:1.05rem;' }, '2. Travelers in Group'),
      el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [memberInput, addMemberBtn]),
      memberChips
    ]));

    // 3. Add Expense Card
    const expTitle = el('input', { type: 'text', placeholder: 'e.g. Airport Taxi', style: inputCss });
    const expAmount = el('input', { type: 'number', min: '0', step: 'any', placeholder: '0.00', style: inputCss });
    const expCurr = el('select', { style: inputCss },
      Object.entries(CURRENCIES).map(([code, cfg]) =>
        el('option', { value: code, selected: code === state.baseCurrency ? 'selected' : null }, `${code} (${cfg.symbol.trim()})`)
      )
    );
    const expPaidBy = el('select', { style: inputCss },
      state.members.map((m) => el('option', { value: m }, m))
    );
    const expCat = el('select', { style: inputCss },
      CATEGORIES.map((c) => el('option', { value: c }, c))
    );

    const addExpBtn = el('button', {
      type: 'button',
      style: `${primaryBtnCss}margin-top:12px;`,
      onClick: () => {
        const title = expTitle.value.trim() || 'Trip Expense';
        const amount = Number(expAmount.value);
        if (!Number.isFinite(amount) || amount <= 0) return;
        state.expenses.push({
          id: state.nextId++,
          title,
          amount,
          currency: expCurr.value,
          paidBy: expPaidBy.value,
          category: expCat.value,
          splitAmong: [...state.members]
        });
        render();
      }
    }, '+ Add Expense');

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '3. Log Group Expense'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;' }, [
        el('div', {}, [el('label', { style: labelCss }, 'Description'), expTitle]),
        el('div', {}, [el('label', { style: labelCss }, 'Amount'), expAmount]),
        el('div', {}, [el('label', { style: labelCss }, 'Currency'), expCurr]),
        el('div', {}, [el('label', { style: labelCss }, 'Paid By'), expPaidBy]),
        el('div', {}, [el('label', { style: labelCss }, 'Category'), expCat])
      ]),
      addExpBtn
    ]));

    // 4. Summary & Budget Progress
    const summaryContainer = el('div');
    function renderSummaryOnly() {
      const res = computeSettlements(state.members, state.expenses, state.baseCurrency);
      const rem = state.budgetCap - res.totalBase;
      const pct = state.budgetCap > 0 ? Math.min(100, Math.round((res.totalBase / state.budgetCap) * 100)) : 0;
      summaryContainer.replaceChildren(
        el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px;' }, [
          el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
            el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Total Group Spend'),
            el('div', { style: 'font-size:1.25rem;font-weight:700;' }, fmtMoney(res.totalBase, state.baseCurrency))
          ]),
          el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
            el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Per Person Avg'),
            el('div', { style: 'font-size:1.25rem;font-weight:700;' }, fmtMoney(res.totalBase / Math.max(1, state.members.length), state.baseCurrency))
          ]),
          el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
            el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, rem >= 0 ? 'Budget Remaining' : 'Over Budget'),
            el('div', { style: `font-size:1.25rem;font-weight:700;color:${rem >= 0 ? '#10b981' : '#ef4444'};` }, fmtMoney(Math.abs(rem), state.baseCurrency))
          ])
        ]),
        el('div', { style: 'font-size:0.82rem;color:var(--muted);margin-bottom:4px;' }, `Budget Used: ${pct}%`),
        el('div', { style: 'width:100%;height:10px;background:var(--border-outer);border-radius:999px;overflow:hidden;' }, [
          el('div', { style: `width:${pct}%;height:100%;background:${rem >= 0 ? '#10b981' : '#ef4444'};` })
        ])
      );
    }
    renderSummaryOnly();

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '4. Budget & Settlement Summary'),
      summaryContainer,
      el('h4', { style: 'margin:16px 0 8px 0;font-size:0.95rem;' }, 'Who Owes Whom (Minimum Transfers)'),
      transfers.length === 0
        ? el('p', { style: 'color:var(--muted);font-size:0.88rem;margin:0;' }, 'All settled up! No transfers needed.')
        : el('div', { style: 'display:flex;flex-direction:column;gap:8px;' },
            transfers.map((t) =>
              el('div', {
                style: 'display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid var(--border-outer);border-radius:8px;font-size:0.9rem;'
              }, [
                el('span', {}, [
                  el('strong', {}, t.from),
                  ' pays ',
                  el('strong', {}, t.to)
                ]),
                el('span', { style: 'font-weight:700;color:var(--accent,#6366f1);' }, fmtMoney(t.amount, state.baseCurrency))
              ])
            )
          )
    ]));

    // 5. Expenses Table (Mobile-safe overflow-x: auto)
    const table = el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.86rem;min-width:520px;' }, [
      el('thead', {}, [
        el('tr', { style: 'border-bottom:1px solid var(--border-outer);text-align:left;color:var(--muted);' }, [
          el('th', { style: 'padding:8px;' }, 'Expense'),
          el('th', { style: 'padding:8px;' }, 'Category'),
          el('th', { style: 'padding:8px;' }, 'Amount'),
          el('th', { style: 'padding:8px;' }, 'Paid By'),
          el('th', { style: 'padding:8px;' }, 'Action')
        ])
      ]),
      el('tbody', {},
        state.expenses.map((exp) =>
          el('tr', { style: 'border-bottom:1px solid var(--border-outer);' }, [
            el('td', { style: 'padding:8px;font-weight:600;' }, exp.title),
            el('td', { style: 'padding:8px;color:var(--muted);' }, exp.category),
            el('td', { style: 'padding:8px;' }, fmtMoney(exp.amount, exp.currency)),
            el('td', { style: 'padding:8px;' }, exp.paidBy),
            el('td', { style: 'padding:8px;' }, [
              el('button', {
                type: 'button',
                style: 'padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:transparent;color:#ef4444;cursor:pointer;font-size:0.8rem;',
                onClick: () => {
                  state.expenses = state.expenses.filter((x) => x.id !== exp.id);
                  render();
                }
              }, 'Delete')
            ])
          ])
        )
      )
    ]);

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;' }, [
        el('h3', { style: 'margin:0;font-size:1.05rem;' }, `5. Expense Log (${state.expenses.length})`),
        el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
          el('button', { type: 'button', style: btnCss, onClick: exportCSV }, 'Export CSV'),
          el('button', { type: 'button', style: btnCss, onClick: exportJSON }, 'Export JSON')
        ])
      ]),
      progressWrap,
      el('div', { style: 'overflow-x:auto;' }, [table])
    ]));
  }

  root.replaceChildren(contentWrap);
  render();
}
