/*
 * Amazon Listing Image Checker — 100% client-side, private.
 *
 * Reads dropped images with a local canvas and checks common main-image rules:
 * square shape, resolution, white background, subject fill, corner marks,
 * borders and file format/size. Amazon's enforcement rules can change and
 * pixel heuristics are not perfect, so every result is shown as a check with
 * an honest "verify in Seller Central" note instead of a guarantee.
 */

const MIN_EDGE = 1000;
const ZOOM_EDGE = 2000;
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_SAMPLE = 1600;

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';
const dropStyle = 'border:2px dashed var(--border-outer);border-radius:14px;padding:24px 16px;text-align:center;background:var(--bg);cursor:pointer;transition:border-color .15s;';
const statusColors = { pass: '#10b981', warn: '#f59e0b', fail: '#ef4444', info: '#6366f1' };
const statusIcons = { pass: '✓', warn: '!', fail: '✕', info: 'i' };

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined) continue;
    if (key === 'style') node.style.cssText = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'class') node.className = value;
    else if (key === 'htmlFor') node.htmlFor = value;
    else node.setAttribute(key, value);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined) continue;
    node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return node;
}

function pct(fraction) { return Math.round(fraction * 100); }

function statusCompare(a, b) {
  const rank = { fail: 0, warn: 1, info: 2, pass: 3 };
  return rank[a] < rank[b] ? a : b;
}

/**
 * Pure pixel analysis. Receives RGBA bytes from a downscaled canvas.
 * Exposed on window so the functional test harness can run it on synthetic
 * images without needing a real browser canvas.
 */
