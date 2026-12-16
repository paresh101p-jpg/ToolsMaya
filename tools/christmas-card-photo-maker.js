export function mount(container) {
  const THEMES = {
    redGold: {
      name: 'Classic Red & Gold',
      bg1: '#7f1d1d',
      bg2: '#b91c1c',
      border: '#facc15',
      text: '#fefce8',
      accent: '#fde047'
    },
    snowyPine: {
      name: 'Snowy Pine',
      bg1: '#064e3b',
      bg2: '#047857',
      border: '#a7f3d0',
      text: '#ecfdf5',
      accent: '#fde68a'
    },
    midnight: {
      name: 'Midnight Starlight',
      bg1: '#0f172a',
      bg2: '#1e3a8a',
      border: '#93c5fd',
      text: '#f8fafc',
      accent: '#fcd34d'
    },
    warmCream: {
      name: 'Warm Cream Minimal',
      bg1: '#fef3c7',
      bg2: '#fde68a',
      border: '#991b1b',
      text: '#451a03',
      accent: '#b91c1c'
    }
  };

  const SIZES = {
    portrait: { label: 'Portrait (4:5 — 1200×1500)', w: 1200, h: 1500 },
    square: { label: 'Square (1:1 — 1200×1200)', w: 1200, h: 1200 },
    landscape: { label: 'Landscape (16:9 — 1600×900)', w: 1600, h: 900 }
  };

  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .xmas-wrap { max-width: 1020px; margin: 0 auto; font-family: inherit; color: inherit; }
    .xmas-layout { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; align-items: start; }
    .xmas-card { background: var(--card-bg, #ffffff); border: 1px solid var(--border-color, #e2e8f0); border-radius: 14px; padding: 18px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
    .xmas-field { margin-bottom: 12px; }
    .xmas-field label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .xmas-field input, .xmas-field select { width: 100%; padding: 9px 12px; border: 1px solid var(--border-color, #cbd5e1); border-radius: 8px; font-size: 0.94rem; background: var(--input-bg, #fff); color: inherit; box-sizing: border-box; }
    .xmas-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 12px; }
    .xmas-btn { padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
    .xmas-btn-primary { background: #dc2626; color: #fff; }
    .xmas-btn-secondary { background: var(--border-color, #e2e8f0); color: inherit; }
    .xmas-canvas-box { text-align: center; }
    .xmas-canvas { max-width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--border-color, #cbd5e1); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
    .xmas-progress-wrap { display: none; margin-top: 12px; }
    .xmas-progress-bar { width: 100%; height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .xmas-progress-fill { height: 100%; width: 0%; background: #dc2626; transition: width 0.15s ease; }
    .xmas-progress-text { font-size: 0.8rem; margin-top: 4px; opacity: 0.8; }
  `;
  container.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const wrap = el('div', 'xmas-wrap');
  const layout = el('div', 'xmas-layout');
  wrap.appendChild(layout);
  container.appendChild(wrap);

  // Controls
  const ctrlCard = el('div', 'xmas-card');
  const makeField = (label, input) => {
    const f = el('div', 'xmas-field');
    f.appendChild(el('label', '', label));
    f.appendChild(input);
    return f;
  };

  const themeSel = el('select');
  Object.entries(THEMES).forEach(([k, v]) => {
    const o = el('option', '', v.name);
    o.value = k;
    themeSel.appendChild(o);
  });

  const sizeSel = el('select');
  Object.entries(SIZES).forEach(([k, v]) => {
    const o = el('option', '', v.label);
    o.value = k;
    sizeSel.appendChild(o);
  });

  const fileInput = el('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';

  const titleInput = el('input');
  titleInput.type = 'text';
  titleInput.value = 'Merry Christmas!';

  const msgInput = el('input');
  msgInput.type = 'text';
  msgInput.value = 'Wishing you warmth, joy, and peace this holiday season.';

  const fromInput = el('input');
  fromInput.type = 'text';
  fromInput.value = 'With love, Your Family';

  const snowChk = el('input');
  snowChk.type = 'checkbox';
  snowChk.checked = true;
  snowChk.style.width = 'auto';

  ctrlCard.appendChild(makeField('Card Theme', themeSel));
  ctrlCard.appendChild(makeField('Card Size', sizeSel));
  ctrlCard.appendChild(makeField('Upload Family / Holiday Photo (Optional)', fileInput));
  ctrlCard.appendChild(makeField('Main Headline', titleInput));
  ctrlCard.appendChild(makeField('Holiday Message', msgInput));
  ctrlCard.appendChild(makeField('From / Signature', fromInput));

  const snowRow = el('div', 'xmas-row');
  snowRow.appendChild(snowChk);
  snowRow.appendChild(el('span', '', 'Add Falling Snowflakes Overlay'));
  ctrlCard.appendChild(snowRow);

  const btnRow = el('div', 'xmas-row');
  const dlBtn = el('button', 'xmas-btn xmas-btn-primary', 'Download HD PNG');
  const clearBtn = el('button', 'xmas-btn xmas-btn-secondary', 'Clear Photo');
  btnRow.appendChild(dlBtn);
  btnRow.appendChild(clearBtn);
  ctrlCard.appendChild(btnRow);

  const progWrap = el('div', 'xmas-progress-wrap');
  const progBar = el('div', 'xmas-progress-bar');
  const progFill = el('div', 'xmas-progress-fill');
  progBar.appendChild(progFill);
  const progText = el('div', 'xmas-progress-text', 'Rendering: 0%');
  progWrap.appendChild(progBar);
  progWrap.appendChild(progText);
  ctrlCard.appendChild(progWrap);

  // Preview
  const prevCard = el('div', 'xmas-card xmas-canvas-box');
  const canvas = el('canvas', 'xmas-canvas');
  prevCard.appendChild(canvas);

  layout.appendChild(ctrlCard);
  layout.appendChild(prevCard);

  let uploadedImg = null;

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, curY);
  }

  function drawCard() {
    const theme = THEMES[themeSel.value] || THEMES.redGold;
    const size = SIZES[sizeSel.value] || SIZES.portrait;
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, size.w, size.h);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size.w, size.h);

    // Decorative double border
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, size.w - 72, size.h - 72);
    ctx.lineWidth = 3;
    ctx.strokeRect(54, 54, size.w - 108, size.h - 108);

    // Snowflakes
    if (snowChk.checked) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 65; i++) {
        const sx = ((i * 197) % (size.w - 120)) + 60;
        const sy = ((i * 313) % (size.h - 120)) + 60;
        const r = (i % 4) + 2;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const isLandscape = size.w > size.h;
    const cx = size.w / 2;

    if (uploadedImg) {
      const boxW = isLandscape ? size.w * 0.44 : size.w * 0.72;
      const boxH = isLandscape ? size.h * 0.68 : size.h * 0.42;
      const boxX = isLandscape ? 90 : (size.w - boxW) / 2;
      const boxY = isLandscape ? (size.h - boxH) / 2 : 120;

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(boxX - 12, boxY - 12, boxW + 24, boxH + 24);
      ctx.beginPath();
      ctx.rect(boxX, boxY, boxW, boxH);
      ctx.clip();

      const scale = Math.max(boxW / uploadedImg.width, boxH / uploadedImg.height);
      const dw = uploadedImg.width * scale;
      const dh = uploadedImg.height * scale;
      ctx.drawImage(uploadedImg, boxX + (boxW - dw) / 2, boxY + (boxH - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Text area
    const textX = uploadedImg && isLandscape ? size.w * 0.74 : cx;
    const textMaxW = uploadedImg && isLandscape ? size.w * 0.40 : size.w * 0.78;
    let titleY = uploadedImg ? (isLandscape ? size.h * 0.36 : size.h * 0.66) : size.h * 0.38;

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = `bold ${isLandscape ? 64 : 78}px Georgia, serif`;
    ctx.fillText(titleInput.value || 'Merry Christmas!', textX, titleY, textMaxW);

    ctx.fillStyle = theme.text;
    ctx.font = `${isLandscape ? 30 : 36}px system-ui, -apple-system, sans-serif`;
    wrapText(ctx, msgInput.value || '', textX, titleY + 75, textMaxW, 48);

    ctx.fillStyle = theme.accent;
    ctx.font = `italic ${isLandscape ? 28 : 34}px Georgia, serif`;
    ctx.fillText(fromInput.value || '', textX, size.h - 110, textMaxW);
  }

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        uploadedImg = img;
        drawCard();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  clearBtn.addEventListener('click', () => {
    uploadedImg = null;
    fileInput.value = '';
    drawCard();
  });

  dlBtn.addEventListener('click', () => {
    progWrap.style.display = 'block';
    let pct = 0;
    progFill.style.width = '0%';
    progText.textContent = 'Rendering HD PNG: 0%';
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 25);
      progFill.style.width = `${pct}%`;
      progText.textContent = pct < 100 ? `Rendering HD PNG: ${pct}%` : 'Ready: 100%';
      if (pct >= 100) {
        clearInterval(timer);
        drawCard();
        const a = document.createElement('a');
        a.download = 'christmas-card-toolsmaya.png';
        a.href = canvas.toDataURL('image/png');
        a.click();
        setTimeout(() => { progWrap.style.display = 'none'; }, 600);
      }
    }, 45);
  });

  [themeSel, sizeSel, titleInput, msgInput, fromInput, snowChk].forEach(inp => {
    inp.addEventListener('input', drawCard);
    inp.addEventListener('change', drawCard);
  });

  drawCard();
}
