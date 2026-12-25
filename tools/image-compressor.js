/*
 * Image Compressor — 100% client-side.
 * Compress images locally (canvas), optional resize, format change.
 * Features: EXIF metadata stripped on redraw, ZIP bulk download, before/after slider,
 * transparent PNG -> JPG background padding, custom naming rules.
 */
const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Upload images</h3>
        <label id="ic-drop" style="display:block;border:2px dashed var(--border-outer);border-radius:12px;background:var(--bg);color:var(--text);text-align:center;padding:26px 12px;cursor:pointer;font-size:0.9rem;">
          <div style="font-size:0.8rem;opacity:0.7;margin-bottom:6px;">Choose files or drag them here</div>
          <input type="file" id="ic-files" multiple accept="image/*" style="display:none;"/>
          <div style="margin-top:8px;font-size:0.8rem;opacity:0.6;">PNG · JPG · WEBP · one or more images</div>
        </label>
        <div id="ic-file-list" style="margin-top:10px;font-size:0.8rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Compression settings</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Max width (px)</label>
            <input type="number" id="ic-maxw" placeholder="Optional" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Max height (px)</label>
            <input type="number" id="ic-maxh" placeholder="Optional" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Quality</label>
            <input type="range" id="ic-quality" min="0.1" max="1" step="0.1" value="0.7" style="width:100%;margin-top:8px;accent-color:var(--primary);"/>
            <div id="ic-quality-label" style="font-size:0.72rem;opacity:0.6;text-align:right;">70%</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Output format</label>
            <select id="ic-format" style="${selectStyle}">
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WEBP</option>
              <option value="image/png">PNG</option>
            </select>
          </div>
          <div id="ic-bgwrap" style="display:none;">
            <label style="font-size:0.8rem;opacity:0.8;">JPG background (for transparent PNG)</label>
            <input type="color" id="ic-bgcolor" value="#ffffff" style="width:100%;height:42px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);padding:2px;cursor:pointer;"/>
          </div>
        </div>
        <div style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;align-items:end;">
          <div>
            <label for="ic-target-kb" style="font-size:0.8rem;opacity:0.8;">Target max size (KB, optional — JPG/WEBP)</label>
            <input type="number" id="ic-target-kb" min="5" step="5" placeholder="e.g. 100 (leave blank for manual quality)" style="${inputStyle}"/>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;padding-bottom:2px;">
            <button type="button" class="ic-kb-preset" data-kb="50" style="${smallBtn}">50 KB</button>
            <button type="button" class="ic-kb-preset" data-kb="100" style="${smallBtn}">100 KB</button>
            <button type="button" class="ic-kb-preset" data-kb="200" style="${smallBtn}">200 KB</button>
            <button type="button" class="ic-kb-preset" data-kb="500" style="${smallBtn}">500 KB</button>
          </div>
        </div>
        <div style="margin-top:10px;">
          <label style="font-size:0.8rem;opacity:0.8;">File name rule (optional)</label>
          <input type="text" id="ic-namerule" placeholder="e.g. prefix: my_  OR suffix: _small  OR pattern: {name}_opt" style="${inputStyle}"/>
          <div style="font-size:0.72rem;opacity:0.6;margin-top:4px;">Tip: use <b>{name}</b> in pattern. Or type <b>prefix: ...</b> / <b>suffix: ...</b></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
          <button type="button" id="ic-compress" style="${bigBtn};max-width:260px;">Compress</button>
        </div>
        <div id="ic-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
        <div style="margin-top:6px;font-size:0.72rem;opacity:0.65;line-height:1.4;">Privacy: images are processed locally in your browser (canvas redraw). EXIF/metadata is typically stripped during redraw. Nothing is uploaded.</div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Preview (before / after)</h3>
        <div id="ic-slider-wrap" style="display:none;margin-bottom:10px;">
          <div style="font-size:0.8rem;opacity:0.8;margin-bottom:6px;">Drag to compare: <span id="ic-slider-label">Before vs After</span></div>
          <div id="ic-ba" style="position:relative;width:100%;max-width:520px;aspect-ratio:4/3;background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;overflow:hidden;">
            <img id="ic-ba-after" alt="after" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:transparent;"/>
            <div id="ic-ba-before-clip" style="position:absolute;inset:0;width:50%;overflow:hidden;border-right:2px solid var(--primary);">
              <img id="ic-ba-before" alt="before" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:transparent;"/>
            </div>
            <input type="range" id="ic-ba-range" min="0" max="100" value="50" style="position:absolute;left:0;right:0;bottom:8px;width:calc(100% - 16px);margin:0 auto;accent-color:var(--primary);"/>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.72rem;opacity:0.7;margin-top:4px;max-width:520px;"><span>Before</span><span>After</span></div>
        </div>
        <div id="ic-preview" style="display:flex;flex-wrap:wrap;gap:10px;max-height:320px;overflow-y:auto;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;"></div>
        <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <button type="button" id="ic-download-one" style="${smallBtn}" disabled>Download current</button>
          <button type="button" id="ic-download-all" style="${smallBtn}" disabled>Download all (files)</button>
          <button type="button" id="ic-download-zip" style="${bigBtn};max-width:220px;" disabled>Download all (ZIP)</button>
          <button type="button" id="ic-clear" style="${smallBtn}">Clear</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let files = []; // {file, url, imgEl, name, size, w, h, compressedUrl, csize, cw, ch, cformat}
  let activeIdx = null;

  function humanSize(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function loadFile(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const url = URL.createObjectURL(file);
        img.src = url;
        resolve({ file, imgEl: img, url, name: file.name, size: file.size, w: img.width, h: img.height });
      };
      img.onerror = () => reject(file);
      img.src = URL.createObjectURL(file);
    });
  }

  function applyNamingRule(originalName, ext) {
    const base = originalName.replace(/\.[^/.]+$/, '');
    const rule = ($('ic-namerule').value || '').trim();
    if (!rule) return base + `_compressed.${ext}`;
    if (rule.startsWith('prefix:')) {
      const p = rule.slice(7).trim();
      return (p || '') + base + `.${ext}`;
    }
    if (rule.startsWith('suffix:')) {
      const s = rule.slice(7).trim();
      return base + (s || '_compressed') + `.${ext}`;
    }
    if (rule.includes('{name}')) {
      return rule.replaceAll('{name}', base).replace(/\.[a-zA-Z0-9]+$/, '') + `.${ext}`;
    }
    return base + `_${rule.replace(/[^a-zA-Z0-9_-]/g, '_')}.${ext}`;
  }

  function hasTransparency(img) {
    try {
      const c = document.createElement('canvas');
      const s = Math.min(64, img.naturalWidth || img.width, img.naturalHeight || img.height);
      c.width = Math.max(1, s);
      c.height = Math.max(1, s);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 250) return true;
      }
    } catch (_) { return false; }
    return false;
  }

  function renderFileList() {
    const listEl = $('ic-file-list');
    if (!listEl) return;
    if (files.length === 0) {
      listEl.innerHTML = '<div style="font-size:0.8rem;opacity:0.6;">No images selected.</div>';
      return;
    }
    listEl.innerHTML = files.map((f, i) => {
      const saved = f.csize ? Math.max(0, ((f.size - f.csize) / f.size) * 100).toFixed(0) : '0';
      const badge = f.compressedUrl ? `<span style="color:var(--success);font-weight:700;">−${saved}%</span>` : '';
      return `
        <div data-index="${i}" role="button" tabindex="0" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:${i === activeIdx ? 'var(--bg)' : 'transparent'};border:1px solid ${i === activeIdx ? 'var(--border-outer)' : 'transparent'};border-radius:8px;cursor:pointer;">
          <img src="${f.url}" style="width:32px;height:32px;border-radius:6px;object-fit:cover;border:1px solid var(--border-outer);" alt=""/>
          <div style="flex:1;min-width:0;overflow:hidden;">
            <div style="font-size:0.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name}</div>
            <div style="font-size:0.72rem;opacity:0.6;">${humanSize(f.size)} · ${f.w}×${f.h} ${badge}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function updateDownloadButtons() {
    const hasActive = activeIdx !== null && files[activeIdx] && files[activeIdx].compressedUrl;
    $('ic-download-one').disabled = !hasActive;
    const any = files.some((f) => f.compressedUrl);
    $('ic-download-all').disabled = !any;
    $('ic-download-zip').disabled = !any;
  }

  function updateSlider() {
    const wrap = $('ic-slider-wrap');
    if (activeIdx === null || !files[activeIdx] || !files[activeIdx].compressedUrl) {
      wrap.style.display = 'none';
      return;
    }
    const f = files[activeIdx];
    $('ic-ba-before').src = f.url;
    $('ic-ba-after').src = f.compressedUrl;
    $('ic-ba-before').style.width = $('ic-ba').clientWidth + 'px';
    $('ic-ba-after').style.width = $('ic-ba').clientWidth + 'px';
    $('ic-ba-range').value = '50';
    $('ic-ba-before-clip').style.width = '50%';
    wrap.style.display = 'block';
  }

  const selectFile = (i) => {
    activeIdx = i;
    renderFileList();
    updateDownloadButtons();
    updateSlider();
  };

  $('ic-file-list').addEventListener('click', (e) => {
    const row = e.target.closest('[data-index]');
    if (row) selectFile(Number(row.dataset.index));
  });
  $('ic-file-list').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('[data-index]');
    if (!row) return;
    e.preventDefault();
    selectFile(Number(row.dataset.index));
  });

  $('ic-files').addEventListener('change', async (e) => {
    const flist = Array.from(e.target.files || []);
    if (flist.length === 0) return;
    $('ic-note').textContent = 'Loading images…';
    $('ic-note').style.color = 'var(--muted)';
    const loaded = [];
    for (const f of flist) {
      try { loaded.push(await loadFile(f)); } catch (_) {}
    }
    files = loaded;
    activeIdx = files.length > 0 ? 0 : null;
    renderFileList();
    $('ic-preview').innerHTML = '';
    updateDownloadButtons();
    updateSlider();
    $('ic-note').textContent = `${files.length} image(s) loaded.`;
    $('ic-note').style.color = 'var(--success)';
  });

  const drop = $('ic-drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.style.borderColor = 'var(--primary)'; }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.style.borderColor = 'var(--border-outer)'; }));
  drop.addEventListener('drop', (e) => {
    const flist = Array.from(e.dataTransfer.files || []).filter((f) => f.type.startsWith('image/'));
    if (flist.length === 0) return;
    const ev = new Event('change');
    Object.defineProperty(ev, 'target', { value: { files: flist } });
    $('ic-files').dispatchEvent(ev);
  });

  function computeTarget(f) {
    const maxw = parseFloat($('ic-maxw').value) || 0;
    const maxh = parseFloat($('ic-maxh').value) || 0;
    let tw = f.w, th = f.h;
    if (maxw > 0 && f.w > maxw) { th = f.h * (maxw / f.w); tw = maxw; }
    if (maxh > 0 && th > maxh) { tw = f.w * (maxh / th); th = maxh; }
    return { w: Math.max(1, Math.round(tw)), h: Math.max(1, Math.round(th)) };
  }

  function dataUrlBytes(dataUrl) {
    const b64 = (dataUrl.split(',')[1] || '');
    return Math.ceil((b64.length * 3) / 4);
  }

  async function compressOne(f) {
    const { w, h } = computeTarget(f);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const format = $('ic-format').value;
    if (format === 'image/jpeg') {
      ctx.fillStyle = $('ic-bgcolor').value || '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(f.imgEl, 0, 0, f.w, f.h, 0, 0, w, h);

    const targetKbVal = parseFloat($('ic-target-kb').value);
    const useTarget = Number.isFinite(targetKbVal) && targetKbVal >= 5 && format !== 'image/png';
    if (useTarget) {
      const targetBytes = Math.round(targetKbVal * 1024);
      let lo = 0.05;
      let hi = 0.95;
      let bestFit = null;
      let smallest = null;
      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        const dataUrl = canvas.toDataURL(format, mid);
        const csize = dataUrlBytes(dataUrl);
        if (!smallest || csize < smallest.csize) {
          smallest = { dataUrl, csize, usedQuality: mid };
        }
        if (csize <= targetBytes) {
          bestFit = { dataUrl, csize, usedQuality: mid };
          lo = mid;
        } else {
          hi = mid;
        }
      }
      const chosen = bestFit || smallest;
      return {
        ...f,
        compressedUrl: chosen.dataUrl,
        cw: w,
        ch: h,
        cformat: format,
        csize: chosen.csize,
        usedQuality: chosen.usedQuality,
        targetKb: targetKbVal,
        targetMet: Boolean(bestFit)
      };
    }

    const quality = parseFloat($('ic-quality').value);
    const q = format === 'image/png' ? undefined : quality;
    const dataUrl = canvas.toDataURL(format, q);
    const csize = dataUrlBytes(dataUrl);
    return {
      ...f,
      compressedUrl: dataUrl,
      cw: w,
      ch: h,
      cformat: format,
      csize,
      usedQuality: q,
      targetKb: 0,
      targetMet: true
    };
  }

  $('ic-format').addEventListener('change', () => {
    $('ic-bgwrap').style.display = $('ic-format').value === 'image/jpeg' ? 'block' : 'none';
  });
  $('ic-bgwrap').style.display = 'none';

  $('ic-compress').addEventListener('click', async () => {
    if (files.length === 0) {
      $('ic-note').textContent = 'Choose images first.';
      $('ic-note').style.color = 'var(--danger)';
      return;
    }
    $('ic-compress').disabled = true;
    $('ic-compress').textContent = 'Processing…';
    $('ic-note').textContent = '';
    const preview = $('ic-preview');
    preview.innerHTML = '';
    for (let i = 0; i < files.length; i++) {
      try {
        const r = await compressOne(files[i]);
        files[i] = r;
        const saved = Math.max(0, ((r.size - r.csize) / r.size) * 100).toFixed(0);
        const ext = r.cformat === 'image/png' ? 'png' : r.cformat === 'image/jpeg' ? 'jpg' : 'webp';
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;';
        wrap.dataset.index = String(i);
        const img = document.createElement('img');
        img.src = r.compressedUrl;
        img.style.cssText = 'width:96px;height:96px;border-radius:10px;object-fit:cover;border:1px solid var(--border-outer);background:#fff;';
        const cap = document.createElement('div');
        cap.style.cssText = 'font-size:0.75rem;text-align:center;width:110px;line-height:1.3;';
        cap.innerHTML = `<div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.name}</div><div>${humanSize(r.csize)} · −${saved}%</div><div style="opacity:0.6;">${r.cw}×${r.ch} .${ext}</div>`;
        wrap.appendChild(img);
        wrap.appendChild(cap);
        wrap.addEventListener('click', () => selectFile(i));
        preview.appendChild(wrap);
      } catch (err) {
        console.error('compress failed', err);
      }
    }
    activeIdx = files.findIndex((f) => f.compressedUrl);
    if (activeIdx < 0) activeIdx = 0;
    renderFileList();
    updateDownloadButtons();
    updateSlider();
    $('ic-compress').disabled = false;
    $('ic-compress').textContent = 'Compress';
    const okCount = files.filter((f) => f.compressedUrl).length;
    const targetKbVal = parseFloat($('ic-target-kb').value);
    const format = $('ic-format').value;
    const missedTarget = files.filter((f) => f.compressedUrl && f.targetKb > 0 && !f.targetMet);
    if (Number.isFinite(targetKbVal) && targetKbVal >= 5 && format === 'image/png') {
      $('ic-note').textContent = `${okCount} PNG(s) compressed. Note: PNG is lossless and ignores Target KB — switch to JPG or WEBP to hit a size cap.`;
      $('ic-note').style.color = 'var(--warning, #d97706)';
    } else if (missedTarget.length > 0) {
      $('ic-note').textContent = `${okCount} image(s) compressed. ${missedTarget.length} could not reach ${targetKbVal} KB at lowest quality — lower max width/height to shrink further.`;
      $('ic-note').style.color = 'var(--warning, #d97706)';
    } else if (Number.isFinite(targetKbVal) && targetKbVal >= 5) {
      $('ic-note').textContent = `${okCount} image(s) compressed under ${targetKbVal} KB. Select a card to compare before/after.`;
      $('ic-note').style.color = 'var(--success)';
    } else {
      $('ic-note').textContent = `${okCount} image(s) compressed. Select a card to compare before/after.`;
      $('ic-note').style.color = 'var(--success)';
    }
  });

  function downloadUrl(url, name) {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  $('ic-download-one').addEventListener('click', () => {
    const f = files[activeIdx];
    if (!f || !f.compressedUrl) return;
    const ext = f.cformat === 'image/png' ? 'png' : f.cformat === 'image/jpeg' ? 'jpg' : 'webp';
    downloadUrl(f.compressedUrl, applyNamingRule(f.name, ext));
  });

  $('ic-download-all').addEventListener('click', () => {
    files.forEach((f) => {
      if (!f.compressedUrl) return;
      const ext = f.cformat === 'image/png' ? 'png' : f.cformat === 'image/jpeg' ? 'jpg' : 'webp';
      downloadUrl(f.compressedUrl, applyNamingRule(f.name, ext));
    });
  });

  $('ic-download-zip').addEventListener('click', async () => {
    const toZip = files.filter((f) => f.compressedUrl);
    if (toZip.length === 0) return;
    if (typeof JSZip === 'undefined') {
      alert('JSZip failed to load. Check internet connection and reload.');
      return;
    }
    $('ic-download-zip').disabled = true;
    $('ic-download-zip').textContent = 'Building ZIP…';
    try {
      const zip = new JSZip();
      const used = new Map();
      toZip.forEach((f) => {
        const ext = f.cformat === 'image/png' ? 'png' : f.cformat === 'image/jpeg' ? 'jpg' : 'webp';
        let name = applyNamingRule(f.name, ext);
        const count = used.get(name) || 0;
        used.set(name, count + 1);
        if (count > 0) name = name.replace(`.${ext}`, `_${count + 1}.${ext}`);
        const base64 = f.compressedUrl.split(',')[1] || '';
        zip.file(name, base64, { base64: true });
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      downloadUrl(url, 'toolsmaya-compressed-images.zip');
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      console.error(e);
      alert('ZIP creation failed.');
    } finally {
      $('ic-download-zip').disabled = false;
      $('ic-download-zip').textContent = 'Download all (ZIP)';
    }
  });

  $('ic-clear').addEventListener('click', () => {
    files.forEach((f) => { try { URL.revokeObjectURL(f.url); } catch (_) {} });
    files = [];
    activeIdx = null;
    $('ic-files').value = '';
    renderFileList();
    $('ic-preview').innerHTML = '';
    updateDownloadButtons();
    updateSlider();
    $('ic-note').textContent = '';
  });

  $('ic-quality').addEventListener('input', () => {
    $('ic-quality-label').textContent = Math.round(parseFloat($('ic-quality').value) * 100) + '%';
  });

  container.querySelectorAll('.ic-kb-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('ic-target-kb').value = btn.dataset.kb || '';
    });
  });

  window.addEventListener('resize', () => {
    if (activeIdx !== null && files[activeIdx] && files[activeIdx].compressedUrl && $('ic-ba').clientWidth) {
      $('ic-ba-before').style.width = $('ic-ba').clientWidth + 'px';
      $('ic-ba-after').style.width = $('ic-ba').clientWidth + 'px';
    }
  });

  $('ic-ba-range').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    $('ic-ba-before-clip').style.width = v + '%';
  });

  renderFileList();
}
