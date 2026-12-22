export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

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
  title.textContent = 'PDF Page Numberer & Bates Stamper';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Add page numbers, Bates numbers, or a custom text stamp to every page of a PDF — 100% in your browser, no upload, no limits.';

  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = '.pdf';
  fileInp.style.cssText = inputStyle;

  const modeSel = document.createElement('select');
  modeSel.style.cssText = inputStyle;
  [
    { v: 'page', t: 'Page numbers (1, 2, 3...)' },
    { v: 'bates', t: 'Bates numbers (0001, 0002...)' },
    { v: 'custom', t: 'Custom text + page number' }
  ].forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.v; opt.textContent = o.t;
    if (o.v === 'page') opt.selected = true;
    modeSel.appendChild(opt);
  });

  const prefixInp = document.createElement('input');
  prefixInp.type = 'text';
  prefixInp.value = 'Page ';
  prefixInp.placeholder = 'Prefix';
  prefixInp.style.cssText = inputStyle;

  const startInp = document.createElement('input');
  startInp.type = 'number';
  startInp.value = '1';
  startInp.min = '1';
  startInp.style.cssText = 'width:120px;';

  const digitsInp = document.createElement('input');
  digitsInp.type = 'number';
  digitsInp.value = '4';
  digitsInp.min = '1';
  digitsInp.max = '10';
  digitsInp.style.cssText = 'width:120px;';

  const posSel = document.createElement('select');
  posSel.style.cssText = inputStyle;
  [
    { v: 'bottom-center', t: 'Bottom center' },
    { v: 'bottom-right', t: 'Bottom right' },
    { v: 'bottom-left', t: 'Bottom left' },
    { v: 'top-center', t: 'Top center' },
    { v: 'top-right', t: 'Top right' },
    { v: 'top-left', t: 'Top left' }
  ].forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.v; opt.textContent = o.t;
    if (o.v === 'bottom-center') opt.selected = true;
    posSel.appendChild(opt);
  });

  const fontSizeInp = document.createElement('input');
  fontSizeInp.type = 'number';
  fontSizeInp.value = '10';
  fontSizeInp.min = '6';
  fontSizeInp.max = '72';
  fontSizeInp.style.cssText = 'width:120px;';

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const processBtn = document.createElement('button');
  processBtn.type = 'button';
  processBtn.textContent = 'Number Pages';
  processBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(processBtn);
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
  inCard.appendChild(makeField('PDF file', fileInp));
  inCard.appendChild(makeField('Numbering mode', modeSel));
  inCard.appendChild(makeField('Prefix text', prefixInp));
  inCard.appendChild(makeField('Starting number', startInp));
  inCard.appendChild(makeField('Bates digits', digitsInp));
  inCard.appendChild(makeField('Position', posSel));
  inCard.appendChild(makeField('Font size (pt)', fontSizeInp));
  inCard.appendChild(actionRow);
  inCard.appendChild(progWrap);
  inCard.appendChild(statusMsg);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Result';
  const stats = document.createElement('div');
  stats.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  stats.textContent = '—';
  outHeader.appendChild(outTitle);
  outHeader.appendChild(stats);

  const previewInfo = document.createElement('div');
  previewInfo.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);font-family:monospace;background:rgba(255,255,255,0.04);border:1px solid var(--border,rgba(255,255,255,0.08));border-radius:6px;padding:8px 10px;display:none;';

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download Numbered PDF';
  dlBtn.style.cssText = btnPrimary;
  dlBtn.disabled = true;

  const copyMsg = document.createElement('span');
  copyMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  outActions.appendChild(dlBtn);
  outActions.appendChild(copyMsg);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Processing happens entirely in your browser using pdf-lib. Your PDF never leaves your device. Bates numbering uses leading zeros (e.g. 0001, 0002).';

  outCard.appendChild(outHeader);
  outCard.appendChild(previewInfo);
  outCard.appendChild(outActions);
  outCard.appendChild(note);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let currentPdfBytes = null;

  function setProgress(pct, show) {
    progWrap.style.display = show ? 'flex' : 'none';
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    progBar.style.width = v + '%';
    progText.textContent = v + '%';
  }

  function posToXY(pos, pageWidth, pageHeight, margin = 36) {
    switch (pos) {
      case 'bottom-center': return { x: pageWidth / 2, y: margin };
      case 'bottom-right': return { x: pageWidth - margin, y: margin };
      case 'bottom-left': return { x: margin, y: margin };
      case 'top-center': return { x: pageWidth / 2, y: pageHeight - margin };
      case 'top-right': return { x: pageWidth - margin, y: pageHeight - margin };
      case 'top-left': return { x: margin, y: pageHeight - margin };
      default: return { x: pageWidth / 2, y: margin };
    }
  }

  function posToAlign(pos) {
    switch (pos) {
      case 'bottom-center': return 'center';
      case 'bottom-right': return 'right';
      case 'bottom-left': return 'left';
      case 'top-center': return 'center';
      case 'top-right': return 'right';
      case 'top-left': return 'left';
      default: return 'center';
    }
  }

  async function loadPdfLib() {
    return new Promise((resolve, reject) => {
      if (window.PDFLib) { resolve(window.PDFLib); return; }
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
      s.onload = () => resolve(window.PDFLib);
      s.onerror = () => reject(new Error('Failed to load pdf-lib'));
      document.head.appendChild(s);
    });
  }

  fileInp.addEventListener('change', () => {
    const file = fileInp.files && fileInp.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      statusMsg.textContent = 'Please select a PDF file.';
      return;
    }
    statusMsg.textContent = 'Reading PDF...';
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        currentPdfBytes = new Uint8Array(e.target.result);
        const { PDFLib } = await loadPdfLib();
        const pdfDoc = await PDFLib.load(currentPdfBytes);
        const pageCount = pdfDoc.getPageCount();
        stats.textContent = pageCount + ' page' + (pageCount === 1 ? '' : 's');
        previewInfo.style.display = 'block';
        previewInfo.textContent = 'Pages: ' + pageCount + ' | Size: ' + (currentPdfBytes.length / 1024).toFixed(1) + ' KB';
        dlBtn.disabled = false;
        statusMsg.textContent = 'PDF loaded (' + pageCount + ' pages).';
        copyMsg.textContent = '';
      } catch (err) {
        statusMsg.textContent = 'Could not read that PDF.';
        console.error(err);
      }
    };
    reader.onerror = () => { statusMsg.textContent = 'Failed to read file.'; };
    reader.readAsArrayBuffer(file);
  });

  modeSel.addEventListener('change', () => {
    const mode = modeSel.value;
    const isCustom = mode === 'custom';
    prefixInp.disabled = !isCustom;
    digitsInp.disabled = mode !== 'bates';
    if (!isCustom) prefixInp.value = 'Page ';
  });

  processBtn.addEventListener('click', async () => {
    if (!currentPdfBytes) { statusMsg.textContent = 'Please upload a PDF first.'; return; }
    const mode = modeSel.value;
    const prefix = prefixInp.value.trim();
    const start = parseInt(startInp.value, 10) || 1;
    const digits = parseInt(digitsInp.value, 10) || 4;
    const pos = posSel.value;
    const fontSize = parseInt(fontSizeInp.value, 10) || 10;

    setProgress(0, true);
    statusMsg.textContent = 'Loading pdf-lib...';
    processBtn.disabled = true;
    processBtn.style.opacity = '0.7';
    dlBtn.disabled = true;

    try {
      const { PDFLib, rgb, StandardFonts } = await loadPdfLib();
      const pdfDoc = await PDFLib.load(currentPdfBytes);
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const pageCount = pdfDoc.getPageCount();

      for (let i = 0; i < pageCount; i++) {
        const page = pdfDoc.getPage(i);
        const { width, height } = page.getSize();
        const { x, y } = posToXY(pos, width, height);
        const align = posToAlign(pos);

        let label;
        if (mode === 'page') {
          label = prefix + (start + i);
        } else if (mode === 'bates') {
          label = (start + i).toString().padStart(digits, '0');
        } else {
          label = prefix + (start + i);
        }

        page.drawText(label, {
          x, y,
          size: fontSize,
          font,
          color: rgb(0, 0, 0),
          rotate: 0,
          xAlign: align === 'center' ? 'center' : align === 'right' ? 'right' : 'left'
        });

        const pct = ((i + 1) / pageCount) * 100;
        setProgress(pct, true);
        statusMsg.textContent = 'Numbered page ' + (i + 1) + ' of ' + pageCount + '...';
        await new Promise(r => setTimeout(r, 0));
      }

      const pdfBytes = await pdfDoc.save();
      setProgress(100, true);
      statusMsg.textContent = 'Done. ' + pageCount + ' page' + (pageCount === 1 ? '' : 's') + ' numbered.';
      processBtn.disabled = false;
      processBtn.style.opacity = '1';
      dlBtn.disabled = false;
      copyMsg.textContent = '';

      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      dlBtn.onclick = () => {
        const a = document.createElement('a');
        a.href = url;
        a.download = 'numbered-' + (fileInp.files && fileInp.files[0] ? fileInp.files[0].name.replace(/\.pdf$/i, '') : 'document') + '.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        copyMsg.textContent = 'Downloaded numbered PDF.';
        setTimeout(() => { copyMsg.textContent = ''; }, 2000);
      };
    } catch (err) {
      statusMsg.textContent = 'Error: ' + (err.message || String(err));
      console.error(err);
      processBtn.disabled = false;
      processBtn.style.opacity = '1';
      setProgress(0, false);
    }
  });

  clearBtn.addEventListener('click', () => {
    fileInp.value = '';
    currentPdfBytes = null;
    stats.textContent = '—';
    previewInfo.style.display = 'none';
    previewInfo.textContent = '';
    dlBtn.disabled = true;
    statusMsg.textContent = 'Cleared.';
    copyMsg.textContent = '';
    setProgress(0, false);
  });
}
