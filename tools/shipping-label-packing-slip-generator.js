// Tools Maya — Shipping Label & Packing Slip Generator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Generates print-ready shipping labels and packing slips in the browser. Works offline.

const STORAGE_KEY = 'toolsmaya-shipping-label-packing-slip-generator';

function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtCurrency(v) {
  const n = Math.max(0, Number(v) || 0);
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'slp-tool';
  root.style.fontFamily = 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
  root.style.maxWidth = '900px';
  root.style.margin = '0 auto';
  root.style.padding = '16px';
  root.style.color = '#111827';

  const style = document.createElement('style');
  style.textContent =
    '.slp-tool *{box-sizing:border-box;}' +
    '.slp-card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:18px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);}' +
    '.slp-title{font-size:1.2rem;font-weight:700;margin:0 0 10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.slp-title em{font-weight:400;font-size:.88rem;color:#6b7280;}' +
    '.slp-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.slp-field label{font-size:.86rem;color:#374151;font-weight:600;}' +
    '.slp-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.94rem;background:#fff;min-width:0;}' +
    '.slp-input:focus{outline:none;border-color:#7c3aed;}' +
    '.slp-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;}' +
    '.slp-col{flex:1;min-width:140px;}' +
    '.slp-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:9px 14px;font-size:.88rem;cursor:pointer;color:#111827;}' +
    '.slp-btn.primary{background:#7c3aed;color:#fff;border-color:#7c3aed;}' +
    '.slp-btn.danger{color:#b91c1c;border-color:#fca5a5;background:#fff7f7;}' +
    '.slp-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.slp-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}' +
    '.slp-item{border:1px solid #e5e7eb;border-radius:12px;padding:14px;margin-bottom:10px;background:#fafafa;}' +
    '.slp-item-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;}' +
    '.slp-item-num{font-weight:700;color:#7c3aed;}' +
    '.slp-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}' +
    '.slp-progress-bar{height:100%;background:#7c3aed;width:0%;transition:width .15s;}' +
    '.slp-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}' +
    '.slp-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.slp-preview{border:1px solid #d1d5db;border-radius:10px;background:#f8fafc;padding:0;display:none;flex-direction:column;gap:0;margin-top:10px;overflow:hidden;}' +
    '.slp-preview-head{padding:12px 16px;border-bottom:1px solid #e5e7eb;background:#eef2ff;font-weight:700;color:#3730a3;display:flex;justify-content:space-between;align-items:center;}' +
    '.slp-preview-body{padding:16px;overflow:auto;max-height:520px;}' +
    '.slp-label{width:100%;border:2px solid #111;padding:14px;background:#fff;page-break-after:avoid;}' +
    '.slp-label-row{display:flex;justify-content:space-between;gap:16px;}' +
    '.slp-label-col{flex:1;min-width:0;}' +
    '.slp-label h3{margin:0 0 8px;font-size:1rem;text-transform:uppercase;letter-spacing:.06em;color:#111;border-bottom:1px solid #ddd;padding-bottom:4px;}' +
    '.slp-label p{margin:0 0 4px;font-size:.92rem;line-height:1.4;}' +
    '.slp-label .bold{font-weight:700;}' +
    '.slp-slip{width:100%;border:1px solid #cbd5e1;background:#fff;padding:16px;page-break-after:avoid;margin-top:14px;}' +
    '.slp-slip h3{margin:0 0 10px;font-size:1rem;color:#1e3a8a;border-bottom:2px solid #1e3a8a;padding-bottom:4px;}' +
    '.slp-table{width:100%;border-collapse:collapse;font-size:.88rem;}' +
    '.slp-table th{background:#f1f5f9;text-align:left;padding:7px 9px;border:1px solid #cbd5e1;font-weight:700;}' +
    '.slp-table td{padding:7px 9px;border:1px solid #cbd5e1;vertical-align:top;}' +
    '.slp-table tr:last-child td{font-weight:700;background:#eef2ff;}' +
    '@media (max-width:640px){.slp-card{padding:14px;}.slp-actions{flex-direction:column;}.slp-row{flex-direction:column;}.slp-label{padding:10px;}}' +
    '@media print{body{background:#fff;}.slp-preview{display:block !important;}.slp-no-print{display:none !important;}.slp-label,.slp-slip{page-break-after:always;}}';
  root.appendChild(style);

  // ---------- Card 1: Sender & Recipient ----------
  const addrCard = document.createElement('div'); addrCard.className = 'slp-card';
  const addrTitle = document.createElement('h2'); addrTitle.className = 'slp-title';
  addrTitle.innerHTML = '<span aria-hidden="true">📦</span> Shipping Label <em>— sender & recipient</em>';
  addrCard.appendChild(addrTitle);

  const rowA = document.createElement('div'); rowA.className = 'slp-row';
  const makeField = (id, label, type, placeholder, value) => {
    const box = document.createElement('div'); box.className = 'slp-field slp-col';
    const lab = document.createElement('label'); lab.textContent = label;
    const el = document.createElement(type === 'textarea' ? 'textarea' : 'input');
    el.id = id; if (type !== 'textarea') el.type = type; el.className = 'slp-input';
    if (placeholder) el.placeholder = placeholder;
    if (value !== undefined) el.value = value;
    box.appendChild(lab); box.appendChild(el); return box;
  };

  const fFromName = makeField('slp-from-name', 'Sender name *', 'text', 'Your Name', '');
  const fFromAddr = makeField('slp-from-addr', 'Sender address *', 'textarea', 'Street address', '');
  const fFromCity = makeField('slp-from-city', 'Sender city *', 'text', 'City', '');
  const fFromState = makeField('slp-from-state', 'Sender state', 'text', 'State', '');
  const fFromZip = makeField('slp-from-zip', 'Sender ZIP *', 'text', '10001', '');
  const fFromCountry = makeField('slp-from-country', 'Sender country', 'text', 'United States', '');

  const fToName = makeField('slp-to-name', 'Recipient name *', 'text', 'Customer Name', '');
  const fToAddr = makeField('slp-to-addr', 'Recipient address *', 'textarea', 'Street address', '');
  const fToCity = makeField('slp-to-city', 'Recipient city *', 'text', 'City', '');
  const fToState = makeField('slp-to-state', 'Recipient state', 'text', 'State', '');
  const fToZip = makeField('slp-to-zip', 'Recipient ZIP *', 'text', '10001', '');
  const fToCountry = makeField('slp-to-country', 'Recipient country', 'text', 'United States', '');

  rowA.appendChild(fFromName); rowA.appendChild(fToName);
  const rowB = document.createElement('div'); rowB.className = 'slp-row';
  rowB.appendChild(fFromAddr); rowB.appendChild(fToAddr);
  const rowC = document.createElement('div'); rowC.className = 'slp-row';
  rowC.appendChild(fFromCity); rowC.appendChild(fToCity);
  const rowD = document.createElement('div'); rowD.className = 'slp-row';
  rowD.appendChild(fFromState); rowD.appendChild(fToState);
  const rowE = document.createElement('div'); rowE.className = 'slp-row';
  rowE.appendChild(fFromZip); rowE.appendChild(fToZip);
  const rowF = document.createElement('div'); rowF.className = 'slp-row';
  rowF.appendChild(fFromCountry); rowF.appendChild(fToCountry);

  addrCard.appendChild(rowA); addrCard.appendChild(rowB); addrCard.appendChild(rowC);
  addrCard.appendChild(rowD); addrCard.appendChild(rowE); addrCard.appendChild(rowF);
  root.appendChild(addrCard);

  // ---------- Card 2: Package & Shipping ----------
  const pkgCard = document.createElement('div'); pkgCard.className = 'slp-card';
  const pkgTitle = document.createElement('h2'); pkgTitle.className = 'slp-title';
  pkgTitle.innerHTML = '<span aria-hidden="true">📏</span> Package & Shipping';
  pkgCard.appendChild(pkgTitle);

  const fWeight = makeField('slp-weight', 'Weight (kg)', 'text', '1.0', '');
  const fLen = makeField('slp-len', 'Length (cm)', 'text', '30', '');
  const fWid = makeField('slp-wid', 'Width (cm)', 'text', '20', '');
  const fHgt = makeField('slp-hgt', 'Height (cm)', 'text', '10', '');
  const fValue = makeField('slp-value', 'Declared value', 'text', '0.00', '');
  const fMethod = makeField('slp-method', 'Shipping method', 'text', 'Standard Ground', '');
  const fTracking = makeField('slp-tracking', 'Tracking number', 'text', '1Z999AA10123456784', '');
  const fOrderDate = makeField('slp-order-date', 'Order date', 'text', new Date().toISOString().slice(0, 10), '');
  const fOrderNum = makeField('slp-order-num', 'Order number', 'text', 'ORD-1001', '');

  const rowG = document.createElement('div'); rowG.className = 'slp-row';
  rowG.appendChild(fWeight); rowG.appendChild(fLen);
  const rowH = document.createElement('div'); rowH.className = 'slp-row';
  rowH.appendChild(fWid); rowH.appendChild(fHgt);
  const rowI = document.createElement('div'); rowI.className = 'slp-row';
  rowI.appendChild(fValue); rowI.appendChild(fMethod);
  const rowJ = document.createElement('div'); rowJ.className = 'slp-row';
  rowJ.appendChild(fTracking); rowJ.appendChild(fOrderDate);
  const rowK = document.createElement('div'); rowK.className = 'slp-row';
  rowK.appendChild(fOrderNum);

  pkgCard.appendChild(rowG); pkgCard.appendChild(rowH); pkgCard.appendChild(rowI);
  pkgCard.appendChild(rowJ); pkgCard.appendChild(rowK);
  root.appendChild(pkgCard);

  // ---------- Card 3: Order Items ----------
  const itemCard = document.createElement('div'); itemCard.className = 'slp-card';
  const itemTitle = document.createElement('h2'); itemTitle.className = 'slp-title';
  itemTitle.innerHTML = '<span aria-hidden="true">🧾</span> Order Items (Packing Slip)';
  itemCard.appendChild(itemTitle);

  const itemList = document.createElement('div'); itemList.id = 'slp-item-list';
  const addItemBtn = document.createElement('button'); addItemBtn.className = 'slp-btn primary'; addItemBtn.textContent = '+ Add item'; addItemBtn.style.width = '100%';
  itemCard.appendChild(itemList); itemCard.appendChild(addItemBtn);
  root.appendChild(itemCard);

  // ---------- Progress ----------
  const progWrap = document.createElement('div');
  const progress = document.createElement('div'); progress.className = 'slp-progress';
  const bar = document.createElement('div'); bar.className = 'slp-progress-bar';
  progress.appendChild(bar);
  const status = document.createElement('div'); status.className = 'slp-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  // ---------- Actions ----------
  const actions = document.createElement('div'); actions.className = 'slp-actions';
  const genBtn = document.createElement('button'); genBtn.className = 'slp-btn primary'; genBtn.textContent = 'Generate label & packing slip'; genBtn.disabled = true;
  const printBtn = document.createElement('button'); printBtn.className = 'slp-btn'; printBtn.textContent = 'Print (Ctrl+P)'; printBtn.disabled = true; printBtn.style.display = 'none';
  const dlBtn = document.createElement('button'); dlBtn.className = 'slp-btn'; dlBtn.textContent = 'Download label.html'; dlBtn.disabled = true; dlBtn.style.display = 'none';
  const copyBtn = document.createElement('button'); copyBtn.className = 'slp-btn'; copyBtn.textContent = 'Copy shareable link'; copyBtn.disabled = true;
  actions.appendChild(genBtn); actions.appendChild(printBtn); actions.appendChild(dlBtn); actions.appendChild(copyBtn);
  root.appendChild(actions);

  // ---------- Preview ----------
  const prevCard = document.createElement('div'); prevCard.className = 'slp-card slp-preview';
  const prevHead = document.createElement('div'); prevHead.className = 'slp-preview-head';
  prevHead.textContent = 'Generated label & packing slip preview';
  const closePrev = document.createElement('button'); closePrev.className = 'slp-btn'; closePrev.textContent = '✕ Close'; closePrev.style.padding = '4px 10px'; closePrev.style.fontSize = '.8rem';
  prevHead.appendChild(closePrev);
  const prevBody = document.createElement('div'); prevBody.className = 'slp-preview-body';
  prevCard.appendChild(prevHead); prevCard.appendChild(prevBody);
  root.appendChild(prevCard);

  const note = document.createElement('div'); note.className = 'slp-note';
  note.textContent = 'Print using your browser (Ctrl+P / Cmd+P) and choose "Save as PDF" for a PDF label. This tool only formats the label — carrier rates and actual shipping are handled by your carrier.';
  root.appendChild(note);

  container.appendChild(root);

  // ---------- State ----------
  let items = []; // {sku, name, qty}
  let nextNum = 1;

  function requiredFilled() {
    const req = [fFromName, fFromAddr, fFromCity, fFromZip, fToName, fToAddr, fToCity, fToZip];
    return req.every(el => ((el.querySelector && el.querySelector('input, textarea')) || el).value.trim() !== '');
  }
  function updateGen() {
    genBtn.disabled = items.length === 0 || !requiredFilled();
    printBtn.style.display = 'none'; printBtn.disabled = true;
    dlBtn.style.display = 'none'; dlBtn.disabled = true;
    prevCard.style.display = 'none'; prevBody.innerHTML = '';
    copyBtn.disabled = true;
  }
  function setBusy(busy) {
    genBtn.disabled = busy || (items.length === 0) || !requiredFilled();
    [fFromName, fFromAddr, fFromCity, fFromState, fFromZip, fFromCountry,
     fToName, fToAddr, fToCity, fToState, fToZip, fToCountry,
     fWeight, fLen, fWid, fHgt, fValue, fMethod, fTracking, fOrderDate, fOrderNum].forEach(el => { el.disabled = busy; });
    addItemBtn.disabled = busy;
    document.querySelectorAll('.slp-input, .slp-textarea, .slp-btn.danger').forEach(el => { el.disabled = busy; });
  }
  function showProgress(show) { progress.style.display = show ? 'block' : 'none'; bar.style.width = '0%'; }
  function setProgress(pct, msg) { bar.style.width = Math.round(Math.min(100, Math.max(0, pct))) + '%'; if (msg) status.textContent = msg; }

  function makeItemCard(num) {
    const card = document.createElement('div'); card.className = 'slp-item';
    const header = document.createElement('div'); header.className = 'slp-item-header';
    const numSpan = document.createElement('span'); numSpan.className = 'slp-item-num'; numSpan.textContent = 'Item #' + num;
    const delBtn = document.createElement('button'); delBtn.className = 'slp-btn danger'; delBtn.textContent = '✕ Remove';
    header.appendChild(numSpan); header.appendChild(delBtn);
    card.appendChild(header);

    const f = {};
    f.sku = makeField('slp-item-sku-' + num, 'SKU', 'text', 'SKU-001', '');
    f.name = makeField('slp-item-name-' + num, 'Item name *', 'text', 'Product name', '');
    f.qty = makeField('slp-item-qty-' + num, 'Qty', 'text', '1', '');

    const row = document.createElement('div'); row.className = 'slp-row';
    row.appendChild(f.sku); row.appendChild(f.name); row.appendChild(f.qty);
    card.appendChild(row);

    delBtn.addEventListener('click', () => {
      card.remove();
      items = items.filter(it => it.num !== num);
      renumber();
      updateGen();
    });

    const inputs = card.querySelectorAll('.slp-input');
    inputs.forEach(el => el.addEventListener('input', () => {
      const it = items.find(i => i.num === num);
      if (it) { it.sku = f.sku.value; it.name = f.name.value; it.qty = f.qty.value; }
      updateGen();
    }));

    return { card, num, fields: f };
  }

  function addItem() {
    const num = nextNum++;
    const ep = makeItemCard(num);
    itemList.appendChild(ep.card);
    items.push({ num, sku: '', name: '', qty: '1' });
    updateGen();
  }

  function renumber() {
    const cards = itemList.querySelectorAll('.slp-item');
    let i = 1;
    cards.forEach(c => {
      const span = c.querySelector('.slp-item-num');
      if (span) span.textContent = 'Item #' + i;
      i++;
    });
    nextNum = i;
    items.forEach((it, idx) => { it.num = idx + 1; });
  }

  addItemBtn.addEventListener('click', addItem);

  // ---------- Build label HTML ----------
  function buildLabel() {
    const from = {
      name: fFromName.value.trim(), addr: fFromAddr.value.trim(), city: fFromCity.value.trim(),
      state: fFromState.value.trim(), zip: fFromZip.value.trim(), country: fFromCountry.value.trim()
    };
    const to = {
      name: fToName.value.trim(), addr: fToAddr.value.trim(), city: fToCity.value.trim(),
      state: fToState.value.trim(), zip: fToZip.value.trim(), country: fToCountry.value.trim()
    };
    const pkg = {
      weight: fWeight.value.trim(), len: fLen.value.trim(), wid: fWid.value.trim(), hgt: fHgt.value.trim(),
      value: fValue.value.trim(), method: fMethod.value.trim(), tracking: fTracking.value.trim(),
      orderDate: fOrderDate.value.trim(), orderNum: fOrderNum.value.trim()
    };

    const lines = [];
    lines.push('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Shipping Label</title>');
    lines.push('<style>body{font-family:sans-serif;font-size:12px;color:#111;}');
    lines.push('.label{border:2px solid #111;padding:14px;width:100%;box-sizing:border-box;page-break-after:avoid;}');
    lines.push('.label-row{display:flex;justify-content:space-between;gap:16px;}');
    lines.push('.label-col{flex:1;min-width:0;}');
    lines.push('.label h3{margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;border-bottom:1px solid #ddd;padding-bottom:4px;}');
    lines.push('.label p{margin:0 0 4px;line-height:1.4;}');
    lines.push('.bold{font-weight:700;}');
    lines.push('.slip{border:1px solid #999;padding:16px;margin-top:16px;page-break-after:avoid;}');
    lines.push('.slip h3{margin:0 0 10px;font-size:13px;color:#1a3a5c;border-bottom:2px solid #1a3a5c;padding-bottom:4px;}');
    lines.push('table{width:100%;border-collapse:collapse;font-size:11px;}');
    lines.push('th{background:#eee;text-align:left;padding:6px 8px;border:1px solid #999;font-weight:700;}');
    lines.push('td{padding:6px 8px;border:1px solid #999;vertical-align:top;}');
    lines.push('tr.total td{font-weight:700;background:#f5f7fa;}');
    lines.push('</style></head><body>');
    lines.push('<div class="label">');
    lines.push('<div class="label-row">');
    lines.push('<div class="label-col"><h3>From</h3>');
    lines.push('<p class="bold">' + escHtml(from.name) + '</p>');
    lines.push('<p>' + escHtml(from.addr) + '</p>');
    lines.push('<p>' + escHtml(from.city) + ', ' + escHtml(from.state) + ' ' + escHtml(from.zip) + '</p>');
    lines.push('<p>' + escHtml(from.country) + '</p></div>');
    lines.push('<div class="label-col"><h3>To</h3>');
    lines.push('<p class="bold">' + escHtml(to.name) + '</p>');
    lines.push('<p>' + escHtml(to.addr) + '</p>');
    lines.push('<p>' + escHtml(to.city) + ', ' + escHtml(to.state) + ' ' + escHtml(to.zip) + '</p>');
    lines.push('<p>' + escHtml(to.country) + '</p></div>');
    lines.push('</div>');
    lines.push('<p><span class="bold">Method:</span> ' + escHtml(pkg.method) + '</p>');
    lines.push('<p><span class="bold">Weight:</span> ' + escHtml(pkg.weight) + ' kg&nbsp;&nbsp;|&nbsp;&nbsp;<span class="bold">Size:</span> ' + escHtml(pkg.len) + '×' + escHtml(pkg.wid) + '×' + escHtml(pkg.hgt) + ' cm</p>');
    lines.push('<p><span class="bold">Order:</span> ' + escHtml(pkg.orderNum) + '&nbsp;&nbsp;<span class="bold">Date:</span> ' + escHtml(pkg.orderDate) + '</p>');
    if (pkg.tracking) lines.push('<p><span class="bold">Tracking:</span> ' + escHtml(pkg.tracking) + '</p>');
    if (pkg.value) lines.push('<p><span class="bold">Declared value:</span> ' + escHtml(pkg.value) + '</p>');
    lines.push('</div>');
    lines.push('<div class="slip"><h3>Packing Slip</h3>');
    lines.push('<table><thead><tr><th>SKU</th><th>Item</th><th>Qty</th></tr></thead><tbody>');
    for (const it of items) {
      lines.push('<tr><td>' + escHtml(it.sku) + '</td><td>' + escHtml(it.name) + '</td><td>' + escHtml(it.qty) + '</td></tr>');
    }
    lines.push('</tbody></table></div>');
    lines.push('</body></html>');
    return lines.join('\n');
  }

  genBtn.addEventListener('click', async () => {
    setBusy(true); showProgress(true); setProgress(0, 'Validating…');
    status.textContent = 'Generating label…';
    try {
      setProgress(20, 'Reading inputs…');
      await new Promise(r => setTimeout(r, 10));
      const html = buildLabel();
      setProgress(60, 'Rendering preview…');
      prevBody.innerHTML = html; // safe: built entirely from escHtml-escaped inputs
      prevCard.style.display = 'block';
      printBtn.style.display = 'inline-block'; printBtn.disabled = false;
      dlBtn.style.display = 'inline-block'; dlBtn.disabled = false;
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      dlBtn.onclick = null;
      dlBtn.href = url;
      dlBtn.download = 'shipping-label.html';
      status.textContent = 'Label generated.';
      copyBtn.disabled = false;
      setProgress(100, 'Done.');
    } catch (err) {
      showProgress(false); status.textContent = 'Generation failed: ' + (err && err.message ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  });

  printBtn.addEventListener('click', () => {
    window.print();
  });

  copyBtn.addEventListener('click', () => {
    const url = new URL(location.origin + '/?tool=shipping-label-packing-slip-generator');
    const text = url.toString();
    const done = () => { copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy shareable link'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fb);
    } else fb();
    function fb() {
      const ta = document.createElement('textarea'); ta.value = text;
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  });

  closePrev.addEventListener('click', () => {
    prevCard.style.display = 'none'; prevBody.innerHTML = '';
  });
}
