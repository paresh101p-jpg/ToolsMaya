/*
 * Recipe Nutrition & Macro Per-Serving Calculator — 100% client-side.
 * Calculate total and per-serving calories, protein, carbs, and fat for any recipe
 * using built-in common ingredients or custom entries, with CSV export & live % progress.
 * Nothing is uploaded, no sign-up, no ads.
 */

const PRESETS = [
  { name: 'Chicken Breast (100g)', kcal: 165, p: 31, c: 0, f: 3.6 },
  { name: 'White Rice Cooked (100g)', kcal: 130, p: 2.7, c: 28, f: 0.3 },
  { name: 'Olive Oil (1 tbsp / 14g)', kcal: 119, p: 0, c: 0, f: 13.5 },
  { name: 'Whole Egg (1 large / 50g)', kcal: 72, p: 6.3, c: 0.4, f: 4.8 },
  { name: 'Rolled Oats (100g)', kcal: 389, p: 16.9, c: 66.3, f: 6.9 },
  { name: 'All-Purpose Flour (100g)', kcal: 364, p: 10.3, c: 76.3, f: 1 },
  { name: 'Whole Milk (100ml)', kcal: 61, p: 3.2, c: 4.8, f: 3.3 },
  { name: 'Paneer / Cottage Cheese (100g)', kcal: 265, p: 18.3, c: 1.2, f: 20.8 }
];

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

