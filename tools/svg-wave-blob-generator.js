export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const ctrlCard = document.createElement('div');
  ctrlCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;align-items:end;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const colorInp = document.createElement('input');
  colorInp.type = 'color';
  colorInp.value = '#6366f1';
  colorInp.style.cssText = inputStyle + 'height:40px;padding:2px;';

  const wavesInp = document.createElement('input');
  wavesInp.type = 'range';
  wavesInp.min = '1';
  wavesInp.max = '6';
  wavesInp.value = '3';
  wavesInp.style.cssText = 'width:100%;accent-color:var(--accent,#6366f1);';

  const ampInp = document.createElement('input');
  ampInp.type = 'range';
  ampInp.min = '20';
  ampInp.max = '140';
  ampInp.value = '70';
  ampInp.style.cssText = 'width:100%;accent-color:var(--accent,#6366f1);';

  const randBtn = document.createElement('button');
  randBtn.type = 'button';
  randBtn.textContent = 'Randomize Wave';
  randBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;height:40px;';

  ctrlCard.appendChild(makeField('Fill Color', colorInp));
  ctrlCard.appendChild(makeField('Wave Peaks', wavesInp));
  ctrlCard.appendChild(makeField('Wave Height', ampInp));
  ctrlCard.appendChild(randBtn);

  const previewCard = document.createElement('div');
  previewCard.style.cssText = cardStyle + 'padding:0;overflow:hidden;';

  const svgHost = document.createElement('div');
  svgHost.style.cssText = 'width:100%;line-height:0;background:var(--bg,#0d1117);';
  previewCard.appendChild(svgHost);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const codeBox = document.createElement('textarea');
  codeBox.rows = 5;
  codeBox.readOnly = true;
  codeBox.style.cssText = inputStyle + 'font-family:monospace;font-size:0.85rem;color:#86efac;resize:vertical;';

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:10px;align-items:center;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy SVG Code';
  copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  const statusMsg = document.createElement('span');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  actions.appendChild(copyBtn);
  actions.appendChild(statusMsg);

  outCard.appendChild(codeBox);
  outCard.appendChild(actions);

  wrap.appendChild(ctrlCard);
  wrap.appendChild(previewCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let seed = 1;

  function buildSvg() {
    const w = 1440;
    const h = 320;
    const peaks = Number(wavesInp.value) || 3;
    const amp = Number(ampInp.value) || 70;
    const color = colorInp.value || '#6366f1';

    const step = w / peaks;
    let d = `M 0 ${h / 2}`;
    for (let i = 0; i < peaks; i++) {
      const x1 = i * step + step * 0.5;
      const x2 = (i + 1) * step;
      const dir = (i + seed) % 2 === 0 ? -1 : 1;
      const y1 = h / 2 + dir * amp;
      const y2 = h / 2;
      d += ` Q ${x1.toFixed(0)} ${y1.toFixed(0)}, ${x2.toFixed(0)} ${y2.toFixed(0)}`;
    }
    d += ` L ${w} ${h} L 0 ${h} Z`;

    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = 'width:100%;height:180px;display:block;';

    const path = document.createElementNS(svgNs, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', color);
    svg.appendChild(path);

    svgHost.replaceChildren(svg);
    codeBox.value = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">\n  <path fill="${color}" d="${d}" />\n</svg>`;
  }

  randBtn.addEventListener('click', () => {
    seed += 1;
    buildSvg();
  });

  [colorInp, wavesInp, ampInp].forEach((el) => {
    el.addEventListener('input', buildSvg);
    el.addEventListener('change', buildSvg);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(codeBox.value);
      statusMsg.textContent = 'Copied to clipboard!';
      setTimeout(() => { statusMsg.textContent = ''; }, 2000);
    } catch {
      statusMsg.textContent = 'Copy failed — please copy manually.';
    }
  });

  buildSvg();
}
