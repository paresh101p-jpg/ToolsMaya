/*
 * Recipe Scaler & Kitchen Unit Converter — 100% client-side.
 * Scale any recipe up or down by servings or multiplier, convert between
 * cups, tbsp, tsp, ml, grams, oz, and lbs, and export a scaled shopping/prep CSV
 * with live % progress. Nothing is uploaded, no sign-up, no ads.
 */

const UNITS = [
  'cups', 'tbsp', 'tsp', 'ml', 'l', 'g', 'kg', 'oz', 'lb', 'pcs'
];

const TO_ML = {
  cups: 236.588,
  tbsp: 14.7868,
  tsp: 4.92892,
  ml: 1,
  l: 1000
};

const TO_G = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592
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

function fmtQty(val) {
  if (!Number.isFinite(val)) return '0';
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

export function mount(root) {
  const state = {
    originalServings: 4,
    targetServings: 10,
    ingredients: [
      { id: 1, name: 'All-Purpose Flour', qty: 2.5, unit: 'cups' },
      { id: 2, name: 'Sugar', qty: 150, unit: 'g' },
      { id: 3, name: 'Milk', qty: 300, unit: 'ml' },
      { id: 4, name: 'Baking Powder', qty: 2, unit: 'tsp' }
    ],
    nextId: 5,
    convVal: 1,
    convFrom: 'cups',
    convTo: 'ml'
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

  function exportCSV() {
    progressWrap.style.display = 'block';
    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + 25);
      progressBarInner.style.width = `${pct}%`;
      progressText.textContent = `Generating scaled recipe CSV... ${pct}%`;
      if (pct < 100) {
        setTimeout(step, 55);
      } else {
        setTimeout(() => {
          const mult = state.targetServings / Math.max(1, state.originalServings);
          const rows = [
            ['Original Servings', state.originalServings],
            ['Target Servings', state.targetServings],
            ['Multiplier', `${fmtQty(mult)}x`],
            [],
            ['Ingredient', 'Original Qty', 'Scaled Qty', 'Unit'],
            ...state.ingredients.map((i) => [i.name, fmtQty(i.qty), fmtQty(i.qty * mult), i.unit])
          ];
          const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = el('a', { href: url, download: `scaled-recipe-${state.targetServings}-servings.csv` });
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
    const mult = state.targetServings / Math.max(1, state.originalServings);

    // 1. Servings & Multiplier
    const origIn = el('input', {
      type: 'number',
      min: '1',
      step: 'any',
      value: String(state.originalServings),
      style: inputCss,
      onInput: (e) => {
        state.originalServings = Math.max(0.25, Number(e.target.value) || 1);
        renderTableOnly();
      }
    });
    const targIn = el('input', {
      type: 'number',
      min: '1',
      step: 'any',
      value: String(state.targetServings),
      style: inputCss,
      onInput: (e) => {
        state.targetServings = Math.max(0.25, Number(e.target.value) || 1);
        renderTableOnly();
      }
    });

    const multBadge = el('div', {
      style: 'padding:9px 11px;border:1px solid var(--border-outer);border-radius:8px;font-weight:700;color:var(--accent,#6366f1);'
    }, `${fmtQty(mult)}x`);

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '1. Recipe Servings & Scale Factor'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;' }, [
        el('div', {}, [el('label', { style: labelCss }, 'Original Servings'), origIn]),
        el('div', {}, [el('label', { style: labelCss }, 'Target Servings'), targIn]),
        el('div', {}, [el('label', { style: labelCss }, 'Scale Multiplier'), multBadge])
      ])
    ]));

    // 2. Add Ingredient
    const ingName = el('input', { type: 'text', placeholder: 'e.g. Butter', style: inputCss });
    const ingQty = el('input', { type: 'number', min: '0', step: 'any', placeholder: '1.5', style: inputCss });
    const ingUnit = el('select', { style: inputCss }, UNITS.map((u) => el('option', { value: u }, u)));
    const addBtn = el('button', {
      type: 'button',
      style: `${primaryBtnCss}margin-top:12px;`,
      onClick: () => {
        const name = ingName.value.trim() || 'Ingredient';
        const qty = Number(ingQty.value);
        if (!Number.isFinite(qty) || qty <= 0) return;
        state.ingredients.push({ id: state.nextId++, name, qty, unit: ingUnit.value });
        render();
      }
    }, '+ Add Ingredient');

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '2. Add Ingredient'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;' }, [
        el('div', {}, [el('label', { style: labelCss }, 'Ingredient'), ingName]),
        el('div', {}, [el('label', { style: labelCss }, 'Original Qty'), ingQty]),
        el('div', {}, [el('label', { style: labelCss }, 'Unit'), ingUnit])
      ]),
      addBtn
    ]));

    // 3. Scaled Ingredients Table
    const tableWrap = el('div', { style: 'overflow-x:auto;' });
    function renderTableOnly() {
      const m = state.targetServings / Math.max(1, state.originalServings);
      multBadge.textContent = `${fmtQty(m)}x`;
      const tbl = el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.86rem;min-width:460px;' }, [
        el('thead', {}, [
          el('tr', { style: 'border-bottom:1px solid var(--border-outer);text-align:left;color:var(--muted);' }, [
            el('th', { style: 'padding:8px;' }, 'Ingredient'),
            el('th', { style: 'padding:8px;' }, 'Original'),
            el('th', { style: 'padding:8px;' }, 'Scaled'),
            el('th', { style: 'padding:8px;' }, 'Action')
          ])
        ]),
        el('tbody', {},
          state.ingredients.map((i) =>
            el('tr', { style: 'border-bottom:1px solid var(--border-outer);' }, [
              el('td', { style: 'padding:8px;font-weight:600;' }, i.name),
              el('td', { style: 'padding:8px;color:var(--muted);' }, `${fmtQty(i.qty)} ${i.unit}`),
              el('td', { style: 'padding:8px;font-weight:700;color:var(--accent,#6366f1);' }, `${fmtQty(i.qty * m)} ${i.unit}`),
              el('td', { style: 'padding:8px;' }, [
                el('button', {
                  type: 'button',
                  style: 'padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:transparent;color:#ef4444;cursor:pointer;font-size:0.8rem;',
                  onClick: () => {
                    state.ingredients = state.ingredients.filter((x) => x.id !== i.id);
                    render();
                  }
                }, 'Delete')
              ])
            ])
          )
        )
      ]);
      tableWrap.replaceChildren(tbl);
    }
    renderTableOnly();

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;' }, [
        el('h3', { style: 'margin:0;font-size:1.05rem;' }, `3. Scaled Recipe (${state.ingredients.length})`),
        el('button', { type: 'button', style: btnCss, onClick: exportCSV }, 'Export CSV')
      ]),
      progressWrap,
      tableWrap
    ]));

    // 4. Quick Kitchen Unit Converter
    const convResult = el('div', { style: 'font-size:1.1rem;font-weight:700;color:#10b981;margin-top:10px;' });
    function updateConv() {
      const v = Number(state.convVal) || 0;
      const f = state.convFrom;
      const t = state.convTo;
      if (TO_ML[f] && TO_ML[t]) {
        convResult.textContent = `${fmtQty(v)} ${f} = ${fmtQty((v * TO_ML[f]) / TO_ML[t])} ${t}`;
      } else if (TO_G[f] && TO_G[t]) {
        convResult.textContent = `${fmtQty(v)} ${f} = ${fmtQty((v * TO_G[f]) / TO_G[t])} ${t}`;
      } else {
        convResult.textContent = 'Select two volume units (cups/tbsp/tsp/ml/l) or two weight units (g/kg/oz/lb).';
      }
    }
    updateConv();

    const convIn = el('input', {
      type: 'number',
      min: '0',
      step: 'any',
      value: String(state.convVal),
      style: inputCss,
      onInput: (e) => {
        state.convVal = Number(e.target.value) || 0;
        updateConv();
      }
    });
    const convFromSel = el('select', {
      style: inputCss,
      onChange: (e) => {
        state.convFrom = e.target.value;
        updateConv();
      }
    }, [...Object.keys(TO_ML), ...Object.keys(TO_G)].map((u) => el('option', { value: u, selected: u === state.convFrom ? 'selected' : null }, u)));
    const convToSel = el('select', {
      style: inputCss,
      onChange: (e) => {
        state.convTo = e.target.value;
        updateConv();
      }
    }, [...Object.keys(TO_ML), ...Object.keys(TO_G)].map((u) => el('option', { value: u, selected: u === state.convTo ? 'selected' : null }, u)));

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '4. Quick Kitchen Unit Converter'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;' }, [
        el('div', {}, [el('label', { style: labelCss }, 'Amount'), convIn]),
        el('div', {}, [el('label', { style: labelCss }, 'From Unit'), convFromSel]),
        el('div', {}, [el('label', { style: labelCss }, 'To Unit'), convToSel])
      ]),
      convResult
    ]));
  }

  root.replaceChildren(contentWrap);
  render();
}
