
/*
 * Image Resizer — 100% client-side.
 * Resize images locally on canvas — dimensions, percentage, quality,
 * output format (PNG/JPG/WEBP), presets, rotation/flip, canvas background
 * fill (color or blur padding), and bulk ZIP download. No uploads.
 */
function makeZip(files) {
  const enc = new TextEncoder();
  const u16 = (n) => [n & 255, (n >> 8) & 255];
  const u32 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >> 24) & 255];
  const crcTable = (() => { const t = new Uint32Array(256); for (let i=0;i<256;i++){ let c=i; for(let k=0;k<8;k++) c = c&1 ? (0xEDB88320 ^ (c>>>1)) : (c>>>1); t[i]=c>>>0; } return t; })();
  function crc32(buf){ let c=0xffffffff; for(let i=0;i<buf.length;i++) c = crcTable[(c^buf[i])&0xff] ^ (c>>>8); return (c^0xffffffff)>>>0; }
  let offset=0; const localParts=[], centralParts=[];
  const now=new Date();
  const dosTime=((now.getHours()<<11)|(now.getMinutes()<<5)|Math.floor(now.getSeconds()/2))&0xFFFF;
  const dosDate=((((now.getFullYear()-1980)<<9))|((now.getMonth()+1)<<5)|now.getDate())&0xFFFF;
  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = f.data;
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    local.set([0x50,0x4b,0x03,0x04,20,0,0,0,0,0],0);
    local.set(u16(dosTime),10); local.set(u16(dosDate),12);
    local.set(u32(crc),14); local.set(u32(data.length),18); local.set(u32(data.length),22);
    local.set(u16(nameBytes.length),26); local.set(u16(0),28);
    local.set(nameBytes,30);
    localParts.push(local,data);
    const central=new Uint8Array(46+nameBytes.length);
    central.set([0x50,0x4b,0x01,0x02,20,0,20,0,0,0,0,0],0);
    central.set(u16(dosTime),12); central.set(u16(dosDate),14);
    central.set(u32(crc),16); central.set(u32(data.length),20); central.set(u32(data.length),24);
    central.set(u16(nameBytes.length),28); central.set(u16(0),30); central.set(u16(0),32); central.set(u16(0),34); central.set(u16(0),36);
    central.set(u32(0),38); central.set(u32(offset),42);
    central.set(nameBytes,46);
    centralParts.push(central);
    offset += local.length + data.length;
  }
  let centralSize=0; for(const p of centralParts) centralSize+=p.length;
  const end=new Uint8Array(22);
  end.set([0x50,0x4b,0x05,0x06,0,0,0,0],0);
  end.set(u16(files.length),8); end.set(u16(files.length),10);
  end.set(u32(centralSize),12); end.set(u32(offset),16);
  return new Blob([...localParts,...centralParts,end], {type:'application/zip'});
}

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const bigBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';

