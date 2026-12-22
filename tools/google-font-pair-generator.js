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

  const FONTS = [
    { family: 'Inter', category: 'Sans-serif', weights: '400,500,600' },
    { family: 'Roboto', category: 'Sans-serif', weights: '300,400,500,700' },
    { family: 'Open Sans', category: 'Sans-serif', weights: '300,400,600,700' },
    { family: 'Montserrat', category: 'Sans-serif', weights: '400,600,700' },
    { family: 'Lato', category: 'Sans-serif', weights: '300,400,700,900' },
    { family: 'Source Sans Pro', category: 'Sans-serif', weights: '200,400,600,700' },
    { family: 'Poppins', category: 'Sans-serif', weights: '300,400,500,600,700' },
    { family: 'Nunito', category: 'Sans-serif', weights: '400,600,700,800' },
    { family: 'Merriweather', category: 'Serif', weights: '300,400,700,900' },
    { family: 'Playfair Display', category: 'Serif', weights: '400,600,700,900' },
    { family: 'Lora', category: 'Serif', weights: '400,500,600,700' },
    { family: 'Crimson Pro', category: 'Serif', weights: '400,600,700' },
    { family: 'DM Sans', category: 'Sans-serif', weights: '400,500,700' },
    { family: 'Plus Jakarta Sans', category: 'Sans-serif', weights: '300,400,500,600,700' },
    { family: 'Space Grotesk', category: 'Sans-serif', weights: '300,400,500,600,700' },
    { family: 'Outfit', category: 'Sans-serif', weights: '300,400,500,600,700' },
    { family: 'IBM Plex Sans', category: 'Sans-serif', weights: '300,400,500,600,700' },
    { family: 'PT Sans', category: 'Sans-serif', weights: '400,700' },
    { family: 'Oswald', category: 'Sans-serif', weights: '300,400,500,600,700' },
    { family: 'Libre Baskerville', category: 'Serif', weights: '400,700' },
  ];

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:14px;';

  const title = document.createElement('div');
  title.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text,#f3f4f6);';
  title.textContent = 'Google Font Pair Generator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'Pick a heading font and body font, preview with sample text, and copy the Google Fonts embed + CSS font-family stack. Free, client-side, no signup.';

  const headSel = document.createElement('select');
  headSel.style.cssText = inputStyle;
  const bodySel = document.createElement('select');
  bodySel.style.cssText = inputStyle;
  FONTS.forEach(f => {
    const o1 = document.createElement('option'); o1.value = f.family; o1.textContent = f.family + ' (' + f.category + ')';
    headSel.appendChild(o1);
    const o2 = document.createElement('option'); o2.value = f.family; o2.textContent = f.family + ' (' + f.category + ')';
    bodySel.appendChild(o2);
  });
  headSel.value = 'Playfair Display';
  bodySel.value = 'Inter';

  const sampleInp = document.createElement('input');
  sampleInp.type = 'text';
  sampleInp.value = 'The quick brown fox jumps over the lazy dog';
  sampleInp.style.cssText = inputStyle;

  const sizeInp = document.createElement('input');
  sizeInp.type = 'number';
  sizeInp.value = '18';
  sizeInp.min = '12';
  sizeInp.max = '72';
  sizeInp.style.cssText = inputStyle;

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Update Preview';
  genBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(genBtn);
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
  inCard.appendChild(makeField('Heading font', headSel));
  inCard.appendChild(makeField('Body font', bodySel));
  inCard.appendChild(makeField('Sample text', sampleInp));
  inCard.appendChild(makeField('Preview size (px)', sizeInp));
  inCard.appendChild(actionRow);
  inCard.appendChild(progWrap);
  inCard.appendChild(statusMsg);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Preview';
  const stats = document.createElement('div');
  stats.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  stats.textContent = '—';
  outHeader.appendChild(outTitle);
  outHeader.appendChild(stats);

  const previewWrap = document.createElement('div');
  previewWrap.style.cssText = 'border:1px solid var(--border,rgba(255,255,255,0.14));border-radius:10px;background:var(--bg,#0d1117);padding:16px;min-height:170px;display:flex;flex-direction:column;gap:10px;';
  const hPrev = document.createElement('div');
  hPrev.style.cssText = 'font-size:32px;font-weight:700;color:var(--text,#f3f4f6);margin:0;';
  hPrev.textContent = sampleInp.value;
  const bPrev = document.createElement('div');
  bPrev.style.cssText = 'font-size:18px;line-height:1.6;color:var(--text-muted,#cbd5e1);margin:0;';
  bPrev.textContent = 'This is body text in the selected body font. It shows how paragraphs, descriptions and UI copy will look in your design.';
  previewWrap.appendChild(hPrev);
  previewWrap.appendChild(bPrev);

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const copyEmbedBtn = document.createElement('button');
  copyEmbedBtn.type = 'button';
  copyEmbedBtn.textContent = 'Copy Embed (<link>)';
  copyEmbedBtn.style.cssText = btnPrimary;

  const copyImportBtn = document.createElement('button');
  copyImportBtn.type = 'button';
  copyImportBtn.textContent = 'Copy @import';
  copyImportBtn.style.cssText = btnGhost;

  const copyCssBtn = document.createElement('button');
  copyCssBtn.type = 'button';
  copyCssBtn.textContent = 'Copy CSS';
  copyCssBtn.style.cssText = btnGhost;

  const copyMsg = document.createElement('span');
  copyMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  outActions.appendChild(copyEmbedBtn);
  outActions.appendChild(copyImportBtn);
  outActions.appendChild(copyCssBtn);
  outActions.appendChild(copyMsg);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Fonts are loaded from Google Fonts when you preview. The embed code references fonts.googleapis.com — no account or API key needed.';

  outCard.appendChild(outHeader);
  outCard.appendChild(previewWrap);
  outCard.appendChild(outActions);
  outCard.appendChild(note);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  let currentHead = 'Playfair Display';
  let currentBody = 'Inter';

  function setProgress(pct, show) {
    progWrap.style.display = show ? 'flex' : 'none';
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    progBar.style.width = v + '%';
    progText.textContent = v + '%';
  }

  function fontUrl(family, weights) {
    const name = encodeURIComponent(family.replace(/ /g, '+'));
    return 'https://fonts.googleapis.com/css2?family=' + name + ':' + weights + '&display=swap';
  }

  function applyPreview() {
    const head = headSel.value;
    const body = bodySel.value;
    const size = Math.max(12, Math.min(72, parseInt(sizeInp.value, 10) || 18));
    const sample = sampleInp.value || 'Sample text';
    currentHead = head;
    currentBody = body;

    const hInfo = FONTS.find(f => f.family === head);
    const bInfo = FONTS.find(f => f.family === body);
    const weights = (hInfo ? hInfo.weights : '400') + ',' + (bInfo ? bInfo.weights : '400');

    // load both fonts via a temporary link
    const existing = document.getElementById('tm-font-pair-link');
    if (existing) existing.remove();
    const link = document.createElement('link');
    link.id = 'tm-font-pair-link';
    link.rel = 'stylesheet';
    link.href = fontUrl(head, (hInfo && hInfo.weights) || '400') + '&family=' + encodeURIComponent(body.replace(/ /g, '+')) + ':' + (bInfo && bInfo.weights || '400') + '&display=swap';
    document.head.appendChild(link);

    setProgress(0, true);
    statusMsg.textContent = 'Loading fonts...';
    genBtn.disabled = true;
    genBtn.style.opacity = '0.7';

    link.onload = () => {
      hPrev.style.fontFamily = '"' + head + '", sans-serif';
      bPrev.style.fontFamily = '"' + body + '", sans-serif';
      hPrev.style.fontSize = size + 'px';
      bPrev.style.fontSize = Math.max(14, Math.round(size * 0.6)) + 'px';
      hPrev.textContent = sample;
      setProgress(100, true);
      statusMsg.textContent = 'Preview updated.';
      genBtn.disabled = false;
      genBtn.style.opacity = '1';
      copyMsg.textContent = '';
    };
    link.onerror = () => {
      setProgress(100, true);
      statusMsg.textContent = 'Font load failed — check your connection.';
      genBtn.disabled = false;
      genBtn.style.opacity = '1';
    };
  }

  function exportLink() {
    const hInfo = FONTS.find(f => f.family === currentHead);
    const bInfo = FONTS.find(f => f.family === currentBody);
    return '<link href="https://fonts.googleapis.com/css2?family=' +
      encodeURIComponent(currentHead.replace(/ /g, '+')) + ':' + (hInfo && hInfo.weights || '400') +
      '&family=' + encodeURIComponent(currentBody.replace(/ /g, '+')) + ':' + (bInfo && bInfo.weights || '400') +
      '&display=swap" rel="stylesheet">';
  }
  function exportImport() {
    const hInfo = FONTS.find(f => f.family === currentHead);
    const bInfo = FONTS.find(f => f.family === currentBody);
    return '@import url(\'https://fonts.googleapis.com/css2?family=' +
      encodeURIComponent(currentHead.replace(/ /g, '+')) + ':' + (hInfo && hInfo.weights || '400') +
      '&family=' + encodeURIComponent(currentBody.replace(/ /g, '+')) + ':' + (bInfo && bInfo.weights || '400') +
      '&display=swap\');';
  }
  function exportCss() {
    return 'body { font-family: "' + currentBody + '", sans-serif; }\n' +
      'h1, h2, h3, .heading { font-family: "' + currentHead + '", sans-serif; }\n';
  }

  genBtn.addEventListener('click', applyPreview);
  [headSel, bodySel, sampleInp, sizeInp].forEach(el => {
    el.addEventListener('input', applyPreview);
    el.addEventListener('change', applyPreview);
  });

  clearBtn.addEventListener('click', () => {
    headSel.value = 'Playfair Display';
    bodySel.value = 'Inter';
    sampleInp.value = 'The quick brown fox jumps over the lazy dog';
    sizeInp.value = '18';
    applyPreview();
    statusMsg.textContent = 'Cleared.';
    copyMsg.textContent = '';
  });

  copyEmbedBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportLink());
      copyMsg.textContent = 'Embed code copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  copyImportBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportImport());
      copyMsg.textContent = '@import copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });
  copyCssBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportCss());
      copyMsg.textContent = 'CSS copied!';
      setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    } catch { copyMsg.textContent = 'Copy blocked.'; }
  });

  applyPreview();
}
