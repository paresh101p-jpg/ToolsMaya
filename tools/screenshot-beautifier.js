/*
 * Screenshot Beautifier — 100% client-side.
 * Turn plain screenshots into clean mockups with browser/phone frames,
 * gradient or solid backgrounds, padding, shadow, and rounded corners.
 * Everything renders locally on canvas. No uploads, no watermark.
 */

const PRESET_BACKGROUNDS = [
  { name: 'Maya Glow', type: 'gradient', a: '#6366f1', b: '#ec4899', angle: 135 },
  { name: 'Ocean', type: 'gradient', a: '#06b6d4', b: '#3b82f6', angle: 135 },
  { name: 'Sunset', type: 'gradient', a: '#f97316', b: '#ef4444', angle: 135 },
  { name: 'Mint', type: 'gradient', a: '#10b981', b: '#84cc16', angle: 135 },
  { name: 'Midnight', type: 'gradient', a: '#0f172a', b: '#334155', angle: 135 },
  { name: 'Lavender', type: 'gradient', a: '#a78bfa', b: '#f0abfc', angle: 135 },
  { name: 'Peach', type: 'gradient', a: '#fb7185', b: '#fcd34d', angle: 135 },
  { name: 'Clean White', type: 'solid', a: '#f8fafc', b: '#f8fafc', angle: 135 },
  { name: 'Charcoal', type: 'solid', a: '#111827', b: '#111827', angle: 135 },
  { name: 'Transparent', type: 'transparent', a: '#ffffff', b: '#ffffff', angle: 135 },
];

