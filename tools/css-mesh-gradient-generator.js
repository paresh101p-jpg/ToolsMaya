function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

const PRESETS = [
  { name: 'Aurora', bg: '#0f172a', pts: [['#6366f1', 15, 20], ['#ec4899', 80, 18], ['#06b6d4', 25, 82], ['#8b5cf6', 78, 78]] },
  { name: 'Sunset', bg: '#1e1b4b', pts: [['#f97316', 20, 25], ['#ef4444', 75, 20], ['#eab308', 50, 75], ['#ec4899', 85, 80]] },
  { name: 'Mint', bg: '#064e3b', pts: [['#10b981', 20, 20], ['#34d399', 80, 25], ['#3b82f6', 20, 80], ['#06b6d4', 82, 78]] },
  { name: 'Peach', bg: '#450a0a', pts: [['#fb7185', 18, 22], ['#fdba74', 78, 25], ['#f43f5e', 30, 80], ['#fbbf24', 80, 76]] }
];

function randHex() {
  return '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
}

export function mount(container) {
  const wrap = el('div', 'max-width:920px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';

  const previewCard = el('div', cardCss + 'display:grid;gap:12px;');
  const preview = el('div', 'width:100%;height:300px;border-radius:12px;border:1px solid rgba(255,255,255,0.15);');

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const randBtn = el('button', 'padding:9px 15px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', '🎲 Randomize');
  randBtn.type = 'button';
  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy CSS');
  copyBtn.type = 'button';
  const dlBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download 1080p PNG');
  dlBtn.type = 'button';
  btnRow.append(randBtn, copyBtn, dlBtn);

  PRESETS.forEach((p) => {
    const b = el('button', 'padding:7px 12px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.18));background:transparent;color:var(--text-muted,#9aa4b2);font-size:0.8rem;cursor:pointer;', p.name);
    b.type = 'button';
    b.addEventListener('click', () => {
      state.bg = p.bg;
      state.pts = p.pts.map(([c, x, y]) => ({ c, x, y }));
      syncInputs();
      render();
    });
    btnRow.appendChild(b);
  });

  previewCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'CSS Mesh Gradient Generator'), preview, btnRow);

  const ctrlCard = el('div', cardCss + 'display:grid;gap:12px;');
  const bgRow = el('div', 'display:flex;align-items:center;gap:10px;');
  const bgIn = el('input', 'width:44px;height:34px;border:none;background:transparent;cursor:pointer;');
  bgIn.type = 'color';
  bgRow.append(el('span', 'font-size:0.88rem;font-weight:600;', 'Base Background Color:'), bgIn);

  const ptsWrap = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;');
  const cssOut = el('textarea', 'width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:#86efac;font-family:monospace;font-size:0.82rem;min-height:110px;resize:vertical;');
  cssOut.readOnly = true;

  ctrlCard.append(bgRow, ptsWrap, el('div', 'font-size:0.85rem;font-weight:700;', 'Generated CSS Code'), cssOut);
  wrap.append(previewCard, ctrlCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side mesh gradient studio. Export CSS or 1920×1080 PNG.'));
  container.replaceChildren(wrap);

  const state = {
    bg: PRESETS[0].bg,
    pts: PRESETS[0].pts.map(([c, x, y]) => ({ c, x, y }))
  };

  function getCssBg() {
    return state.pts.map((p) => `radial-gradient(at ${p.x}% ${p.y}%, ${p.c} 0px, transparent 55%)`).join(',\n  ');
  }

  function render() {
    const layers = getCssBg();
    preview.style.backgroundColor = state.bg;
    preview.style.backgroundImage = layers.replace(/\n/g, ' ');
    cssOut.value = `background-color: ${state.bg};\nbackground-image:\n  ${layers};`;
  }

  function syncInputs() {
    bgIn.value = state.bg;
    ptsWrap.replaceChildren();
    state.pts.forEach((p, idx) => {
      const box = el('div', 'padding:10px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));display:grid;gap:6px;');
      const head = el('div', 'display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;font-weight:700;');
      const cIn = el('input', 'width:34px;height:26px;border:none;background:transparent;cursor:pointer;');
      cIn.type = 'color'; cIn.value = p.c;
      cIn.addEventListener('input', () => { p.c = cIn.value; render(); });
      head.append(el('span', '', `Point ${idx + 1}`), cIn);

      const xIn = el('input'); xIn.type = 'range'; xIn.min = '0'; xIn.max = '100'; xIn.value = String(p.x);
      xIn.addEventListener('input', () => { p.x = Number(xIn.value); render(); });
      const yIn = el('input'); yIn.type = 'range'; yIn.min = '0'; yIn.max = '100'; yIn.value = String(p.y);
      yIn.addEventListener('input', () => { p.y = Number(yIn.value); render(); });

      box.append(head, el('div', 'font-size:0.72rem;color:var(--text-muted,#9aa4b2);', 'X Position'), xIn, el('div', 'font-size:0.72rem;color:var(--text-muted,#9aa4b2);', 'Y Position'), yIn);
      ptsWrap.appendChild(box);
    });
  }

  bgIn.addEventListener('input', () => { state.bg = bgIn.value; render(); });
  randBtn.addEventListener('click', () => {
    state.bg = '#0f172a';
    state.pts = state.pts.map(() => ({
      c: randHex(),
      x: Math.floor(Math.random() * 90) + 5,
      y: Math.floor(Math.random() * 90) + 5
    }));
    syncInputs();
    render();
  });
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(cssOut.value).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy CSS'; }, 1200);
    }).catch(() => {});
  });
  dlBtn.addEventListener('click', () => {
    const c = document.createElement('canvas');
    c.width = 1920; c.height = 1080;
    const ctx = c.getContext('2d');
    ctx.fillStyle = state.bg;
    ctx.fillRect(0, 0, c.width, c.height);
    state.pts.forEach((p) => {
      const x = (p.x / 100) * c.width;
      const y = (p.y / 100) * c.height;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 1050);
      g.addColorStop(0, p.c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, c.width, c.height);
    });
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'mesh-gradient-1080p.png';
    a.click();
  });

  syncInputs();
  render();
}
