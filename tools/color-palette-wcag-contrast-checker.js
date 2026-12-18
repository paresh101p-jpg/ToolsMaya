export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .cpw-wrap { max-width: 980px; margin: 0 auto; font-family: system-ui, -apple-system, sans-serif; color: var(--text, #e2e8f0); }
    .cpw-card { background: var(--card, #111827); border: 1px solid var(--border, #1f2937); border-radius: 14px; padding: 16px; margin-bottom: 16px; }
    .cpw-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .cpw-btn { padding: 9px 14px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #1f2937); color: var(--text, #f9fafb); cursor: pointer; font-weight: 600; font-size: 13px; }
    .cpw-btn-primary { background: linear-gradient(135deg, #ec4899, #8b5cf6); border: none; color: #fff; }
    .cpw-input { padding: 9px 12px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #0f172a); color: var(--text, #f9fafb); font-size: 14px; }
    .cpw-swatches { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-top: 14px; }
    @media (max-width: 680px) { .cpw-swatches { grid-template-columns: repeat(2, 1fr); } }
    .cpw-swatch { border-radius: 12px; overflow: hidden; border: 1px solid var(--border, #374151); cursor: pointer; }
    .cpw-swatch-color { height: 96px; }
    .cpw-swatch-meta { padding: 8px; background: #0f172a; font-size: 12px; font-weight: 700; text-align: center; }
    .cpw-contrast-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 720px) { .cpw-contrast-grid { grid-template-columns: 1fr; } }
    .cpw-preview-box { border-radius: 12px; padding: 20px; border: 1px solid var(--border, #374151); }
    .cpw-badges { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
    .cpw-badge { padding: 8px 10px; border-radius: 8px; font-size: 12px; font-weight: 700; display: flex; justify-content: space-between; }
    .cpw-pass { background: rgba(34, 197, 94, 0.16); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.35); }
    .cpw-fail { background: rgba(239, 68, 68, 0.16); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.35); }
  `;
  container.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'cpw-wrap';

  // Top Card: Palette Generator
  const palCard = document.createElement('div');
  palCard.className = 'cpw-card';

  const topRow = document.createElement('div');
  topRow.className = 'cpw-row';

  const basePicker = document.createElement('input');
  basePicker.type = 'color';
  basePicker.value = '#6366f1';
  basePicker.style.cssText = 'width:44px;height:38px;border:none;background:none;cursor:pointer;';

  const baseHex = document.createElement('input');
  baseHex.className = 'cpw-input';
  baseHex.value = '#6366f1';
  baseHex.style.width = '105px';

  const harmonySel = document.createElement('select');
  harmonySel.className = 'cpw-input';
  [
    ['analogous', 'Analogous Harmony'],
    ['complementary', 'Complementary'],
    ['triadic', 'Triadic'],
    ['mono', 'Monochromatic']
  ].forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    harmonySel.appendChild(o);
  });

  const randBtn = document.createElement('button');
  randBtn.className = 'cpw-btn cpw-btn-primary';
  randBtn.textContent = 'Randomize';

  const copyCssBtn = document.createElement('button');
  copyCssBtn.className = 'cpw-btn';
  copyCssBtn.textContent = 'Copy CSS Variables';

  const dlPngBtn = document.createElement('button');
  dlPngBtn.className = 'cpw-btn';
  dlPngBtn.textContent = 'Download PNG';

  topRow.append(basePicker, baseHex, harmonySel, randBtn, copyCssBtn, dlPngBtn);

  const swatchesBox = document.createElement('div');
  swatchesBox.className = 'cpw-swatches';

  palCard.append(topRow, swatchesBox);

  // Bottom Card: WCAG Contrast Checker
  const wcagCard = document.createElement('div');
  wcagCard.className = 'cpw-card';
  const wcagGrid = document.createElement('div');
  wcagGrid.className = 'cpw-contrast-grid';

  const wcagLeft = document.createElement('div');
  const fgRow = document.createElement('div');
  fgRow.className = 'cpw-row';
  fgRow.style.marginBottom = '10px';
  const fgLabel = document.createElement('span');
  fgLabel.textContent = 'Text Color:';
  fgLabel.style.fontSize = '13px';
  const fgPicker = document.createElement('input');
  fgPicker.type = 'color';
  fgPicker.value = '#ffffff';
  const fgHex = document.createElement('input');
  fgHex.className = 'cpw-input';
  fgHex.value = '#ffffff';
  fgHex.style.width = '100px';
  fgRow.append(fgLabel, fgPicker, fgHex);

  const bgRow = document.createElement('div');
  bgRow.className = 'cpw-row';
  const bgLabel = document.createElement('span');
  bgLabel.textContent = 'Background:';
  bgLabel.style.fontSize = '13px';
  const bgPicker = document.createElement('input');
  bgPicker.type = 'color';
  bgPicker.value = '#1e1b4b';
  const bgHex = document.createElement('input');
  bgHex.className = 'cpw-input';
  bgHex.value = '#1e1b4b';
  bgHex.style.width = '100px';
  bgRow.append(bgLabel, bgPicker, bgHex);

  const ratioEl = document.createElement('div');
  ratioEl.style.cssText = 'font-size:28px;font-weight:800;margin-top:14px;';

  const badgesBox = document.createElement('div');
  badgesBox.className = 'cpw-badges';

  wcagLeft.append(fgRow, bgRow, ratioEl, badgesBox);

  const previewBox = document.createElement('div');
  previewBox.className = 'cpw-preview-box';
  const pTitle = document.createElement('div');
  pTitle.style.cssText = 'font-size:20px;font-weight:800;margin-bottom:8px;';
  pTitle.textContent = 'Large Heading (18pt+ Bold)';
  const pBody = document.createElement('div');
  pBody.style.cssText = 'font-size:14px;line-height:1.6;';
  pBody.textContent = 'Normal body text preview. Good contrast makes your website readable for everyone, including users with low vision.';
  previewBox.append(pTitle, pBody);

  wcagGrid.append(wcagLeft, previewBox);
  wcagCard.appendChild(wcagGrid);

  wrap.append(palCard, wcagCard);
  container.appendChild(wrap);

  let currentPalette = [];

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h * 360, s * 100, l * 100];
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }

  function buildPalette() {
    const [r, g, b] = hexToRgb(basePicker.value);
    const [h, s, l] = rgbToHsl(r, g, b);
    const mode = harmonySel.value;

    if (mode === 'analogous') {
      currentPalette = [-30, -15, 0, 15, 30].map((d) => hslToHex(h + d, s, l));
    } else if (mode === 'complementary') {
      currentPalette = [
        hslToHex(h, s, Math.max(15, l - 18)),
        hslToHex(h, s, l),
        hslToHex(h, Math.max(15, s - 25), Math.min(88, l + 20)),
        hslToHex(h + 180, s, l),
        hslToHex(h + 180, s, Math.max(15, l - 18))
      ];
    } else if (mode === 'triadic') {
      currentPalette = [
        hslToHex(h, s, l),
        hslToHex(h + 120, s, l),
        hslToHex(h + 240, s, l),
        hslToHex(h, s, Math.min(90, l + 22)),
        hslToHex(h + 120, s, Math.max(15, l - 20))
      ];
    } else {
      currentPalette = [18, 34, 50, 68, 84].map((nl) => hslToHex(h, s, nl));
    }

    swatchesBox.textContent = '';
    currentPalette.forEach((hex) => {
      const sw = document.createElement('div');
      sw.className = 'cpw-swatch';
      const col = document.createElement('div');
      col.className = 'cpw-swatch-color';
      col.style.background = hex;
      const meta = document.createElement('div');
      meta.className = 'cpw-swatch-meta';
      meta.textContent = hex.toUpperCase();
      sw.append(col, meta);
      sw.onclick = () => {
        navigator.clipboard?.writeText(hex.toUpperCase());
        meta.textContent = 'COPIED!';
        setTimeout(() => { meta.textContent = hex.toUpperCase(); }, 1000);
      };
      swatchesBox.appendChild(sw);
    });
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function updateContrast() {
    const l1 = luminance(fgPicker.value);
    const l2 = luminance(bgPicker.value);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    ratioEl.textContent = `Contrast Ratio: ${ratio.toFixed(2)}:1`;
    previewBox.style.color = fgPicker.value;
    previewBox.style.background = bgPicker.value;

    badgesBox.textContent = '';
    [
      ['AA Normal (4.5:1)', ratio >= 4.5],
      ['AA Large (3.0:1)', ratio >= 3.0],
      ['AAA Normal (7.0:1)', ratio >= 7.0],
      ['AAA Large (4.5:1)', ratio >= 4.5]
    ].forEach(([label, pass]) => {
      const b = document.createElement('div');
      b.className = `cpw-badge ${pass ? 'cpw-pass' : 'cpw-fail'}`;
      b.textContent = `${label}: ${pass ? 'PASS' : 'FAIL'}`;
      badgesBox.appendChild(b);
    });
  }

  basePicker.oninput = () => { baseHex.value = basePicker.value; buildPalette(); };
  baseHex.onchange = () => {
    if (/^#[0-9a-f]{6}$/i.test(baseHex.value)) {
      basePicker.value = baseHex.value;
      buildPalette();
    }
  };
  harmonySel.onchange = buildPalette;

  randBtn.onclick = () => {
    const hex = '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
    basePicker.value = hex;
    baseHex.value = hex;
    buildPalette();
  };

  copyCssBtn.onclick = () => {
    const css = `:root {\n${currentPalette.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n')}\n}`;
    navigator.clipboard?.writeText(css);
    copyCssBtn.textContent = 'Copied CSS!';
    setTimeout(() => { copyCssBtn.textContent = 'Copy CSS Variables'; }, 1400);
  };

  dlPngBtn.onclick = () => {
    const c = document.createElement('canvas');
    c.width = 1000;
    c.height = 300;
    const ctx = c.getContext('2d');
    currentPalette.forEach((hex, i) => {
      ctx.fillStyle = hex;
      ctx.fillRect(i * 200, 0, 200, 240);
      ctx.fillStyle = '#111827';
      ctx.fillRect(i * 200, 240, 200, 60);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hex.toUpperCase(), i * 200 + 100, 277);
    });
    const a = document.createElement('a');
    a.download = 'color-palette.png';
    a.href = c.toDataURL('image/png');
    a.click();
  };

  fgPicker.oninput = () => { fgHex.value = fgPicker.value; updateContrast(); };
  bgPicker.oninput = () => { bgHex.value = bgPicker.value; updateContrast(); };
  fgHex.onchange = () => { if (/^#[0-9a-f]{6}$/i.test(fgHex.value)) { fgPicker.value = fgHex.value; updateContrast(); } };
  bgHex.onchange = () => { if (/^#[0-9a-f]{6}$/i.test(bgHex.value)) { bgPicker.value = bgHex.value; updateContrast(); } };

  buildPalette();
  updateContrast();
}