const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">1. Upload screenshot</h3>
        <label id="sb-drop" style="display:block;border:2px dashed var(--border-outer);border-radius:12px;background:var(--bg);color:var(--text);text-align:center;padding:24px 12px;cursor:pointer;font-size:0.9rem;">
          <div style="font-size:0.82rem;opacity:0.75;margin-bottom:6px;">Choose a screenshot or drag it here</div>
          <input type="file" id="sb-file" accept="image/*" style="display:none;"/>
          <div id="sb-file-name" style="margin-top:8px;font-size:0.8rem;opacity:0.65;">PNG · JPG · WEBP · 100% local</div>
        </label>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="sb-sample" style="${smallBtn}">Use sample screenshot</button>
          <button type="button" id="sb-clear" style="${smallBtn}">Clear</button>
        </div>
      </section>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start;">
        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">2. Style your mockup</h3>

          <label style="font-size:0.8rem;opacity:0.8;">Frame</label>
          <select id="sb-frame" style="${inputStyle}">
            <option value="browser-dark" selected>Browser window (dark)</option>
            <option value="browser-light">Browser window (light)</option>
            <option value="phone">Phone frame</option>
            <option value="card">Plain card (no top bar)</option>
            <option value="none">No frame (image only)</option>
          </select>

          <div style="margin-top:10px;">
            <label style="font-size:0.8rem;opacity:0.8;">Background preset</label>
            <div id="sb-presets" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;"></div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Background type</label>
              <select id="sb-bg-type" style="${inputStyle}">
                <option value="gradient" selected>Gradient</option>
                <option value="solid">Solid color</option>
                <option value="transparent">Transparent</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Gradient angle</label>
              <input type="range" id="sb-angle" min="0" max="360" value="135" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="sb-angle-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">135°</div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Color A</label>
              <input type="color" id="sb-color-a" value="#6366f1" style="${inputStyle};padding:6px;height:44px;"/>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Color B</label>
              <input type="color" id="sb-color-b" value="#ec4899" style="${inputStyle};padding:6px;height:44px;"/>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Padding</label>
              <input type="range" id="sb-padding" min="16" max="160" value="64" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="sb-padding-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">64px</div>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Corner radius</label>
              <input type="range" id="sb-radius" min="0" max="40" value="16" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="sb-radius-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">16px</div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Shadow</label>
              <input type="range" id="sb-shadow" min="0" max="80" value="32" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="sb-shadow-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">32</div>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Image scale</label>
              <input type="range" id="sb-scale" min="50" max="100" value="100" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="sb-scale-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">100%</div>
            </div>
          </div>

          <div style="margin-top:10px;">
            <label style="font-size:0.8rem;opacity:0.8;">Caption (optional)</label>
            <input type="text" id="sb-caption" placeholder="e.g. My new landing page" style="${inputStyle}" maxlength="80"/>
          </div>
        </section>

        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">3. Preview & export</h3>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:10px;min-height:220px;display:flex;align-items:center;justify-content:center;overflow:auto;">
            <canvas id="sb-canvas" style="max-width:100%;height:auto;border-radius:8px;display:block;"></canvas>
          </div>
          <div id="sb-meta" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Export format</label>
              <select id="sb-format" style="${inputStyle}">
                <option value="image/png" selected>PNG (best quality)</option>
                <option value="image/jpeg">JPG (smaller file)</option>
                <option value="image/webp">WEBP</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Quality (JPG/WEBP)</label>
              <input type="range" id="sb-quality" min="0.5" max="1" step="0.05" value="0.92" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="sb-quality-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">92%</div>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button type="button" id="sb-download" style="${primaryBtn};flex:1;min-width:160px;">Download Mockup</button>
            <button type="button" id="sb-copy" style="${smallBtn}">Copy image</button>
          </div>

          <div id="sb-progress-wrap" style="display:none;margin-top:10px;">
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span id="sb-progress-text">Rendering…</span><span id="sb-progress-pct">0%</span></div>
            <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="sb-progress-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .2s;"></div></div>
          </div>
          <div id="sb-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
        </section>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let img = null;
  let imgName = 'screenshot';
  let renderQueued = false;

  function setProgress(pct, text) {
    $('sb-progress-wrap').style.display = 'block';
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    $('sb-progress-bar').style.width = p + '%';
    $('sb-progress-pct').textContent = p + '%';
    $('sb-progress-text').textContent = text || 'Rendering…';
  }
  function hideProgress() { $('sb-progress-wrap').style.display = 'none'; }
  function setNote(msg, color) { $('sb-note').textContent = msg; $('sb-note').style.color = color || 'var(--muted)'; }

  // Preset swatches
  const presetsEl = $('sb-presets');
  PRESET_BACKGROUNDS.forEach((p, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = p.name;
    b.style.cssText = 'width:34px;height:34px;border-radius:10px;border:2px solid var(--border-outer);cursor:pointer;padding:0;flex:0 0 34px;';
    if (p.type === 'gradient') b.style.background = `linear-gradient(${p.angle}deg, ${p.a}, ${p.b})`;
    else if (p.type === 'transparent') b.style.background = 'repeating-conic-gradient(#d1d5db 0% 25%, #fff 0% 50%) 50% / 12px 12px';
    else b.style.background = p.a;
    b.addEventListener('click', () => {
      $('sb-bg-type').value = p.type;
      $('sb-color-a').value = p.a === '#ffffff' && p.type === 'transparent' ? '#ffffff' : p.a;
      $('sb-color-b').value = p.b;
      $('sb-angle').value = p.angle;
      $('sb-angle-val').textContent = p.angle + '°';
      queueRender();
    });
    presetsEl.appendChild(b);
  });

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr, y);
    ctx.arcTo(x+w, y, x+w, y+h, rr);
    ctx.arcTo(x+w, y+h, x, y+h, rr);
    ctx.arcTo(x, y+h, x, y, rr);
    ctx.arcTo(x, y, x+w, y, rr);
    ctx.closePath();
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => { try{URL.revokeObjectURL(url);}catch{} resolve(image); };
      image.onerror = (e) => { try{URL.revokeObjectURL(url);}catch{} reject(e); };
      image.src = url;
    });
  }

  function makeSampleImage() {
    const c = document.createElement('canvas');
    c.width = 1200; c.height = 750;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0,0,1200,750);
    g.addColorStop(0,'#eef2ff'); g.addColorStop(1,'#e0f2fe');
    ctx.fillStyle = g; ctx.fillRect(0,0,1200,750);
    // fake app UI
    ctx.fillStyle = '#ffffff'; roundRect(ctx,60,60,1080,630,24); ctx.fill();
    ctx.fillStyle = '#6366f1'; roundRect(ctx,60,60,1080,90,24); ctx.fill();
    ctx.fillStyle = '#6366f1'; ctx.fillRect(60,120,1080,30);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('Tools Maya — Your screenshot looks great here', 100, 115);
    ctx.fillStyle = '#111827'; ctx.font = 'bold 44px sans-serif'; ctx.fillText('Make screenshots look professional', 110, 220);
    ctx.fillStyle = '#475569'; ctx.font = '24px sans-serif'; ctx.fillText('Add a clean frame, gradient background, padding and shadow — then export.', 110, 270);
    // cards
    const cards = [['#dbeafe','#2563eb','Upload'],['#dcfce7','#16a34a','Style'],['#fce7f3','#db2777','Export']];
    cards.forEach((cdef, i) => {
      const x = 110 + i*340;
      ctx.fillStyle = cdef[0]; roundRect(ctx,x,330,300,220,18); ctx.fill();
      ctx.fillStyle = cdef[1]; ctx.font = 'bold 26px sans-serif'; ctx.fillText(cdef[2], x+28, 390);
      ctx.fillStyle = '#334155'; ctx.font = '20px sans-serif';
      const lines = ['Drop your screenshot','Pick a frame & background','Download a clean mockup'];
      ctx.fillText(lines[i], x+28, 440);
      ctx.fillStyle = '#64748b'; ctx.font = '18px sans-serif'; ctx.fillText('100% private · no upload', x+28, 500);
    });
    ctx.fillStyle = '#94a3b8'; ctx.font = '18px sans-serif'; ctx.fillText('toolsmaya.com', 980, 660);
    return c;
  }

  function getSettings() {
    return {
      frame: $('sb-frame').value,
      bgType: $('sb-bg-type').value,
      angle: Number($('sb-angle').value),
      colorA: $('sb-color-a').value,
      colorB: $('sb-color-b').value,
      padding: Number($('sb-padding').value),
      radius: Number($('sb-radius').value),
      shadow: Number($('sb-shadow').value),
      scale: Number($('sb-scale').value) / 100,
      caption: $('sb-caption').value.trim(),
      format: $('sb-format').value,
      quality: Number($('sb-quality').value),
    };
  }

  function drawBackground(ctx, w, h, s) {
    if (s.bgType === 'transparent') {
      ctx.clearRect(0,0,w,h);
      return;
    }
    if (s.bgType === 'solid') {
      ctx.fillStyle = s.colorA;
      ctx.fillRect(0,0,w,h);
      return;
    }
    // gradient
    const rad = (s.angle - 90) * Math.PI / 180;
    const cx = w/2, cy = h/2;
    const len = Math.abs(w*Math.cos(rad)) + Math.abs(h*Math.sin(rad));
    const x0 = cx - Math.cos(rad)*len/2, y0 = cy - Math.sin(rad)*len/2;
    const x1 = cx + Math.cos(rad)*len/2, y1 = cy + Math.sin(rad)*len/2;
    const g = ctx.createLinearGradient(x0,y0,x1,y1);
    g.addColorStop(0, s.colorA);
    g.addColorStop(1, s.colorB);
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);
  }

  function drawFrame(ctx, x, y, w, h, radius, frame, s) {
    const dark = frame === 'browser-dark';
    const light = frame === 'browser-light';
    const isBrowser = dark || light;
    const isPhone = frame === 'phone';
    const isCard = frame === 'card';
    const topBar = isBrowser ? 44 : (isPhone ? 38 : 0);
    const outerR = isPhone ? Math.max(radius, 28) : radius;

    // shadow
    if (s.shadow > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = s.shadow;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.round(s.shadow * 0.35);
      ctx.fillStyle = 'rgba(0,0,0,0.001)';
      roundRect(ctx, x, y, w, h, outerR); ctx.fill();
      ctx.restore();
    }

    // frame body
    ctx.save();
    roundRect(ctx, x, y, w, h, outerR);
    ctx.clip();

    if (isBrowser) {
      // top bar
      ctx.fillStyle = dark ? '#1f2937' : '#e5e7eb';
      ctx.fillRect(x, y, w, topBar);
      // dots
      const dotY = y + topBar/2;
      const colors = ['#ff5f57','#febc2e','#28c840'];
      colors.forEach((col, i) => {
        ctx.beginPath(); ctx.fillStyle = col;
        ctx.arc(x + 20 + i*20, dotY, 6, 0, Math.PI*2); ctx.fill();
      });
      // url bar
      const barW = Math.min(320, w * 0.45);
      const barX = x + (w - barW)/2;
      const barY = y + 10;
      ctx.fillStyle = dark ? '#374151' : '#f9fafb';
      roundRect(ctx, barX, barY, barW, 24, 12); ctx.fill();
      ctx.fillStyle = dark ? '#9ca3af' : '#6b7280';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('toolsmaya.com', x + w/2, barY + 12);
      ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
    } else if (isPhone) {
      // bezel
      ctx.fillStyle = '#111827';
      ctx.fillRect(x, y, w, h);
      // notch
      const notchW = Math.min(140, w * 0.35);
      ctx.fillStyle = '#111827';
      roundRect(ctx, x + (w-notchW)/2, y + 6, notchW, 26, 13); ctx.fill();
      ctx.fillStyle = '#374151';
      roundRect(ctx, x + (w-notchW)/2 + 18, y + 15, notchW-36, 8, 4); ctx.fill();
    } else if (isCard) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x,y,w,h);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x,y,w,h);
    }

    // content area bg
    const contentY = y + topBar;
    const contentH = h - topBar;
    ctx.fillStyle = (dark ? '#111827' : '#ffffff');
    if (isPhone) ctx.fillStyle = '#000000';
    ctx.fillRect(x, contentY, w, contentH);

    ctx.restore();
    return { contentX: x + (isPhone ? 10 : 0), contentY: contentY + (isPhone ? 0 : 0), contentW: w - (isPhone ? 20 : 0), contentH: contentH - (isPhone ? 12 : 0), topBar, outerR };
  }

  function render() {
    const s = getSettings();
    const canvas = $('sb-canvas');
    const ctx = canvas.getContext('2d');

    const source = img || makeSampleImage();
    // base size from source, scaled
    const maxW = 1400;
    let srcW = source.width;
    let srcH = source.height;
    const scale = s.scale;
    let frameW = Math.round(srcW * scale);
    let frameH = Math.round(srcH * scale);

    // frame chrome adjustments
    const frameType = s.frame;
    const isBrowser = frameType === 'browser-dark' || frameType === 'browser-light';
    const isPhone = frameType === 'phone';
    const topBar = isBrowser ? 44 : (isPhone ? 38 : 0);
    const sidePad = isPhone ? 20 : 0;
    const bottomPad = isPhone ? 12 : 0;
    const outerW = frameW + sidePad;
    const outerH = frameH + topBar + bottomPad;

    // limit total width
    const pad = s.padding;
    let totalW = outerW + pad * 2;
    let totalH = outerH + pad * 2;
    const captionH = s.caption ? 44 : 0;
    totalH += captionH;

    if (totalW > maxW) {
      const ratio = maxW / totalW;
      totalW = maxW;
      totalH = Math.round(totalH * ratio);
    }

    canvas.width = totalW;
    canvas.height = totalH;

    // background
    drawBackground(ctx, totalW, totalH, s);

    // compute frame rect centered
    const innerScale = Math.min((totalW - pad*2) / outerW, (totalH - pad*2 - captionH) / outerH, 1);
    const drawOuterW = Math.round(outerW * innerScale);
    const drawOuterH = Math.round(outerH * innerScale);
    const fx = Math.round((totalW - drawOuterW) / 2);
    const fy = Math.round((totalH - captionH - drawOuterH) / 2);

    const meta = drawFrame(ctx, fx, fy, drawOuterW, drawOuterH, s.radius, frameType, s);

    // draw screenshot inside content area
    ctx.save();
    roundRect(ctx, meta.contentX, meta.contentY, meta.contentW, meta.contentH, isPhone ? Math.max(0, s.radius - 10) : 0);
    ctx.clip();
    // cover-fit the screenshot into content
    const cw = meta.contentW, ch = meta.contentH;
    const ir = srcW / srcH;
    const cr = cw / ch;
    let dw, dh, dx, dy;
    if (ir > cr) { dh = ch; dw = dh * ir; dx = meta.contentX - (dw-cw)/2; dy = meta.contentY; }
    else { dw = cw; dh = dw / ir; dx = meta.contentX; dy = meta.contentY - (dh-ch)/2; }
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();

    // caption
    if (s.caption) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.font = '500 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // pick light/dark caption color based on bg
      const lightBg = s.bgType === 'solid' && isLightColor(s.colorA);
      ctx.fillStyle = lightBg ? 'rgba(17,24,39,0.72)' : 'rgba(255,255,255,0.92)';
      ctx.shadowColor = lightBg ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 6;
      ctx.fillText(s.caption, totalW/2, totalH - captionH/2 - 4, totalW - 40);
      ctx.restore();
    }

    $('sb-meta').textContent = `Output: ${totalW} × ${totalH}px · Frame: ${frameLabel(frameType)} · ${img ? 'Your screenshot' : 'Sample preview'}`;
  }

  function frameLabel(f) {
    return ({'browser-dark':'Browser (dark)','browser-light':'Browser (light)','phone':'Phone','card':'Card','none':'None'})[f] || f;
  }

  function isLightColor(hex) {
    try {
      const h = hex.replace('#','');
      const full = h.length===3 ? h.split('').map(c=>c+c).join('') : h;
      const r=parseInt(full.slice(0,2),16), g=parseInt(full.slice(2,4),16), b=parseInt(full.slice(4,6),16);
      return (0.299*r + 0.587*g + 0.114*b) > 160;
    } catch { return false; }
  }

  function queueRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => { renderQueued = false; render(); });
  }

  // events
  ['sb-frame','sb-bg-type','sb-color-a','sb-color-b','sb-format'].forEach(id => $(id).addEventListener('change', queueRender));
  ['sb-angle','sb-padding','sb-radius','sb-shadow','sb-scale','sb-quality'].forEach(id => $(id).addEventListener('input', queueRender));
  $('sb-caption').addEventListener('input', queueRender);

  function bindRange(rangeId, labelId, suffix='') {
    $(rangeId).addEventListener('input', () => { $(labelId).textContent = $(rangeId).value + suffix; });
  }
  bindRange('sb-angle','sb-angle-val','°');
  bindRange('sb-padding','sb-padding-val','px');
  bindRange('sb-radius','sb-radius-val','px');
  bindRange('sb-shadow','sb-shadow-val','');
  bindRange('sb-scale','sb-scale-val','%');
  $('sb-quality').addEventListener('input', ()=>{ $('sb-quality-val').textContent = Math.round(Number($('sb-quality').value)*100)+'%'; });

  // file load
  $('sb-file').addEventListener('change', async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setNote('Please choose an image file (PNG, JPG, or WEBP).', 'var(--danger)'); return; }
    setProgress(10, 'Loading image…');
    try {
      img = await loadImageFromFile(file);
      imgName = (file.name || 'screenshot').replace(/\.[^/.]+$/, '');
      $('sb-file-name').textContent = `${file.name} · ${img.width}×${img.height}`;
      setProgress(100, 'Image loaded');
      setTimeout(hideProgress, 400);
      setNote('Screenshot loaded. Adjust the style and download your mockup.', 'var(--success)');
      queueRender();
    } catch (err) {
      console.error(err);
      setNote('Could not load that image. Try another PNG/JPG/WEBP.', 'var(--danger)');
      hideProgress();
    }
    e.target.value = '';
  });

  // drag/drop
  const drop = $('sb-drop');
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,(e)=>{e.preventDefault(); drop.style.borderColor='var(--primary)';}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,(e)=>{e.preventDefault(); drop.style.borderColor='var(--border-outer)';}));
  drop.addEventListener('drop', async (e) => {
    const file = Array.from(e.dataTransfer.files||[]).find(f=>f.type.startsWith('image/'));
    if (!file) return;
    const dt = { target: { files: [file], value: '' } };
    // reuse handler logic
    setProgress(10, 'Loading image…');
    try {
      img = await loadImageFromFile(file);
      imgName = (file.name || 'screenshot').replace(/\.[^/.]+$/, '');
      $('sb-file-name').textContent = `${file.name} · ${img.width}×${img.height}`;
      setProgress(100, 'Image loaded'); setTimeout(hideProgress, 400);
      setNote('Screenshot loaded. Adjust the style and download your mockup.', 'var(--success)');
      queueRender();
    } catch(err) { console.error(err); setNote('Could not load that image.', 'var(--danger)'); hideProgress(); }
  });

  $('sb-sample').addEventListener('click', () => {
    img = makeSampleImage();
    imgName = 'sample-screenshot';
    $('sb-file-name').textContent = 'Sample screenshot loaded (1200×750)';
    setNote('Sample loaded. You can upload your own screenshot anytime.', 'var(--success)');
    queueRender();
  });

  $('sb-clear').addEventListener('click', () => {
    img = null; imgName = 'screenshot';
    $('sb-file-name').textContent = 'PNG · JPG · WEBP · 100% local';
    $('sb-caption').value = '';
    setNote('Cleared. Upload a screenshot to start.', 'var(--muted)');
    hideProgress();
    queueRender();
  });

  async function exportBlob() {
    const s = getSettings();
    // render at full size
    render();
    return await new Promise((resolve) => $('sb-canvas').toBlob(resolve, s.format, s.format === 'image/png' ? undefined : s.quality));
  }

  $('sb-download').addEventListener('click', async () => {
    $('sb-download').disabled = true;
    setProgress(20, 'Rendering mockup…');
    try {
      setProgress(60, 'Preparing file…');
      const blob = await exportBlob();
      if (!blob) throw new Error('Export failed');
      setProgress(90, 'Downloading…');
      const ext = $('sb-format').value === 'image/png' ? 'png' : $('sb-format').value === 'image/jpeg' ? 'jpg' : 'webp';
      const a = document.createElement('a');
      const url = URL.createObjectURL(blob);
      a.href = url; a.download = `${imgName}-mockup.${ext}`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(()=>{ try{URL.revokeObjectURL(url);}catch{} }, 1200);
      setProgress(100, 'Done');
      setNote('Mockup downloaded. Your image never left your device.', 'var(--success)');
      setTimeout(hideProgress, 900);
    } catch (err) {
      console.error(err);
      setNote('Could not export the image. Please try again.', 'var(--danger)');
      hideProgress();
    }
    $('sb-download').disabled = false;
  });

  $('sb-copy').addEventListener('click', async () => {
    try {
      setProgress(30, 'Copying image…');
      render();
      const blob = await new Promise((resolve) => $('sb-canvas').toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('No blob');
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setProgress(100, 'Copied');
        setNote('Image copied to clipboard.', 'var(--success)');
      } else {
        // fallback: download
        const a = document.createElement('a'); const url = URL.createObjectURL(blob);
        a.href=url; a.download=`${imgName}-mockup.png`; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(()=>{try{URL.revokeObjectURL(url);}catch{}},1200);
        setNote('Clipboard not available here — downloaded PNG instead.', 'var(--muted)');
      }
      setTimeout(hideProgress, 800);
    } catch (err) {
      console.error(err);
      setNote('Copy failed (browser may block clipboard). Use Download instead.', 'var(--danger)');
      hideProgress();
    }
  });

  // initial render
  render();
}
