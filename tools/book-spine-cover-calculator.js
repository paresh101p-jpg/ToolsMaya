export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:12px;';

  const makeField = (label, type, val, opts = {}) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      for (const [v, t] of opts.items) {
        const o = document.createElement('option');
        o.value = String(v);
        o.textContent = t;
        if (String(v) === String(val)) o.selected = true;
        el.appendChild(o);
      }
    } else {
      el = document.createElement('input');
      el.type = 'number';
      el.value = String(val);
      if (opts.min !== undefined) el.min = String(opts.min);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const trimF = makeField('Trim Size', 'select', '6x9', {
    items: [['6x9', '6" × 9" (Trade)'], ['5.5x8.5', '5.5" × 8.5" (Digest)'], ['8.5x11', '8.5" × 11" (Workbook)'], ['5.83x8.27', 'A5 (5.83" × 8.27")']]
  });
  const pagesF = makeField('Interior Page Count', 'number', 220, { min: 24 });
  const paperF = makeField('Paper Type', 'select', '0.0025', {
    items: [['0.002252', 'White B&W (0.002252"/pg)'], ['0.0025', 'Cream B&W (0.0025"/pg)'], ['0.002347', 'Premium Color (0.002347"/pg)']]
  });

  grid.append(trimF.wrap, pagesF.wrap, paperF.wrap);

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';
  const makeCard = (t) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:14px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    l.textContent = t;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(l, v);
    return { c, v };
  };

  const cSpine = makeCard('Spine Width');
  const cCoverIn = makeCard('Full Cover (Inches)');
  const cCoverMm = makeCard('Full Cover (mm)');
  const cCoverPx = makeCard('300 DPI Pixels');
  cards.append(cSpine.c, cCoverIn.c, cCoverMm.c, cCoverPx.c);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Cover Dimensions';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const [tw, th] = trimF.el.value.split('x').map(Number);
    const pages = Math.max(24, Number(pagesF.el.value) || 24);
    const cal = Number(paperF.el.value) || 0.0025;
    const bleed = 0.125;

    const spineIn = pages * cal;
    const fullWIn = tw * 2 + spineIn + bleed * 2;
    const fullHIn = th + bleed * 2;

    const fullWMm = fullWIn * 25.4;
    const fullHMm = fullHIn * 25.4;
    const pxW = Math.round(fullWIn * 300);
    const pxH = Math.round(fullHIn * 300);

    cSpine.v.textContent = `${spineIn.toFixed(3)}" (${(spineIn * 25.4).toFixed(1)} mm)`;
    cCoverIn.v.textContent = `${fullWIn.toFixed(3)}" × ${fullHIn.toFixed(3)}"`;
    cCoverMm.v.textContent = `${fullWMm.toFixed(1)} × ${fullHMm.toFixed(1)} mm`;
    cCoverPx.v.textContent = `${pxW} × ${pxH} px`;

    lastSummary = [
      `Print Book Cover Dimensions (${tw}"×${th}", ${pages} pages)`,
      `Spine Width: ${spineIn.toFixed(3)}" (${(spineIn * 25.4).toFixed(2)} mm)`,
      `Full Wrap Cover (with 0.125" bleed): ${fullWIn.toFixed(3)}" × ${fullHIn.toFixed(3)}"`,
      `300 DPI Canvas: ${pxW} × ${pxH} px`
    ].join('\n');
  };

  for (const f of [trimF, pagesF, paperF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Cover Dimensions'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
