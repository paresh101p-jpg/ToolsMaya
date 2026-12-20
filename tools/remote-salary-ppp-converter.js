export function mount(container) {
  const countries = [
    { code: 'US', name: 'United States', curr: 'USD', sym: '$', fx: 1.0, ppp: 1.00 },
    { code: 'IN', name: 'India', curr: 'INR', sym: '₹', fx: 84.0, ppp: 0.27 },
    { code: 'GB', name: 'United Kingdom', curr: 'GBP', sym: '£', fx: 0.79, ppp: 0.87 },
    { code: 'DE', name: 'Germany', curr: 'EUR', sym: '€', fx: 0.92, ppp: 0.80 },
    { code: 'CA', name: 'Canada', curr: 'CAD', sym: 'C$', fx: 1.38, ppp: 0.88 },
    { code: 'AU', name: 'Australia', curr: 'AUD', sym: 'A$', fx: 1.52, ppp: 0.90 },
    { code: 'AE', name: 'United Arab Emirates', curr: 'AED', sym: 'AED ', fx: 3.67, ppp: 0.74 },
    { code: 'SG', name: 'Singapore', curr: 'SGD', sym: 'S$', fx: 1.34, ppp: 0.85 },
    { code: 'JP', name: 'Japan', curr: 'JPY', sym: '¥', fx: 152.0, ppp: 0.68 },
    { code: 'BR', name: 'Brazil', curr: 'BRL', sym: 'R$', fx: 5.7, ppp: 0.43 },
    { code: 'ID', name: 'Indonesia', curr: 'IDR', sym: 'Rp ', fx: 15800.0, ppp: 0.31 },
    { code: 'TR', name: 'Turkey', curr: 'TRY', sym: '₺', fx: 34.5, ppp: 0.34 },
    { code: 'VN', name: 'Vietnam', curr: 'VND', sym: '₫', fx: 25400.0, ppp: 0.30 },
    { code: 'FR', name: 'France', curr: 'EUR', sym: '€', fx: 0.92, ppp: 0.82 },
    { code: 'CH', name: 'Switzerland', curr: 'CHF', sym: 'CHF ', fx: 0.88, ppp: 1.24 }
  ];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;';

  const makeSelect = (label, defaultCode) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    const sel = document.createElement('select');
    sel.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    for (const c of countries) {
      const o = document.createElement('option');
      o.value = c.code;
      o.textContent = `${c.name} (${c.curr})`;
      if (c.code === defaultCode) o.selected = true;
      sel.appendChild(o);
    }
    wrap.appendChild(sel);
    return { wrap, sel };
  };

  const fromF = makeSelect('Source Country', 'US');
  const toF = makeSelect('Target Country', 'IN');

  const salWrap = document.createElement('label');
  salWrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
  salWrap.textContent = 'Annual Salary (in Source Currency)';
  const salInp = document.createElement('input');
  salInp.type = 'number';
  salInp.min = '0';
  salInp.step = '1000';
  salInp.value = '100000';
  salInp.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
  salWrap.appendChild(salInp);

  grid.append(fromF.wrap, toF.wrap, salWrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;';

  const makeCard = (title) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const t = document.createElement('div');
    t.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    t.textContent = title;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(t, v);
    return { c, v };
  };

  const cPppAnnual = makeCard('PPP-Equivalent Annual Salary');
  const cPppMonthly = makeCard('PPP-Equivalent Monthly');
  const cNominal = makeCard('Nominal FX Conversion');
  const cRatio = makeCard('Cost-of-Living Ratio');
  cards.append(cPppAnnual.c, cPppMonthly.c, cNominal.c, cRatio.c);

  const noteBox = document.createElement('div');
  noteBox.style.cssText = 'padding:12px 14px;border-radius:10px;background:rgba(16,185,129,.12);color:#047857;font-size:13px;font-weight:600;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy PPP Comparison';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, noteBox, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const src = countries.find(c => c.code === fromF.sel.value) || countries[0];
    const dst = countries.find(c => c.code === toF.sel.value) || countries[1];
    const amt = Math.max(0, Number(salInp.value) || 0);

    const usdEq = amt / src.fx;
    const nominalDst = usdEq * dst.fx;
    const pppFactor = dst.ppp / src.ppp;
    const pppDst = nominalDst * pppFactor;

    const fmt = (c, n) => `${c.sym}${Math.round(n).toLocaleString()}`;
    cPppAnnual.v.textContent = fmt(dst, pppDst);
    cPppMonthly.v.textContent = `${fmt(dst, pppDst / 12)}/mo`;
    cNominal.v.textContent = fmt(dst, nominalDst);
    cRatio.v.textContent = `${(pppFactor * 100).toFixed(0)}%`;

    noteBox.textContent = `${fmt(src, amt)}/yr in ${src.name} gives roughly the same local purchasing power as ${fmt(dst, pppDst)}/yr in ${dst.name}.`;

    lastSummary = [
      `Remote Salary PPP Comparison`,
      `${src.name}: ${fmt(src, amt)}/yr`,
      `${dst.name} (PPP Equivalent): ${fmt(dst, pppDst)}/yr (${fmt(dst, pppDst / 12)}/mo)`,
      `${dst.name} (Nominal FX): ${fmt(dst, nominalDst)}/yr`
    ].join('\n');
  };

  fromF.sel.onchange = update;
  toF.sel.onchange = update;
  salInp.oninput = update;

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy PPP Comparison'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
