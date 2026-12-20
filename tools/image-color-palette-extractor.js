function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function rgbToHsl(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function extractPalette(canvas, count) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  const step = Math.max(4, Math.floor((width * height) / 4000) * 4);
  const buckets = new Map();
  let total = 0;

  for (let i = 0; i < data.length; i += step) {
    const a = data[i + 3];
    if (a < 128) continue;
    const r = Math.round(data[i] / 24) * 24;
    const g = Math.round(data[i + 1] / 24) * 24;
    const b = Math.round(data[i + 2] / 24) * 24;
    const key = `${r},${g},${b}`;
    const entry = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    entry.r += data[i];
    entry.g += data[i + 1];
    entry.b += data[i + 2];
    entry.n += 1;
    buckets.set(key, entry);
    total += 1;
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((e) => {
      const r = Math.round(e.r / e.n);
      const g = Math.round(e.g / e.n);
      const b = Math.round(e.b / e.n);
      return {
        r, g, b,
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`,
        hsl: rgbToHsl(r, g, b),
        share: total > 0 ? ((e.n / total) * 100).toFixed(1) : '0.0'
      };
    });
}

export function mount(container) {
  const wrap = el('div', 'max-width:960px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';

  // Controls Card
  const topCard = el('div', cardCss + 'display:grid;gap:12px;');
  const row = el('div', 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const fileIn = el('input', 'display:none;');
  fileIn.type = 'file';
  fileIn.accept = 'image/*';

  const chooseBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Choose Image File');
  chooseBtn.type = 'button';
  const clearBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text-muted,#9aa4b2);font-weight:600;cursor:pointer;', '✕ Clear');
  clearBtn.type = 'button';

  const countLabel = el('span', 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);', 'Colors:');
  const countSel = el('select', 'padding:8px 10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;');
  [4, 5, 6, 8, 10, 12].forEach((n) => {
    const o = el('option', '', String(n));
    o.value = String(n);
    if (n === 6) o.selected = true;
    countSel.appendChild(o);
  });

  const info = el('span', 'font-size:0.82rem;color:var(--text-muted,#9aa4b2);', 'Click anywhere on the image to pick a pixel color.');
  row.append(fileIn, chooseBtn, clearBtn, countLabel, countSel);

  const progWrap = el('div', 'display:none;gap:6px;');
  const progLabel = el('div', 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);', 'Extracting colors: 0%');
  const progTrack = el('div', 'height:6px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const progFill = el('div', 'height:100%;width:0%;background:var(--accent,#6366f1);transition:width 0.1s linear;');
  progTrack.appendChild(progFill);
  progWrap.append(progLabel, progTrack);

  topCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Image Color Palette Extractor & Hex Finder'), row, info, progWrap);

  // Canvas preview
  const prevCard = el('div', cardCss + 'display:grid;gap:10px;');
  const canvasWrap = el('div', 'overflow-x:auto;display:flex;justify-content:center;background:var(--bg,#0d1117);padding:12px;border-radius:10px;');
  const canvas = el('canvas', 'max-width:100%;height:auto;border-radius:8px;cursor:crosshair;');
  canvas.width = 640;
  canvas.height = 360;
  canvasWrap.appendChild(canvas);

  const pickedBox = el('div', 'display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));font-size:0.88rem;');
  const pickedSwatch = el('div', 'width:28px;height:28px;border-radius:6px;background:#6366f1;border:1px solid rgba(255,255,255,0.2);flex-shrink:0;');
  const pickedText = el('span', 'font-family:monospace;', 'Picked: Click image to sample exact pixel');
  pickedBox.append(pickedSwatch, pickedText);

  prevCard.append(canvasWrap, pickedBox);

  // Palette Card
  const palCard = el('div', cardCss + 'display:grid;gap:12px;');
  const swatchGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;');
  const exportRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const copyCssBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy CSS Variables');
  copyCssBtn.type = 'button';
  const copyJsonBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy JSON');
  copyJsonBtn.type = 'button';
  const dlPngBtn = el('button', 'padding:9px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Download Palette PNG');
  dlPngBtn.type = 'button';
  exportRow.append(dlPngBtn, copyCssBtn, copyJsonBtn);
  palCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Dominant Color Palette'), swatchGrid, exportRow);

  wrap.append(topCard, prevCard, palCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side color extraction. No images leave your device.'));
  container.replaceChildren(wrap);

  let currentPalette = [];

  function drawSample() {
    const ctx = canvas.getContext('2d');
    canvas.width = 640;
    canvas.height = 320;
    const grad = ctx.createLinearGradient(0, 0, 640, 320);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.28, '#6366f1');
    grad.addColorStop(0.55, '#ec4899');
    grad.addColorStop(0.8, '#f59e0b');
    grad.addColorStop(1, '#10b981');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 320);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sample Gradient — Upload Your Image', 320, 165);
  }

  function renderSwatches(palette) {
    currentPalette = palette;
    swatchGrid.replaceChildren();
    palette.forEach((c) => {
      const card = el('div', 'border-radius:10px;overflow:hidden;border:1px solid var(--border,rgba(255,255,255,0.1));background:var(--bg,#0d1117);');
      card.appendChild(el('div', `height:68px;background:${c.hex};`));
      const meta = el('div', 'padding:8px 10px;display:grid;gap:2px;font-size:0.78rem;');
      meta.append(
        el('div', 'font-weight:700;font-family:monospace;font-size:0.9rem;', c.hex),
        el('div', 'color:var(--text-muted,#9aa4b2);', c.rgb),
        el('div', 'color:var(--text-muted,#9aa4b2);', `${c.share}% share`)
      );
      const copy = el('button', 'margin-top:6px;padding:4px 8px;border-radius:6px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.74rem;cursor:pointer;', 'Copy HEX');
      copy.type = 'button';
      copy.addEventListener('click', () => {
        navigator.clipboard.writeText(c.hex).then(() => {
          copy.textContent = 'Copied!';
          setTimeout(() => { copy.textContent = 'Copy HEX'; }, 1000);
        }).catch(() => {});
      });
      meta.appendChild(copy);
      card.appendChild(meta);
      swatchGrid.appendChild(card);
    });
  }

  function runExtract() {
    progWrap.style.display = 'grid';
    let pct = 0;
    const t = setInterval(() => {
      pct = Math.min(100, pct + 34);
      progFill.style.width = `${pct}%`;
      progLabel.textContent = `Extracting colors: ${pct}%`;
      if (pct >= 100) {
        clearInterval(t);
        renderSwatches(extractPalette(canvas, Number(countSel.value) || 6));
        setTimeout(() => { progWrap.style.display = 'none'; progFill.style.width = '0%'; }, 600);
      }
    }, 45);
  }

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const px = canvas.getContext('2d').getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(px[0], px[1], px[2]);
    const hsl = rgbToHsl(px[0], px[1], px[2]);
    pickedSwatch.style.background = hex;
    pickedText.textContent = `Picked: ${hex} | rgb(${px[0]}, ${px[1]}, ${px[2]}) | ${hsl}`;
    navigator.clipboard.writeText(hex).catch(() => {});
  });

  chooseBtn.addEventListener('click', () => fileIn.click());
  clearBtn.addEventListener('click', () => {
    fileIn.value = '';
    drawSample();
    runExtract();
  });
  countSel.addEventListener('change', runExtract);

  fileIn.addEventListener('change', () => {
    const file = fileIn.files && fileIn.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        info.textContent = `Loaded: ${file.name} (${img.width}×${img.height}) — click any pixel to pick color.`;
        runExtract();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  copyCssBtn.addEventListener('click', () => {
    const css = `:root {\n${currentPalette.map((c, i) => `  --palette-${i + 1}: ${c.hex};`).join('\n')}\n}`;
    navigator.clipboard.writeText(css).then(() => {
      copyCssBtn.textContent = 'CSS Copied!';
      setTimeout(() => { copyCssBtn.textContent = 'Copy CSS Variables'; }, 1200);
    }).catch(() => {});
  });

  copyJsonBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(JSON.stringify(currentPalette, null, 2)).then(() => {
      copyJsonBtn.textContent = 'JSON Copied!';
      setTimeout(() => { copyJsonBtn.textContent = 'Copy JSON'; }, 1200);
    }).catch(() => {});
  });

  dlPngBtn.addEventListener('click', () => {
    const c = document.createElement('canvas');
    const n = Math.max(1, currentPalette.length);
    c.width = n * 160;
    c.height = 240;
    const ctx = c.getContext('2d');
    currentPalette.forEach((col, i) => {
      ctx.fillStyle = col.hex;
      ctx.fillRect(i * 160, 0, 160, 185);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(i * 160, 185, 160, 55);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(col.hex, i * 160 + 80, 218);
    });
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'color-palette.png';
    a.click();
  });

  drawSample();
  runExtract();
}
