export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const stage = document.createElement('div');
  stage.style.cssText = 'padding:36px 20px;border-radius:14px;background:linear-gradient(135deg,#6366f1 0%,#ec4899 50%,#f59e0b 100%);display:flex;align-items:center;justify-content:center;';

  const glassCard = document.createElement('div');
  glassCard.style.cssText = 'width:100%;max-width:340px;padding:24px;color:#fff;';
  const gTitle = document.createElement('div');
  gTitle.style.cssText = 'font-size:18px;font-weight:700;margin-bottom:6px;';
  gTitle.textContent = 'Glassmorphism Card';
  const gSub = document.createElement('div');
  gSub.style.cssText = 'font-size:13px;opacity:.9;line-height:1.45;';
  gSub.textContent = 'Adjust blur, transparency, saturation, and border radius below to preview live.';
  glassCard.append(gTitle, gSub);
  stage.appendChild(glassCard);

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;';

  const makeSlider = (label, min, max, step, val, unit) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    const top = document.createElement('span');
    const vSpan = document.createElement('span');
    vSpan.textContent = `${val}${unit}`;
    top.textContent = `${label}: `;
    top.appendChild(vSpan);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(val);
    inp.oninput = () => { vSpan.textContent = `${inp.value}${unit}`; update(); };
    wrap.append(top, inp);
    return { wrap, inp };
  };

  const blurC = makeSlider('Blur', 0, 32, 1, 14, 'px');
  const opC = makeSlider('Opacity', 0.05, 0.65, 0.01, 0.20, '');
  const satC = makeSlider('Saturation', 100, 220, 5, 160, '%');
  const radC = makeSlider('Border Radius', 0, 32, 1, 16, 'px');
  const brdC = makeSlider('Border Opacity', 0, 0.6, 0.02, 0.28, '');
  grid.append(blurC.wrap, opC.wrap, satC.wrap, radC.wrap, brdC.wrap);

  const cssOut = document.createElement('textarea');
  cssOut.readOnly = true;
  cssOut.rows = 6;
  cssOut.style.cssText = 'width:100%;font-family:monospace;font-size:12px;padding:12px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:#0f172a;color:#e2e8f0;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-primary';
  copyBtn.textContent = 'Copy Glassmorphism CSS';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(stage, grid, cssOut, copyBtn);
  container.appendChild(root);

  const update = () => {
    const blur = blurC.inp.value;
    const op = opC.inp.value;
    const sat = satC.inp.value;
    const rad = radC.inp.value;
    const brd = brdC.inp.value;

    const bg = `rgba(255, 255, 255, ${op})`;
    const bd = `blur(${blur}px) saturate(${sat}%)`;
    const border = `1px solid rgba(255, 255, 255, ${brd})`;

    glassCard.style.background = bg;
    glassCard.style.backdropFilter = bd;
    glassCard.style.webkitBackdropFilter = bd;
    glassCard.style.borderRadius = `${rad}px`;
    glassCard.style.border = border;
    glassCard.style.boxShadow = '0 8px 32px rgba(15, 23, 42, 0.2)';

    cssOut.value = `.glass-card {
  background: ${bg};
  backdrop-filter: ${bd};
  -webkit-backdrop-filter: ${bd};
  border-radius: ${rad}px;
  border: ${border};
  box-shadow: 0 8px 32px rgba(15, 23, 42, 0.2);
}`;
  };

  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(cssOut.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Glassmorphism CSS'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  update();
}
