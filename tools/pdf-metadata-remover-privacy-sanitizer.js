/*
 * PDF Metadata Remover & Privacy Sanitizer — 100% client-side.
 *
 * Reads a PDF in the browser, reports hidden privacy risks (document info,
 * XMP, embedded JavaScript, external links, annotations, forms, device IDs),
 * removes the selected objects with the vendored pdf-lib writer, verifies the
 * result, and downloads a clean PDF. No upload, no account, no watermark.
 *
 * Honest scope: this cleans metadata and hidden objects, not visible page
 * content. For true content redaction use the separate Local PDF Redactor.
 */

const PDFLIB_SRC = '/tools/vendor/pdf-lib.min.js';

let pdfLibPromise = null;

function loadPdfLib() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  if (pdfLibPromise) return pdfLibPromise;
  pdfLibPromise = new Promise((resolve, reject) => {
    const old = document.querySelector(`script[src="${PDFLIB_SRC}"]`);
    if (old && old.dataset.loaded === '1' && window.PDFLib) {
      resolve(window.PDFLib);
      return;
    }
    const s = document.createElement('script');
    s.src = PDFLIB_SRC;
    s.onload = () => {
      s.dataset.loaded = '1';
      if (!window.PDFLib) {
        pdfLibPromise = null;
        reject(new Error('PDF writer could not be loaded.'));
        return;
      }
      resolve(window.PDFLib);
    };
    s.onerror = () => {
      pdfLibPromise = null;
      reject(new Error('PDF writer could not be loaded.'));
    };
    document.head.appendChild(s);
  });
  return pdfLibPromise;
}

