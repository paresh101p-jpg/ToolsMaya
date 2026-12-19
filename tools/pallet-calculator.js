// Tools Maya — Pallet Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Calculates how many cartons fit on a pallet (layer-by-layer), total weight, pallet utilization.

const STORAGE_KEY = 'toolsmaya-pallet-calculator';

function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nf(v) {
  const n = Number(v);
  if (!isFinite(n)) return '0';
  return n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function mount(container) {
  if (!container) return;
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'plt-tool';
  root.style.fontFamily = 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
  root.style.maxWidth = '860px';
  root.style.margin = '0 auto';
  root.style.padding = '16px';
  root.style.color = '#111827';

  const style = document.createElement('style');
  style.textContent =
    '.plt-tool *{box-sizing:border-box;}' +
    '.plt-card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:18px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);}' +
    '.plt-title{font-size:1.2rem;font-weight:700;margin:0 0 10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.plt-title em{font-weight:400;font-size:.88rem;color:#6b7280;}' +
    '.plt-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.plt-field label{font-size:.86rem;color:#374151;font-weight:600;}' +
    '.plt-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.94rem;background:#fff;min-width:0;}' +
    '.plt-input:focus{outline:none;border-color:#7c3aed;}' +
    '.plt-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;}' +
    '.plt-col{flex:1;min-width:130px;}' +
    '.plt-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:9px 14px;font-size:.88rem;cursor:pointer;color:#111827;}' +
    '.plt-btn.primary{background:#7c3aed;color:#fff;border-color:#7c3aed;}' +
    '.plt-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.plt-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}' +
    '.plt-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}' +
    '.plt-progress-bar{height:100%;background:#7c3aed;width:0%;transition:width .15s;}' +
    '.plt-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}' +
    '.plt-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.plt-result{border:1px solid #e5e7eb;border-radius:12px;padding:16px;background:#f8fafc;display:none;flex-direction:column;gap:12px;margin-top:10px;}' +
    '.plt-result-head{font-weight:700;color:#3730a3;display:flex;justify-content:space-between;}' +
    '.plt-stat{display:flex;gap:16px;flex-wrap:wrap;}' +
    '.plt-stat-item{flex:1;min-width:140px;border:1px solid #e5e7eb;border-radius:10px;padding:12px;background:#fff;}' +
    '.plt-stat-item .big{font-size:1.5rem;font-weight:800;color:#111;}' +
    '.plt-stat-item .lbl{font-size:.8rem;color:#6b7280;margin-top:4px;}' +
    '.plt-table-wrap{overflow-x:auto;border:1px solid #e5e7eb;border-radius:10px;}' +
    '.plt-table{width:100%;border-collapse:collapse;font-size:.88rem;}' +
    '.plt-table th{background:#f1f5f9;text-align:left;padding:8px 10px;border:1px solid #cbd5e1;font-weight:700;white-space:nowrap;}' +
    '.plt-table td{padding:8px 10px;border:1px solid #cbd5e1;vertical-align:top;white-space:nowrap;}' +
    '.plt-table tr:nth-child(even) td{background:#fafbfc;}' +
    '.plt-hint{font-size:.82rem;color:#6b7280;}' +
    '@media (max-width:640px){.plt-card{padding:14px;}.plt-actions{flex-direction:column;}.plt-row{flex-direction:column;}}';
  root.appendChild(style);

  // ---------- Card 1: Pallet & carton dimensions ----------
  const palCard = document.createElement('div'); palCard.className = 'plt-card';
  const palTitle = document.createElement('h2'); palTitle.className = 'plt-title';
  palTitle.innerHTML = '<span aria-hidden="true">🪵</span> Pallet Calculator <em>— cartons per pallet, free & offline</em>';
  palCard.appendChild(palTitle);
  const palNote = document.createElement('div'); palNote.className = 'plt-note';
  palNote.textContent = 'Work out how many cartons fit on a pallet, layer by layer, plus total weight and pallet utilization. Everything stays in your browser.';
  palCard.appendChild(palNote);

  const makeField = (id, label, type, placeholder, value) => {
    const box = document.createElement('div'); box.className = 'plt-field plt-col';
    const lab = document.createElement('label'); lab.textContent = label;
    const el = document.createElement(type === 'select' ? 'select' : 'input');
    el.id = id;
    if (type === 'select') {
      el.className = 'plt-input';
      ['cm', 'in'].forEach(u => { const o = document.createElement('option'); o.value = u; o.textContent = u; el.appendChild(o); });
    } else {
      el.type = type; el.className = 'plt-input';
      if (placeholder) el.placeholder = placeholder;
      if (value !== undefined) el.value = value;
    }
    box.appendChild(lab); box.appendChild(el); return box;
  };

  const fUnit = makeField('plt-unit', 'Unit', 'select', '', 'cm');
  const fPalLen = makeField('plt-pal-len', 'Pallet length', 'text', '120', '');
  const fPalWid = makeField('plt-pal-wid', 'Pallet width', 'text', '100', '');
  const fPalHgt = makeField('plt-pal-hgt', 'Pallet height', 'text', '150', '');
  const fPalMaxWt = makeField('plt-pal-max-wt', 'Max pallet weight', 'text', '1000', '');
  const fPalWt = makeField('plt-pal-wt', 'Pallet own weight', 'text', '20', '');
  const fBoxLen = makeField('plt-box-len', 'Carton length', 'text', '60', '');
  const fBoxWid = makeField('plt-box-wid', 'Carton width', 'text', '40', '');
  const fBoxHgt = makeField('plt-box-hgt', 'Carton height', 'text', '40', '');
  const fBoxWt = makeField('plt-box-wt', 'Carton weight', 'text', '10', '');

  const r1 = document.createElement('div'); r1.className = 'plt-row'; r1.appendChild(fUnit); r1.appendChild(fPalLen); r1.appendChild(fPalWid);
  const r2 = document.createElement('div'); r2.className = 'plt-row'; r2.appendChild(fPalHgt); r2.appendChild(fPalMaxWt); r2.appendChild(fPalWt);
  const r3 = document.createElement('div'); r3.className = 'plt-row'; r3.appendChild(fBoxLen); r3.appendChild(fBoxWid); r3.appendChild(fBoxHgt);
  const r4 = document.createElement('div'); r4.className = 'plt-row'; r4.appendChild(fBoxWt);

  palCard.appendChild(r1); palCard.appendChild(r2); palCard.appendChild(r3); palCard.appendChild(r4);
  root.appendChild(palCard);

  // ---------- Progress ----------
  const progWrap = document.createElement('div');
  const progress = document.createElement('div'); progress.className = 'plt-progress';
  const bar = document.createElement('div'); bar.className = 'plt-progress-bar';
  progress.appendChild(bar);
  const status = document.createElement('div'); status.className = 'plt-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  // ---------- Actions ----------
  const actions = document.createElement('div'); actions.className = 'plt-actions';
  const calcBtn = document.createElement('button'); calcBtn.className = 'plt-btn primary'; calcBtn.textContent = 'Calculate pallet load';
  const printBtn = document.createElement('button'); printBtn.className = 'plt-btn'; printBtn.textContent = 'Print'; printBtn.style.display = 'none';
  const dlBtn = document.createElement('button'); dlBtn.className = 'plt-btn'; dlBtn.textContent = 'Download report.html'; dlBtn.style.display = 'none';
  const copyBtn = document.createElement('button'); copyBtn.className = 'plt-btn'; copyBtn.textContent = 'Copy shareable link'; copyBtn.disabled = true;
  actions.appendChild(calcBtn); actions.appendChild(printBtn); actions.appendChild(dlBtn); actions.appendChild(copyBtn);
  root.appendChild(actions);

  // ---------- Result ----------
  const resCard = document.createElement('div'); resCard.className = 'plt-card plt-result';
  const resBody = document.createElement('div'); resBody.id = 'plt-res-body';
  resCard.appendChild(resBody);
  root.appendChild(resCard);

  const note = document.createElement('div'); note.className = 'plt-note';
  note.textContent = 'Simple footprint/height estimate. It does not account for overhang, interlocking patterns, or carrier stacking rules. Confirm with your carrier before shipping.';
  root.appendChild(note);

  container.appendChild(root);

  // ---------- Logic ----------
  function setBusy(b) {
    [fUnit, fPalLen, fPalWid, fPalHgt, fPalMaxWt, fPalWt, fBoxLen, fBoxWid, fBoxHgt, fBoxWt].forEach(el => { el.disabled = b; });
    calcBtn.disabled = b;
  }
  function showProgress(show) { progress.style.display = show ? 'block' : 'none'; bar.style.width = '0%'; }
  function setProgress(pct, msg) { bar.style.width = Math.round(Math.min(100, Math.max(0, pct))) + '%'; if (msg) status.textContent = msg; }
  function resetResult() {
    resCard.style.display = 'none';
    resBody.innerHTML = '';
    printBtn.style.display = 'none';
    dlBtn.style.display = 'none';
    copyBtn.disabled = true;
  }
  fUnit.addEventListener('change', resetResult);
  [fPalLen, fPalWid, fPalHgt, fPalMaxWt, fPalWt, fBoxLen, fBoxWid, fBoxHgt, fBoxWt].forEach(el => el.addEventListener('input', resetResult));

  function posVal(id) {
    const v = Number(document.getElementById(id).value);
    return isFinite(v) && v > 0 ? v : null;
  }

  function fit(cartonL, cartonW, cartonH, palLen, palWid, palHgt) {
    const perLayerL = Math.floor(palLen / cartonL);
    const perLayerW = Math.floor(palWid / cartonW);
    const perLayer = perLayerL * perLayerW;
    const layers = Math.floor(palHgt / cartonH);
    return { perLayer, layers, total: perLayer * layers };
  }

  function calc() {
    const unit = fUnit.value;
    const palLen = posVal('plt-pal-len'), palWid = posVal('plt-pal-wid'), palHgt = posVal('plt-pal-hgt');
    const palMaxWt = posVal('plt-pal-max-wt'), palWt = posVal('plt-pal-wt') || 0;
    const boxLen = posVal('plt-box-len'), boxWid = posVal('plt-box-wid'), boxHgt = posVal('plt-box-hgt');
    const boxWt = posVal('plt-box-wt');
    if (!palLen || !palWid || !palHgt || !palMaxWt || !boxLen || !boxWid || !boxHgt || !boxWt) return null;

    const a = fit(boxLen, boxWid, boxHgt, palLen, palWid, palHgt);
    const b = fit(boxWid, boxLen, boxHgt, palLen, palWid, palHgt);
    const best = (a.total >= b.total) ? a : b;

    const totalBoxes = best.total;
    const totalCartonWt = totalBoxes * boxWt;
    const totalWt = totalCartonWt + palWt;
    const palVol = palLen * palWid * palHgt;
    const boxVol = boxLen * boxWid * boxHgt;
    const volUsed = totalBoxes * boxVol;
    const volPct = palVol > 0 ? Math.min(100, (volUsed / palVol) * 100) : 0;
    const wtPct = palMaxWt > 0 ? Math.min(100, (totalWt / palMaxWt) * 100) : 0;

    return { unit, palLen, palWid, palHgt, palMaxWt, palWt, boxLen, boxWid, boxHgt, boxWt, best, totalBoxes, totalCartonWt, totalWt, volPct, wtPct };
  }

  function render(res) {
    resCard.style.display = 'block';
    const wtUnit = res.unit === 'cm' ? 'kg' : 'lb';
    const rows = [];
    rows.push('<table class="plt-table"><thead><tr><th>Item</th><th>Value</th></tr></thead><tbody>');
    rows.push('<tr><td>Cartons per layer</td><td>' + escHtml(res.best.perLayer) + '</td></tr>');
    rows.push('<tr><td>Layers</td><td>' + escHtml(res.best.layers) + '</td></tr>');
    rows.push('<tr><td>Total cartons</td><td><strong>' + escHtml(res.totalBoxes) + '</strong></td></tr>');
    rows.push('<tr><td>Carton weight total</td><td>' + escHtml(nf(res.totalCartonWt)) + ' ' + escHtml(wtUnit) + '</td></tr>');
    rows.push('<tr><td>Pallet own weight</td><td>' + escHtml(nf(res.palWt)) + ' ' + escHtml(wtUnit) + '</td></tr>');
    rows.push('<tr><td>Gross pallet weight</td><td><strong>' + escHtml(nf(res.totalWt)) + ' ' + escHtml(wtUnit) + '</strong></td></tr>');
    rows.push('<tr><td>Max pallet weight</td><td>' + escHtml(nf(res.palMaxWt)) + ' ' + escHtml(wtUnit) + '</td></tr>');
    rows.push('<tr><td>Weight utilization</td><td>' + escHtml(res.wtPct.toFixed(1)) + '%</td></tr>');
    rows.push('<tr><td>Volume utilization</td><td>' + escHtml(res.volPct.toFixed(1)) + '%</td></tr>');
    rows.push('</tbody></table>');
    resBody.innerHTML = rows.join('');
    printBtn.style.display = 'inline-block';
    dlBtn.style.display = 'inline-block';
    const html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Pallet Load Plan</title></head><body>' + resBody.innerHTML + '</body></html>';
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    dlBtn.onclick = null;
    dlBtn.href = url;
    dlBtn.download = 'pallet-load-plan.html';
    copyBtn.disabled = false;
  }

  calcBtn.addEventListener('click', async () => {
    setBusy(true); showProgress(true); setProgress(0, 'Validating…');
    resetResult();
    try {
      setProgress(30, 'Reading dimensions…');
      await new Promise(r => setTimeout(r, 10));
      const res = calc();
      setProgress(60, 'Computing layers…');
      if (!res) { showProgress(false); status.textContent = 'Please enter valid positive numbers for all fields.'; return; }
      setProgress(90, 'Rendering plan…');
      render(res);
      status.textContent = 'Pallet plan ready.';
      setProgress(100, 'Done.');
    } catch (err) {
      showProgress(false); status.textContent = 'Calculation failed: ' + (err && err.message ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  });

  printBtn.addEventListener('click', () => { window.print(); });

  copyBtn.addEventListener('click', () => {
    const url = new URL(location.origin + '/?tool=pallet-calculator');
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
}
