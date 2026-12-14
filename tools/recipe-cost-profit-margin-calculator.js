/*
 * Recipe Cost & Profit Margin Calculator — 100% client-side.
 * Calculate ingredient costs, waste/yield, batch overhead, cost per serving,
 * food cost %, and suggested selling price for any recipe in 15+ global currencies.
 * Nothing is uploaded, no sign-up, no ads.
 */

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) — US Dollar' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) — Euro' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) — British Pound' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) — Indian Rupee' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$) — Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$) — Australian Dollar' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) — Japanese Yen' },
  { code: 'AED', symbol: 'AED ', label: 'AED — UAE Dirham' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$) — Singapore Dollar' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF — Swiss Franc' },
  { code: 'CNY', symbol: '¥', label: 'CNY (¥) — Chinese Yuan' },
  { code: 'SAR', symbol: 'SAR ', label: 'SAR — Saudi Riyal' },
  { code: 'BRL', symbol: 'R$', label: 'BRL (R$) — Brazilian Real' },
  { code: 'IDR', symbol: 'Rp', label: 'IDR (Rp) — Indonesian Rupiah' },
  { code: 'TRY', symbol: '₺', label: 'TRY (₺) — Turkish Lira' }
];

const UNIT_FACTORS = {
  g: { group: 'mass', toBase: 1 },
  kg: { group: 'mass', toBase: 1000 },
  oz: { group: 'mass', toBase: 28.3495 },
  lb: { group: 'mass', toBase: 453.592 },
  ml: { group: 'vol', toBase: 1 },
  L: { group: 'vol', toBase: 1000 },
  pcs: { group: 'count', toBase: 1 }
};

const UNITS = Object.keys(UNIT_FACTORS);

