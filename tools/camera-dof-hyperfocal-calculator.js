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
      if (opts.step !== undefined) el.step = String(opts.step);
    }
    el.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(el);
    return { wrap, el };
  };

  const sensF = makeField('Camera Sensor (CoC)', 'select', '0.03', {
    items: [
      ['0.03', 'Full Frame 35mm (0.030 mm)'],
      ['0.02', 'APS-C Sony/Nikon/Fuji (0.020 mm)'],
      ['0.019', 'APS-C Canon (0.019 mm)'],
      ['0.015', 'Micro Four Thirds (0.015 mm)'],
      ['0.011', '1-Inch Sensor (0.011 mm)']
    ]
  });
  const focalF = makeField('Focal Length (mm)', 'number', 50, { min: 8, step: 1 });
  const fstopF = makeField('Aperture (f-stop)', 'number', 2.8, { min: 0.95, step: 0.1 });
  const distF = makeField('Subject Distance (meters)', 'number', 3.0, { min: 0.2, step: 0.1 });

  grid.append(sensF.wrap, focalF.wrap, fstopF.wrap, distF.wrap);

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

  const cNear = makeCard('Near Focus Limit');
  const cFar = makeCard('Far Focus Limit');
  const cTotal = makeCard('Total Depth of Field');
  const cHyper = makeCard('Hyperfocal Distance');
  cards.append(cNear.c, cFar.c, cTotal.c, cHyper.c);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy DoF Field Notes';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(grid, cards, copyBtn);
  container.appendChild(root);

  let lastSummary = '';

  const update = () => {
    const coc = Number(sensF.el.value) || 0.03;
    const f = Math.max(4, Number(focalF.el.value) || 50);
    const N = Math.max(0.7, Number(fstopF.el.value) || 2.8);
    const sMm = Math.max(200, (Number(distF.el.value) || 3) * 1000);

    const H = (f * f) / (N * coc) + f;
    const nearMm = (sMm * (H - f)) / (H + sMm - 2 * f);
    const farMm = sMm >= H ? Infinity : (sMm * (H - f)) / (H - sMm);
    const totalMm = farMm === Infinity ? Infinity : farMm - nearMm;

    const fmtM = (mm) => (mm === Infinity ? '∞ (Infinity)' : `${(mm / 1000).toFixed(2)} m`);
    cNear.v.textContent = fmtM(nearMm);
    cFar.v.textContent = fmtM(farMm);
    cTotal.v.textContent = fmtM(totalMm);
    cHyper.v.textContent = fmtM(H);

    lastSummary = [
      `DoF & Hyperfocal Notes (${f}mm f/${N} @ ${(sMm / 1000).toFixed(1)}m)`,
      `Near: ${fmtM(nearMm)} | Far: ${fmtM(farMm)} | Total DoF: ${fmtM(totalMm)}`,
      `Hyperfocal Distance: ${fmtM(H)}`
    ].join('\n');
  };

  for (const f of [sensF, focalF, fstopF, distF]) {
    f.el.addEventListener('input', update);
    f.el.addEventListener('change', update);
  }

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy DoF Field Notes'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
