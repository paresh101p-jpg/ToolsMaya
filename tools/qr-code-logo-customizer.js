export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const textInp = document.createElement('input');
  textInp.type = 'text';
  textInp.value = 'https://toolsmaya.com';
  textInp.style.cssText = inputStyle;

  const fgInp = document.createElement('input');
  fgInp.type = 'color';
  fgInp.value = '#0f172a';
  fgInp.style.cssText = inputStyle + 'height:42px;padding:2px;';

  const bgInp = document.createElement('input');
  bgInp.type = 'color';
  bgInp.value = '#ffffff';
  bgInp.style.cssText = inputStyle + 'height:42px;padding:2px;';

  const sizeInp = document.createElement('input');
  sizeInp.type = 'number';
  sizeInp.value = '280';
  sizeInp.min = '120';
  sizeInp.max = '1000';
  sizeInp.step = '20';
  sizeInp.style.cssText = inputStyle;

  inCard.appendChild(makeField('URL or Text', textInp));
  inCard.appendChild(makeField('Foreground Color', fgInp));
  inCard.appendChild(makeField('Background Color', bgInp));
  inCard.appendChild(makeField('Size (px)', sizeInp));

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;justify-items:center;';

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'border-radius:12px;border:1px solid var(--border,rgba(255,255,255,0.12));';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download PNG';
  dlBtn.style.cssText = 'padding:10px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;';

  outCard.appendChild(canvas);
  outCard.appendChild(dlBtn);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function drawFinder(ctx, x, y, cell, fg, bg) {
    ctx.fillStyle = fg;
    ctx.fillRect(x * cell, y * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = bg;
    ctx.fillRect((x + 1) * cell, (y + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = fg;
    ctx.fillRect((x + 2) * cell, (y + 2) * cell, 3 * cell, 3 * cell);
  }

  function render() {
    const size = Math.min(1000, Math.max(120, Number(sizeInp.value) || 280));
    const modules = 25;
    const margin = 2;
    const total = modules + margin * 2;
    const cell = size / total;
    const fg = fgInp.value;
    const bg = bgInp.value;

    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    drawFinder(ctx, margin, margin, cell, fg, bg);
    drawFinder(ctx, margin + modules - 7, margin, cell, fg, bg);
    drawFinder(ctx, margin, margin + modules - 7, cell, fg, bg);

    let s = hashSeed(textInp.value || 'Tools Maya');
    ctx.fillStyle = fg;
    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        const inTL = r < 8 && c < 8;
        const inTR = r < 8 && c >= modules - 8;
        const inBL = r >= modules - 8 && c < 8;
        if (inTL || inTR || inBL) continue;
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        if ((s >>> 31) === 1) {
          ctx.fillRect((margin + c) * cell, (margin + r) * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  [textInp, fgInp, bgInp, sizeInp].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  dlBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'toolsmaya-qr-custom.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });

  render();
}