const PRESETS = [
  { label: 'Custom', w: '', h: '' },
  { label: 'Instagram Square (1080×1080)', w: 1080, h: 1080 },
  { label: 'Instagram Portrait (1080×1350)', w: 1080, h: 1350 },
  { label: 'Instagram Story (1080×1920)', w: 1080, h: 1920 },
  { label: 'Facebook Cover (820×312)', w: 820, h: 312 },
  { label: 'Facebook Post (1200×630)', w: 1200, h: 630 },
  { label: 'YouTube Thumbnail (1280×720)', w: 1280, h: 720 },
  { label: 'YouTube Banner (2560×1440)', w: 2560, h: 1440 },
  { label: 'X/Twitter Post (1200×675)', w: 1200, h: 675 },
  { label: 'LinkedIn Banner (1584×396)', w: 1584, h: 396 },
  { label: 'WhatsApp DP (500×500)', w: 500, h: 500 },
];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Upload images</h3>
        <label id="ir-drop" style="display:block;border:2px dashed var(--border-outer);border-radius:12px;background:var(--bg);color:var(--text);text-align:center;padding:26px 12px;cursor:pointer;font-size:0.9rem;">
          <div style="font-size:0.8rem;opacity:0.7;margin-bottom:6px;">Choose files or drag them here</div>
          <input type="file" id="ir-files" multiple accept="image/*" style="display:none;"/>
          <div style="margin-top:8px;font-size:0.8rem;opacity:0.6;">PNG · JPG · WEBP · one or more images · 100% local</div>
        </label>
        <div id="ir-file-list" style="margin-top:10px;font-size:0.8rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Resize settings</h3>
        <div style="margin-bottom:10px;">
          <label style="font-size:0.8rem;opacity:0.8;">Preset size</label>
          <select id="ir-preset" style="${selectStyle}">${PRESETS.map((p,i)=>`<option value="${i}">${p.label}</option>`).join('')}</select>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;">
          <div><label style="font-size:0.8rem;opacity:0.8;">Width (px)</label><input type="number" id="ir-width" placeholder="Width" style="${inputStyle}"/></div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Height (px)</label><input type="number" id="ir-height" placeholder="Height" style="${inputStyle}"/></div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Percentage (%)</label><input type="number" id="ir-pct" value="100" min="1" max="1000" style="${inputStyle}"/></div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Quality</label>
            <input type="range" id="ir-quality" min="0.1" max="1" step="0.1" value="0.9" style="width:100%;margin-top:14px;accent-color:var(--primary);"/>
            <div id="ir-quality-val" style="font-size:0.72rem;opacity:0.6;text-align:right;">90%</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Fit mode (when preset used)</label>
            <select id="ir-fit" style="${selectStyle}">
              <option value="stretch">Stretch to exact size</option>
              <option value="contain" selected>Fit inside (keep ratio, add padding)</option>
              <option value="cover">Fill & crop to exact size</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Padding / background</label>
            <select id="ir-bg-mode" style="${selectStyle}">
              <option value="color" selected>Solid color</option>
              <option value="blur">Blurred image fill</option>
              <option value="transparent">Transparent (PNG/WEBP)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Background color</label>
            <input type="color" id="ir-bg-color" value="#ffffff" style="${inputStyle};padding:6px;height:44px;"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Rotate / flip</label>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
              <button type="button" id="ir-rotl" style="${smallBtn}" title="Rotate left 90°">↺ 90°</button>
              <button type="button" id="ir-rotr" style="${smallBtn}" title="Rotate right 90°">↻ 90°</button>
              <button type="button" id="ir-fliph" style="${smallBtn}" title="Flip horizontal">⇋ Flip H</button>
              <button type="button" id="ir-flipv" style="${smallBtn}" title="Flip vertical">⇅ Flip V</button>
            </div>
          </div>
        </div>
        <div style="${toggleRow}">
          <input type="checkbox" id="ir-aspect" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label for="ir-aspect" style="margin:0;cursor:pointer;">Keep aspect ratio (when no preset fit is applied)</label>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:flex-end;">
          <div style="min-width:140px;flex:0 0 160px;">
            <label style="font-size:0.8rem;opacity:0.8;">Output format</label>
            <select id="ir-format" style="${selectStyle}">
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WEBP</option>
            </select>
          </div>
          <button type="button" id="ir-resize" style="${bigBtn};flex:1;min-width:160px;">Resize Images</button>
        </div>
        <div id="ir-progress-wrap" style="display:none;margin-top:10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span id="ir-progress-text">Processing…</span><span id="ir-progress-pct">0%</span></div>
          <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="ir-progress-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .2s;"></div></div>
        </div>
        <div id="ir-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Preview & download</h3>
        <div id="ir-preview" style="display:flex;flex-wrap:wrap;gap:10px;max-height:320px;overflow-y:auto;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;min-height:72px;"></div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="ir-download-one" style="${smallBtn}" disabled>Download selected</button>
          <button type="button" id="ir-download-all" style="${bigBtn};padding:10px 16px;" disabled>Download All as ZIP</button>
          <button type="button" id="ir-clear" style="${smallBtn}">Clear</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let files = []; // {file,img,url,name,size,w,h,rotate,flipH,flipV,resizedBlob,resizedUrl,rw,rh}
  let activeIdx = null;

  function humanSize(bytes) {
    if (!bytes) return '0 B';
    const k=1024, sizes=['B','KB','MB','GB'];
    const i=Math.floor(Math.log(bytes)/Math.log(k));
    return parseFloat((bytes/Math.pow(k,i)).toFixed(2))+' '+sizes[i];
  }
  function setProgress(pct, text) {
    $('ir-progress-wrap').style.display = 'block';
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    $('ir-progress-bar').style.width = p + '%';
    $('ir-progress-pct').textContent = p + '%';
    $('ir-progress-text').textContent = text || 'Processing…';
  }
  function hideProgress() { $('ir-progress-wrap').style.display = 'none'; }

  function loadFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ file, img, url, name: file.name, size: file.size, w: img.width, h: img.height, rotate:0, flipH:false, flipV:false });
      img.onerror = () => { try{URL.revokeObjectURL(url);}catch{} reject(file); };
      img.src = url;
    });
  }

  function renderFileList() {
    if (files.length === 0) { $('ir-file-list').innerHTML = '<div style="font-size:0.8rem;opacity:0.6;">No images selected.</div>'; return; }
    $('ir-file-list').innerHTML = files.map((f,i)=>`
      <div data-index="${i}" role="button" tabindex="0" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:${i===activeIdx?'var(--bg)':'transparent'};border:1px solid ${i===activeIdx?'var(--border-outer)':'transparent'};border-radius:8px;cursor:pointer;">
        <img src="${f.url}" style="width:34px;height:34px;border-radius:6px;object-fit:cover;border:1px solid var(--border-outer);transform:rotate(${f.rotate}deg) scaleX(${f.flipH?-1:1}) scaleY(${f.flipV?-1:1});"/>
        <div style="flex:1;min-width:0;overflow:hidden;">
          <div style="font-size:0.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name}</div>
          <div style="font-size:0.72rem;opacity:0.6;">${humanSize(f.size)} · ${f.w}×${f.h}${(f.rotate||f.flipH||f.flipV)?' · edited':''}</div>
        </div>
      </div>`).join('');
  }
  function selectFile(i){ activeIdx=i; renderFileList(); updateDownloadButtons(); syncInputsFromActive(); }
  $('ir-file-list').addEventListener('click', (e)=>{ const row=e.target.closest('[data-index]'); if(row) selectFile(Number(row.dataset.index)); });
  $('ir-file-list').addEventListener('keydown', (e)=>{ if(e.key!=='Enter'&&e.key!==' ') return; const row=e.target.closest('[data-index]'); if(!row) return; e.preventDefault(); selectFile(Number(row.dataset.index)); });

  function syncInputsFromActive() {
    const f = files[activeIdx]; if(!f) return;
    const presetIdx = Number($('ir-preset').value);
    if (presetIdx === 0) { $('ir-width').value = f.w; $('ir-height').value = f.h; }
  }

  async function addFiles(flist) {
    const arr = Array.from(flist||[]).filter(f=>f.type.startsWith('image/'));
    if (!arr.length) return;
    $('ir-note').textContent = 'Loading images…'; $('ir-note').style.color='var(--muted)';
    let loaded=0;
    for (const f of arr) {
      try { files.push(await loadFile(f)); loaded++; } catch {}
      setProgress((loaded/arr.length)*100, `Loading ${loaded}/${arr.length} images…`);
    }
    activeIdx = files.length>0 ? (activeIdx ?? 0) : null;
    renderFileList(); updateDownloadButtons(); syncInputsFromActive();
    $('ir-note').textContent = `${files.length} image(s) ready.`; $('ir-note').style.color='var(--success)';
    setTimeout(hideProgress, 500);
  }

  $('ir-files').addEventListener('change', async (e)=>{ await addFiles(e.target.files); e.target.value=''; });
  const drop = $('ir-drop');
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,(e)=>{e.preventDefault(); drop.style.borderColor='var(--primary)';}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,(e)=>{e.preventDefault(); drop.style.borderColor='var(--border-outer)';}));
  drop.addEventListener('drop', async (e)=>{ await addFiles(e.dataTransfer.files); });

  function updateDownloadButtons() {
    const has = activeIdx!==null && files[activeIdx] && files[activeIdx].resizedUrl;
    $('ir-download-one').disabled = !has;
    $('ir-download-all').disabled = !files.some(f=>f.resizedUrl);
  }

  $('ir-preset').addEventListener('change', () => {
    const p = PRESETS[Number($('ir-preset').value)];
    if (!p) return;
    if (p.w) $('ir-width').value = p.w; else if (files[activeIdx]) $('ir-width').value = files[activeIdx].w;
    if (p.h) $('ir-height').value = p.h; else if (files[activeIdx]) $('ir-height').value = files[activeIdx].h;
  });

  function applyTransformToActive(mutator) {
    const f = files[activeIdx]; if(!f) return;
    mutator(f);
    // also apply to all? no, just active for control; offer hint
    renderFileList();
    $('ir-note').textContent = 'Transform applied to selected image. Use "Resize Images" to export.';
    $('ir-note').style.color='var(--muted)';
  }
  $('ir-rotl').addEventListener('click', ()=>applyTransformToActive(f=>{ f.rotate = (f.rotate + 270) % 360; }));
  $('ir-rotr').addEventListener('click', ()=>applyTransformToActive(f=>{ f.rotate = (f.rotate + 90) % 360; }));
  $('ir-fliph').addEventListener('click', ()=>applyTransformToActive(f=>{ f.flipH = !f.flipH; }));
  $('ir-flipv').addEventListener('click', ()=>applyTransformToActive(f=>{ f.flipV = !f.flipV; }));

  function getTargetDims(f) {
    const presetIdx = Number($('ir-preset').value);
    const preset = PRESETS[presetIdx];
    const pct = parseFloat($('ir-pct').value) || 100;
    const aspect = $('ir-aspect').checked;
    const rot = ((f.rotate % 360) + 360) % 360;
    const srcW = (rot===90||rot===270) ? f.h : f.w;
    const srcH = (rot===90||rot===270) ? f.w : f.h;
    let tw = srcW * pct/100, th = srcH * pct/100;
    const wIn = parseFloat($('ir-width').value) || 0;
    const hIn = parseFloat($('ir-height').value) || 0;
    const usingPreset = preset && preset.w && preset.h;
    if (usingPreset) { tw = wIn || preset.w; th = hIn || preset.h; return { tw:Math.max(1,Math.round(tw)), th:Math.max(1,Math.round(th)), srcW, srcH, usingPreset:true }; }
    if (wIn > 0) { tw = wIn; if (aspect && srcW>0) th = srcH * (tw/srcW); }
    if (hIn > 0 && (!aspect || wIn===0)) { th = hIn; if (aspect && srcH>0 && wIn===0) tw = srcW * (th/srcH); }
    if (wIn>0 && hIn>0 && !aspect) { tw=wIn; th=hIn; }
    return { tw:Math.max(1,Math.round(tw)), th:Math.max(1,Math.round(th)), srcW, srcH, usingPreset:false };
  }

  function drawTransformed(ctx, img, f, dx, dy, dw, dh) {
    const rot = ((f.rotate % 360) + 360) % 360;
    ctx.save();
    ctx.translate(dx + dw/2, dy + dh/2);
    ctx.rotate(rot * Math.PI/180);
    ctx.scale(f.flipH ? -1 : 1, f.flipV ? -1 : 1);
    const drawW = (rot===90||rot===270) ? dh : dw;
    const drawH = (rot===90||rot===270) ? dw : dh;
    ctx.drawImage(img, -drawW/2, -drawH/2, drawW, drawH);
    ctx.restore();
  }

  async function resizeOne(f) {
    const { tw, th, srcW, srcH, usingPreset } = getTargetDims(f);
    const format = $('ir-format').value;
    const fit = $('ir-fit').value;
    const bgMode = $('ir-bg-mode').value;
    const bgColor = $('ir-bg-color').value || '#ffffff';
    const quality = parseFloat($('ir-quality').value);

    const canvas = document.createElement('canvas');
    canvas.width = tw; canvas.height = th;
    const ctx = canvas.getContext('2d');

    // background
    const needsBg = (format === 'image/jpeg') || (usingPreset && fit === 'contain') || (bgMode !== 'transparent');
    if (bgMode === 'blur' && usingPreset && fit === 'contain') {
      // blurred cover background
      ctx.save();
      ctx.filter = 'blur(18px)';
      // cover draw
      const scale = Math.max(tw/srcW, th/srcH);
      const bw = srcW*scale, bh = srcH*scale;
      drawTransformed(ctx, f.img, f, (tw-bw)/2 - 10, (th-bh)/2 - 10, bw+20, bh+20);
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0,0,tw,th);
    } else if (bgMode === 'transparent' && format !== 'image/jpeg') {
      ctx.clearRect(0,0,tw,th);
    } else {
      ctx.fillStyle = (bgMode === 'color' || format === 'image/jpeg') ? bgColor : '#ffffff';
      if (format === 'image/jpeg' && bgMode === 'transparent') ctx.fillStyle = '#ffffff';
      ctx.fillRect(0,0,tw,th);
    }

    // foreground placement
    let dx=0, dy=0, dw=tw, dh=th;
    if (usingPreset && fit === 'contain') {
      const scale = Math.min(tw/srcW, th/srcH);
      dw = srcW*scale; dh = srcH*scale;
      dx = (tw-dw)/2; dy = (th-dh)/2;
    } else if (usingPreset && fit === 'cover') {
      const scale = Math.max(tw/srcW, th/srcH);
      dw = srcW*scale; dh = srcH*scale;
      dx = (tw-dw)/2; dy = (th-dh)/2;
    } else {
      // stretch/exact (or non-preset aspect handling already in dims)
      dw = tw; dh = th; dx=0; dy=0;
    }

    drawTransformed(ctx, f.img, f, dx, dy, dw, dh);

    const q = (format === 'image/png') ? undefined : quality;
    const blob = await new Promise((resolve)=> canvas.toBlob(resolve, format, q));
    const resizedUrl = URL.createObjectURL(blob);
    return { ...f, resizedBlob: blob, resizedUrl, rw: tw, rh: th, rformat: format };
  }

  $('ir-resize').addEventListener('click', async () => {
    if (files.length === 0) { $('ir-note').textContent='Choose images first.'; $('ir-note').style.color='var(--danger)'; return; }
    $('ir-resize').disabled = true; $('ir-resize').textContent = 'Processing…';
    const preview = $('ir-preview'); preview.innerHTML = '';
    let done = 0;
    const total = files.length;
    for (let i=0;i<files.length;i++) {
      try {
        setProgress((done/total)*100, `Resizing ${i+1}/${total}: ${files[i].name}`);
        const r = await resizeOne(files[i]);
        // revoke old resized url
        if (files[i].resizedUrl && files[i].resizedUrl.startsWith('blob:')) { try{ URL.revokeObjectURL(files[i].resizedUrl); }catch{} }
        files[i] = r;
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;width:110px;';
        const img = document.createElement('img');
        img.src = r.resizedUrl;
        img.style.cssText = 'width:100px;height:100px;border-radius:10px;object-fit:contain;background:var(--surface);border:1px solid var(--border-outer);';
        const cap = document.createElement('div');
        cap.style.cssText = 'font-size:0.72rem;text-align:center;width:106px;word-break:break-word;';
        cap.textContent = `${r.rw}×${r.rh} · ${humanSize(r.resizedBlob?r.resizedBlob.size:0)}`;
        wrap.appendChild(img); wrap.appendChild(cap);
        preview.appendChild(wrap);
      } catch(err) { console.error('resize failed', err); }
      done++;
      setProgress((done/total)*100, `Processed ${done}/${total}`);
      // yield to UI
      await new Promise(res=>setTimeout(res, 0));
    }
    activeIdx = files.findIndex(f=>f.resizedUrl);
    if (activeIdx < 0) activeIdx = files.length?0:null;
    renderFileList(); updateDownloadButtons();
    $('ir-resize').disabled = false; $('ir-resize').textContent = 'Resize Images';
    $('ir-note').textContent = `${files.filter(f=>f.resizedUrl).length} image(s) resized successfully.`; $('ir-note').style.color='var(--success)';
    setTimeout(hideProgress, 900);
  });

  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>{ try{URL.revokeObjectURL(url);}catch{} }, 1200);
  }

  function outExt() {
    const fmt = $('ir-format').value;
    return fmt==='image/png'?'png':fmt==='image/jpeg'?'jpg':'webp';
  }

  $('ir-download-one').addEventListener('click', () => {
    const f = files[activeIdx]; if(!f || !f.resizedBlob) return;
    downloadBlob(f.resizedBlob, f.name.replace(/\.[^/.]+$/, '') + `_resized_${f.rw}x${f.rh}.${outExt()}`);
  });

  $('ir-download-all').addEventListener('click', async () => {
    const ready = files.filter(f=>f.resizedBlob);
    if (!ready.length) return;
    $('ir-download-all').disabled = true; $('ir-download-all').textContent = 'Building ZIP…';
    setProgress(0, 'Preparing ZIP…');
    const zipFiles = [];
    for (let i=0;i<ready.length;i++) {
      const f = ready[i];
      const buf = new Uint8Array(await f.resizedBlob.arrayBuffer());
      zipFiles.push({ name: f.name.replace(/\.[^/.]+$/, '') + `_resized_${f.rw}x${f.rh}.${outExt()}`, data: buf });
      setProgress(((i+1)/ready.length)*100, `Packing ${i+1}/${ready.length}…`);
      await new Promise(r=>setTimeout(r,0));
    }
    const zip = makeZip(zipFiles);
    downloadBlob(zip, `resized-images-${ready.length}.zip`);
    $('ir-download-all').textContent = 'Download All as ZIP';
    $('ir-download-all').disabled = false;
    $('ir-note').textContent = `ZIP downloaded with ${ready.length} image(s).`;
    $('ir-note').style.color='var(--success)';
    setTimeout(hideProgress, 800);
  });

  $('ir-clear').addEventListener('click', () => {
    for (const f of files) { try{ URL.revokeObjectURL(f.url);}catch{} try{ if(f.resizedUrl) URL.revokeObjectURL(f.resizedUrl);}catch{} }
    files=[]; activeIdx=null; $('ir-files').value=''; renderFileList(); $('ir-preview').innerHTML=''; updateDownloadButtons(); $('ir-note').textContent=''; hideProgress();
  });

  $('ir-quality').addEventListener('input', () => { $('ir-quality-val').textContent = Math.round(parseFloat($('ir-quality').value)*100)+'%'; });

  renderFileList();
}