const SAMPLE_RECIPES = {
  cookies: {
    name: 'Artisan Chocolate Chip Cookies (12 pcs)',
    servings: 12,
    packagingCost: 1.8,
    overheadCost: 2.5,
    targetMargin: 65,
    items: [
      { id: 1, name: 'All-Purpose Flour', pkgCost: 4.5, pkgSize: 2000, pkgUnit: 'g', usedQty: 360, usedUnit: 'g', wastePct: 2 },
      { id: 2, name: 'Unsalted Butter', pkgCost: 5.2, pkgSize: 454, pkgUnit: 'g', usedQty: 225, usedUnit: 'g', wastePct: 0 },
      { id: 3, name: 'Dark Chocolate Chips', pkgCost: 6.5, pkgSize: 340, pkgUnit: 'g', usedQty: 250, usedUnit: 'g', wastePct: 0 },
      { id: 4, name: 'Brown Sugar', pkgCost: 3.2, pkgSize: 907, pkgUnit: 'g', usedQty: 200, usedUnit: 'g', wastePct: 0 },
      { id: 5, name: 'Large Eggs', pkgCost: 4.2, pkgSize: 12, pkgUnit: 'pcs', usedQty: 2, usedUnit: 'pcs', wastePct: 0 }
    ]
  },
  bowl: {
    name: 'Grilled Chicken & Rice Meal Prep (4 bowls)',
    servings: 4,
    packagingCost: 2.4,
    overheadCost: 1.5,
    targetMargin: 60,
    items: [
      { id: 1, name: 'Chicken Breast', pkgCost: 9.8, pkgSize: 1000, pkgUnit: 'g', usedQty: 600, usedUnit: 'g', wastePct: 10 },
      { id: 2, name: 'Basmati Rice', pkgCost: 6.0, pkgSize: 2000, pkgUnit: 'g', usedQty: 320, usedUnit: 'g', wastePct: 0 },
      { id: 3, name: 'Olive Oil', pkgCost: 12.0, pkgSize: 1000, pkgUnit: 'ml', usedQty: 45, usedUnit: 'ml', wastePct: 0 },
      { id: 4, name: 'Mixed Bell Peppers', pkgCost: 4.0, pkgSize: 500, pkgUnit: 'g', usedQty: 250, usedUnit: 'g', wastePct: 12 }
    ]
  }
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

function calcItemCost(item) {
  const pkgInfo = UNIT_FACTORS[item.pkgUnit] || UNIT_FACTORS.g;
  const usedInfo = UNIT_FACTORS[item.usedUnit] || UNIT_FACTORS.g;
  const pkgSize = Math.max(0.0001, Number(item.pkgSize) || 1);
  const pkgCost = Math.max(0, Number(item.pkgCost) || 0);
  const usedQty = Math.max(0, Number(item.usedQty) || 0);
  const wastePct = Math.min(95, Math.max(0, Number(item.wastePct) || 0));

  let ratio = usedQty / pkgSize;
  if (pkgInfo.group === usedInfo.group) {
    ratio = (usedQty * usedInfo.toBase) / (pkgSize * pkgInfo.toBase);
  }
  const effectiveRatio = ratio / (1 - wastePct / 100);
  return pkgCost * effectiveRatio;
}

function fmtMoney(val, symbol) {
  const num = Number.isFinite(val) ? val : 0;
  return `${symbol}${num.toFixed(2)}`;
}

export function mount(root) {
  let nextId = 10;
  const state = {
    currency: 'USD',
    recipeName: SAMPLE_RECIPES.cookies.name,
    servings: SAMPLE_RECIPES.cookies.servings,
    packagingCost: SAMPLE_RECIPES.cookies.packagingCost,
    overheadCost: SAMPLE_RECIPES.cookies.overheadCost,
    targetMargin: SAMPLE_RECIPES.cookies.targetMargin,
    items: SAMPLE_RECIPES.cookies.items.map((x) => ({ ...x })),
    progress: 0,
    statusText: ''
  };

  function getSymbol() {
    return (CURRENCIES.find((c) => c.code === state.currency) || CURRENCIES[0]).symbol;
  }

  function computeTotals() {
    const ingredientTotal = state.items.reduce((sum, item) => sum + calcItemCost(item), 0);
    const servings = Math.max(1, Number(state.servings) || 1);
    const packaging = Math.max(0, Number(state.packagingCost) || 0);
    const overhead = Math.max(0, Number(state.overheadCost) || 0);
    const totalBatchCost = ingredientTotal + packaging + overhead;
    const costPerServing = totalBatchCost / servings;
    const margin = Math.min(95, Math.max(0, Number(state.targetMargin) || 0));
    const suggestedPrice = margin >= 95 ? costPerServing * 20 : costPerServing / (1 - margin / 100);
    const profitPerServing = suggestedPrice - costPerServing;
    const foodCostPct = suggestedPrice > 0 ? ((ingredientTotal / servings) / suggestedPrice) * 100 : 0;
    return {
      ingredientTotal,
      totalBatchCost,
      costPerServing,
      suggestedPrice,
      profitPerServing,
      foodCostPct,
      batchRevenue: suggestedPrice * servings,
      batchProfit: profitPerServing * servings
    };
  }

  function exportCsv() {
    state.progress = 20;
    state.statusText = 'Preparing recipe cost sheet...';
    render();

    setTimeout(() => {
      state.progress = 65;
      state.statusText = 'Formatting CSV rows...';
      render();

      const sym = getSymbol();
      const totals = computeTotals();
      const lines = [
        ['Recipe', state.recipeName, 'Currency', state.currency, 'Servings', state.servings].join(','),
        [],
        ['Ingredient', 'Package Cost', 'Package Size', 'Package Unit', 'Used Qty', 'Used Unit', 'Waste %', 'Ingredient Cost'].join(',')
      ];
      for (const item of state.items) {
        lines.push([
          `"${String(item.name || '').replace(/"/g, '""')}"`,
          item.pkgCost,
          item.pkgSize,
          item.pkgUnit,
          item.usedQty,
          item.usedUnit,
          item.wastePct,
          calcItemCost(item).toFixed(2)
        ].join(','));
      }
      lines.push([]);
      lines.push(['Total Ingredient Cost', fmtMoney(totals.ingredientTotal, sym)].join(','));
      lines.push(['Packaging Cost', fmtMoney(state.packagingCost, sym)].join(','));
      lines.push(['Labor / Overhead Cost', fmtMoney(state.overheadCost, sym)].join(','));
      lines.push(['Total Batch Cost', fmtMoney(totals.totalBatchCost, sym)].join(','));
      lines.push(['Cost Per Serving', fmtMoney(totals.costPerServing, sym)].join(','));
      lines.push(['Target Profit Margin %', `${state.targetMargin}%`].join(','));
      lines.push(['Suggested Selling Price / Serving', fmtMoney(totals.suggestedPrice, sym)].join(','));
      lines.push(['Gross Profit / Serving', fmtMoney(totals.profitPerServing, sym)].join(','));
      lines.push(['Food Cost %', `${totals.foodCostPct.toFixed(1)}%`].join(','));

      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(state.recipeName || 'recipe-cost').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      state.progress = 100;
      state.statusText = 'CSV downloaded!';
      render();
    }, 180);
  }

  function render() {
    root.textContent = '';
    const sym = getSymbol();
    const totals = computeTotals();

    const headerControls = el('div', {
      style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:16px;'
    }, [
      el('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;' }, [
        'Recipe Name',
        el('input', {
          type: 'text',
          value: state.recipeName,
          class: 'tm-input',
          style: 'padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;',
          onInput: (e) => { state.recipeName = e.target.value; }
        })
      ]),
      el('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;' }, [
        'Currency',
        el('select', {
          style: 'padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;background:#fff;',
          onChange: (e) => { state.currency = e.target.value; render(); }
        }, CURRENCIES.map((c) => {
          const opt = el('option', { value: c.code }, c.label);
          if (c.code === state.currency) opt.selected = true;
          return opt;
        }))
      ]),
      el('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;' }, [
        'Servings / Yield',
        el('input', {
          type: 'number',
          min: '1',
          value: state.servings,
          style: 'padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;',
          onInput: (e) => { state.servings = Math.max(1, Number(e.target.value) || 1); renderSummary(); }
        })
      ]),
      el('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;' }, [
        `Target Profit Margin (${state.targetMargin}%)`,
        el('input', {
          type: 'number',
          min: '0',
          max: '95',
          value: state.targetMargin,
          style: 'padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;',
          onInput: (e) => { state.targetMargin = Math.min(95, Math.max(0, Number(e.target.value) || 0)); renderSummary(); }
        })
      ])
    ]);

    const presetBar = el('div', {
      style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:16px;'
    }, [
      el('span', { style: 'font-size:13px;font-weight:600;color:#475569;' }, 'Presets:'),
      el('button', {
        type: 'button',
        style: 'padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;font-size:13px;',
        onClick: () => {
          const p = SAMPLE_RECIPES.cookies;
          state.recipeName = p.name;
          state.servings = p.servings;
          state.packagingCost = p.packagingCost;
          state.overheadCost = p.overheadCost;
          state.targetMargin = p.targetMargin;
          state.items = p.items.map((x) => ({ ...x }));
          render();
        }
      }, 'Cookies (12 pcs)'),
      el('button', {
        type: 'button',
        style: 'padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;font-size:13px;',
        onClick: () => {
          const p = SAMPLE_RECIPES.bowl;
          state.recipeName = p.name;
          state.servings = p.servings;
          state.packagingCost = p.packagingCost;
          state.overheadCost = p.overheadCost;
          state.targetMargin = p.targetMargin;
          state.items = p.items.map((x) => ({ ...x }));
          render();
        }
      }, 'Meal Prep Bowl (4x)'),
      el('button', {
        type: 'button',
        style: 'padding:6px 12px;border-radius:8px;border:1px solid #2563eb;background:#2563eb;color:#fff;cursor:pointer;font-size:13px;font-weight:600;margin-left:auto;',
        onClick: () => {
          state.items.push({
            id: nextId++,
            name: 'New Ingredient',
            pkgCost: 5.0,
            pkgSize: 1000,
            pkgUnit: 'g',
            usedQty: 100,
            usedUnit: 'g',
            wastePct: 0
          });
          render();
        }
      }, '+ Add Ingredient')
    ]);

    const tableRows = state.items.map((item, idx) => {
      const costCell = el('td', { style: 'padding:8px;font-weight:700;white-space:nowrap;' }, fmtMoney(calcItemCost(item), sym));
      return el('tr', { style: 'border-bottom:1px solid #e2e8f0;' }, [
        el('td', { style: 'padding:6px;' }, [
          el('input', {
            type: 'text',
            value: item.name,
            style: 'width:150px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;',
            onInput: (e) => { item.name = e.target.value; }
          })
        ]),
        el('td', { style: 'padding:6px;' }, [
          el('input', {
            type: 'number',
            step: '0.01',
            min: '0',
            value: item.pkgCost,
            style: 'width:80px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;',
            onInput: (e) => { item.pkgCost = Number(e.target.value) || 0; costCell.textContent = fmtMoney(calcItemCost(item), sym); renderSummary(); }
          })
        ]),
        el('td', { style: 'padding:6px;white-space:nowrap;' }, [
          el('input', {
            type: 'number',
            step: '0.1',
            min: '0.1',
            value: item.pkgSize,
            style: 'width:72px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;margin-right:4px;',
            onInput: (e) => { item.pkgSize = Number(e.target.value) || 0.1; costCell.textContent = fmtMoney(calcItemCost(item), sym); renderSummary(); }
          }),
          el('select', {
            style: 'padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;background:#fff;',
            onChange: (e) => { item.pkgUnit = e.target.value; costCell.textContent = fmtMoney(calcItemCost(item), sym); renderSummary(); }
          }, UNITS.map((u) => {
            const o = el('option', { value: u }, u);
            if (u === item.pkgUnit) o.selected = true;
            return o;
          }))
        ]),
        el('td', { style: 'padding:6px;white-space:nowrap;' }, [
          el('input', {
            type: 'number',
            step: '0.1',
            min: '0',
            value: item.usedQty,
            style: 'width:72px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;margin-right:4px;',
            onInput: (e) => { item.usedQty = Number(e.target.value) || 0; costCell.textContent = fmtMoney(calcItemCost(item), sym); renderSummary(); }
          }),
          el('select', {
            style: 'padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;background:#fff;',
            onChange: (e) => { item.usedUnit = e.target.value; costCell.textContent = fmtMoney(calcItemCost(item), sym); renderSummary(); }
          }, UNITS.map((u) => {
            const o = el('option', { value: u }, u);
            if (u === item.usedUnit) o.selected = true;
            return o;
          }))
        ]),
        el('td', { style: 'padding:6px;' }, [
          el('input', {
            type: 'number',
            min: '0',
            max: '95',
            value: item.wastePct,
            style: 'width:62px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;',
            onInput: (e) => { item.wastePct = Number(e.target.value) || 0; costCell.textContent = fmtMoney(calcItemCost(item), sym); renderSummary(); }
          })
        ]),
        costCell,
        el('td', { style: 'padding:6px;' }, [
          el('button', {
            type: 'button',
            title: 'Remove ingredient',
            style: 'padding:4px 8px;border:1px solid #fca5a5;background:#fef2f2;color:#dc2626;border-radius:6px;cursor:pointer;font-size:12px;',
            onClick: () => { state.items.splice(idx, 1); render(); }
          }, '✕')
        ])
      ]);
    });

    const tableWrap = el('div', { style: 'overflow-x:auto;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:16px;' }, [
      el('table', { style: 'width:100%;border-collapse:collapse;font-size:13px;text-align:left;' }, [
        el('thead', { style: 'background:#f8fafc;border-bottom:1px solid #e2e8f0;' }, [
          el('tr', {}, [
            el('th', { style: 'padding:10px 8px;' }, 'Ingredient'),
            el('th', { style: 'padding:10px 8px;' }, `Pkg Cost (${sym.trim()})`),
            el('th', { style: 'padding:10px 8px;' }, 'Pkg Size'),
            el('th', { style: 'padding:10px 8px;' }, 'Used Qty'),
            el('th', { style: 'padding:10px 8px;' }, 'Waste %'),
            el('th', { style: 'padding:10px 8px;' }, 'Cost'),
            el('th', { style: 'padding:10px 8px;' }, '')
          ])
        ]),
        el('tbody', {}, tableRows)
      ])
    ]);

    const extraCosts = el('div', {
      style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px;'
    }, [
      el('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;' }, [
        `Packaging Cost / Batch (${sym.trim()})`,
        el('input', {
          type: 'number',
          step: '0.01',
          min: '0',
          value: state.packagingCost,
          style: 'padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;',
          onInput: (e) => { state.packagingCost = Math.max(0, Number(e.target.value) || 0); renderSummary(); }
        })
      ]),
      el('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;' }, [
        `Labor & Overhead / Batch (${sym.trim()})`,
        el('input', {
          type: 'number',
          step: '0.01',
          min: '0',
          value: state.overheadCost,
          style: 'padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;',
          onInput: (e) => { state.overheadCost = Math.max(0, Number(e.target.value) || 0); renderSummary(); }
        })
      ])
    ]);

    const summaryBox = el('div', { id: 'rcp-summary-box' });

    function renderSummary() {
      const t = computeTotals();
      summaryBox.textContent = '';
      const foodColor = t.foodCostPct <= 30 ? '#16a34a' : t.foodCostPct <= 38 ? '#d97706' : '#dc2626';
      summaryBox.appendChild(el('div', {
        style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:16px;'
      }, [
        el('div', { style: 'padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;' }, [
          el('div', { style: 'font-size:12px;color:#64748b;' }, 'Total Batch Cost'),
          el('div', { style: 'font-size:20px;font-weight:700;color:#0f172a;' }, fmtMoney(t.totalBatchCost, sym))
        ]),
        el('div', { style: 'padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;' }, [
          el('div', { style: 'font-size:12px;color:#64748b;' }, 'Cost Per Serving'),
          el('div', { style: 'font-size:20px;font-weight:700;color:#0f172a;' }, fmtMoney(t.costPerServing, sym))
        ]),
        el('div', { style: 'padding:14px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;' }, [
          el('div', { style: 'font-size:12px;color:#1d4ed8;' }, 'Suggested Selling Price'),
          el('div', { style: 'font-size:20px;font-weight:700;color:#1e40af;' }, fmtMoney(t.suggestedPrice, sym))
        ]),
        el('div', { style: 'padding:14px;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;' }, [
          el('div', { style: 'font-size:12px;color:#15803d;' }, 'Gross Profit / Serving'),
          el('div', { style: 'font-size:20px;font-weight:700;color:#166534;' }, fmtMoney(t.profitPerServing, sym))
        ]),
        el('div', { style: 'padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;' }, [
          el('div', { style: 'font-size:12px;color:#64748b;' }, 'Food Cost %'),
          el('div', { style: `font-size:20px;font-weight:700;color:${foodColor};` }, `${t.foodCostPct.toFixed(1)}%`)
        ])
      ]));
    }

    renderSummary();

    const actionBar = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;' }, [
      el('button', {
        type: 'button',
        style: 'padding:10px 16px;border-radius:8px;border:none;background:#0f172a;color:#fff;cursor:pointer;font-size:14px;font-weight:600;',
        onClick: exportCsv
      }, 'Export Cost Sheet (CSV)'),
      state.progress > 0 ? el('div', { style: 'flex:1;min-width:180px;' }, [
        el('div', { style: 'font-size:12px;color:#475569;margin-bottom:4px;' }, `${state.statusText} (${state.progress}%)`),
        el('div', { style: 'height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;' }, [
          el('div', { style: `height:100%;width:${state.progress}%;background:#2563eb;transition:width 0.2s;` })
        ])
      ]) : null
    ]);

    root.appendChild(el('div', { style: 'font-family:system-ui,-apple-system,sans-serif;' }, [
      headerControls,
      presetBar,
      tableWrap,
      extraCosts,
      summaryBox,
      actionBar
    ]));
  }

  render();
}
