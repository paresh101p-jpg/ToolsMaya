/*
 * Color Picker — 100% client-side.
 * Live color picker with HEX/RGB/HSL/HSV/CMYK conversions, harmony palettes,
 * shades & tints, WCAG contrast checker, image eyedropper, CSS gradient
 * generator, and copy-to-clipboard. No uploads, no sign-up, everything runs
 * locally on the device.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const labelStyle = 'font-size:0.8rem;opacity:0.8;display:block;margin-bottom:2px;';

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
function hexByte(n) { return clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0'); }
function padHex(s) { return s.length === 3 ? s.split('').map((c) => c + c).join('') : s; }

function hexToRgb(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) h = padHex(h);
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function rgbToHex(r, g, b) { return '#' + hexByte(r) + hexByte(g) + hexByte(b); }
function normalizeHex(hex) {
  const rgb = hexToRgb(hex);
  return rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : null;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  } else s = 0;
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  h /= 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0, s = max === 0 ? 0 : d / max;
  const v = max;
  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
}

function rgbToCmyk(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = (1 - r - k) / (1 - k);
  const m = (1 - g - k) / (1 - k);
  const y = (1 - b - k) / (1 - k);
  return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) };
}

function parseColor(input) {
  const trimmed = String(input || '').trim();
  const hex = normalizeHex(trimmed);
  if (hex) return hexToRgb(hex);
  const m = trimmed.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  if (m) {
    const r = +m[1], g = +m[2], b = +m[3];
    if (r <= 255 && g <= 255 && b <= 255) return { r, g, b };
  }
  return null;
}

function relLuminance(r, g, b) {
  const toLin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}
function contrastRatio(hex1, hex2) {
  const a = hexToRgb(hex1), b = hexToRgb(hex2);
  if (!a || !b) return 1;
  const L1 = relLuminance(a.r, a.g, a.b);
  const L2 = relLuminance(b.r, b.g, b.b);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function fmtRgb(r, g, b) { return `rgb(${r}, ${g}, ${b})`; }
function fmtHsl(h, s, l) { return `hsl(${h}°, ${s}%, ${l}%)`; }
function fmtHsv(h, s, v) { return `hsv(${h}°, ${s}%, ${v}%)`; }
function fmtCmyk(c, m, y, k) { return `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`; }

function makeSwatch(color, onClick) {
  const el = document.createElement('button');
  el.type = 'button';
  el.title = color;
  el.style.cssText = 'width:36px;height:36px;border-radius:8px;border:1px solid var(--border-outer);cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.12);padding:0;';
  el.style.backgroundColor = color;
  el.addEventListener('click', () => onClick(color));
  return el;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap;">
          <div id="cp-swatch" style="width:72px;height:72px;border-radius:14px;border:1px solid var(--border-outer);box-shadow:0 2px 8px rgba(0,0,0,0.08);flex:0 0 auto;"></div>
          <div style="flex:1;min-width:180px;">
            <label style="${labelStyle}">Pick a color</label>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <input type="color" id="cp-native" value="#4f8cff" style="width:52px;height:44px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);padding:2px;cursor:pointer;"/>
              <input type="text" id="cp-hex" value="#4f8cff" maxlength="7" style="${inputStyle};margin-top:0;flex:1;min-width:120px;"/>
            </div>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
              <button type="button" id="cp-copy-hex" style="${smallBtn}">Copy HEX</button>
              <button type="button" id="cp-copy-rgb" style="${smallBtn}">Copy RGB</button>
              <button type="button" id="cp-copy-all" style="${smallBtn}">Copy all</button>
              <button type="button" id="cp-random" style="${smallBtn}">Random</button>
            </div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <div><label style="${labelStyle}">RGB</label><input type="text" id="cp-rgb" style="${inputStyle}" readonly/></div>
          <div><label style="${labelStyle}">HSL</label><input type="text" id="cp-hsl" style="${inputStyle}" readonly/></div>
          <div><label style="${labelStyle}">HSV</label><input type="text" id="cp-hsv" style="${inputStyle}" readonly/></div>
          <div><label style="${labelStyle}">CMYK</label><input type="text" id="cp-cmyk" style="${inputStyle}" readonly/></div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 6px;font-size:1.05rem;">Color harmony</h3>
        <p style="margin:0 0 10px;font-size:0.85rem;opacity:0.8;">Palettes built from your current color. Tap any swatch to use it.</p>
        <div id="cp-harmony" style="display:grid;gap:10px;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 6px;font-size:1.05rem;">Shades &amp; tints</h3>
        <p style="margin:0 0 10px;font-size:0.85rem;opacity:0.8;">Lighter and darker variations of the current color.</p>
        <div id="cp-shades" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 6px;font-size:1.05rem;">Contrast checker (WCAG)</h3>
        <p style="margin:0 0 10px;font-size:0.85rem;opacity:0.8;">Check if your text color is readable on a background.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <div>
            <label style="${labelStyle}">Foreground (text)</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="color" id="cp-fg-pick" value="#ffffff" style="width:44px;height:40px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);padding:2px;cursor:pointer;"/>
              <input type="text" id="cp-fg" value="#ffffff" style="${inputStyle};margin-top:0;"/>
            </div>
          </div>
          <div>
            <label style="${labelStyle}">Background</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="color" id="cp-bg-pick" value="#4f8cff" style="width:44px;height:40px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);padding:2px;cursor:pointer;"/>
              <input type="text" id="cp-bg" value="#4f8cff" style="${inputStyle};margin-top:0;"/>
            </div>
          </div>
        </div>
        <div id="cp-contrast-preview" style="margin-top:12px;border-radius:12px;padding:16px;border:1px solid var(--border-outer);text-align:center;">
          <div style="font-size:1.1rem;font-weight:700;">Sample headline text</div>
          <div style="font-size:0.9rem;margin-top:4px;">Small body text looks like this.</div>
        </div>
        <div id="cp-contrast-result" style="margin-top:10px;font-size:0.9rem;line-height:1.7;"></div>
        <button type="button" id="cp-use-current-bg" style="${smallBtn};margin-top:8px;">Use current color as background</button>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 6px;font-size:1.05rem;">Pick color from an image</h3>
        <p style="margin:0 0 10px;font-size:0.85rem;opacity:0.8;">Upload an image and click anywhere on it to grab the exact color. Nothing leaves your device.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input type="file" id="cp-img-input" accept="image/*" style="font-size:0.85rem;max-width:100%;"/>
          <button type="button" id="cp-img-clear" style="${smallBtn}">Clear image</button>
        </div>
        <div id="cp-img-wrap" style="margin-top:10px;display:none;">
          <canvas id="cp-img-canvas" style="max-width:100%;height:auto;border-radius:10px;border:1px solid var(--border-outer);cursor:crosshair;display:block;"></canvas>
          <div id="cp-img-picked" style="margin-top:8px;font-size:0.85rem;opacity:0.85;"></div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 6px;font-size:1.05rem;">CSS gradient generator</h3>
        <p style="margin:0 0 10px;font-size:0.85rem;opacity:0.8;">Build a gradient using your current color and a second color.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          <div>
            <label style="${labelStyle}">Color 1</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="color" id="cp-g1-pick" value="#4f8cff" style="width:44px;height:40px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);padding:2px;cursor:pointer;"/>
              <input type="text" id="cp-g1" value="#4f8cff" style="${inputStyle};margin-top:0;"/>
            </div>
          </div>
          <div>
            <label style="${labelStyle}">Color 2</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="color" id="cp-g2-pick" value="#ff6ec7" style="width:44px;height:40px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);padding:2px;cursor:pointer;"/>
              <input type="text" id="cp-g2" value="#ff6ec7" style="${inputStyle};margin-top:0;"/>
            </div>
          </div>
          <div>
            <label style="${labelStyle}">Type</label>
            <select id="cp-g-type" style="${inputStyle}">
              <option value="linear">Linear</option>
              <option value="radial">Radial</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}">Angle (linear)</label>
            <input type="range" id="cp-g-angle" min="0" max="360" value="90" style="width:100%;margin-top:10px;"/>
            <div id="cp-g-angle-val" style="font-size:0.8rem;opacity:0.8;margin-top:4px;">90°</div>
          </div>
        </div>
        <div id="cp-gradient-preview" style="margin-top:12px;height:120px;border-radius:12px;border:1px solid var(--border-outer);"></div>
        <label style="${labelStyle};margin-top:10px;">CSS code</label>
        <textarea id="cp-gradient-css" rows="3" readonly style="${inputStyle};resize:vertical;font-family:ui-monospace,monospace;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" id="cp-copy-gradient" style="${smallBtn}">Copy CSS</button>
          <button type="button" id="cp-use-current-g1" style="${smallBtn}">Use current as Color 1</button>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Recent colors</h3>
        <div id="cp-swatches" style="display:flex;flex-wrap:wrap;gap:8px;min-height:36px;"></div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="cp-add-swatch" style="${smallBtn}">Save current color</button>
          <button type="button" id="cp-clear-swatches" style="${smallBtn}">Clear saved</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let swatches = [];
  let updating = false;

  function getCurrentHex() {
    return normalizeHex($('cp-hex').value) || '#000000';
  }

  function renderHarmony(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const make = (name, hues) => {
      const wrap = document.createElement('div');
      const title = document.createElement('div');
      title.style.cssText = 'font-size:0.82rem;font-weight:700;margin-bottom:6px;';
      title.textContent = name;
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
      hues.forEach((hh) => {
        const c = hslToRgb((hsl.h + hh) % 360, hsl.s, hsl.l);
        const hx = rgbToHex(c.r, c.g, c.b);
        const sw = makeSwatch(hx, (v) => { $('cp-hex').value = v; fromHexInput(); });
        row.appendChild(sw);
        const code = document.createElement('span');
        code.style.cssText = 'font-size:0.75rem;opacity:0.75;margin-right:8px;';
        code.textContent = hx;
        row.appendChild(code);
      });
      wrap.appendChild(title);
      wrap.appendChild(row);
      return wrap;
    };
    const host = $('cp-harmony');
    host.innerHTML = '';
    host.appendChild(make('Complementary', [0, 180]));
    host.appendChild(make('Analogous', [330, 0, 30]));
    host.appendChild(make('Triad', [0, 120, 240]));
    host.appendChild(make('Tetradic', [0, 90, 180, 270]));
  }

  function renderShades(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const host = $('cp-shades');
    host.innerHTML = '';
    const steps = [95, 85, 75, 65, 55, 45, 35, 25, 15, 5];
    steps.forEach((l) => {
      const c = hslToRgb(hsl.h, hsl.s, l);
      const hx = rgbToHex(c.r, c.g, c.b);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.title = hx + ' (L ' + l + '%)';
      cell.style.cssText = 'width:44px;height:44px;border-radius:10px;border:1px solid var(--border-outer);cursor:pointer;padding:0;position:relative;';
      cell.style.backgroundColor = hx;
      cell.addEventListener('click', () => { $('cp-hex').value = hx; fromHexInput(); });
      host.appendChild(cell);
    });
  }

  function renderContrast() {
    const fg = normalizeHex($('cp-fg').value) || '#ffffff';
    const bg = normalizeHex($('cp-bg').value) || '#000000';
    $('cp-fg').value = fg; $('cp-bg').value = bg;
    $('cp-fg-pick').value = fg; $('cp-bg-pick').value = bg;
    const ratio = contrastRatio(fg, bg);
    const r = Math.round(ratio * 100) / 100;
    const aaNormal = ratio >= 4.5;
    const aaLarge = ratio >= 3;
    const aaaNormal = ratio >= 7;
    const aaaLarge = ratio >= 4.5;
    const badge = (ok) => ok ? '<span style="color:#16a34a;font-weight:700;">PASS</span>' : '<span style="color:#dc2626;font-weight:700;">FAIL</span>';
    $('cp-contrast-preview').style.backgroundColor = bg;
    $('cp-contrast-preview').style.color = fg;
    $('cp-contrast-result').innerHTML =
      '<div><strong>Contrast ratio:</strong> ' + r.toFixed(2) + ':1</div>' +
      '<div>Normal text AA (4.5:1): ' + badge(aaNormal) + ' &nbsp;|&nbsp; Large text AA (3:1): ' + badge(aaLarge) + '</div>' +
      '<div>Normal text AAA (7:1): ' + badge(aaaNormal) + ' &nbsp;|&nbsp; Large text AAA (4.5:1): ' + badge(aaaLarge) + '</div>';
  }

  function renderGradient() {
    const g1 = normalizeHex($('cp-g1').value) || '#4f8cff';
    const g2 = normalizeHex($('cp-g2').value) || '#ff6ec7';
    $('cp-g1').value = g1; $('cp-g2').value = g2;
    $('cp-g1-pick').value = g1; $('cp-g2-pick').value = g2;
    const type = $('cp-g-type').value;
    const angle = parseInt($('cp-g-angle').value, 10) || 90;
    $('cp-g-angle-val').textContent = angle + '°';
    const css = type === 'radial'
      ? `background: radial-gradient(circle, ${g1}, ${g2});`
      : `background: linear-gradient(${angle}deg, ${g1}, ${g2});`;
    $('cp-gradient-preview').style.background = type === 'radial'
      ? `radial-gradient(circle, ${g1}, ${g2})`
      : `linear-gradient(${angle}deg, ${g1}, ${g2})`;
    $('cp-gradient-css').value = css;
  }

  function updateFromRgb(r, g, b) {
    r = clamp(Math.round(r), 0, 255);
    g = clamp(Math.round(g), 0, 255);
    b = clamp(Math.round(b), 0, 255);
    const hex = rgbToHex(r, g, b);
    const hsl = rgbToHsl(r, g, b);
    const hsv = rgbToHsv(r, g, b);
    const cmyk = rgbToCmyk(r, g, b);
    updating = true;
    $('cp-hex').value = hex;
    $('cp-native').value = hex;
    $('cp-rgb').value = fmtRgb(r, g, b);
    $('cp-hsl').value = fmtHsl(hsl.h, hsl.s, hsl.l);
    $('cp-hsv').value = fmtHsv(hsv.h, hsv.s, hsv.v);
    $('cp-cmyk').value = fmtCmyk(cmyk.c, cmyk.m, cmyk.y, cmyk.k);
    $('cp-swatch').style.backgroundColor = hex;
    $('cp-bg').value = hex; $('cp-bg-pick').value = hex;
    $('cp-g1').value = hex; $('cp-g1-pick').value = hex;
    updating = false;
    renderHarmony(hex);
    renderShades(hex);
    renderContrast();
    renderGradient();
  }

  function fromHexInput() {
    const rgb = parseColor($('cp-hex').value);
    if (!rgb) return;
    updateFromRgb(rgb.r, rgb.g, rgb.b);
  }

  function copyText(text, btn) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1400);
    }).catch(() => {});
  }

  $('cp-hex').addEventListener('input', () => { if (!updating) fromHexInput(); });
  $('cp-native').addEventListener('input', () => { $('cp-hex').value = $('cp-native').value; fromHexInput(); });

  $('cp-copy-hex').addEventListener('click', () => copyText($('cp-hex').value, $('cp-copy-hex')));
  $('cp-copy-rgb').addEventListener('click', () => copyText($('cp-rgb').value, $('cp-copy-rgb')));
  $('cp-copy-all').addEventListener('click', () => {
    const text = `HEX: ${$('cp-hex').value}\nRGB: ${$('cp-rgb').value}\nHSL: ${$('cp-hsl').value}\nHSV: ${$('cp-hsv').value}\nCMYK: ${$('cp-cmyk').value}`;
    copyText(text, $('cp-copy-all'));
  });
  $('cp-random').addEventListener('click', () => {
    const r = Math.floor(Math.random() * 256);
    const g = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    updateFromRgb(r, g, b);
  });

  // Contrast controls
  $('cp-fg').addEventListener('input', () => { if (!updating) renderContrast(); });
  $('cp-bg').addEventListener('input', () => { if (!updating) renderContrast(); });
  $('cp-fg-pick').addEventListener('input', () => { $('cp-fg').value = $('cp-fg-pick').value; renderContrast(); });
  $('cp-bg-pick').addEventListener('input', () => { $('cp-bg').value = $('cp-bg-pick').value; renderContrast(); });
  $('cp-use-current-bg').addEventListener('click', () => {
    const hex = getCurrentHex();
    $('cp-bg').value = hex; $('cp-bg-pick').value = hex; renderContrast();
  });

  // Image eyedropper
  const imgCanvas = $('cp-img-canvas');
  const imgCtx = imgCanvas.getContext('2d', { willReadFrequently: true });
  $('cp-img-input').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxW = 900;
      const scale = Math.min(1, maxW / img.width);
      imgCanvas.width = Math.max(1, Math.round(img.width * scale));
      imgCanvas.height = Math.max(1, Math.round(img.height * scale));
      imgCtx.clearRect(0, 0, imgCanvas.width, imgCanvas.height);
      imgCtx.drawImage(img, 0, 0, imgCanvas.width, imgCanvas.height);
      $('cp-img-wrap').style.display = 'block';
      $('cp-img-picked').textContent = 'Tip: click or tap on the image to pick a color.';
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { URL.revokeObjectURL(url); $('cp-img-picked').textContent = 'Could not load that image. Please try another file.'; };
    img.src = url;
  });
  imgCanvas.addEventListener('click', (e) => {
    const rect = imgCanvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (imgCanvas.width / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (imgCanvas.height / rect.height));
    if (x < 0 || y < 0 || x >= imgCanvas.width || y >= imgCanvas.height) return;
    const d = imgCtx.getImageData(x, y, 1, 1).data;
    updateFromRgb(d[0], d[1], d[2]);
    const hex = rgbToHex(d[0], d[1], d[2]);
    $('cp-img-picked').textContent = 'Picked ' + hex + ' at (' + x + ', ' + y + ').';
  });
  $('cp-img-clear').addEventListener('click', () => {
    $('cp-img-input').value = '';
    imgCtx.clearRect(0, 0, imgCanvas.width, imgCanvas.height);
    imgCanvas.width = 0; imgCanvas.height = 0;
    $('cp-img-wrap').style.display = 'none';
    $('cp-img-picked').textContent = '';
  });

  // Gradient controls
  const syncGradient = () => { if (!updating) renderGradient(); };
  $('cp-g1').addEventListener('input', syncGradient);
  $('cp-g2').addEventListener('input', syncGradient);
  $('cp-g1-pick').addEventListener('input', () => { $('cp-g1').value = $('cp-g1-pick').value; renderGradient(); });
  $('cp-g2-pick').addEventListener('input', () => { $('cp-g2').value = $('cp-g2-pick').value; renderGradient(); });
  $('cp-g-type').addEventListener('change', renderGradient);
  $('cp-g-angle').addEventListener('input', renderGradient);
  $('cp-copy-gradient').addEventListener('click', () => copyText($('cp-gradient-css').value, $('cp-copy-gradient')));
  $('cp-use-current-g1').addEventListener('click', () => {
    const hex = getCurrentHex();
    $('cp-g1').value = hex; $('cp-g1-pick').value = hex; renderGradient();
  });

  // Recent swatches
  function renderSwatches() {
    const host = $('cp-swatches');
    host.innerHTML = '';
    if (swatches.length === 0) {
      const empty = document.createElement('span');
      empty.style.cssText = 'font-size:0.85rem;opacity:0.7;';
      empty.textContent = 'No saved colors yet. Pick a color and hit "Save current color".';
      host.appendChild(empty);
      return;
    }
    swatches.forEach((c) => host.appendChild(makeSwatch(c, (v) => { $('cp-hex').value = v; fromHexInput(); })));
  }
  $('cp-add-swatch').addEventListener('click', () => {
    const hex = normalizeHex($('cp-hex').value);
    if (!hex) return;
    if (!swatches.includes(hex)) swatches.unshift(hex);
    swatches = swatches.slice(0, 24);
    renderSwatches();
  });
  $('cp-clear-swatches').addEventListener('click', () => { swatches = []; renderSwatches(); });

  // init
  updateFromRgb(79, 140, 255);
  renderSwatches();
}
