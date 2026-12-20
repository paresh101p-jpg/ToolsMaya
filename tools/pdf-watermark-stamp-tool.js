function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function hexToRgb(hex) {
  const clean = (hex || '#6366f1').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function mount(container) {
  const wrap = el('div', 'max-width:960px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  // Upload card
  const uploadCard = el('div', cardCss + 'display:grid;gap:12px;');
  const uploadRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const fileIn = el('input', 'display:none;');
  fileIn.type = 'file';
  fileIn.accept = 'application/pdf,image/*';

  const chooseBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Choose PDF / Image File');
  chooseBtn.type = 'button';
  const clearBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text-muted,#9aa4b2);font-weight:600;cursor:pointer;', '✕ Clear');
  clearBtn.type = 'button';
  const fileInfo = el('span', 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);', 'No file selected (live sample A4 page preview shown)');
  uploadRow.append(fileIn, chooseBtn, clearBtn, fileInfo);
  uploadCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'PDF Watermark & Custom Stamp Tool'), uploadRow);

  // Settings card
  const setCard = el('div', cardCss + 'display:grid;gap:14px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;');

  function makeField(lbl, control) {
    const d = el('div');
    d.append(el('label', labelCss, lbl), control);
    return d;
  }

  const textIn = el('input', inputCss);
  textIn.type = 'text';
  textIn.value = 'CONFIDENTIAL';

  const layoutSel = el('select', inputCss);
  [
    ['center', 'Single Center Stamp'],
    ['tiled', 'Tiled Diagonal Grid'],
    ['top-left', 'Top-Left Corner'],
    ['top-right', 'Top-Right Corner'],
    ['bottom-right', 'Bottom-Right Corner']
  ].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    if (v === 'tiled') o.selected = true;
    layoutSel.appendChild(o);
  });

  const sizeIn = el('input', inputCss);
  sizeIn.type = 'number'; sizeIn.min = '12'; sizeIn.max = '140'; sizeIn.value = '44';

  const opacityIn = el('input', inputCss);
  opacityIn.type = 'range'; opacityIn.min = '0.05'; opacityIn.max = '0.9'; opacityIn.step = '0.05'; opacityIn.value = '0.22';

  const angleIn = el('input', inputCss);
  angleIn.type = 'number'; angleIn.min = '-90'; angleIn.max = '90'; angleIn.value = '-35';

  const colorIn = el('input', 'width:100%;height:40px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);padding:2px;cursor:pointer;');
  colorIn.type = 'color'; colorIn.value = '#ef4444';

  const stampDate = el('select', inputCss);
  [['none', 'No Date Stamp'], ['append', 'Append Today\'s Date']].forEach(([v, t]) => {
    const o = el('option', '', t);
    o.value = v;
    stampDate.appendChild(o);
  });

  grid.append(
    makeField('Watermark Text', textIn),
    makeField('Placement Mode', layoutSel),
    makeField('Font Size (px)', sizeIn),
    makeField('Opacity', opacityIn),
    makeField('Rotation Angle (°)', angleIn),
    makeField('Watermark Color', colorIn),
    makeField('Date Stamp', stampDate)
  );

  const actionRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const dlPngBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Download Watermarked PNG');
  dlPngBtn.type = 'button';
  const dlSvgBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download Stamp SVG Overlay');
  dlSvgBtn.type = 'button';
  const printBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Print / Save as PDF');
  printBtn.type = 'button';
  actionRow.append(dlPngBtn, dlSvgBtn, printBtn);

  const progWrap = el('div', 'display:none;gap:6px;');
  const progLabel = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);', 'Processing: 0%');
  const progTrack = el('div', 'height:6px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const progFill = el('div', 'height:100%;width:0%;background:var(--accent,#6366f1);transition:width 0.1s linear;');
  progTrack.appendChild(progFill);
  progWrap.append(progLabel, progTrack);

  setCard.append(grid, actionRow, progWrap);

  // Preview card
  const prevCard = el('div', cardCss + 'display:grid;gap:10px;');
  const canvasWrap = el('div', 'overflow-x:auto;display:flex;justify-content:center;background:var(--bg,#0d1117);padding:14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.08));');
  const canvas = el('canvas', 'max-width:100%;height:auto;border-radius:6px;box-shadow:0 8px 28px rgba(0,0,0,0.45);background:#ffffff;');
  canvas.width = 794;
  canvas.height = 1123;
  canvasWrap.appendChild(canvas);
  prevCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'HD Live Preview (A4 Portrait)'), canvasWrap);

  wrap.append(uploadCard, setCard, prevCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side watermark studio. Files never leave your browser.'));
  container.replaceChildren(wrap);

  let loadedImg = null;
  let loadedName = 'document';

  function getWatermarkText() {
    const base = (textIn.value || 'CONFIDENTIAL').trim();
    if (stampDate.value === 'append') {
      const today = new Date().toISOString().slice(0, 10);
      return `${base} • ${today}`;
    }
    return base;
  }

  function renderPreview() {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    if (loadedImg) {
      const ratio = Math.min(W / loadedImg.width, H / loadedImg.height);
      const dw = loadedImg.width * ratio;
      const dh = loadedImg.height * ratio;
      ctx.drawImage(loadedImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#1f2937';
      ctx.font = '700 28px sans-serif';
      ctx.fillText('SAMPLE DOCUMENT PREVIEW', 60, 110);
      ctx.fillStyle = '#9ca3af';
      for (let i = 0; i < 16; i++) {
        ctx.fillRect(60, 160 + i * 52, i % 3 === 0 ? 520 : 660, 12);
      }
    }

    const txt = getWatermarkText();
    const size = Math.max(12, Math.min(140, Number(sizeIn.value) || 44));
    const alpha = Math.max(0.05, Math.min(0.95, Number(opacityIn.value) || 0.22));
    const angle = ((Number(angleIn.value) || 0) * Math.PI) / 180;
    const rgb = hexToRgb(colorIn.value);

    ctx.save();
    ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
    ctx.font = `700 ${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const mode = layoutSel.value;
    if (mode === 'tiled') {
      const stepX = Math.max(240, size * 6);
      const stepY = Math.max(180, size * 4);
      for (let y = -H * 0.2; y < H * 1.2; y += stepY) {
        for (let x = -W * 0.2; x < W * 1.2; x += stepX) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.fillText(txt, 0, 0);
          ctx.restore();
        }
      }
    } else {
      let tx = W / 2;
      let ty = H / 2;
      if (mode === 'top-left') { tx = 160; ty = 110; }
      if (mode === 'top-right') { tx = W - 160; ty = 110; }
      if (mode === 'bottom-right') { tx = W - 160; ty = H - 100; }
      ctx.translate(tx, ty);
      ctx.rotate(angle);
      ctx.fillText(txt, 0, 0);
    }
    ctx.restore();
  }

  function runProgress(label, doneFn) {
    progWrap.style.display = 'grid';
    let pct = 0;
    const t = setInterval(() => {
      pct = Math.min(100, pct + 25);
      progFill.style.width = `${pct}%`;
      progLabel.textContent = `${label}: ${pct}%`;
      if (pct >= 100) {
        clearInterval(t);
        doneFn();
        setTimeout(() => { progWrap.style.display = 'none'; progFill.style.width = '0%'; }, 900);
      }
    }, 50);
  }

  chooseBtn.addEventListener('click', () => fileIn.click());
  clearBtn.addEventListener('click', () => {
    fileIn.value = '';
    loadedImg = null;
    loadedName = 'document';
    fileInfo.textContent = 'No file selected (live sample A4 page preview shown)';
    renderPreview();
  });

  fileIn.addEventListener('change', () => {
    const file = fileIn.files && fileIn.files[0];
    if (!file) return;
    loadedName = file.name.replace(/\.[^.]+$/, '') || 'document';
    fileInfo.textContent = `Loaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => { loadedImg = img; renderPreview(); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    } else {
      loadedImg = null;
      fileInfo.textContent = `PDF selected: ${file.name} — previewing watermark overlay (use Download Stamp SVG Overlay or Print / Save as PDF)`;
      renderPreview();
    }
  });

  [textIn, layoutSel, sizeIn, opacityIn, angleIn, colorIn, stampDate].forEach((n) => {
    n.addEventListener('input', renderPreview);
    n.addEventListener('change', renderPreview);
  });

  dlPngBtn.addEventListener('click', () => {
    runProgress('Rendering HD PNG', () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${loadedName}-watermarked.png`;
      a.click();
    });
  });

  dlSvgBtn.addEventListener('click', () => {
    runProgress('Generating Stamp SVG', () => {
      const txt = getWatermarkText().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const size = Math.max(12, Math.min(140, Number(sizeIn.value) || 44));
      const alpha = Math.max(0.05, Math.min(0.95, Number(opacityIn.value) || 0.22));
      const angle = Number(angleIn.value) || 0;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="794" height="1123" viewBox="0 0 794 1123"><text x="397" y="561" text-anchor="middle" dominant-baseline="middle" fill="${colorIn.value}" fill-opacity="${alpha}" font-family="sans-serif" font-weight="700" font-size="${size}" transform="rotate(${angle} 397 561)">${txt}</text></svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${loadedName}-watermark-stamp.svg`;
      a.click();
      URL.revokeObjectURL(url);
    });
  });

  printBtn.addEventListener('click', () => {
    renderPreview();
    window.print();
  });

  renderPreview();
}
