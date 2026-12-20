export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const fmtSel = document.createElement('select');
  fmtSel.style.cssText = inputStyle;
  [
    { v: 'image/png', t: 'PNG (Transparent)' },
    { v: 'image/webp', t: 'WebP (Smallest)' },
  ].forEach((f) => {
    const opt = document.createElement('option');
    opt.value = f.v;
    opt.textContent = f.t;
    fmtSel.appendChild(opt);
  });

  const sizeInp = document.createElement('input');
  sizeInp.type = 'number';
  sizeInp.value = '512';
  sizeInp.min = '32';
  sizeInp.max = '4096';
  sizeInp.style.cssText = inputStyle;

  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = '.svg,image/svg+xml';
  fileInp.style.cssText = inputStyle;

  topRow.appendChild(makeField('Output Format', fmtSel));
  topRow.appendChild(makeField('Output Width (px)', sizeInp));
  topRow.appendChild(makeField('Or Upload .SVG File', fileInp));

  const svgInp = document.createElement('textarea');
  svgInp.rows = 5;
  svgInp.value = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#6366f1"/><path d="M35 52l10 10 20-24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  svgInp.style.cssText = inputStyle + 'font-family:monospace;resize:vertical;';

  inCard.appendChild(topRow);
  inCard.appendChild(makeField('Paste SVG Code', svgInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;justify-items:center;';

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'max-width:240px;max-height:240px;border-radius:12px;border:1px solid var(--border,rgba(255,255,255,0.12));background:repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%) 50% / 16px 16px;';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download Converted Image';
  dlBtn.style.cssText = 'padding:10px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  outCard.appendChild(canvas);
  outCard.appendChild(dlBtn);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function render() {
    const w = Math.min(4096, Math.max(32, Math.floor(Number(sizeInp.value) || 512)));
    const blob = new Blob([svgInp.value], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const aspect = img.height && img.width ? img.height / img.width : 1;
      const h = Math.round(w * aspect);
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  fileInp.addEventListener('change', async () => {
    const f = fileInp.files && fileInp.files[0];
    if (!f) return;
    svgInp.value = await f.text();
    render();
  });

  [svgInp, sizeInp, fmtSel].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  dlBtn.addEventListener('click', () => {
    const ext = fmtSel.value === 'image/webp' ? 'webp' : 'png';
    const a = document.createElement('a');
    a.download = `toolsmaya-converted.${ext}`;
    a.href = canvas.toDataURL(fmtSel.value, 0.92);
    a.click();
  });

  render();
}
