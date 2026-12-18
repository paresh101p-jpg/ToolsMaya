/*
 * Image to PDF Converter — 100% local. JPG, PNG, WebP, BMP and GIF frames are
 * decoded in the browser, laid out on PDF pages and written with a tiny PDF
 * writer (JPEG /DCTDecode image objects). Nothing is uploaded, there is no
 * watermark, no sign-up and no daily limit. Pages are flattened images, which
 * is exactly what a photo PDF needs.
 */

const PAGE_SIZES = {
  fit: { label: 'Fit to image (no crop)', w: 0, h: 0 },
  a4: { label: 'A4 — 210 × 297 mm', w: 595.28, h: 841.89 },
  letter: { label: 'US Letter — 8.5 × 11 in', w: 612, h: 792 },
  legal: { label: 'US Legal — 8.5 × 14 in', w: 612, h: 1008 },
  square: { label: 'Square — 8 × 8 in', w: 576, h: 576 }
};

const BG_PRESETS = [
  { name: 'White', value: '#ffffff' },
  { name: 'Light grey', value: '#f1f5f9' },
  { name: 'Cream', value: '#fdf6e3' },
  { name: 'Black', value: '#0f172a' }
];

const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;';

function fmtBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function filterCss(filter) {
  switch (filter) {
    case 'grayscale': return 'grayscale(100%) contrast(1.05)';
    case 'contrast': return 'contrast(1.25) saturate(1.05)';
    case 'bright': return 'brightness(1.08) contrast(1.05)';
    case 'sepia': return 'sepia(0.55) contrast(1.02)';
    default: return 'none';
  }
}

function getCropRect(item) {
  const ratio = item.cropRatio && item.cropRatio !== 'none' ? Number(item.cropRatio) : 0;
  const sw = item.img ? (item.img.naturalWidth || item.img.width) : item.w;
  const sh = item.img ? (item.img.naturalHeight || item.img.height) : item.h;
  if (!ratio || !Number.isFinite(ratio) || ratio <= 0) return { sx:0, sy:0, sw, sh };
  // crop relative to the image's original orientation (before rotate)
  let cw = sw, ch = Math.round(sw / ratio);
  if (ch > sh) { ch = sh; cw = Math.round(sh * ratio); }
  const sx = Math.round((sw - cw) / 2);
  const sy = Math.round((sh - ch) / 2);
  return { sx, sy, sw: cw, sh: ch };
}

function effDims(item) {
  const r = getCropRect(item);
  const w = r.sw, h = r.sh;
  return item.rotate % 180 ? { w: h, h: w } : { w, h };
}