export function analyzePixels(w, hpx, data) {
  const stepX = Math.max(1, Math.floor(w / 320));
  const stepY = Math.max(1, Math.floor(hpx / 320));
  const band = Math.max(2, Math.floor(Math.min(w, hpx) * 0.02));
  const edge = Math.max(1, Math.floor(Math.min(w, hpx) * 0.005));
  const cornerSize = Math.max(2, Math.floor(Math.min(w, hpx) * 0.06));

  let borderN = 0, borderWhite = 0, edgeN = 0, edgeNonWhite = 0;
  let cornerN = 0, cornerMark = 0, fgN = 0;
  let minX = w, minY = hpx, maxX = 0, maxY = 0;

  for (let y = 0; y < hpx; y += stepY) {
    for (let x = 0; x < w; x += stepX) {
      const i = (y * w + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      const white = a < 10 || (r >= 245 && g >= 245 && b >= 245);

      if (x < band || x >= w - band || y < band || y >= hpx - band) {
        borderN++;
        if (white) borderWhite++;
      }
      if (x < edge || x >= w - edge || y < edge || y >= hpx - edge) {
        edgeN++;
        if (!white) edgeNonWhite++;
      }
      if ((x < cornerSize || x >= w - cornerSize) && (y < cornerSize || y >= hpx - cornerSize)) {
        cornerN++;
        const dark = a >= 10 && Math.max(r, g, b) < 170;
        const saturated = a >= 10 && Math.max(r, g, b) - Math.min(r, g, b) > 55 && Math.min(r, g, b) < 175;
        if (dark || saturated) cornerMark++;
      }
      if (!white && a >= 10) {
        fgN++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const whiteFraction = borderN ? borderWhite / borderN : 0;
  const edgeFraction = edgeN ? edgeNonWhite / edgeN : 0;
  const cornerFraction = cornerN ? cornerMark / cornerN : 0;
  const fill = fgN && maxX >= minX && maxY >= minY
    ? ((maxX - minX + 1) * (maxY - minY + 1)) / (w * hpx)
    : 0;

  return { whiteFraction, edgeFraction, cornerFraction, fill, fgN };
}

if (typeof window !== 'undefined') window.__AMZ_ANALYZE__ = analyzePixels;

function buildChecks(meta, m) {
  const readable = meta.width > 0 && meta.height > 0;
  const ratio = readable ? meta.width / meta.height : 0;
  const squareOff = readable ? Math.abs(ratio - 1) : 1;
  const checks = [];

  checks.push({
    id: 'format', label: 'JPEG or PNG file',
    status: meta.formatOk ? 'pass' : 'fail',
    detail: meta.type || '(unknown type)'
  });
  checks.push({
    id: 'size', label: 'Under 10 MB',
    status: meta.bytes <= MAX_BYTES ? 'pass' : 'fail',
    detail: (meta.bytes / 1024 / 1024).toFixed(2) + ' MB'
  });
  checks.push({
    id: 'shape', label: 'Square main image',
    status: squareOff <= 0.02 ? 'pass' : 'fail',
    detail: readable
      ? `${meta.width}×${meta.height} — ${squareOff <= 0.02 ? 'square' : (ratio > 1 ? 'wide' : 'tall')}`
      : 'not readable'
  });
  checks.push({
    id: 'resolution', label: 'At least 1000 px on each side',
    status: readable && meta.minSide >= MIN_EDGE ? 'pass' : 'fail',
    detail: readable ? `min side ${meta.minSide} px${meta.minSide >= ZOOM_EDGE ? ' — zoom-ready' : ''}` : 'not readable'
  });
  checks.push({
    id: 'background', label: 'White background',
    status: m.whiteFraction >= 0.92 ? 'pass' : (m.whiteFraction >= 0.75 ? 'warn' : 'fail'),
    detail: `${pct(m.whiteFraction)}% of edge band is near-white`
  });
  checks.push({
    id: 'fill', label: 'Subject fills about 85% of frame',
    status: m.fill >= 0.80 ? 'pass' : (m.fill >= 0.68 ? 'warn' : 'fail'),
    detail: `${pct(m.fill)}% bounding box estimate`
  });
  checks.push({
    id: 'border', label: 'No visible border or coloured edge',
    status: m.edgeFraction <= 0.05 ? 'pass' : 'warn',
    detail: `${pct(m.edgeFraction)}% of outermost pixels are non-white`
  });
  checks.push({
    id: 'corners', label: 'No corner logo or watermark ink',
    status: m.cornerFraction <= 0.04 ? 'pass' : 'warn',
    detail: `${pct(m.cornerFraction)}% dark/saturated pixels in corners — review manually`
  });
  checks.push({
    id: 'text', label: 'No text or graphics overlay',
    status: 'info',
    detail: 'Cannot be verified from pixels — check visually before upload'
  });

  return checks;
}

export function mount(container) {
  container.textContent = '';

  const input = h('input', { type: 'file', accept: 'image/png,image/jpeg', multiple: 'multiple', style: 'display:none;' });
  const dropZone = h('div', { style: dropStyle, role: 'button', tabindex: '0' },
    h('div', { style: 'font-size:1.6rem;', text: '🖼️' }),
    h('div', { style: 'font-weight:700;margin-top:6px;', text: 'Drop listing images here, or click to browse' }),
    h('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:6px;', text: 'JPEG / PNG · multiple files · nothing is uploaded' })
  );

  const progressBar = h('div', { style: 'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;' });
  const progressLabel = h('span', { style: 'font-size:0.82rem;color:var(--muted);font-weight:700;', text: 'Ready' });

  const analyzeBtn = h('button', { type: 'button', style: btn, text: 'Analyze images' });
  const copyBtn = h('button', { type: 'button', style: ghost, text: 'Copy report', disabled: 'disabled' });
  const csvBtn = h('button', { type: 'button', style: ghost, text: 'Download CSV', disabled: 'disabled' });
  const clearBtn = h('button', { type: 'button', style: ghost, text: 'Clear all' });

  const gallery = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;' });
  const emptyGallery = h('p', { style: 'font-size:0.85rem;color:var(--muted);', text: 'No images analyzed yet. Add one or more product images above.' });
  gallery.appendChild(emptyGallery);

  const detailTitle = h('h3', { style: 'margin:0 0 4px;font-size:1rem;', text: 'Check details' });
  const detailSub = h('p', { style: 'margin:0 0 10px;font-size:0.8rem;color:var(--muted);', text: 'Select an image card above to see its checks.' });
  const checksList = h('div', { style: 'display:grid;gap:6px;' });
  const summary = h('div', { style: 'font-size:0.85rem;font-weight:700;margin-bottom:8px;' });
  const note = h('p', {
    style: 'font-size:0.78rem;color:var(--muted);line-height:1.5;margin:12px 0 0;',
    text: 'These are pixel-based heuristics, not an official Amazon review. Main-image rules can change by marketplace and category — always confirm the final image in Seller Central before publishing.'
  });

  const shell = h('div', { style: 'display:grid;gap:14px;width:100%;min-width:0;' },
    h('section', { style: cardStyle },
      h('h3', { style: 'margin:0 0 8px;font-size:1.05rem;', text: 'Amazon Listing Image Checker' }),
      h('p', { style: 'margin:0 0 12px;font-size:0.85rem;color:var(--muted);line-height:1.55;',
        text: 'Check common main-image rules instantly, right in your browser. Images are read locally and never leave your device.' }),
      dropZone, input,
      h('div', { style: 'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:14px;' }, progressBar),
      h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;' },
        analyzeBtn, copyBtn, csvBtn, clearBtn, progressLabel)
    ),
    h('section', { style: cardStyle },
      h('h3', { style: 'margin:0 0 8px;font-size:1rem;', text: 'Your images' }), gallery
    ),
    h('section', { style: cardStyle }, detailTitle, detailSub, summary, checksList, note)
  );
  container.appendChild(shell);

  let items = [];
  let selectedIndex = -1;
  let files = [];

  function setProgress(value, label) {
    progressBar.style.width = Math.max(0, Math.min(100, value)) + '%';
    progressLabel.textContent = label;
  }

  function overall(checks) {
    let status = 'pass';
    for (const c of checks) status = statusCompare(status, c.status);
    return status;
  }

  function analyzeOne(file) {
    return new Promise((resolve) => {
      const type = (file.type || '').toLowerCase();
      const formatOk = type === 'image/jpeg' || type === 'image/png' ||
        /\.jpe?g$/i.test(file.name) || /\.png$/i.test(file.name);
      const base = {
        name: file.name, type: type || 'unknown', bytes: file.size,
        formatOk, width: 0, height: 0
      };
      if (!formatOk) {
        resolve({ ...base, checks: buildChecks(base, { whiteFraction: 0, edgeFraction: 1, cornerFraction: 1, fill: 0 }), thumb: '' });
        return;
      }

      let objectUrl;
      try { objectUrl = URL.createObjectURL(file); } catch (e) {
        resolve({ ...base, formatOk: false, checks: buildChecks(base, { whiteFraction: 0, edgeFraction: 1, cornerFraction: 1, fill: 0 }), thumb: '' });
        return;
      }
      const image = new Image();
      image.onload = () => {
        try {
          const w0 = image.naturalWidth || image.width;
          const h0 = image.naturalHeight || image.height;
          const scale = Math.min(1, MAX_SAMPLE / Math.max(w0, h0));
          const sw = Math.max(1, Math.round(w0 * scale));
          const sh = Math.max(1, Math.round(h0 * scale));
          const canvas = document.createElement('canvas');
          canvas.width = sw; canvas.height = sh;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(image, 0, 0, sw, sh);
          const pixels = ctx.getImageData(0, 0, sw, sh).data;
          const metrics = analyzePixels(sw, sh, pixels);
          const meta = { ...base, width: w0, height: h0, minSide: Math.min(w0, h0) };
          let thumb = '';
          try { thumb = canvas.toDataURL('image/jpeg', 0.6); } catch (e) { thumb = ''; }
          resolve({ ...meta, checks: buildChecks(meta, metrics), thumb });
        } catch (e) {
          resolve({ ...base, formatOk: false, checks: buildChecks(base, { whiteFraction: 0, edgeFraction: 1, cornerFraction: 1, fill: 0 }), thumb: '' });
        } finally {
          try { URL.revokeObjectURL(objectUrl); } catch (e) { /* ignore */ }
        }
      };
      image.onerror = () => {
        try { URL.revokeObjectURL(objectUrl); } catch (e) { /* ignore */ }
        resolve({ ...base, formatOk: false, checks: buildChecks(base, { whiteFraction: 0, edgeFraction: 1, cornerFraction: 1, fill: 0 }), thumb: '' });
      };
      image.src = objectUrl;
    });
  }

  function renderGallery() {
    gallery.textContent = '';
    if (!items.length) {
      gallery.appendChild(emptyGallery);
      return;
    }
    items.forEach((item, index) => {
      const status = overall(item.checks);
      const card = h('button', {
        type: 'button',
        style: `text-align:left;padding:10px;border-radius:12px;border:2px solid ${index === selectedIndex ? statusColors[status] : 'var(--border-outer)'};background:var(--surface);color:var(--text);cursor:pointer;min-width:0;`,
        title: item.name
      },
        item.thumb
          ? h('img', { src: item.thumb, alt: '', style: 'width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:8px;display:block;' })
          : h('div', { style: 'width:100%;aspect-ratio:1;display:grid;place-items:center;background:var(--bg);border-radius:8px;color:var(--muted);', text: 'No preview' }),
        h('div', { style: 'font-size:0.78rem;font-weight:700;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', text: item.name }),
        h('div', { style: `font-size:0.74rem;font-weight:800;margin-top:3px;color:${statusColors[status]};`, text: status.toUpperCase() })
      );
      card.addEventListener('click', () => { selectedIndex = index; renderGallery(); renderDetail(); });
      gallery.appendChild(card);
    });
  }

  function renderDetail() {
    checksList.textContent = '';
    summary.textContent = '';
    if (selectedIndex < 0 || !items[selectedIndex]) {
      detailSub.textContent = 'Select an image card above to see its checks.';
      return;
    }
    const item = items[selectedIndex];
    detailTitle.textContent = item.name;
    detailSub.textContent = `${item.width}×${item.height} px · ${(item.bytes / 1024).toFixed(0)} KB · analyzed locally`;
    const counts = { pass: 0, warn: 0, fail: 0, info: 0 };
    for (const c of item.checks) counts[c.status]++;
    summary.textContent = `${counts.pass} pass · ${counts.warn} warnings · ${counts.fail} fails · ${counts.info} manual check`;
    summary.style.color = statusColors[overall(item.checks)];
    for (const c of item.checks) {
      checksList.appendChild(h('div', {
        style: 'display:grid;grid-template-columns:20px 1fr;gap:8px;padding:8px 10px;border-radius:10px;background:var(--bg);font-size:0.83rem;'
      },
        h('strong', { style: `color:${statusColors[c.status]};font-size:1rem;`, text: statusIcons[c.status] }),
        h('div', {},
          h('div', { style: 'font-weight:700;', text: c.label }),
          h('div', { style: 'font-size:0.77rem;color:var(--muted);margin-top:2px;', text: c.detail })
        )
      ));
    }
  }

  function reportText() {
    const lines = ['Amazon Listing Image Check (local heuristics)'];
    for (const item of items) {
      lines.push('', `${item.name} — ${overall(item.checks).toUpperCase()} — ${item.width}×${item.height}`);
      for (const c of item.checks) lines.push(`  [${c.status.toUpperCase()}] ${c.label}: ${c.detail}`);
    }
    lines.push('', 'Verify final images in Seller Central; rules vary by marketplace and category.');
    return lines.join('\n');
  }

  function enableExports(enabled) {
    if (enabled) {
      copyBtn.removeAttribute('disabled');
      csvBtn.removeAttribute('disabled');
    } else {
      copyBtn.setAttribute('disabled', 'disabled');
      csvBtn.setAttribute('disabled', 'disabled');
    }
  }

  async function runFiles(nextFiles) {
    const list = Array.from(nextFiles || files || []);
    if (!list.length) {
      setProgress(0, 'Choose images first');
      return;
    }
    files = list;
    items = [];
    selectedIndex = -1;
    renderGallery();
    renderDetail();
    setProgress(0, '0%');
    for (let i = 0; i < list.length; i++) {
      const item = await analyzeOne(list[i]);
      items.push(item);
      if (selectedIndex < 0) selectedIndex = 0;
      const value = Math.round(((i + 1) / list.length) * 100);
      setProgress(value, value + '%');
      renderGallery();
      renderDetail();
    }
    enableExports(true);
    setProgress(100, `Done — ${items.length} image(s)`);
  }

  dropZone.addEventListener('click', () => input.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
  });
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--primary,#4f46e5)';
  });
  dropZone.addEventListener('dragleave', () => { dropZone.style.borderColor = 'var(--border-outer)'; });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--border-outer)';
    const picked = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
    if (picked.length) runFiles(picked);
  });
  input.addEventListener('change', () => {
    const picked = Array.from(input.files || []);
    if (picked.length) runFiles(picked);
  });
  analyzeBtn.addEventListener('click', () => runFiles(files));
  clearBtn.addEventListener('click', () => {
    files = []; items = []; selectedIndex = -1;
    input.value = '';
    renderGallery(); renderDetail();
    enableExports(false);
    setProgress(0, 'Ready');
  });
  copyBtn.addEventListener('click', async () => {
    if (!items.length) return;
    try {
      await navigator.clipboard.writeText(reportText());
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy report'; }, 1500);
    } catch (e) {
      copyBtn.textContent = 'Select + copy';
    }
  });
  csvBtn.addEventListener('click', () => {
    if (!items.length) return;
    const rows = [['Image', 'Check', 'Status', 'Detail']];
    for (const item of items) {
      for (const c of item.checks) rows.push([item.name, c.label, c.status, c.detail]);
    }
    const csv = rows.map(r => r.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'amazon-image-check.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
}
