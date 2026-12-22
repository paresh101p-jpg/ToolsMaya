export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnPrimary = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnGhost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = labelStyle;
    box.appendChild(lbl);
    box.appendChild(el);
    return box;
  }

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:14px;';

  const title = document.createElement('div');
  title.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text,#f3f4f6);';
  title.textContent = 'Brand Color Palette Generator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Generate tints, shades and harmonies from a base brand color — with WCAG contrast checks and CSS/SCSS/JSON export. 100% client-side.';

  const colorInp = document.createElement('input');
  colorInp.type = 'color';
  colorInp.value = '#6366f1';
  colorInp.style.cssText = 'width:100%;height:44px;border:none;border-radius:10px;background:none;cursor:pointer;';

  const hexInp = document.createElement('input');
  hexInp.type = 'text';
  hexInp.value = '#6366f1';
  hexInp.placeholder = '#6366f1';
  hexInp.style.cssText = inputStyle;

  const harmonySel = document.createElement('select');
  harmonySel.style.cssText = inputStyle;
  [
    { v: 'mono', t: 'Monochromatic (tints + shades)' },
    { v: 'complement', t: 'Complementary' },
    { v: 'analogous', t: 'Analogous' },
    { v: 'triadic', t: 'Triadic' },
    { v: 'tetradic', t: 'Tetradic' },
  ].forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.v; opt.textContent = o.t;
    if (o.v === 'mono') opt.selected = true;
    harmonySel.appendChild(opt);
  });

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Generate Palette';
  genBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(genBtn);
  actionRow.appendChild(clearBtn);

  const progWrap = document.createElement('div');
  progWrap.style.cssText = 'display:none;gap:8px;align-items:center;';
  const progTrack = document.createElement('div');
  progTrack.style.cssText = 'flex:1;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar = document.createElement('div');
  progBar.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s ease;';
  progTrack.appendChild(progBar);
  const progText = document.createElement('span');
  progText.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:42px;text-align:right;';
  progText.textContent = '0%';
  progWrap.appendChild(progTrack);
  progWrap.appendChild(progText);

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';

  inCard.appendChild(title);
  inCard.appendChild(sub);
  inCard.appendChild(makeField('Base color', colorInp));
  inCard.appendChild(makeField('Hex value', hexInp));
  inCard.appendChild(makeField('Harmony', harmonySel));
  inCard.appendChild(actionRow);
  inCard.appendChild(progWrap);
  inCard.appendChild(statusMsg);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Generated Palette';
  const stats = document.createElement('div');
  stats.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  stats.textContent = '0 colors';
  outHeader.appendChild(outTitle);
  outHeader.appendChild(stats);

  const swatchWrap = document.createElement('div');
  swatchWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;';
  swatchWrap.style.minHeight = '120px';

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyCssBtn = document.createElement('button');
  copyCssBtn.type = 'button';
  copyCssBtn.textContent = 'Copy CSS Variables';
  copyCssBtn.style.cssText = btnPrimary;

  const copyScssBtn = document.createElement('button');
  copyScssBtn.type = 'button';
  copyScssBtn.textContent = 'Copy SCSS';
  copyScssBtn.style.cssText = btnGhost;

  const copyJsonBtn = document.createElement('button');
  copyJsonBtn.type = 'button';
  copyJsonBtn.textContent = 'Copy JSON';
  copyJsonBtn.style.cssText = btnGhost;

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download Palette (JSON)';
  dlBtn.style.cssText = btnGhost;

  const copyMsg = document.createElement('span');
  copyMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  outActions.appendChild(copyCssBtn);
  outActions.appendChild(copyScssBtn);
  outActions.appendChild(copyJsonBtn);
  outActions.appendChild(dlBtn);
  outActions.appendChild(copyMsg);

  const contrastWrap = document.createElement('div');
  contrastWrap.style.cssText = 'display:grid;gap:8px;';

  const contrastTitle = document.createElement('div');
  contrastTitle.style.cssText = 'font-size:0.85rem;font-weight:600;color:var(--text-muted,#9aa4b2);margin-top:8px;';
  contrastTitle.textContent = 'Contrast vs white / black';
  contrastWrap.appendChild(contrastTitle);

  const contrastList = document.createElement('div');
  contrastList.style.cssText = 'display:grid;gap:4px;font-family:monospace;font-size:0.8rem;';
  contrastWrap.appendChild(contrastList);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'WCAG: contrast ratio ≥4.5:1 passes AA normal text; ≥3:1 passes AA large text. All processing is client-side — no upload, no signup.';

  outCard.appendChild(outHeader);
  outCard.appendChild(swatchWrap);
  outCard.appendChild(outActions);
  outCard.appendChild(contrastWrap);
  outCard.appendChild(note);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let currentColors = [];
  let currentBase = '#6366f1';

  function setProgress(pct, show) {
    progWrap.style.display = show ? 'flex' : 'none';
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    progBar.style.width = v + '%';
    progText.textContent = v + '%';
  }

  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!m) return null;
    return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function validHex(h) {
    return /^#?([a-f\d]{3}|[a-f\d]{6})$/i.test(h);
  }

  function normalizeHex(h) {
    h = h.trim();
    if (!h.startsWith('#')) h = '#' + h;
    if (h.length === 4) {
      return '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    }
    return h;
  }

  function lum(r, g, b) {
    const s = c => { c = c / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * s(r) + 0.7152 * s(g) + 0.0722 * s(b);
  }

  function contrastRatio(c1, c2) {
    const l1 = lum(c1.r, c1.g, c1.b);
    const l2 = lum(c2.r, c2.g, c2.b);
    const light = Math.max(l1, l2);
    const dark = Math.min(l1, l2);
    return (light + 0.05) / (dark + 0.05);
  }

  function shiftColor(rgb, t) {
    // t: -1 (black) to 1 (white)
    const r = Math.round(rgb.r + (255 - rgb.r) * Math.max(0, t));
    const g = Math.round(rgb.g + (255 - rgb.g) * Math.max(0, t));
    const b = Math.round(rgb.b + (255 - rgb.b) * Math.max(0, t));
    if (t < 0) {
      return { r: Math.round(rgb.r * (1 + t)), g: Math.round(rgb.g * (1 + t)), b: Math.round(rgb.b * (1 + t)) };
    }
    return { r, g, b };
  }

  function harmonize(baseRgb, mode) {
    const { r, g, b } = baseRgb;
    // convert to HSL
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2 / 255;
    if (max === min) h = s = 0;
    else {
      const d = max - min;
      s = l > 0.5 ? d / (510 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    const hue = h * 360;

    const hslToRgb = (h, s, l) => {
      let r, g, b;
      if (s === 0) r = g = b = l;
      else {
        const hue2rgb = (p, q, t) => {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1/6) return p + (q - p) * 6 * t;
          if (t < 1/2) return q;
          if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
          return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
      }
      return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
    };

    const colors = [];
    if (mode === 'mono') {
      [0.9, 0.75, 0.6, 0, -0.25, -0.5, -0.75].forEach(t => {
        colors.push(shiftColor(baseRgb, t));
      });
    } else if (mode === 'complement') {
      colors.push(baseRgb);
      colors.push(hslToRgb(((hue + 180) % 360) / 360, s, l));
    } else if (mode === 'analogous') {
      colors.push(baseRgb);
      colors.push(hslToRgb(((hue + 30) % 360) / 360, s, l));
      colors.push(hslToRgb(((hue - 30 + 360) % 360) / 360, s, l));
    } else if (mode === 'triadic') {
      colors.push(baseRgb);
      colors.push(hslToRgb(((hue + 120) % 360) / 360, s, l));
      colors.push(hslToRgb(((hue + 240) % 360) / 360, s, l));
    } else if (mode === 'tetradic') {
      colors.push(baseRgb);
      colors.push(hslToRgb(((hue + 90) % 360) / 360, s, l));
      colors.push(hslToRgb(((hue + 180) % 360) / 360, s, l));
      colors.push(hslToRgb(((hue + 270) % 360) / 360, s, l));
    }
    return colors;
  }

  function render() {
    swatchWrap.innerHTML = '';
    contrastList.innerHTML = '';
    currentColors.forEach((c, i) => {
      const hex = rgbToHex(c.r, c.g, c.b);
      const col = document.createElement('div');
      col.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
      const swatch = document.createElement('div');
      swatch.style.cssText = 'height:96px;border-radius:10px;background:' + hex + ';box-shadow:0 2px 6px rgba(0,0,0,0.25);';
      const label = document.createElement('div');
      label.style.cssText = 'font-family:monospace;font-size:0.8rem;color:var(--text,#f3f4f6);font-weight:600;';
      label.textContent = hex;
      col.appendChild(swatch);
      col.appendChild(label);
      swatchWrap.appendChild(col);

      const cr = document.createElement('div');
      const ratioW = contrastRatio(c, { r: 255, g: 255, b: 255 }).toFixed(2);
      const ratioB = contrastRatio(c, { r: 0, g: 0, b: 0 }).toFixed(2);
      const passW = parseFloat(ratioW) >= 4.5;
      const passB = parseFloat(ratioB) >= 4.5;
      cr.style.cssText = 'padding:4px 6px;border-radius:6px;background:rgba(255,255,255,0.04);border:1px solid var(--border,rgba(255,255,255,0.08));';
      cr.textContent = hex + ' vs white ' + ratioW + ' ' + (passW ? '✓AA' : '✗') + '  |  vs black ' + ratioB + ' ' + (passB ? '✓AA' : '✗');
      contrastList.appendChild(cr);
    });
    stats.textContent = currentColors.length + ' color' + (currentColors.length === 1 ? '' : 's');
  }

  function generate() {
    let base = hexInp.value.trim();
    if (!validHex(base)) { statusMsg.textContent = 'Enter a valid hex color (e.g. #6366f1).'; return; }
    base = normalizeHex(base);
    colorInp.value = base;
    currentBase = base;
    const rgb = hexToRgb(base);
    if (!rgb) { statusMsg.textContent = 'Invalid hex color.'; return; }

    setProgress(0, true);
    statusMsg.textContent = 'Generating palette...';
    genBtn.disabled = true;
    genBtn.style.opacity = '0.7';

    const mode = harmonySel.value;
    setTimeout(() => {
      currentColors = harmonize(rgb, mode);
      setProgress(100, true);
      render();
      statusMsg.textContent = 'Palette generated (' + mode + ').';
      genBtn.disabled = false;
      genBtn.style.opacity = '1';
      copyMsg.textContent = '';
    }, 100);
  }

  genBtn.addEventListener('click', generate);
  colorInp.addEventListener('input', () => {
    hexInp.value = colorInp.value;
    generate();
  });
  hexInp.addEventListener('input', () => {
    const v = hexInp.value.trim();
    if (validHex(v)) {
      colorInp.value = normalizeHex(v);
      generate();
    }
  });
  harmonySel.addEventListener('change', generate);

  clearBtn.addEventListener('click', () => {
    hexInp.value = '#6366f1';
    colorInp.value = '#6366f1';
    currentColors = [];
    swatchWrap.innerHTML = '';
    contrastList.innerHTML = '';
    stats.textContent = '0 colors';
    statusMsg.textContent = 'Cleared.';
    copyMsg.textContent = '';
    setProgress(0, false);
  });

  const exportCss = () => {
    let out = ':root {\n';
    currentColors.forEach((c, i) => {
      out += '  --brand-' + (i + 1) + ': ' + rgbToHex(c.r, c.g, c.b) + ';\n';
    });
    out += '}\n';
    return out;
  };
  const exportScss = () => {
    let out = '// Brand color palette\n';
    currentColors.forEach((c, i) => {
      out += '$brand-' + (i + 1) + ': ' + rgbToHex(c.r, c.g, c.b) + ';\n';
    });
    return out;
  };
  const exportJson = () => {
    const obj = { base: currentBase, harmony: harmonySel.value, colors: currentColors.map(c => rgbToHex(c.r, c.g, c.b)) };
    return JSON.stringify(obj, null, 2);
  };

  copyCssBtn.addEventListener('click', async () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a palette first.'; return; }
    try {
      await navigator.clipboard.writeText(exportCss());
      copyMsg.textContent = 'CSS variables copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  copyScssBtn.addEventListener('click', async () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a palette first.'; return; }
    try {
      await navigator.clipboard.writeText(exportScss());
      copyMsg.textContent = 'SCSS copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  copyJsonBtn.addEventListener('click', async () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a palette first.'; return; }
    try {
      await navigator.clipboard.writeText(exportJson());
      copyMsg.textContent = 'JSON copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  dlBtn.addEventListener('click', () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a palette first.'; return; }
    const blob = new Blob([exportJson()], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'brand-palette.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    copyMsg.textContent = 'Downloaded brand-palette.json';
    setTimeout(() => { copyMsg.textContent = ''; }, 2000);
  });

  generate();
}
