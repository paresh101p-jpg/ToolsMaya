export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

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
  title.textContent = 'Color Tint & Shade Generator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Generate a full tint (lighter) and shade (darker) scale from one base color — with hex, RGB and HSL for every step. 100% client-side.';

  const colorInp = document.createElement('input');
  colorInp.type = 'color';
  colorInp.value = '#6366f1';
  colorInp.style.cssText = 'width:100%;height:44px;border:none;border-radius:10px;background:none;cursor:pointer;';

  const hexInp = document.createElement('input');
  hexInp.type = 'text';
  hexInp.value = '#6366f1';
  hexInp.placeholder = '#6366f1';
  hexInp.style.cssText = inputStyle;

  const stepsSel = document.createElement('select');
  stepsSel.style.cssText = inputStyle;
  [6, 8, 10, 12].forEach(n => {
    const opt = document.createElement('option');
    opt.value = n; opt.textContent = n + ' steps';
    if (n === 10) opt.selected = true;
    stepsSel.appendChild(opt);
  });

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Generate Scale';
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
  inCard.appendChild(makeField('Scale steps', stepsSel));
  inCard.appendChild(actionRow);
  inCard.appendChild(progWrap);
  inCard.appendChild(statusMsg);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Tint & Shade Scale';
  const stats = document.createElement('div');
  stats.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  stats.textContent = '0 colors';
  outHeader.appendChild(outTitle);
  outHeader.appendChild(stats);

  const scaleWrap = document.createElement('div');
  scaleWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;min-height:160px;';

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyHexBtn = document.createElement('button');
  copyHexBtn.type = 'button';
  copyHexBtn.textContent = 'Copy Hex List';
  copyHexBtn.style.cssText = btnPrimary;

  const copyCssBtn = document.createElement('button');
  copyCssBtn.type = 'button';
  copyCssBtn.textContent = 'Copy CSS Variables';
  copyCssBtn.style.cssText = btnGhost;

  const copyJsonBtn = document.createElement('button');
  copyJsonBtn.type = 'button';
  copyJsonBtn.textContent = 'Copy JSON';
  copyJsonBtn.style.cssText = btnGhost;

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download JSON';
  dlBtn.style.cssText = btnGhost;

  const copyMsg = document.createElement('span');
  copyMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  outActions.appendChild(copyHexBtn);
  outActions.appendChild(copyCssBtn);
  outActions.appendChild(copyJsonBtn);
  outActions.appendChild(dlBtn);
  outActions.appendChild(copyMsg);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Tints mix the base color toward white; shades mix it toward black. All processing is client-side — no upload, no signup.';

  outCard.appendChild(outHeader);
  outCard.appendChild(scaleWrap);
  outCard.appendChild(outActions);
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
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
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

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) h = s = 0;
    else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function generate() {
    let base = hexInp.value.trim();
    if (!validHex(base)) { statusMsg.textContent = 'Enter a valid hex color (e.g. #6366f1).'; return; }
    base = normalizeHex(base);
    colorInp.value = base;
    currentBase = base;
    const rgb = hexToRgb(base);
    if (!rgb) { statusMsg.textContent = 'Invalid hex color.'; return; }

    const steps = parseInt(stepsSel.value, 10) || 10;
    setProgress(0, true);
    statusMsg.textContent = 'Generating scale...';
    genBtn.disabled = true;
    genBtn.style.opacity = '0.7';

    setTimeout(() => {
      const colors = [];
      // index 0..steps-1 : 0 = darkest shade, middle = base, last = lightest tint
      const mid = Math.floor((steps - 1) / 2);
      for (let i = 0; i < steps; i++) {
        let t;
        if (i <= mid) {
          // shade: mix toward black
          const shadeT = 1 - (i / Math.max(1, mid));
          t = -shadeT;
        } else {
          // tint: mix toward white
          const tintT = (i - mid) / Math.max(1, steps - 1 - mid);
          t = tintT;
        }
        let c;
        if (t >= 0) {
          c = {
            r: rgb.r + (255 - rgb.r) * t,
            g: rgb.g + (255 - rgb.g) * t,
            b: rgb.b + (255 - rgb.b) * t,
          };
        } else {
          const neg = -t;
          c = { r: rgb.r * (1 - neg), g: rgb.g * (1 - neg), b: rgb.b * (1 - neg) };
        }
        const hsl = rgbToHsl(Math.round(c.r), Math.round(c.g), Math.round(c.b));
        colors.push({
          hex: rgbToHex(c.r, c.g, c.b),
          rgb: 'rgb(' + Math.round(c.r) + ', ' + Math.round(c.g) + ', ' + Math.round(c.b) + ')',
          hsl: 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)',
          label: i === mid ? 'Base' : (i < mid ? 'Shade ' + (mid - i) : 'Tint ' + (i - mid)),
        });
      }
      currentColors = colors;
      setProgress(100, true);
      render();
      statusMsg.textContent = 'Scale generated (' + steps + ' steps).';
      genBtn.disabled = false;
      genBtn.style.opacity = '1';
      copyMsg.textContent = '';
    }, 100);
  }

  function render() {
    scaleWrap.innerHTML = '';
    currentColors.forEach((c, i) => {
      const col = document.createElement('div');
      col.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
      const swatch = document.createElement('div');
      swatch.style.cssText = 'height:80px;border-radius:8px;background:' + c.hex + ';box-shadow:0 2px 6px rgba(0,0,0,0.25);';
      const label = document.createElement('div');
      label.style.cssText = 'font-family:monospace;font-size:0.75rem;color:var(--text,#f3f4f6);font-weight:600;text-align:center;';
      label.textContent = c.hex;
      const subLabel = document.createElement('div');
      subLabel.style.cssText = 'font-size:0.68rem;color:var(--text-muted,#9aa4b2);text-align:center;';
      subLabel.textContent = c.label;
      col.appendChild(swatch);
      col.appendChild(label);
      col.appendChild(subLabel);
      scaleWrap.appendChild(col);
    });
    stats.textContent = currentColors.length + ' color' + (currentColors.length === 1 ? '' : 's');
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
  stepsSel.addEventListener('change', generate);

  clearBtn.addEventListener('click', () => {
    hexInp.value = '#6366f1';
    colorInp.value = '#6366f1';
    currentColors = [];
    scaleWrap.innerHTML = '';
    stats.textContent = '0 colors';
    statusMsg.textContent = 'Cleared.';
    copyMsg.textContent = '';
    setProgress(0, false);
  });

  const exportHex = () => currentColors.map(c => c.hex).join('\n');
  const exportCss = () => {
    let out = ':root {\n';
    currentColors.forEach((c, i) => {
      out += '  --tint-shade-' + (i + 1) + ': ' + c.hex + ';\n';
    });
    out += '}\n';
    return out;
  };
  const exportJson = () => {
    const obj = { base: currentBase, steps: currentColors.length, colors: currentColors.map(c => c.hex) };
    return JSON.stringify(obj, null, 2);
  };

  copyHexBtn.addEventListener('click', async () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a scale first.'; return; }
    try {
      await navigator.clipboard.writeText(exportHex());
      copyMsg.textContent = 'Hex list copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  copyCssBtn.addEventListener('click', async () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a scale first.'; return; }
    try {
      await navigator.clipboard.writeText(exportCss());
      copyMsg.textContent = 'CSS variables copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  copyJsonBtn.addEventListener('click', async () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a scale first.'; return; }
    try {
      await navigator.clipboard.writeText(exportJson());
      copyMsg.textContent = 'JSON copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  dlBtn.addEventListener('click', () => {
    if (!currentColors.length) { copyMsg.textContent = 'Generate a scale first.'; return; }
    const blob = new Blob([exportJson()], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'tint-shade-scale.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    copyMsg.textContent = 'Downloaded tint-shade-scale.json';
    setTimeout(() => { copyMsg.textContent = ''; }, 2000);
  });

  generate();
}