function drawTransformed(ctx, img, item, drawW, drawH) {
  const crop = getCropRect(item);
  ctx.save();
  ctx.rotate((item.rotate * Math.PI) / 180);
  const sx = item.flipH ? -1 : 1;
  const sy = item.flipV ? -1 : 1;
  ctx.scale(sx, sy);
  ctx.filter = filterCss(item.filter || 'none');
  ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

function escHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function buildPages(items, settings) {
  if (!items.length) return [];
  const perPage = settings.pageSize === 'fit' ? 1 : settings.layout;
  const pages = [];
  chunk(items, perPage).forEach((group) => {
    let pw;
    let ph;
    if (settings.pageSize === 'fit') {
      const dims = effDims(group[0]);
      const long = 842;
      const ratio = dims.w / dims.h;
      if (ratio >= 1) {
        pw = long;
        ph = long / ratio;
      } else {
        ph = long;
        pw = long * ratio;
      }
    } else {
      const base = PAGE_SIZES[settings.pageSize] || PAGE_SIZES.a4;
      const first = effDims(group[0]);
      const wantLandscape = settings.orientation === 'landscape' || (settings.orientation === 'auto' && first.w > first.h);
      pw = wantLandscape ? base.h : base.w;
      ph = wantLandscape ? base.w : base.h;
    }

    const m = settings.margin;
    const innerW = Math.max(1, pw - m * 2);
    const innerH = Math.max(1, ph - m * 2);
    let cols = 1;
    let rows = 1;
    if (perPage === 2) {
      if (pw >= ph) cols = 2;
      else rows = 2;
    } else if (perPage === 4) {
      cols = 2;
      rows = 2;
    }
    const gap = cols > 1 || rows > 1 ? m : 0;
    const cellW = (innerW - gap * (cols - 1)) / cols;
    const cellH = (innerH - gap * (rows - 1)) / rows;

    const placements = group.map((item, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const dims = effDims(item);
      const scale = Math.min(cellW / dims.w, cellH / dims.h);
      const w = dims.w * scale;
      const h = dims.h * scale;
      const x = m + col * (cellW + gap) + (cellW - w) / 2;
      const top = m + row * (cellH + gap) + (cellH - h) / 2;
      return { item, x, top, w, h };
    });

    pages.push({ w: pw, h: ph, bg: settings.bg, placements });
  });
  return pages;
}

function paintPage(canvas, page, scale, pageNum, totalPages, pageNumOpt) {
  canvas.width = Math.max(1, Math.round(page.w * scale));
  canvas.height = Math.max(1, Math.round(page.h * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = page.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  page.placements.forEach((pl) => {
    const item = pl.item;
    if (!item.img) return;
    const swapped = item.rotate % 180 !== 0;
    const drawW = (swapped ? pl.h : pl.w) * scale;
    const drawH = (swapped ? pl.w : pl.h) * scale;
    ctx.save();
    ctx.translate((pl.x + pl.w / 2) * scale, (pl.top + pl.h / 2) * scale);
    drawTransformed(ctx, item.img, item, drawW, drawH);
    ctx.restore();
  });
  if (pageNumOpt && pageNumOpt.enabled) {
    const text = pageNumOpt.format === 'n-of-total' ? `${pageNum} / ${totalPages}` : `${pageNum}`;
    const fontSize = Math.max(9, 10 * scale);
    ctx.save();
    ctx.fillStyle = pageNumOpt.color || '#64748b';
    ctx.font = `${fontSize}px -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = pageNumOpt.position === 'top' ? 'top' : 'bottom';
    const y = pageNumOpt.position === 'top' ? (10 * scale) : (canvas.height - 10 * scale);
    ctx.fillText(text, canvas.width / 2, y);
    ctx.restore();
  }
}

function prepareImage(item, maxSide, quality) {
  return new Promise((resolve, reject) => {
    try {
      const dims = effDims(item);
      let scale = 1;
      const longest = Math.max(dims.w, dims.h);
      if (maxSide && longest > maxSide) scale = maxSide / longest;
      const cw = Math.max(1, Math.round(dims.w * scale));
      const ch = Math.max(1, Math.round(dims.h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, ch);
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      const swapped = item.rotate % 180 !== 0;
      const drawW = swapped ? ch : cw;
      const drawH = swapped ? cw : ch;
      drawTransformed(ctx, item.img, item, drawW, drawH);
      ctx.restore();

      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (!dataUrl || typeof dataUrl.split !== 'function' || dataUrl.indexOf(',') === -1) {
        reject(new Error('This browser cannot encode images for PDF export.'));
        return;
      }
      const binary = atob(dataUrl.split(',')[1]);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      resolve({ bytes, pxW: cw, pxH: ch });
    } catch (err) {
      reject(err);
    }
  });
}

function buildPdf(pages) {
  const enc = new TextEncoder();
  const parts = [];
  let size = 0;
  const pushText = (s) => {
    const b = enc.encode(s);
    parts.push(b);
    size += b.length;
  };
  const pushBytes = (b) => {
    parts.push(b);
    size += b.length;
  };
  const offsets = {};
  const pageCount = pages.length;
  let imageTotal = 0;
  pages.forEach((page) => {
    imageTotal += page.placements.length;
  });
  const pageId = (i) => 3 + i * 2;
  const contentId = (i) => 4 + i * 2;
  const imageBase = 3 + pageCount * 2;

  pushText('%PDF-1.4\n');

  offsets[1] = size;
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = size;
  const kids = pages.map((_, i) => `${pageId(i)} 0 R`).join(' ');
  pushText(`2 0 obj\n<< /Type /Pages /Count ${pageCount} /Kids [${kids}] >>\nendobj\n`);

  let imageIndex = 0;
  pages.forEach((page, i) => {
    const xobjects = page.placements.map((_, j) => `/Im${j} ${imageBase + imageIndex + j} 0 R`).join(' ');
    offsets[pageId(i)] = size;
    pushText(
      `${pageId(i)} 0 obj\n<< /Type /Page /Parent 2 0 R ` +
        `/MediaBox [0 0 ${page.w.toFixed(2)} ${page.h.toFixed(2)}] ` +
        `/Resources << /XObject << ${xobjects} >> /ProcSet [/PDF /ImageC] >> ` +
        `/Contents ${contentId(i)} 0 R >>\nendobj\n`
    );

    let content = '';
    page.placements.forEach((pl, j) => {
      const y = page.h - pl.top - pl.h;
      content += `q\n${pl.w.toFixed(2)} 0 0 ${pl.h.toFixed(2)} ${pl.x.toFixed(2)} ${y.toFixed(2)} cm\n/Im${j} Do\nQ\n`;
    });
    offsets[contentId(i)] = size;
    pushText(`${contentId(i)} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

    page.placements.forEach((pl) => {
      const prepared = pl.prepared;
      const id = imageBase + imageIndex;
      offsets[id] = size;
      pushText(
        `${id} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${prepared.pxW} /Height ${prepared.pxH} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${prepared.bytes.length} >>\nstream\n`
      );
      pushBytes(prepared.bytes);
      pushText('\nendstream\nendobj\n');
      imageIndex += 1;
    });
  });

  const xrefStart = size;
  const totalObjs = 2 + pageCount * 2 + imageTotal;
  let xref = `xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`;
  for (let num = 1; num <= totalObjs; num += 1) {
    xref += `${String(offsets[num]).padStart(10, '0')} 00000 n \n`;
  }
  pushText(xref);
  pushText(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  return new Blob(parts, { type: 'application/pdf' });
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));align-items:start;width:100%;">
      <div style="display:grid;gap:14px;min-width:0;">
        <div style="display:grid;gap:8px;min-width:0;">
          <input id="itp-input" type="file" accept="image/*" multiple class="hidden" />
          <div id="itp-drop" role="button" tabindex="0" style="display:grid;place-items:center;gap:6px;padding:26px 14px;border:2px dashed var(--border-outer);border-radius:12px;text-align:center;cursor:pointer;min-width:0;background:var(--bg);">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--muted);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5-5 5 5"/><path d="M12 5v12"/></svg>
            <strong style="font-size:0.95rem;">Drop images here or tap to choose</strong>
            <span style="font-size:0.78rem;color:var(--muted);">JPG, PNG, WebP, BMP, GIF · unlimited files · nothing uploads</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button id="itp-add" class="btn-ghost">Add images</button>
            <button id="itp-clear" class="btn-ghost" disabled>Clear all</button>
          </div>
        </div>

        <div id="itp-list-wrap" class="hidden" style="display:grid;gap:8px;min-width:0;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
            <strong style="font-size:0.86rem;">Images <span id="itp-count" style="color:var(--muted);font-weight:500;"></span></strong>
            <span style="font-size:0.75rem;color:var(--muted);">First image is page 1</span>
          </div>
          <div id="itp-list" style="display:grid;gap:8px;max-height:340px;overflow-y:auto;min-width:0;padding-right:2px;"></div>
        </div>

        <div style="display:grid;gap:10px;padding-top:12px;border-top:1px solid var(--border-outer);">
          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
            <label style="font-size:0.82rem;">Page size
              <select id="itp-size" style="${inputStyle}">
                <option value="fit">Fit to image</option>
                <option value="a4" selected>A4</option>
                <option value="letter">US Letter</option>
                <option value="legal">US Legal</option>
                <option value="square">Square</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Orientation
              <select id="itp-orient" style="${inputStyle}">
                <option value="auto" selected>Auto (per image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Images per page
              <select id="itp-layout" style="${inputStyle}">
                <option value="1" selected>1 per page</option>
                <option value="2">2 per page</option>
                <option value="4">4 per page (2 × 2)</option>
              </select>
            </label>
            <label id="itp-quality-wrap" style="font-size:0.82rem;">JPEG quality: <strong id="itp-quality-val">82</strong>
              <input id="itp-quality" type="range" min="55" max="95" step="1" value="82" style="width:100%" />
            </label>
            <label style="font-size:0.82rem;">Image resolution
              <select id="itp-resize" style="${inputStyle}">
                <option value="0">Keep original pixels</option>
                <option value="2400" selected>Max 2400 px (balanced)</option>
                <option value="1600">Max 1600 px (small file)</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Margin: <strong id="itp-margin-val">24 pt</strong>
              <input id="itp-margin" type="range" min="0" max="72" step="4" value="24" style="width:100%" />
            </label>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <span style="font-size:0.82rem;">Page background:</span>
            ${BG_PRESETS.map(
              (b) =>
                `<button type="button" title="${b.name}" data-bg="${b.value}" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-outer);cursor:pointer;background:${b.value};"></button>`
            ).join('')}
            <input id="itp-bg" type="color" value="#ffffff" title="Custom background" style="width:36px;height:30px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
          </div>

          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));padding:10px;border:1px dashed var(--border-outer);border-radius:10px;">
            <label style="font-size:0.82rem;">Page numbers
              <select id="itp-pagenum" style="${inputStyle}">
                <option value="off" selected>Off</option>
                <option value="bottom-n">Bottom — 1, 2, 3</option>
                <option value="bottom-n-of-total">Bottom — 1 / N</option>
                <option value="top-n">Top — 1, 2, 3</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Target max file size
              <select id="itp-target" style="${inputStyle}">
                <option value="0" selected>No target (use quality setting)</option>
                <option value="0.5">Under 0.5 MB</option>
                <option value="1">Under 1 MB</option>
                <option value="2">Under 2 MB</option>
                <option value="5">Under 5 MB</option>
                <option value="10">Under 10 MB</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Image filter (applied to all)
              <select id="itp-filter" style="${inputStyle}">
                <option value="none" selected>Original</option>
                <option value="grayscale">Grayscale (scan look)</option>
                <option value="contrast">High contrast</option>
                <option value="bright">Brighten</option>
                <option value="sepia">Sepia</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Auto-crop (center)
              <select id="itp-crop" style="${inputStyle}">
                <option value="none" selected>No crop</option>
                <option value="1">Square (1:1)</option>
                <option value="1.3333">Landscape (4:3)</option>
                <option value="0.75">Portrait (3:4)</option>
                <option value="1.7778">Wide (16:9)</option>
                <option value="0.5625">Tall (9:16)</option>
              </select>
            </label>
          </div>
          <p style="margin:0;font-size:0.74rem;color:var(--muted);">Tip: drag image rows to reorder. Use ⇋/⇅ to flip. Use the target size option to auto-shrink quality for email/WhatsApp limits.</p>

          <label style="font-size:0.82rem;">File name
            <input id="itp-name" type="text" value="toolsmaya-images" maxlength="60" style="${inputStyle}" />
          </label>

          <p style="margin:0;font-size:0.76rem;color:var(--muted);">Pages are flattened images inside the PDF — perfect for photos, scans and portfolios. Text stays non-selectable by design.</p>
        </div>
      </div>

      <div style="display:grid;gap:12px;min-width:0;position:sticky;top:72px;">
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:14px;padding:14px;display:grid;place-items:center;min-width:0;min-height:200px;">
          <canvas id="itp-preview" width="420" height="560" style="display:block;width:100%;max-width:300px;height:auto;border-radius:8px;box-shadow:0 6px 18px rgba(15,23,42,0.12);"></canvas>
        </div>
        <div id="itp-meta" style="font-size:0.8rem;color:var(--muted);min-height:1.1em;"></div>
        <button id="itp-download" class="btn-primary" disabled>Download PDF</button>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <span class="badge-local">No upload</span>
          <span class="badge-local">No watermark</span>
          <span class="badge-local">Unlimited pages</span>
        </div>
        <p id="itp-status" style="font-size:0.8rem;color:var(--muted);min-height:2.2em;margin:0;"></p>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  let items = [];
  let uid = 0;
  let settings = {
    pageSize: 'a4',
    orientation: 'auto',
    layout: 1,
    margin: 24,
    bg: '#ffffff',
    quality: 0.82,
    maxSide: 2400,
    pageNum: 'off',
    targetMb: 0,
    filter: 'none'
  };
  let previewTimer = null;
  let busy = false;

  function readSettings() {
    settings = {
      pageSize: q('#itp-size').value,
      orientation: q('#itp-orient').value,
      layout: Number(q('#itp-layout').value) || 1,
      margin: Number(q('#itp-margin').value),
      bg: q('#itp-bg').value,
      quality: Number(q('#itp-quality').value) / 100,
      maxSide: Number(q('#itp-resize').value),
      pageNum: q('#itp-pagenum') ? q('#itp-pagenum').value : 'off',
      targetMb: q('#itp-target') ? Number(q('#itp-target').value) : 0,
      filter: q('#itp-filter') ? q('#itp-filter').value : 'none',
      crop: q('#itp-crop') ? q('#itp-crop').value : 'none'
    };
    // apply global filter/crop to items for preview/build
    items.forEach(it => { it.filter = settings.filter; it.cropRatio = settings.crop; });
  }

  function syncLayoutAvailability() {
    const fit = q('#itp-size').value === 'fit';
    const layout = q('#itp-layout');
    layout.disabled = fit;
    if (fit) layout.value = '1';
    q('#itp-orient').disabled = fit;
    q('#itp-quality').disabled = false;
    q('#itp-quality-wrap').style.opacity = '1';
  }

  function pagesNow() {
    return buildPages(items, settings);
  }

  let dragId = null;
  function renderList() {
    const wrap = q('#itp-list');
    wrap.innerHTML = '';
    q('#itp-list-wrap').classList.toggle('hidden', items.length === 0);
    q('#itp-clear').disabled = items.length === 0;
    q('#itp-count').textContent = items.length ? `(${items.length})` : '';
    q('#itp-download').disabled = items.length === 0 || busy;
    items.forEach((item, index) => {
      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;gap:8px;align-items:center;padding:6px;border:1px solid var(--border-outer);border-radius:9px;min-width:0;background:var(--bg);cursor:grab;';
      row.draggable = true;
      row.dataset.id = item.id;
      row.addEventListener('dragstart', (e) => { dragId = item.id; row.style.opacity = '0.4'; e.dataTransfer.effectAllowed = 'move'; });
      row.addEventListener('dragend', () => { dragId = null; row.style.opacity = '1'; });
      row.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; row.style.borderColor = 'var(--primary)'; });
      row.addEventListener('dragleave', () => { row.style.borderColor = 'var(--border-outer)'; });
      row.addEventListener('drop', (e) => {
        e.preventDefault(); row.style.borderColor = 'var(--border-outer)';
        if (!dragId || dragId === item.id) return;
        const from = items.findIndex(it => it.id === dragId);
        const to = items.findIndex(it => it.id === item.id);
        if (from < 0 || to < 0) return;
        const [moved] = items.splice(from, 1);
        items.splice(to, 0, moved);
        refresh();
      });
      const thumb = document.createElement('img');
      thumb.src = item.url;
      thumb.alt = '';
      thumb.style.cssText = 'width:40px;height:40px;object-fit:cover;border-radius:6px;flex:0 0 auto;background:#e2e8f0;';
      const info = document.createElement('div');
      info.style.cssText = 'flex:1 1 auto;min-width:0;';
      const name = document.createElement('div');
      name.textContent = `${index + 1}. ${item.name}`;
      name.title = item.name;
      name.style.cssText = 'font-size:0.8rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      const dims = document.createElement('div');
      const d = effDims(item);
      dims.textContent = `${d.w}×${d.h} px · ${fmtBytes(item.size)}${item.rotate ? ` · ${item.rotate}°` : ''}`;
      dims.style.cssText = 'font-size:0.72rem;color:var(--muted);';
      info.appendChild(name);
      info.appendChild(dims);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:3px;flex:0 0 auto;';
      const mk = (label, title, fn, disabled) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-ghost btn-sm';
        b.textContent = label;
        b.title = title;
        b.style.cssText = 'padding:4px 7px;font-size:0.75rem;';
        b.disabled = !!disabled;
        b.addEventListener('click', fn);
        return b;
      };
      actions.appendChild(
        mk('↑', 'Move up', () => {
          if (index === 0) return;
          [items[index - 1], items[index]] = [items[index], items[index - 1]];
          refresh();
        }, index === 0)
      );
      actions.appendChild(
        mk('↓', 'Move down', () => {
          if (index === items.length - 1) return;
          [items[index + 1], items[index]] = [items[index], items[index + 1]];
          refresh();
        }, index === items.length - 1)
      );
      actions.appendChild(
        mk('↻', 'Rotate 90°', () => {
          item.rotate = (item.rotate + 90) % 360;
          refresh();
        })
      );
      actions.appendChild(
        mk('⇋', 'Flip horizontal', () => { item.flipH = !item.flipH; refresh(); })
      );
      actions.appendChild(
        mk('⇅', 'Flip vertical', () => { item.flipV = !item.flipV; refresh(); })
      );
      actions.appendChild(
        mk('✕', 'Remove', () => {
          items = items.filter((it) => it.id !== item.id);
          refresh();
        })
      );

      row.appendChild(thumb);
      row.appendChild(info);
      row.appendChild(actions);
      wrap.appendChild(row);
    });
  }

  function pageNumOpt() {
    const v = settings.pageNum || 'off';
    if (v === 'off') return { enabled: false };
    return { enabled: true, format: v.includes('n-of-total') ? 'n-of-total' : 'n', position: v.startsWith('top') ? 'top' : 'bottom', color: '#64748b' };
  }

  function paintPreview() {
    const canvas = q('#itp-preview');
    const pages = pagesNow();
    const meta = q('#itp-meta');
    if (!pages.length) {
      const ctx = canvas.getContext('2d');
      canvas.width = 420;
      canvas.height = 560;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, 420, 560);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 18px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Add images to preview', 210, 280);
      meta.textContent = '';
      return;
    }
    const scale = 560 / Math.max(pages[0].w, pages[0].h);
    try {
      paintPage(canvas, pages[0], scale, 1, pages.length, pageNumOpt());
    } catch (err) {
      meta.textContent = 'Preview unavailable in this browser — the PDF will still export.';
    }
    const perPage = settings.pageSize === 'fit' ? 1 : settings.layout;
    meta.textContent = `${items.length} image${items.length === 1 ? '' : 's'} · ${pages.length} page${pages.length === 1 ? '' : 's'} · ${perPage} per page · ${settings.pageSize === 'fit' ? 'page matches photo' : `${Math.round(pages[0].w)} × ${Math.round(pages[0].h)} pt`}`;
  }

  function refresh() {
    readSettings();
    syncLayoutAvailability();
    renderList();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(paintPreview, 40);
  }

  function loadFile(file) {
    return new Promise((resolve) => {
      if (!file.type || !file.type.startsWith('image/')) {
        resolve({ error: `${file.name} is not an image.` });
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          item: {
            id: `img_${(uid += 1)}`,
            name: file.name,
            size: file.size,
            url,
            img,
            w: img.naturalWidth || img.width,
            h: img.naturalHeight || img.height,
            rotate: 0,
            flipH: false,
            flipV: false,
            filter: 'none',
            crop: 1 // 1 = no crop, else aspect ratio number (w/h) e.g. 1, 1.333, 0.75
          }
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ error: `${file.name} could not be decoded. Try JPG, PNG or WebP.` });
      };
      img.src = url;
    });
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const skipped = [];
    for (const file of files) {
      const duplicate = items.some((it) => it.name === file.name && it.size === file.size);
      if (duplicate) {
        skipped.push(file.name);
        continue;
      }
      const result = await loadFile(file);
      if (result.error) skipped.push(result.error);
      else items.push(result.item);
      refresh();
    }
    const status = q('#itp-status');
    if (skipped.length) {
      status.style.color = '#d97706';
      status.textContent = `Skipped: ${skipped.slice(0, 2).join(', ')}${skipped.length > 2 ? ` +${skipped.length - 2} more` : ''}`;
    } else {
      status.style.color = 'var(--muted)';
      status.textContent = `${items.length} image${items.length === 1 ? '' : 's'} ready. Nothing leaves your device.`;
    }
  }

  q('#itp-add').addEventListener('click', () => q('#itp-input').click());
  q('#itp-drop').addEventListener('click', () => q('#itp-input').click());
  q('#itp-drop').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      q('#itp-input').click();
    }
  });
  q('#itp-input').addEventListener('change', (e) => {
    addFiles(e.target.files);
    e.target.value = '';
  });

  ['dragenter', 'dragover'].forEach((type) => {
    q('#itp-drop').addEventListener(type, (e) => {
      e.preventDefault();
      e.stopPropagation();
      q('#itp-drop').style.borderColor = 'var(--accent, #6366f1)';
      q('#itp-drop').style.background = 'rgba(99,102,241,0.06)';
    });
  });
  ['dragleave', 'drop'].forEach((type) => {
    q('#itp-drop').addEventListener(type, (e) => {
      e.preventDefault();
      e.stopPropagation();
      q('#itp-drop').style.borderColor = 'var(--border-outer)';
      q('#itp-drop').style.background = 'var(--bg)';
    });
  });
  q('#itp-drop').addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });

  q('#itp-clear').addEventListener('click', () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    items = [];
    q('#itp-status').textContent = '';
    q('#itp-status').style.color = 'var(--muted)';
    refresh();
  });

  container.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'itp-margin') q('#itp-margin-val').textContent = `${t.value} pt`;
    if (t.id === 'itp-quality') q('#itp-quality-val').textContent = t.value;
    if (['itp-size', 'itp-orient', 'itp-layout', 'itp-margin', 'itp-quality', 'itp-resize', 'itp-bg', 'itp-pagenum', 'itp-target', 'itp-filter', 'itp-crop'].includes(t.id)) refresh();
  });
  container.addEventListener('change', (e) => {
    const t = e.target;
    if (t && ['itp-size', 'itp-orient', 'itp-layout', 'itp-resize', 'itp-pagenum', 'itp-target', 'itp-filter', 'itp-crop'].includes(t.id)) refresh();
  });

  container.querySelectorAll('button[data-bg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      q('#itp-bg').value = btn.dataset.bg;
      refresh();
    });
  });

  q('#itp-download').addEventListener('click', async () => {
    if (busy || !items.length) return;
    const status = q('#itp-status');
    const button = q('#itp-download');
    busy = true;
    button.disabled = true;
    button.textContent = 'Building PDF… 0%';
    status.style.color = 'var(--muted)';
    status.textContent = `Preparing ${items.length} image${items.length === 1 ? '' : 's'} locally…`;
    try {
      readSettings();
      const pages = buildPages(items, settings);
      const totalImages = pages.reduce((n, p) => n + p.placements.length, 0) || 1;
      const targetBytes = settings.targetMb > 0 ? settings.targetMb * 1024 * 1024 : 0;

      const encodeAll = async (maxSide, quality) => {
        let done = 0;
        for (let pi = 0; pi < pages.length; pi++) {
          const page = pages[pi];
          for (const pl of page.placements) {
            pl.prepared = await prepareImage(pl.item, maxSide, quality);
            done += 1;
            const pct = Math.round((done / totalImages) * 85); // encoding is 0-85%
            button.textContent = `Building PDF… ${pct}%`;
            status.textContent = `Encoding image ${done}/${totalImages} (${pct}%)…`;
            // yield to UI
            await new Promise(r => setTimeout(r, 0));
          }
        }
        button.textContent = 'Building PDF… 90%';
        status.textContent = 'Writing PDF file (90%)…';
        await new Promise(r => setTimeout(r, 0));
        // stamp page numbers onto prepared images by re-rendering per-page canvases when page numbers on
        // (page numbers are drawn in preview; for PDF we embed as part of image? simpler: draw onto a composite per placement)
        // Simpler approach: if page numbers enabled, re-render each page to a single canvas and use that as one image per page.
        if (pageNumOpt().enabled) {
          // rebuild as one-image-per-page using composed canvases
          const composedPages = [];
          for (let pi = 0; pi < pages.length; pi++) {
            const page = pages[pi];
            // render at target pixel density
            const baseLong = Math.max(page.w, page.h);
            let pxScale = 2; // 2x for crisp
            const maxDim = Math.max(maxSide || 2400, 800);
            if (baseLong * pxScale > maxDim) pxScale = maxDim / baseLong;
            const canvas = document.createElement('canvas');
            paintPage(canvas, page, pxScale, pi + 1, pages.length, pageNumOpt());
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            const binary = atob(dataUrl.split(',')[1]);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
            composedPages.push({
              w: page.w, h: page.h, bg: page.bg,
              placements: [{ prepared: { bytes, pxW: canvas.width, pxH: canvas.height }, x:0, top:0, w:page.w, h:page.h }]
            });
            const pct = 90 + Math.round(((pi+1)/pages.length) * 8);
            button.textContent = `Building PDF… ${pct}%`;
            await new Promise(r => setTimeout(r, 0));
          }
          return buildPdf(composedPages);
        }
        return buildPdf(pages);
      };

      let maxSide = settings.maxSide || 2400;
      let quality = settings.quality || 0.82;
      let blob = await encodeAll(maxSide, quality);

      // If target size set, iterate down (max 4 extra attempts)
      if (targetBytes > 0 && blob.size > targetBytes) {
        for (let attempt = 0; attempt < 4 && blob.size > targetBytes; attempt++) {
          const ratio = targetBytes / blob.size;
          // shrink quality and/or resolution
          if (quality > 0.55) quality = Math.max(0.5, quality - 0.12);
          if (ratio < 0.7) maxSide = Math.max(1000, Math.round(maxSide * Math.max(0.6, Math.sqrt(ratio))));
          else maxSide = Math.max(1000, Math.round(maxSide * 0.85));
          status.textContent = `Optimizing to meet target size (attempt ${attempt+2})…`;
          button.textContent = `Optimizing… ${90 + attempt*2}%`;
          blob = await encodeAll(maxSide, quality);
        }
      }

      button.textContent = 'Building PDF… 100%';
      status.textContent = 'Finalizing download (100%)…';
      await new Promise(r => setTimeout(r, 0));

      const nameRaw = q('#itp-name').value.trim() || 'toolsmaya-images';
      const safe = nameRaw.replace(/[^a-z0-9\-_ ]/gi, '').replace(/\s+/g, '-').slice(0, 50) || 'toolsmaya-images';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safe}.pdf`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 15000);
      status.style.color = '#059669';
      const targetNote = (targetBytes > 0 && blob.size > targetBytes) ? ' (target size could not be reached without extreme quality loss)' : '';
      status.textContent = `Done — ${pages.length} page${pages.length === 1 ? '' : 's'} · ${fmtBytes(blob.size)} · saved as ${safe}.pdf${targetNote}`;
    } catch (err) {
      console.error('Image to PDF error:', err);
      status.style.color = '#ef4444';
      status.textContent = 'Could not build the PDF in this browser. Try fewer or smaller images.';
    } finally {
      busy = false;
      button.disabled = items.length === 0;
      button.textContent = 'Download PDF';
    }
  });

  refresh();
  paintPreview();
}