export function mount(root) {
  const state = {
    servings: 4,
    items: [
      { id: 1, name: 'Chicken Breast (100g)', qty: 3, kcal: 165, p: 31, c: 0, f: 3.6 },
      { id: 2, name: 'White Rice Cooked (100g)', qty: 4, kcal: 130, p: 2.7, c: 28, f: 0.3 },
      { id: 3, name: 'Olive Oil (1 tbsp / 14g)', qty: 2, kcal: 119, p: 0, c: 0, f: 13.5 }
    ],
    nextId: 4
  };

  const inputCss =
    'width:100%;padding:9px 11px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
  const labelCss = 'font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;font-weight:600;';
  const primaryBtnCss =
    'padding:9px 16px;border:none;border-radius:8px;background:var(--accent,#6366f1);color:#fff;font-size:0.88rem;cursor:pointer;font-weight:600;';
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

  function totals() {
    let kcal = 0, p = 0, c = 0, f = 0;
    for (const it of state.items) {
      kcal += it.kcal * it.qty;
      p += it.p * it.qty;
      c += it.c * it.qty;
      f += it.f * it.qty;
    }
    const s = Math.max(1, state.servings);
    return {
      total: { kcal, p, c, f },
      perServing: { kcal: kcal / s, p: p / s, c: c / s, f: f / s }
    };
  }

  function exportCSV() {
    progressWrap.style.display = 'block';
    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + 25);
      progressBarInner.style.width = `${pct}%`;
      progressText.textContent = `Generating nutrition CSV... ${pct}%`;
      if (pct < 100) {
        setTimeout(step, 55);
      } else {
        setTimeout(() => {
          const t = totals();
          const rows = [
            ['Servings', state.servings],
            ['Calories / Serving', t.perServing.kcal.toFixed(1)],
            ['Protein / Serving (g)', t.perServing.p.toFixed(1)],
            ['Carbs / Serving (g)', t.perServing.c.toFixed(1)],
            ['Fat / Serving (g)', t.perServing.f.toFixed(1)],
            [],
            ['Ingredient', 'Qty', 'Total kcal', 'Protein (g)', 'Carbs (g)', 'Fat (g)'],
            ...state.items.map((i) => [
              i.name,
              i.qty,
              (i.kcal * i.qty).toFixed(1),
              (i.p * i.qty).toFixed(1),
              (i.c * i.qty).toFixed(1),
              (i.f * i.qty).toFixed(1)
            ])
          ];
          const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = el('a', { href: url, download: `recipe-nutrition-${state.servings}-servings.csv` });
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

  const contentWrap = el('div');

  function render() {
    contentWrap.replaceChildren();
    const t = totals();

    const servIn = el('input', {
      type: 'number',
      min: '1',
      step: '1',
      value: String(state.servings),
      style: inputCss,
      onInput: (e) => {
        state.servings = Math.max(1, Number(e.target.value) || 1);
        render();
      }
    });

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '1. Per-Serving Nutrition Summary'),
      el('div', { style: 'max-width:220px;margin-bottom:12px;' }, [
        el('label', { style: labelCss }, 'Total Servings'),
        servIn
      ]),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;' }, [
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Calories / Serving'),
          el('div', { style: 'font-size:1.25rem;font-weight:700;' }, `${Math.round(t.perServing.kcal)} kcal`)
        ]),
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Protein'),
          el('div', { style: 'font-size:1.25rem;font-weight:700;color:#10b981;' }, `${t.perServing.p.toFixed(1)} g`)
        ]),
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Carbs'),
          el('div', { style: 'font-size:1.25rem;font-weight:700;color:#38bdf8;' }, `${t.perServing.c.toFixed(1)} g`)
        ]),
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Fat'),
          el('div', { style: 'font-size:1.25rem;font-weight:700;color:#f59e0b;' }, `${t.perServing.f.toFixed(1)} g`)
        ])
      ])
    ]));

    // 2. Quick Add Preset
    const presetSel = el('select', { style: inputCss }, PRESETS.map((p, idx) => el('option', { value: String(idx) }, p.name)));
    const presetQty = el('input', { type: 'number', min: '0.25', step: 'any', value: '1', style: inputCss });
    const addPresetBtn = el('button', {
      type: 'button',
      style: `${primaryBtnCss}margin-top:12px;`,
      onClick: () => {
        const p = PRESETS[Number(presetSel.value) || 0];
        const qty = Math.max(0.1, Number(presetQty.value) || 1);
        state.items.push({ id: state.nextId++, name: p.name, qty, kcal: p.kcal, p: p.p, c: p.c, f: p.f });
        render();
      }
    }, '+ Add Ingredient');

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '2. Add Ingredient'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;' }, [
        el('div', {}, [el('label', { style: labelCss }, 'Ingredient Preset'), presetSel]),
        el('div', {}, [el('label', { style: labelCss }, 'Quantity (Units)'), presetQty])
      ]),
      addPresetBtn
    ]));

    // 3. Ingredients Table
    const tbl = el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.86rem;min-width:500px;' }, [
      el('thead', {}, [
        el('tr', { style: 'border-bottom:1px solid var(--border-outer);text-align:left;color:var(--muted);' }, [
          el('th', { style: 'padding:8px;' }, 'Ingredient'),
          el('th', { style: 'padding:8px;' }, 'Qty'),
          el('th', { style: 'padding:8px;' }, 'Calories'),
          el('th', { style: 'padding:8px;' }, 'P / C / F (g)'),
          el('th', { style: 'padding:8px;' }, 'Action')
        ])
      ]),
      el('tbody', {},
        state.items.map((i) =>
          el('tr', { style: 'border-bottom:1px solid var(--border-outer);' }, [
            el('td', { style: 'padding:8px;font-weight:600;' }, i.name),
            el('td', { style: 'padding:8px;' }, String(i.qty)),
            el('td', { style: 'padding:8px;' }, `${Math.round(i.kcal * i.qty)} kcal`),
            el('td', { style: 'padding:8px;color:var(--muted);' }, `${(i.p * i.qty).toFixed(1)} / ${(i.c * i.qty).toFixed(1)} / ${(i.f * i.qty).toFixed(1)}`),
            el('td', { style: 'padding:8px;' }, [
              el('button', {
                type: 'button',
                style: 'padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:transparent;color:#ef4444;cursor:pointer;font-size:0.8rem;',
                onClick: () => {
                  state.items = state.items.filter((x) => x.id !== i.id);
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
        el('h3', { style: 'margin:0;font-size:1.05rem;' }, `3. Recipe Ingredients (${state.items.length})`),
        el('button', { type: 'button', style: btnCss, onClick: exportCSV }, 'Export CSV')
      ]),
      progressWrap,
      el('div', { style: 'overflow-x:auto;' }, [tbl])
    ]));
  }

  root.replaceChildren(contentWrap);
  render();
}
