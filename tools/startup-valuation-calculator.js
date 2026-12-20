const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) - United States' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Eurozone' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - United Kingdom' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) - India' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$) - Canada' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$) - Australia' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) - Japan' },
  { code: 'AED', symbol: 'AED ', label: 'AED - UAE' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$) - Singapore' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF - Switzerland' },
  { code: 'CNY', symbol: '¥', label: 'CNY (¥) - China' },
  { code: 'SAR', symbol: 'SAR ', label: 'SAR - Saudi Arabia' }
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:920px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;');

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label); o.value = c.code;
    curSel.appendChild(o);
  });

  const stageSel = el('select', inputCss);
  [
    ['6', 'Pre-Seed / Early (6× ARR)'],
    ['10', 'Seed Stage SaaS (10× ARR)'],
    ['15', 'Series A Growth (15× ARR)'],
    ['20', 'High-Growth / AI (20× ARR)'],
    ['4', 'Marketplace / E-Commerce (4× Rev)']
  ].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; if (v === '10') o.selected = true;
    stageSel.appendChild(o);
  });

  const mrrIn = el('input', inputCss); mrrIn.type = 'number'; mrrIn.min = '0'; mrrIn.step = '1000'; mrrIn.value = '50000';
  const multIn = el('input', inputCss); multIn.type = 'number'; multIn.min = '0.5'; multIn.step = '0.5'; multIn.value = '10';
  const raiseIn = el('input', inputCss); raiseIn.type = 'number'; raiseIn.min = '0'; raiseIn.step = '50000'; raiseIn.value = '1500000';
  const sharesIn = el('input', inputCss); sharesIn.type = 'number'; sharesIn.min = '1'; sharesIn.step = '100000'; sharesIn.value = '10000000';

  grid.append(
    field('Currency', curSel),
    field('Stage Preset', stageSel),
    field('Monthly Recurring Revenue (MRR)', mrrIn),
    field('Revenue Multiple (× ARR)', multIn),
    field('Planned Round Size (Investment)', raiseIn),
    field('Existing Shares (Pre-Round)', sharesIn)
  );

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const copyBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Copy Valuation Summary');
  copyBtn.type = 'button';
  const csvBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download CSV');
  csvBtn.type = 'button';
  btnRow.append(copyBtn, csvBtn);

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Startup Valuation Calculator (Pre/Post-Money & SaaS)'), grid, btnRow);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;');

  function makeKpi(title) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', title);
    const v = el('div', 'font-size:1.15rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }

  const kArr = makeKpi('Annual Run Rate (ARR)');
  const kPre = makeKpi('Pre-Money Valuation');
  const kPost = makeKpi('Post-Money Valuation');
  const kOwn = makeKpi('Investor Ownership %');
  const kPps = makeKpi('Est. Price / Share');
  kpiGrid.append(kArr.b, kPre.b, kPost.b, kOwn.b, kPps.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.5;');
  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Valuation & Round Summary'), kpiGrid, noteBox);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side founder modeling tool. For planning estimates only.'));
  container.replaceChildren(wrap);

  let lastRows = [];
  let lastText = '';

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${Math.round(num).toLocaleString('en-US')}`;
  }

  function calc() {
    const mrr = Math.max(0, Number(mrrIn.value) || 0);
    const arr = mrr * 12;
    const mult = Math.max(0, Number(multIn.value) || 10);
    const pre = arr * mult;
    const raise = Math.max(0, Number(raiseIn.value) || 0);
    const post = pre + raise;
    const invPct = post > 0 ? (raise / post) * 100 : 0;
    const founderPct = Math.max(0, 100 - invPct);
    const shares = Math.max(1, Number(sharesIn.value) || 10000000);
    const pps = pre / shares;
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];

    kArr.v.textContent = fmt(arr);
    kPre.v.textContent = fmt(pre);
    kPost.v.textContent = fmt(post);
    kOwn.v.textContent = `${invPct.toFixed(1)}%`;
    kPps.v.textContent = `${c.symbol}${pps.toFixed(3)}`;

    noteBox.textContent = `Raising ${fmt(raise)} at a ${fmt(pre)} pre-money valuation gives new investors ${invPct.toFixed(1)}% ownership (${fmt(post)} post-money), leaving existing shareholders with ${founderPct.toFixed(1)}%.`;

    lastRows = [
      ['MRR', fmt(mrr)],
      ['ARR (MRR x 12)', fmt(arr)],
      ['Revenue Multiple', `${mult}x`],
      ['Pre-Money Valuation', fmt(pre)],
      ['Round Size', fmt(raise)],
      ['Post-Money Valuation', fmt(post)],
      ['Investor Ownership', `${invPct.toFixed(2)}%`],
      ['Existing Shareholder Ownership', `${founderPct.toFixed(2)}%`],
      ['Est. Share Price', `${c.symbol}${pps.toFixed(4)}`]
    ];
    lastText = ['Startup Valuation Summary (Tools Maya)', ...lastRows.map(([k, v]) => `${k}: ${v}`)].join('\n');
  }

  stageSel.addEventListener('change', () => {
    multIn.value = stageSel.value;
    calc();
  });
  [curSel, mrrIn, multIn, raiseIn, sharesIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(lastText).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Valuation Summary'; }, 1200);
    }).catch(() => {});
  });
  csvBtn.addEventListener('click', () => {
    const csv = ['Metric,Value', ...lastRows.map(([k, v]) => `"${k}","${v}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'startup-valuation.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  calc();
}
