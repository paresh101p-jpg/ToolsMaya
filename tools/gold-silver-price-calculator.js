export function mount(container) {
  const CURRENCIES = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'AED', symbol: 'AED ', name: 'UAE Dirham' },
    { code: 'SAR', symbol: 'SAR ', name: 'Saudi Riyal' },
    { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
    { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc' },
    { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
    { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
    { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
    { code: 'IDR', symbol: 'Rp ', name: 'Indonesian Rupiah' },
    { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
    { code: 'VND', symbol: '₫', name: 'Vietnamese Dong' },
    { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' },
    { code: 'ZAR', symbol: 'R ', name: 'South African Rand' },
    { code: 'QAR', symbol: 'QAR ', name: 'Qatari Riyal' }
  ];

  const COUNTRIES = [
    { name: 'United States', currency: 'USD' },
    { name: 'India', currency: 'INR' },
    { name: 'United Arab Emirates', currency: 'AED' },
    { name: 'Saudi Arabia', currency: 'SAR' },
    { name: 'United Kingdom', currency: 'GBP' },
    { name: 'Germany', currency: 'EUR' },
    { name: 'France', currency: 'EUR' },
    { name: 'Japan', currency: 'JPY' },
    { name: 'Singapore', currency: 'SGD' },
    { name: 'Australia', currency: 'AUD' },
    { name: 'Canada', currency: 'CAD' },
    { name: 'Brazil', currency: 'BRL' },
    { name: 'Turkey', currency: 'TRY' },
    { name: 'Indonesia', currency: 'IDR' },
    { name: 'Russia', currency: 'RUB' },
    { name: 'Vietnam', currency: 'VND' },
    { name: 'China', currency: 'CNY' },
    { name: 'Switzerland', currency: 'CHF' },
    { name: 'South Africa', currency: 'ZAR' },
    { name: 'Qatar', currency: 'QAR' },
    { name: 'Mexico', currency: 'MXN' },
    { name: 'Other / Custom', currency: '' }
  ];

  const GOLD_PURITIES = [
    { label: '24K (99.9%)', factor: 1.0 },
    { label: '22K (91.67%)', factor: 22 / 24 },
    { label: '21K (87.5%)', factor: 21 / 24 },
    { label: '18K (75%)', factor: 18 / 24 },
    { label: '14K (58.33%)', factor: 14 / 24 },
    { label: '10K (41.67%)', factor: 10 / 24 },
    { label: 'Custom purity', factor: null }
  ];
  const SILVER_PURITIES = [
    { label: '999 Fine (99.9%)', factor: 0.999 },
    { label: '958 Britannia (95.8%)', factor: 0.958 },
    { label: '925 Sterling (92.5%)', factor: 0.925 },
    { label: '900 Coin (90%)', factor: 0.9 },
    { label: '800 (80%)', factor: 0.8 },
    { label: 'Custom purity', factor: null }
  ];

  const WEIGHT_UNITS = [
    { label: 'Gram (g)', toGram: 1 },
    { label: '10 Grams', toGram: 10 },
    { label: 'Kilogram (kg)', toGram: 1000 },
    { label: 'Tola (11.6638 g)', toGram: 11.6638038 },
    { label: 'Troy Ounce (31.1035 g)', toGram: 31.1034768 },
    { label: 'Ounce (28.3495 g)', toGram: 28.3495231 }
  ];

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnP = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';

  function mkLabel(t) { const l = document.createElement('label'); l.textContent = t; l.style.cssText = labelStyle; return l; }
  function mkField(t, el) { const d = document.createElement('div'); d.appendChild(mkLabel(t)); d.appendChild(el); return d; }
  function mkSelect(items, getLabel, getValue) {
    const s = document.createElement('select'); s.style.cssText = inputStyle;
    items.forEach((it) => { const o = document.createElement('option'); o.textContent = getLabel(it); o.value = getValue(it); s.appendChild(o); });
    return s;
  }
  function mkInput(type, value, attrs = {}) {
    const i = document.createElement('input'); i.type = type; i.value = value; i.style.cssText = inputStyle;
    Object.entries(attrs).forEach(([k, v]) => i.setAttribute(k, String(v)));
    return i;
  }
  // Header
  const head = document.createElement('div'); head.style.cssText = cardStyle + 'display:grid;gap:8px;';
  const title = document.createElement('div'); title.style.cssText = 'font-size:1.15rem;font-weight:800;color:var(--text,#f3f4f6);';
  title.textContent = 'Gold & Silver Price Calculator';
  const sub = document.createElement('div'); sub.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  sub.textContent = 'Calculate the real price of gold or silver by weight, purity, making charges, tax, and discount. Choose any country/currency, enter today\'s rate, and get an instant transparent breakdown. 100% client-side — nothing is uploaded.';
  head.appendChild(title); head.appendChild(sub);

  // Inputs
  const inputs = document.createElement('div'); inputs.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;';

  const metalSel = mkSelect([{v:'gold',l:'Gold'},{v:'silver',l:'Silver'}], x=>x.l, x=>x.v);
  const puritySel = document.createElement('select'); puritySel.style.cssText = inputStyle;
  const customPurityWrap = document.createElement('div'); customPurityWrap.style.display = 'none';
  const customPurityInp = mkInput('number', '91.67', { min:'1', max:'100', step:'0.01' });
  customPurityWrap.appendChild(mkLabel('Custom purity (%)'));
  customPurityWrap.appendChild(customPurityInp);

  function refillPurity() {
    const list = metalSel.value === 'silver' ? SILVER_PURITIES : GOLD_PURITIES;
    puritySel.textContent = '';
    list.forEach((p, idx) => { const o = document.createElement('option'); o.textContent = p.label; o.value = String(idx); puritySel.appendChild(o); });
    puritySel.value = metalSel.value === 'silver' ? '2' : '1'; // default 925 / 22K
    syncCustomPurity();
  }
  function syncCustomPurity() {
    const list = metalSel.value === 'silver' ? SILVER_PURITIES : GOLD_PURITIES;
    const p = list[Number(puritySel.value)];
    customPurityWrap.style.display = (p && p.factor === null) ? 'block' : 'none';
  }

  const weightInp = mkInput('number', '10', { min:'0', step:'0.01' });
  const weightUnitSel = mkSelect(WEIGHT_UNITS, u=>u.label, u=>u.label);
  weightUnitSel.value = 'Gram (g)';

  const priceInp = mkInput('number', '7200', { min:'0', step:'0.01' });
  const priceUnitSel = mkSelect(WEIGHT_UNITS, u=>`Per ${u.label}`, u=>u.label);
  priceUnitSel.value = 'Gram (g)';

  const currencySel = mkSelect(CURRENCIES, c => `${c.code} — ${c.name}`, c => c.code);
  currencySel.value = 'INR';
  const countrySel = mkSelect(COUNTRIES, c => c.name, c => c.name);
  countrySel.value = 'India';

  const makingTypeSel = mkSelect([{v:'percent',l:'% of metal value'},{v:'flat',l:'Flat amount'}], x=>x.l, x=>x.v);
  const makingInp = mkInput('number', '10', { min:'0', step:'0.01' });
  const taxInp = mkInput('number', '3', { min:'0', step:'0.01' });
  const discountInp = mkInput('number', '0', { min:'0', step:'0.01' });
  const qtyInp = mkInput('number', '1', { min:'1', step:'1' });

  inputs.appendChild(mkField('Metal', metalSel));
  inputs.appendChild(mkField('Purity', puritySel));
  inputs.appendChild(customPurityWrap);
  inputs.appendChild(mkField('Weight', weightInp));
  inputs.appendChild(mkField('Weight unit', weightUnitSel));
  inputs.appendChild(mkField('Metal price (rate)', priceInp));
  inputs.appendChild(mkField('Rate unit', priceUnitSel));
  inputs.appendChild(mkField('Country', countrySel));
  inputs.appendChild(mkField('Currency', currencySel));
  inputs.appendChild(mkField('Making charges type', makingTypeSel));
  inputs.appendChild(mkField('Making charges value', makingInp));
  inputs.appendChild(mkField('Tax / GST / VAT (%)', taxInp));
  inputs.appendChild(mkField('Discount (%)', discountInp));
  inputs.appendChild(mkField('Quantity (pieces)', qtyInp));

  // Progress
  const progCard = document.createElement('div'); progCard.style.cssText = cardStyle + 'display:none;gap:8px;';
  const progTop = document.createElement('div'); progTop.style.cssText = 'display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  const progLabel = document.createElement('span'); progLabel.textContent = 'Generating receipt...';
  const progPct = document.createElement('span'); progPct.textContent = '0%';
  progTop.appendChild(progLabel); progTop.appendChild(progPct);
  const progBg = document.createElement('div'); progBg.style.cssText = 'width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar = document.createElement('div'); progBar.style.cssText = 'width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s;';
  progBg.appendChild(progBar); progCard.appendChild(progTop); progCard.appendChild(progBg);

  // Results
  const results = document.createElement('div'); results.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;';
  function mkStat(label, color) {
    const box = document.createElement('div'); box.style.cssText = cardStyle + 'text-align:center;padding:14px;';
    const l = document.createElement('div'); l.style.cssText = 'font-size:0.72rem;text-transform:uppercase;letter-spacing:.04em;color:var(--text-muted,#9aa4b2);font-weight:700;'; l.textContent = label;
    const v = document.createElement('div'); v.style.cssText = 'font-size:1.35rem;font-weight:800;margin-top:6px;color:' + color + ';'; v.textContent = '—';
    box.appendChild(l); box.appendChild(v); return { box, v };
  }
  const sBase = mkStat('Metal Value', '#60a5fa');
  const sMaking = mkStat('Making Charges', '#f59e0b');
  const sTax = mkStat('Tax / VAT', '#f97316');
  const sDiscount = mkStat('Discount', '#34d399');
  const sTotal = mkStat('Final Total', '#22c55e');
  const sPerPiece = mkStat('Price Per Piece', '#a78bfa');
  [sBase,sMaking,sTax,sDiscount,sTotal,sPerPiece].forEach(s=>results.appendChild(s.box));
  // Breakdown table
  const tableCard = document.createElement('div'); tableCard.style.cssText = cardStyle + 'display:grid;gap:10px;';
  const tableTitle = document.createElement('div'); tableTitle.style.cssText = 'font-weight:700;color:var(--text,#f3f4f6);'; tableTitle.textContent = 'Price Breakdown';
  const tableWrap = document.createElement('div'); tableWrap.style.cssText = 'overflow-x:auto;';
  const table = document.createElement('table'); table.style.cssText = 'width:100%;border-collapse:collapse;min-width:520px;font-size:0.88rem;';
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  ['Item','Details','Amount'].forEach(h => { const th=document.createElement('th'); th.textContent=h; th.style.cssText='text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));color:var(--text-muted,#9aa4b2);font-size:0.75rem;text-transform:uppercase;letter-spacing:.04em;'; headRow.appendChild(th); });
  thead.appendChild(headRow); table.appendChild(thead);
  const tbody = document.createElement('tbody'); table.appendChild(tbody);
  tableWrap.appendChild(table);
  tableCard.appendChild(tableTitle); tableCard.appendChild(tableWrap);

  // Actions
  const actions = document.createElement('div'); actions.style.cssText = cardStyle + 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy Summary'; copyBtn.style.cssText=btnG;
  const downloadBtn = document.createElement('button'); downloadBtn.type='button'; downloadBtn.textContent='Download Receipt (PNG)'; downloadBtn.style.cssText=btnP;
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText=btnG;
  const status = document.createElement('div'); status.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);flex-basis:100%;min-height:1.2em;';
  actions.appendChild(copyBtn); actions.appendChild(downloadBtn); actions.appendChild(resetBtn); actions.appendChild(status);

  wrap.appendChild(head); wrap.appendChild(inputs); wrap.appendChild(progCard); wrap.appendChild(results); wrap.appendChild(tableCard); wrap.appendChild(actions);
  container.replaceChildren(wrap);
  function getCurrency() { return CURRENCIES.find(c => c.code === currencySel.value) || CURRENCIES[0]; }
  function fmt(n) {
    const cur = getCurrency();
    const v = Number(n);
    if (!Number.isFinite(v)) return cur.symbol + '0.00';
    const abs = Math.abs(v);
    const digits = abs >= 1000 ? 2 : (abs >= 1 ? 2 : 4);
    return cur.symbol + v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: digits });
  }
  function fmtNum(n, d=3) { const v=Number(n); return Number.isFinite(v) ? v.toLocaleString(undefined,{maximumFractionDigits:d}) : '0'; }

  function getPurity() {
    const list = metalSel.value === 'silver' ? SILVER_PURITIES : GOLD_PURITIES;
    const p = list[Number(puritySel.value)] || list[0];
    if (p.factor === null) {
      const custom = Math.min(100, Math.max(0, parseFloat(customPurityInp.value) || 0));
      return { label: `Custom (${custom}%)`, factor: custom / 100, custom: true };
    }
    return { label: p.label, factor: p.factor, custom: false };
  }

  function compute() {
    const weight = Math.max(0, parseFloat(weightInp.value) || 0);
    const rate = Math.max(0, parseFloat(priceInp.value) || 0);
    const makingVal = Math.max(0, parseFloat(makingInp.value) || 0);
    const taxPct = Math.max(0, parseFloat(taxInp.value) || 0);
    const discountPct = Math.min(100, Math.max(0, parseFloat(discountInp.value) || 0));
    const qty = Math.max(1, Math.floor(parseFloat(qtyInp.value) || 1));

    const wUnit = WEIGHT_UNITS.find(u => u.label === weightUnitSel.value) || WEIGHT_UNITS[0];
    const rUnit = WEIGHT_UNITS.find(u => u.label === priceUnitSel.value) || WEIGHT_UNITS[0];
    const purity = getPurity();

    const weightInGrams = weight * wUnit.toGram;
    const ratePerGram = rUnit.toGram > 0 ? (rate / rUnit.toGram) : 0;
    // Rate is assumed for selected purity (common real-world usage).
    const baseValue = weightInGrams * ratePerGram * qty;
    const pureWeightGrams = weightInGrams * purity.factor * qty;

    const makingAmount = makingTypeSel.value === 'flat' ? (makingVal * qty) : (baseValue * (makingVal / 100));
    const subtotal = baseValue + makingAmount;
    const discountAmount = subtotal * (discountPct / 100);
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = afterDiscount * (taxPct / 100);
    const total = afterDiscount + taxAmount;
    const perPiece = qty > 0 ? total / qty : total;

    return { weight, rate, makingVal, taxPct, discountPct, qty, wUnit, rUnit, purity, weightInGrams, ratePerGram, baseValue, pureWeightGrams, makingAmount, subtotal, discountAmount, afterDiscount, taxAmount, total, perPiece };
  }

  function render() {
    const r = compute();
    const cur = getCurrency();
    sBase.v.textContent = fmt(r.baseValue);
    sMaking.v.textContent = fmt(r.makingAmount);
    sTax.v.textContent = fmt(r.taxAmount);
    sDiscount.v.textContent = '-' + fmt(r.discountAmount);
    sTotal.v.textContent = fmt(r.total);
    sPerPiece.v.textContent = fmt(r.perPiece);

    tbody.textContent = '';
    const rows = [
      ['Metal', `${metalSel.value === 'gold' ? 'Gold' : 'Silver'} — ${r.purity.label}`, '—'],
      ['Weight', `${fmtNum(r.weight,4)} ${r.wUnit.label} × ${r.qty} pc`, `${fmtNum(r.weightInGrams * r.qty,4)} g total`],
      ['Pure metal content', `${fmtNum(r.purity.factor * 100,3)}% purity`, `${fmtNum(r.pureWeightGrams,4)} g pure`],
      ['Rate (selected purity)', `${fmt(r.rate)} per ${r.rUnit.label}`, `${fmt(r.ratePerGram)} / g`],
      ['Base metal value', `${fmtNum(r.weightInGrams * r.qty,4)} g × ${fmt(r.ratePerGram)}/g`, fmt(r.baseValue)],
      ['Making charges', makingTypeSel.value === 'flat' ? `${fmt(r.makingVal)} × ${r.qty}` : `${fmtNum(r.makingVal,2)}% of base`, fmt(r.makingAmount)],
      ['Subtotal', 'Base + making charges', fmt(r.subtotal)],
      ['Discount', `${fmtNum(r.discountPct,2)}%`, '-' + fmt(r.discountAmount)],
      ['Tax / GST / VAT', `${fmtNum(r.taxPct,2)}% on discounted amount`, fmt(r.taxAmount)],
      ['Final total', `${r.qty} piece(s)`, fmt(r.total)],
      ['Price per piece', 'Final total / quantity', fmt(r.perPiece)]
    ];
    rows.forEach(cols => {
      const tr = document.createElement('tr');
      cols.forEach((c, i) => {
        const td = document.createElement('td');
        td.textContent = c;
        td.style.cssText = 'padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));color:' + (i===2 ? 'var(--text,#f3f4f6)' : 'var(--text-muted,#9aa4b2)') + ';' + (i===2 ? 'font-weight:700;text-align:right;' : '') + (i===0 ? 'color:var(--text,#f3f4f6);font-weight:600;' : '');
        if (i===2) td.style.textAlign='right';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    status.textContent = `Rate assumed for selected purity (${r.purity.label}). Country: ${countrySel.value} | Currency: ${cur.code}.`;
  }
  function setProgress(p, label) {
    progCard.style.display = 'grid';
    const v = Math.max(0, Math.min(100, p));
    progBar.style.width = v + '%';
    progPct.textContent = Math.round(v) + '%';
    if (label) progLabel.textContent = label;
  }
  function hideProgress() { progCard.style.display = 'none'; progBar.style.width = '0%'; progPct.textContent = '0%'; }

  function drawReceipt(r) {
    const cur = getCurrency();
    const W = 900, H = 980;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    // bg
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#111827'; roundRect(ctx, 30, 30, W-60, H-60, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; roundRect(ctx, 30, 30, W-60, H-60, 18); ctx.stroke();

    ctx.fillStyle = '#f3f4f6'; ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('Gold & Silver Price Receipt', 60, 90);
    ctx.fillStyle = '#9aa4b2'; ctx.font = '16px Arial, sans-serif';
    ctx.fillText('ToolsMaya.com — 100% client-side calculator', 60, 120);
    ctx.fillText('Generated: ' + new Date().toLocaleString(), 60, 145);

    const lines = [
      ['Metal', `${metalSel.value === 'gold' ? 'Gold' : 'Silver'} (${r.purity.label})`],
      ['Country / Currency', `${countrySel.value} / ${cur.code}`],
      ['Weight', `${fmtNum(r.weight,4)} ${r.wUnit.label} × ${r.qty} pc (${fmtNum(r.weightInGrams*r.qty,4)} g)`],
      ['Pure metal content', `${fmtNum(r.pureWeightGrams,4)} g`],
      ['Rate (selected purity)', `${fmt(r.rate)} per ${r.rUnit.label}`],
      ['Base metal value', fmt(r.baseValue)],
      ['Making charges', fmt(r.makingAmount)],
      ['Discount', '-' + fmt(r.discountAmount)],
      ['Tax / GST / VAT', fmt(r.taxAmount)],
      ['Final total', fmt(r.total)],
      ['Price per piece', fmt(r.perPiece)]
    ];

    let y = 200;
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(60,y-20); ctx.lineTo(W-60,y-20); ctx.stroke();
    lines.forEach(([k,v], idx) => {
      const isTotal = k === 'Final total';
      ctx.fillStyle = isTotal ? '#22c55e' : '#9aa4b2';
      ctx.font = isTotal ? 'bold 20px Arial, sans-serif' : '16px Arial, sans-serif';
      ctx.fillText(k, 60, y);
      ctx.fillStyle = isTotal ? '#22c55e' : '#f3f4f6';
      ctx.font = isTotal ? 'bold 22px Arial, sans-serif' : '16px Arial, sans-serif';
      const tw = ctx.measureText(String(v)).width;
      ctx.fillText(String(v), W - 60 - tw, y);
      y += 52;
      if (idx === lines.length - 2) {
        ctx.strokeStyle = 'rgba(34,197,94,0.35)'; ctx.beginPath(); ctx.moveTo(60,y-30); ctx.lineTo(W-60,y-30); ctx.stroke();
      }
    });

    ctx.fillStyle = '#9aa4b2'; ctx.font = '14px Arial, sans-serif';
    ctx.fillText('Note: Rate is treated as the price for the selected purity. Verify local market rates before buying/selling.', 60, H-80);
    ctx.fillText('No data uploaded. Generated locally in your browser.', 60, H-58);
    return canvas;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr, y);
    ctx.arcTo(x+w, y, x+w, y+h, rr);
    ctx.arcTo(x+w, y+h, x, y+h, rr);
    ctx.arcTo(x, y+h, x, y, rr);
    ctx.arcTo(x, y, x+w, y, rr);
    ctx.closePath();
  }

  async function downloadReceipt() {
    try {
      downloadBtn.disabled = true;
      setProgress(5, 'Preparing receipt...');
      await wait(60);
      const r = compute();
      setProgress(25, 'Calculating final breakdown...');
      await wait(80);
      setProgress(55, 'Rendering receipt image...');
      await wait(80);
      const canvas = drawReceipt(r);
      setProgress(80, 'Encoding PNG...');
      await wait(60);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95));
      if (!blob) throw new Error('Could not create image');
      setProgress(95, 'Starting download...');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0,10);
      a.href = url;
      a.download = `gold-silver-price-receipt-${stamp}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setProgress(100, 'Download ready.');
      status.textContent = 'Receipt PNG downloaded. 100% local — no upload.';
      setTimeout(hideProgress, 1200);
    } catch (err) {
      status.textContent = 'Could not generate receipt: ' + (err && err.message ? err.message : String(err));
      hideProgress();
    } finally {
      downloadBtn.disabled = false;
    }
  }

  function wait(ms) { return new Promise(res => setTimeout(res, ms)); }

  async function copySummary() {
    const r = compute();
    const cur = getCurrency();
    const lines = [
      'Gold & Silver Price Calculator — ToolsMaya.com',
      `Metal: ${metalSel.value === 'gold' ? 'Gold' : 'Silver'} (${r.purity.label})`,
      `Country/Currency: ${countrySel.value} / ${cur.code}`,
      `Weight: ${fmtNum(r.weight,4)} ${r.wUnit.label} x ${r.qty} pc`,
      `Rate: ${fmt(r.rate)} per ${r.rUnit.label}`,
      `Base metal value: ${fmt(r.baseValue)}`,
      `Making charges: ${fmt(r.makingAmount)}`,
      `Discount: -${fmt(r.discountAmount)}`,
      `Tax/GST/VAT: ${fmt(r.taxAmount)}`,
      `Final total: ${fmt(r.total)}`,
      `Price per piece: ${fmt(r.perPiece)}`
    ];
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Summary copied to clipboard.';
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      status.textContent = 'Summary copied to clipboard.';
    }
  }

  function resetAll() {
    metalSel.value = 'gold';
    refillPurity();
    weightInp.value = '10';
    weightUnitSel.value = 'Gram (g)';
    priceInp.value = '7200';
    priceUnitSel.value = 'Gram (g)';
    countrySel.value = 'India';
    currencySel.value = 'INR';
    makingTypeSel.value = 'percent';
    makingInp.value = '10';
    taxInp.value = '3';
    discountInp.value = '0';
    qtyInp.value = '1';
    customPurityInp.value = '91.67';
    hideProgress();
    render();
    status.textContent = 'Reset to default values.';
  }

  // Events
  metalSel.addEventListener('change', () => { refillPurity(); if (metalSel.value === 'silver') { priceInp.value = '90'; } else { priceInp.value = currencySel.value === 'INR' ? '7200' : '75'; } render(); });
  puritySel.addEventListener('change', () => { syncCustomPurity(); render(); });
  countrySel.addEventListener('change', () => {
    const c = COUNTRIES.find(x => x.name === countrySel.value);
    if (c && c.currency) currencySel.value = c.currency;
    render();
  });
  [customPurityInp, weightInp, weightUnitSel, priceInp, priceUnitSel, currencySel, makingTypeSel, makingInp, taxInp, discountInp, qtyInp].forEach(el => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  copyBtn.addEventListener('click', copySummary);
  downloadBtn.addEventListener('click', downloadReceipt);
  resetBtn.addEventListener('click', resetAll);

  refillPurity();
  render();
}