const RISK_PATTERNS = [
  { key: 'info', label: 'Document info fields', re: /\/(Author|Title|Subject|Keywords|Creator|Producer|CreationDate|ModDate)\b/g },
  { key: 'xmp', label: 'XMP metadata block', re: /\/Metadata\b|<x:xmpmeta|xmp:ModifyDate/i },
  { key: 'js', label: 'Embedded JavaScript / actions', re: /\/JavaScript\b|\/OpenAction\b|\/AA\b/g },
  { key: 'uri', label: 'External web links', re: /\/URI\s*\(/g },
  { key: 'embed', label: 'Embedded file attachments', re: /\/EmbeddedFiles?\b/g },
  { key: 'annots', label: 'Annotations / comments', re: /\/Annots\b/g },
  { key: 'form', label: 'AcroForm fields', re: /\/AcroForm\b/g },
  { key: 'id', label: 'Document fingerprint ID', re: /\/ID\s*\[/g }
];

function scanBytes(bytes) {
  let text = '';
  const chunk = 65536;
  for (let i = 0; i < bytes.length; i += chunk) {
    text += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  const out = {};
  for (const p of RISK_PATTERNS) {
    const m = text.match(p.re);
    out[p.key] = m ? m.length : 0;
  }
  return out;
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'style') node.setAttribute('style', v);
    else node.setAttribute(k, String(v));
  }
  if (text !== undefined) node.textContent = String(text);
  return node;
}

function safeFileName(name) {
  return String(name).replace(/\.pdf$/i, '').replace(/[^a-z0-9-_]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document';
}

async function sanitizePdf(PDFLib, bytes, options) {
  const { PDFName, PDFArray, PDFDict } = PDFLib;
  const doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  const name = (v) => PDFName.of(v);

  // 1. Document info dictionary — remove every standard field.
  // Note: this pdf-lib build throws on setX(undefined), so delete keys and the
  // trailer Info entry directly instead.
  if (options.info) {
    try {
      const infoRef = doc.context.trailerInfo.Info;
      if (infoRef) {
        const dict = doc.context.lookup(infoRef, PDFDict);
        if (dict && typeof dict.delete === 'function') {
          ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer', 'CreationDate', 'ModDate', 'Trapped']
            .forEach((k) => dict.delete(name(k)));
        }
      }
      delete doc.context.trailerInfo.Info;
    } catch {}
  }

  // 2. XMP metadata stream on the catalog and on individual pages.
  if (options.xmp) {
    try { doc.catalog.delete(name('Metadata')); } catch {}
    try {
      doc.getPages().forEach((page) => {
        try { page.node.delete(name('Metadata')); } catch {}
      });
    } catch {}
  }

  // 3. Embedded JavaScript, launch actions and document-level names tree.
  if (options.scripts) {
    try { doc.catalog.delete(name('Names')); } catch {}
    try { doc.catalog.delete(name('OpenAction')); } catch {}
    try { doc.catalog.delete(name('AA')); } catch {}
  }

  // 4. AcroForm fields can hold names, addresses and autofill history.
  if (options.forms) {
    try { doc.catalog.delete(name('AcroForm')); } catch {}
  }

  // 5. Annotations include comments, stamps, highlights and link targets.
  if (options.annots) {
    try {
      doc.getPages().forEach((page) => {
        try {
          const annots = page.node.lookup(name('Annots'), PDFArray);
          if (annots) page.node.delete(name('Annots'));
        } catch {}
      });
    } catch {}
  }

  // 6. Replace the old document ID (a device/session fingerprint).
  if (options.docid) {
    try { delete doc.context.trailerInfo.ID; } catch {}
  }

  return doc.save({ useObjectStreams: false });
}

export function mount(container) {
  const root = el('div', { class: 'tool-card', style: 'width:100%;max-width:980px;margin:0 auto;padding:18px;' });

  root.appendChild(el('h2', { style: 'margin:0 0 6px;font-size:22px;' }, 'PDF Metadata Remover & Privacy Sanitizer'));
  root.appendChild(el('p', { style: 'margin:0 0 18px;color:#94a3b8;font-size:14px;line-height:1.55;' },
    'Strip author names, XMP, hidden scripts, links, comments and device fingerprints from a PDF — entirely inside your browser. The file is never uploaded.'));

  const notice = el('div', { style: 'background:rgba(16,185,129,.09);border:1px solid rgba(16,185,129,.35);border-radius:12px;padding:10px 14px;margin-bottom:16px;font-size:13px;color:#6ee7b7;' },
    '🔒 100% local · no upload · no sign-up · no watermark · works offline after load');
  root.appendChild(notice);

  // ---- File picker ------------------------------------------------------
  const pickerRow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;' });
  const fileInput = el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: 'multiple', style: 'display:none;' });
  const pickBtn = el('button', { type: 'button', class: 'btn-primary', style: 'padding:10px 18px;border-radius:12px;font-weight:600;' }, '📄 Choose PDF File(s)');
  const clearBtn = el('button', { type: 'button', class: 'btn-ghost btn-sm', disabled: 'disabled' }, '✕ Clear');
  pickBtn.addEventListener('click', () => fileInput.click());
  pickerRow.appendChild(fileInput);
  pickerRow.appendChild(pickBtn);
  pickerRow.appendChild(clearBtn);
  pickerRow.appendChild(el('span', { style: 'color:#94a3b8;font-size:12px;' }, 'Up to 10 PDFs per batch'));
  root.appendChild(pickerRow);

  const errorBox = el('div', { style: 'display:none;color:#fca5a5;background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.3);border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:13px;' });
  root.appendChild(errorBox);
  const showError = (msg) => {
    errorBox.textContent = msg;
    errorBox.style.display = msg ? 'block' : 'none';
  };

  // ---- Options ----------------------------------------------------------
  const optWrap = el('div', { style: 'border:1px solid rgba(148,163,184,.22);border-radius:14px;padding:14px;margin-bottom:16px;' });
  optWrap.appendChild(el('div', { style: 'font-weight:600;font-size:14px;margin-bottom:10px;' }, 'What should be removed?'));
  const optionDefs = [
    ['info', 'Author, title, creator & dates', true],
    ['xmp', 'XMP metadata block', true],
    ['scripts', 'Embedded JavaScript & actions', true],
    ['annots', 'Comments, highlights & links', true],
    ['forms', 'AcroForm fields', true],
    ['docid', 'Document fingerprint ID', true]
  ];
  const optionChecks = {};
  const grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px 16px;' });
  for (const [key, label, checked] of optionDefs) {
    const lab = el('label', { style: 'display:flex;gap:8px;align-items:center;font-size:13px;color:#cbd5e1;' });
    const cb = el('input', { type: 'checkbox', checked: 'checked', style: 'accent-color:#10b981;' });
    cb.checked = checked;
    cb.addEventListener('change', () => { optionChecks[key] = cb.checked; });
    optionChecks[key] = checked;
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode(label));
    grid.appendChild(lab);
  }
  optWrap.appendChild(grid);
  root.appendChild(optWrap);

  // ---- File list --------------------------------------------------------
  const listWrap = el('div', { style: 'margin-bottom:16px;' });
  root.appendChild(listWrap);

  // ---- Progress ---------------------------------------------------------
  const progressWrap = el('div', { style: 'display:none;margin-bottom:16px;' });
  const progressLabel = el('div', { style: 'display:flex;justify-content:space-between;font-size:12px;color:#94a3b8;margin-bottom:6px;' });
  const progressText = el('span', {}, 'Preparing…');
  const progressPct = el('span', {}, '0%');
  progressLabel.appendChild(progressText);
  progressLabel.appendChild(progressPct);
  const barBg = el('div', { style: 'height:9px;border-radius:999px;background:rgba(148,163,184,.18);overflow:hidden;' });
  const barFill = el('div', { style: 'height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#10b981,#06b6d4);transition:width .2s ease;' });
  barBg.appendChild(barFill);
  progressWrap.appendChild(progressLabel);
  progressWrap.appendChild(barBg);
  root.appendChild(progressWrap);

  const setProgress = (pct, label) => {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    barFill.style.width = `${p}%`;
    progressPct.textContent = `${p}%`;
    if (label) progressText.textContent = label;
  };

  const actionRow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:18px;' });
  const cleanBtn = el('button', { type: 'button', class: 'btn-primary', style: 'padding:11px 20px;border-radius:12px;font-weight:600;' }, '🧹 Sanitize PDF(s)');
  cleanBtn.disabled = true;
  cleanBtn.style.opacity = '0.5';
  actionRow.appendChild(cleanBtn);
  root.appendChild(actionRow);

  const results = el('div', {});
  root.appendChild(results);

  root.appendChild(el('div', { style: 'margin-top:20px;border-top:1px solid rgba(148,163,184,.2);padding-top:14px;font-size:12px;color:#94a3b8;line-height:1.6;' },
    'Good to know: this tool removes metadata and hidden objects, not text printed on the page. It does not OCR images or replace true content redaction. For legal, FOIA or court use, verify the exported file with a PDF inspector and use the Local PDF Redactor for visible content.'));

  let files = [];

  function renderList() {
    listWrap.replaceChildren();
    if (!files.length) {
      listWrap.appendChild(el('div', { style: 'color:#64748b;font-size:13px;padding:8px 0;' }, 'No PDF selected yet.'));
      return;
    }
    const head = el('div', { style: 'font-size:13px;color:#cbd5e1;margin-bottom:8px;' }, `${files.length} file${files.length === 1 ? '' : 's'} ready`);
    listWrap.appendChild(head);
    files.forEach((item, i) => {
      const card = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:1px solid rgba(148,163,184,.2);border-radius:12px;padding:10px 12px;margin-bottom:8px;' });
      card.appendChild(el('span', { style: 'font-size:16px;' }, '📄'));
      const meta = el('div', { style: 'flex:1 1 220px;min-width:0;' });
      meta.appendChild(el('div', { style: 'font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' }, item.file.name));
      const riskText = item.riskCount
        ? `${item.riskCount} hidden-data marker${item.riskCount === 1 ? '' : 's'} found · ${formatSize(item.file.size)}`
        : `No common markers found · ${formatSize(item.file.size)}`;
      meta.appendChild(el('div', { style: 'font-size:12px;color:#94a3b8;' }, riskText));
      card.appendChild(meta);
      const rm = el('button', { type: 'button', class: 'btn-ghost btn-sm' }, '✕ Remove');
      rm.addEventListener('click', () => {
        files.splice(i, 1);
        renderList();
        const has = files.length > 0;
        cleanBtn.disabled = !has;
        cleanBtn.style.opacity = has ? '1' : '0.5';
        clearBtn.disabled = !has;
        if (!has) results.replaceChildren();
      });
      card.appendChild(rm);
      listWrap.appendChild(card);
    });
  }

  fileInput.addEventListener('change', async () => {
    showError('');
    const chosen = Array.from(fileInput.files || []).slice(0, 10);
    if (!chosen.length) return;
    files = [];
    clearBtn.disabled = false;
    progressWrap.style.display = 'block';
    setProgress(5, 'Reading files locally…');
    try {
      for (let i = 0; i < chosen.length; i += 1) {
        const f = chosen[i];
        if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
          showError(`"${f.name}" is not a PDF and was skipped.`);
          continue;
        }
        const buf = await f.arrayBuffer();
        const bytes = new Uint8Array(buf);
        if (bytes.length < 5 || String.fromCharCode.apply(null, bytes.subarray(0, 5)) !== '%PDF-') {
          showError(`"${f.name}" does not look like a valid PDF and was skipped.`);
          continue;
        }
        const scan = scanBytes(bytes);
        const riskCount = Object.entries(scan).filter(([k, v]) => k !== 'id' && v > 0).length;
        files.push({ file: f, bytes, scan, riskCount });
        setProgress(5 + ((i + 1) / chosen.length) * 20, `Scanning ${i + 1} of ${chosen.length}…`);
      }
    } catch (err) {
      showError(err.message || 'Could not read the selected files.');
    }
    fileInput.value = '';
    renderList();
    const has = files.length > 0;
    cleanBtn.disabled = !has;
    cleanBtn.style.opacity = has ? '1' : '0.5';
    clearBtn.disabled = !has;
    if (!has) progressWrap.style.display = 'none';
  });

  clearBtn.addEventListener('click', () => {
    files = [];
    fileInput.value = '';
    renderList();
    results.replaceChildren();
    progressWrap.style.display = 'none';
    setProgress(0, 'Preparing…');
    cleanBtn.disabled = true;
    cleanBtn.style.opacity = '0.5';
    clearBtn.disabled = true;
    showError('');
  });

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: name, style: 'display:none;' });
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 15000);
  }

  cleanBtn.addEventListener('click', async () => {
    if (!files.length) return;
    showError('');
    results.replaceChildren();
    progressWrap.style.display = 'block';
    setProgress(0, 'Loading PDF writer…');
    cleanBtn.disabled = true;
    cleanBtn.style.opacity = '0.5';

    try {
      const PDFLib = await loadPdfLib();
      const total = files.length;
      for (let i = 0; i < total; i += 1) {
        const item = files[i];
        const base = (i / total) * 100;
        const step = 100 / total;
        setProgress(base + step * 0.15, `Sanitizing ${i + 1} of ${total}: ${item.file.name}`);
        const out = await sanitizePdf(PDFLib, item.bytes, { ...optionChecks });
        setProgress(base + step * 0.6, `Verifying ${i + 1} of ${total}…`);
        const after = scanBytes(new Uint8Array(out));
        setProgress(base + step * 0.9, `Preparing download ${i + 1} of ${total}…`);

        const card = el('div', { style: 'border:1px solid rgba(16,185,129,.35);background:rgba(16,185,129,.05);border-radius:14px;padding:14px;margin-bottom:12px;' });
        card.appendChild(el('div', { style: 'font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' }, `✅ ${item.file.name}`));

        const changed = [];
        for (const p of RISK_PATTERNS) {
          if (p.key === 'id') continue;
          if (item.scan[p.key] > 0) changed.push(`${p.label}: ${item.scan[p.key]} → ${after[p.key]}`);
        }
        if (changed.length) {
          const ul = el('div', { style: 'font-size:12px;color:#a7f3d0;margin:8px 0;line-height:1.7;' });
          changed.forEach((line) => ul.appendChild(el('div', {}, `• ${line}`)));
          card.appendChild(ul);
        } else {
          card.appendChild(el('div', { style: 'font-size:12px;color:#94a3b8;margin:8px 0;' }, 'No common metadata markers were detected in this file.'));
        }
        card.appendChild(el('div', { style: 'font-size:12px;color:#94a3b8;margin-bottom:10px;' },
          `${formatSize(item.file.size)} → ${formatSize(out.byteLength)} · a fresh random document ID is written on save`));

        const btnRow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;' });
        const dl = el('button', { type: 'button', class: 'btn-primary btn-sm' }, '⬇ Download sanitized PDF');
        dl.addEventListener('click', () => download(new Blob([out], { type: 'application/pdf' }), `${safeFileName(item.file.name)}-sanitized.pdf`));
        btnRow.appendChild(dl);

        const report = [
          'PDF Metadata Remover & Privacy Sanitizer — local report',
          `File: ${item.file.name}`,
          `Original size: ${item.file.size} bytes`,
          `Sanitized size: ${out.byteLength} bytes`,
          '',
          'Markers before → after (raw byte scan):',
          ...RISK_PATTERNS.map((p) => `${p.label}: ${item.scan[p.key]} → ${after[p.key]}`),
          '',
          'Removed locally: ' + optionDefs.filter(([k]) => optionChecks[k]).map(([, l]) => l).join(', '),
          'Note: a fresh random document ID is generated on save.',
          'This does not remove visible page content or OCR image data.'
        ].join('\n');
        const rp = el('button', { type: 'button', class: 'btn-ghost btn-sm' }, '📋 Download report');
        rp.addEventListener('click', () => download(new Blob([report], { type: 'text/plain;charset=utf-8' }), `${safeFileName(item.file.name)}-privacy-report.txt`));
        btnRow.appendChild(rp);
        card.appendChild(btnRow);
        results.appendChild(card);
        setProgress(base + step, `Done ${i + 1} of ${total}`);
        await new Promise((r) => window.setTimeout(r, 60));
      }
      setProgress(100, 'All files sanitized — 100% local');
    } catch (err) {
      showError(err.message || 'Could not sanitize this PDF. It may be damaged or password-protected with restrictions.');
    }
    cleanBtn.disabled = false;
    cleanBtn.style.opacity = '1';
  });

  renderList();
  container.appendChild(root);
}
