/*
 * Meme Generator — 100% client-side.
 * Create memes from your own image or built-in templates. Add top/bottom
 * text, adjust font, color, outline, position, and export as PNG/JPG/WEBP.
 * No uploads, no watermark, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;';

const TEMPLATES = [
  { name: 'Classic Black', type: 'solid', a:'#111827', b:'#111827' },
  { name: 'Dramatic', type: 'gradient', a:'#1f2937', b:'#7c2d12' },
  { name: 'Happy Yellow', type: 'gradient', a:'#fbbf24', b:'#f59e0b' },
  { name: 'Cool Blue', type: 'gradient', a:'#2563eb', b:'#06b6d4' },
  { name: 'Green Win', type: 'gradient', a:'#16a34a', b:'#84cc16' },
  { name: 'Pink Fun', type: 'gradient', a:'#ec4899', b:'#f97316' },
];

function makeTemplate(t, w=1200, h=1200) {
  const c = document.createElement('canvas');
  c.width=w; c.height=h;
  const ctx = c.getContext('2d');
  if (t.type === 'gradient') {
    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0,t.a); g.addColorStop(1,t.b);
    ctx.fillStyle=g;
  } else {
    ctx.fillStyle=t.a;
  }
  ctx.fillRect(0,0,w,h);
  // subtle pattern
  ctx.fillStyle='rgba(255,255,255,0.06)';
  for(let x=-h; x<w; x+=60){ ctx.fillRect(x,0,24,h); }
  ctx.fillStyle='rgba(0,0,0,0.12)';
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle='rgba(255,255,255,0.18)';
  ctx.font='bold 44px system-ui, sans-serif';
  ctx.textAlign='center';
  ctx.fillText('YOUR IMAGE / TEMPLATE', w/2, h/2);
  ctx.textAlign='start';
  return c;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 8px;font-size:1.05rem;">Meme Generator</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;opacity:0.82;line-height:1.55;">Make a meme in seconds. Upload your own image or pick a template, add text, and download — 100% private, no watermark.</p>

        <label id="mg-drop" style="display:block;border:2px dashed var(--border-outer);border-radius:12px;background:var(--bg);color:var(--text);text-align:center;padding:22px 12px;cursor:pointer;font-size:0.9rem;">
          <div style="font-size:0.82rem;opacity:0.75;margin-bottom:6px;">Upload an image (or use a template below)</div>
          <input type="file" id="mg-file" accept="image/*" style="display:none;"/>
          <div id="mg-file-name" style="margin-top:8px;font-size:0.8rem;opacity:0.65;">PNG · JPG · WEBP · stays on your device</div>
        </label>

        <div style="margin-top:10px;">
          <label style="font-size:0.8rem;opacity:0.8;">Quick templates</label>
          <div id="mg-templates" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;"></div>
        </div>
      </section>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start;">
        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Text & style</h3>

          <label style="font-size:0.8rem;opacity:0.8;">Top text</label>
          <textarea id="mg-top" rows="2" style="${inputStyle};resize:vertical;" placeholder="WHEN YOU FINALLY...">WHEN YOU FINALLY FIX THE BUG</textarea>

          <label style="font-size:0.8rem;opacity:0.8;margin-top:10px;display:block;">Bottom text</label>
          <textarea id="mg-bottom" rows="2" style="${inputStyle};resize:vertical;" placeholder="...BUT IT CREATES 3 MORE">BUT IT CREATES 3 MORE</textarea>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Font size</label>
              <input type="range" id="mg-size" min="24" max="96" value="56" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="mg-size-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">56px</div>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Outline width</label>
              <input type="range" id="mg-stroke" min="0" max="12" value="5" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="mg-stroke-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">5px</div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Text color</label>
              <input type="color" id="mg-color" value="#ffffff" style="${inputStyle};padding:6px;height:44px;"/>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Outline color</label>
              <input type="color" id="mg-stroke-color" value="#000000" style="${inputStyle};padding:6px;height:44px;"/>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Text align</label>
              <select id="mg-align" style="${inputStyle}">
                <option value="center" selected>Center</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Font style</label>
              <select id="mg-font" style="${inputStyle}">
                <option value="Impact, Arial Black, sans-serif" selected>Impact (classic)</option>
                <option value="Arial Black, sans-serif">Arial Black</option>
                <option value="system-ui, sans-serif">System</option>
                <option value="Georgia, serif">Georgia</option>
              </select>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Top text position</label>
              <input type="range" id="mg-top-y" min="5" max="45" value="10" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="mg-top-y-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">10%</div>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Bottom text position</label>
              <input type="range" id="mg-bottom-y" min="55" max="95" value="90" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="mg-bottom-y-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">90%</div>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="mg-upper" checked style="width:18px;height:18px;accent-color:var(--primary);"/> UPPERCASE text</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;cursor:pointer;"><input type="checkbox" id="mg-shadow" checked style="width:18px;height:18px;accent-color:var(--primary);"/> Text shadow</label>
          </div>

          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="mg-swap" style="${smallBtn}">Swap top/bottom</button>
            <button type="button" id="mg-clear-text" style="${smallBtn}">Clear text</button>
          </div>
        </section>

        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h3 style="margin:0 0 10px;font-size:1.05rem;">Preview & download</h3>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:10px;min-height:220px;display:flex;align-items:center;justify-content:center;overflow:auto;">
            <canvas id="mg-canvas" style="max-width:100%;height:auto;display:block;border-radius:8px;"></canvas>
          </div>
          <div id="mg-meta" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Export format</label>
              <select id="mg-format" style="${inputStyle}">
                <option value="image/png">PNG</option>
                <option value="image/jpeg" selected>JPG (smaller)</option>
                <option value="image/webp">WEBP</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.8;">Quality</label>
              <input type="range" id="mg-quality" min="0.6" max="1" step="0.05" value="0.92" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
              <div id="mg-quality-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">92%</div>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button type="button" id="mg-download" style="${primaryBtn};flex:1;min-width:160px;">Download Meme</button>
            <button type="button" id="mg-copy" style="${smallBtn}">Copy image</button>
            <button type="button" id="mg-reset" style="${smallBtn}">Reset</button>
          </div>

          <div id="mg-progress-wrap" style="display:none;margin-top:10px;">
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span id="mg-progress-text">Rendering…</span><span id="mg-progress-pct">0%</span></div>
            <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="mg-progress-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .2s;"></div></div>
          </div>
          <div id="mg-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
        </section>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const canvas = $('mg-canvas');
  if (!canvas) { console.error('Meme Generator: #mg-canvas element not found'); return; }
  const ctx = canvas.getContext('2d');
  if (!ctx) { console.error('Meme Generator: 2d canvas context not available'); return; }
  let img = null;
  let imgName = 'meme';
  let renderQueued = false;

  function setProgress(pct, text) {
    $('mg-progress-wrap').style.display = 'block';
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    $('mg-progress-bar').style.width = p + '%';
    $('mg-progress-pct').textContent = p + '%';
    $('mg-progress-text').textContent = text || 'Rendering…';
  }
  function hideProgress() { $('mg-progress-wrap').style.display = 'none'; }
  function setNote(msg, color) { $('mg-note').textContent = msg; $('mg-note').style.color = color || 'var(--muted)'; }

  // templates
  const tplEl = $('mg-templates');
  TEMPLATES.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = t.name;
    b.textContent = t.name;
    b.style.cssText = `${smallBtn};padding:8px 10px;font-size:0.78rem;`;
    b.addEventListener('click', () => {
      img = makeTemplate(t);
      imgName = t.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
      $('mg-file-name').textContent = `Template: ${t.name}`;
      setNote(`Template "${t.name}" selected.`, 'var(--success)');
      queueRender();
    });
    tplEl.appendChild(b);
  });

  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => { try{URL.revokeObjectURL(url);}catch{} resolve(image); };
      image.onerror = (e) => { try{URL.revokeObjectURL(url);}catch{} reject(e); };
      image.src = url;
    });
  }

  function getSettings() {
    return {
      top: $('mg-top').value || '',
      bottom: $('mg-bottom').value || '',
      size: Number($('mg-size').value),
      stroke: Number($('mg-stroke').value),
      color: $('mg-color').value,
      strokeColor: $('mg-stroke-color').value,
      align: $('mg-align').value,
      font: $('mg-font').value,
      topY: Number($('mg-top-y').value) / 100,
      bottomY: Number($('mg-bottom-y').value) / 100,
      upper: $('mg-upper').checked,
      shadow: $('mg-shadow').checked,
      format: $('mg-format').value,
      quality: Number($('mg-quality').value),
    };
  }

  function wrapText(text, maxWidth, font) {
    ctx.font = font;
    const lines = [];
    const paragraphs = String(text).split('\n');
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); continue; }
      let line = words[0];
      for (let i=1;i<words.length;i++) {
        const test = line + ' ' + words[i];
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  function drawTextBlock(text, yPct, s, canvasW, canvasH) {
    if (!text.trim()) return;
    const t = s.upper ? text.toUpperCase() : text;
    const font = `900 ${s.size}px ${s.font}`;
    ctx.font = font;
    ctx.textAlign = s.align;
    ctx.textBaseline = 'middle';
    const maxWidth = canvasW * 0.92;
    const lines = wrapText(t, maxWidth, font);
    const lineHeight = s.size * 1.15;
    const totalH = lines.length * lineHeight;
    let y = canvasH * yPct;
    // clamp so text stays visible
    const minY = totalH/2 + 10;
    const maxY = canvasH - totalH/2 - 10;
    y = Math.max(minY, Math.min(maxY, y));
    let startY = y - totalH/2 + lineHeight/2;
    const x = s.align === 'left' ? canvasW * 0.04 : s.align === 'right' ? canvasW * 0.96 : canvasW / 2;

    for (let i=0;i<lines.length;i++) {
      const ly = startY + i*lineHeight;
      const line = lines[i];
      if (s.shadow) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.75)';
        ctx.shadowBlur = Math.max(4, s.size * 0.08);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = Math.max(2, s.size * 0.04);
        ctx.fillStyle = 'rgba(0,0,0,0.001)';
        ctx.fillText(line, x, ly);
        ctx.restore();
      }
      if (s.stroke > 0 && typeof ctx.strokeText === 'function') {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.lineWidth = s.stroke;
        ctx.strokeStyle = s.strokeColor;
        ctx.strokeText(line, x, ly);
      }
      ctx.fillStyle = s.color;
      ctx.fillText(line, x, ly);
    }
  }

  function render() {
    const s = getSettings();
    const source = img || makeTemplate(TEMPLATES[0], 1200, 1200);
    const w = source.width;
    const h = source.height;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(source, 0, 0, w, h);

    // slight darken for readability
    if ((s.top.trim() || s.bottom.trim())) {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0,0,w,h);
    }

    drawTextBlock(s.top, s.topY, s, w, h);
    drawTextBlock(s.bottom, s.bottomY, s, w, h);

    $('mg-meta').textContent = `Output: ${w} × ${h}px · ${img ? 'Custom image/template' : 'Default template'}`;
  }

  function queueRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => { renderQueued = false; render(); });
  }

  function bindRange(id, label, suffix='') {
    $(id).addEventListener('input', ()=>{ $(label).textContent = $(id).value + suffix; queueRender(); });
  }
  bindRange('mg-size','mg-size-val','px');
  bindRange('mg-stroke','mg-stroke-val','px');
  bindRange('mg-top-y','mg-top-y-val','%');
  bindRange('mg-bottom-y','mg-bottom-y-val','%');
  $('mg-quality').addEventListener('input', ()=>{ $('mg-quality-val').textContent = Math.round(Number($('mg-quality').value)*100)+'%'; });

  ['mg-top','mg-bottom'].forEach(id=>$(id).addEventListener('input', queueRender));
  ['mg-color','mg-stroke-color','mg-align','mg-font','mg-format','mg-upper','mg-shadow'].forEach(id=>$(id).addEventListener('change', queueRender));

  $('mg-file').addEventListener('change', async (e) => {
    const file = (e.target.files||[])[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setNote('Please choose an image file.', 'var(--danger)'); return; }
    setProgress(15, 'Loading image…');
    try {
      img = await loadImageFile(file);
      imgName = (file.name || 'meme').replace(/\.[^/.]+$/, '');
      $('mg-file-name').textContent = `${file.name} · ${img.width}×${img.height}`;
      setProgress(100, 'Loaded');
      setNote('Image loaded. Add your text and download.', 'var(--success)');
      setTimeout(hideProgress, 400);
      queueRender();
    } catch (err) {
      console.error(err);
      setNote('Could not load that image.', 'var(--danger)');
      hideProgress();
    }
    e.target.value = '';
  });

  const drop = $('mg-drop');
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,(e)=>{e.preventDefault(); drop.style.borderColor='var(--primary)';}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,(e)=>{e.preventDefault(); drop.style.borderColor='var(--border-outer)';}));
  drop.addEventListener('drop', async (e) => {
    const file = Array.from(e.dataTransfer.files||[]).find(f=>f.type.startsWith('image/'));
    if (!file) return;
    setProgress(15, 'Loading image…');
    try {
      img = await loadImageFile(file);
      imgName = (file.name || 'meme').replace(/\.[^/.]+$/, '');
      $('mg-file-name').textContent = `${file.name} · ${img.width}×${img.height}`;
      setProgress(100, 'Loaded');
      setNote('Image loaded. Add your text and download.', 'var(--success)');
      setTimeout(hideProgress, 400);
      queueRender();
    } catch (err) { console.error(err); setNote('Could not load that image.', 'var(--danger)'); hideProgress(); }
  });

  $('mg-swap').addEventListener('click', () => {
    const t = $('mg-top').value; $('mg-top').value = $('mg-bottom').value; $('mg-bottom').value = t; queueRender();
  });
  $('mg-clear-text').addEventListener('click', () => { $('mg-top').value=''; $('mg-bottom').value=''; queueRender(); });

  $('mg-reset').addEventListener('click', () => {
    img = null; imgName='meme';
    $('mg-file-name').textContent = 'PNG · JPG · WEBP · stays on your device';
    $('mg-top').value = 'WHEN YOU FINALLY FIX THE BUG';
    $('mg-bottom').value = 'BUT IT CREATES 3 MORE';
    $('mg-size').value = 56; $('mg-size-val').textContent='56px';
    $('mg-stroke').value = 5; $('mg-stroke-val').textContent='5px';
    $('mg-color').value='#ffffff'; $('mg-stroke-color').value='#000000';
    $('mg-align').value='center'; $('mg-font').value='Impact, Arial Black, sans-serif';
    $('mg-top-y').value=10; $('mg-top-y-val').textContent='10%';
    $('mg-bottom-y').value=90; $('mg-bottom-y-val').textContent='90%';
    $('mg-upper').checked=true; $('mg-shadow').checked=true;
    $('mg-format').value='image/jpeg'; $('mg-quality').value=0.92; $('mg-quality-val').textContent='92%';
    hideProgress(); setNote('Reset to defaults.', 'var(--muted)');
    queueRender();
  });

  async function exportBlob() {
    render();
    const s = getSettings();
    const q = s.format === 'image/png' ? undefined : s.quality;
    return await new Promise(resolve => canvas.toBlob(resolve, s.format, q));
  }

  $('mg-download').addEventListener('click', async () => {
    $('mg-download').disabled = true;
    setProgress(15, 'Rendering meme…');
    try {
      const blob = await exportBlob();
      if (!blob) throw new Error('Export failed');
      setProgress(85, 'Preparing download…');
      const ext = $('mg-format').value === 'image/png' ? 'png' : $('mg-format').value === 'image/jpeg' ? 'jpg' : 'webp';
      const a = document.createElement('a');
      const url = URL.createObjectURL(blob);
      a.href = url; a.download = `${imgName}-meme.${ext}`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(()=>{ try{URL.revokeObjectURL(url);}catch{} }, 1200);
      setProgress(100, 'Done');
      setNote('Meme downloaded. No watermark, no upload.', 'var(--success)');
      setTimeout(hideProgress, 900);
    } catch (err) {
      console.error(err);
      setNote('Could not export meme. Please try again.', 'var(--danger)');
      hideProgress();
    }
    $('mg-download').disabled = false;
  });

  $('mg-copy').addEventListener('click', async () => {
    try {
      setProgress(25, 'Copying image…');
      render();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('No blob');
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setProgress(100, 'Copied'); setNote('Meme copied to clipboard.', 'var(--success)');
      } else {
        const a=document.createElement('a'); const url=URL.createObjectURL(blob); a.href=url; a.download='meme.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(()=>{try{URL.revokeObjectURL(url);}catch{}},1200);
        setNote('Clipboard not available here — downloaded PNG instead.', 'var(--muted)');
      }
      setTimeout(hideProgress, 800);
    } catch (err) { console.error(err); setNote('Copy failed. Use Download instead.', 'var(--danger)'); hideProgress(); }
  });

  // default template
  img = makeTemplate(TEMPLATES[0]);
  render();
}
