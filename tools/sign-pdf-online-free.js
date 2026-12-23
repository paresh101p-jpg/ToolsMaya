export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnPrimary = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnGhost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnSmall = 'padding:8px 12px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.8rem;cursor:pointer;';

  function mkLabel(text) {
    const l = document.createElement('label');
    l.textContent = text;
    l.style.cssText = labelStyle;
    return l;
  }
  function mkField(label, el) {
    const d = document.createElement('div');
    d.appendChild(mkLabel(label));
    d.appendChild(el);
    return d;
  }

  // Header card
  const head = document.createElement('div');
  head.style.cssText = cardStyle + 'display:grid;gap:10px;';
  const title = document.createElement('div');
  title.style.cssText = 'font-size:1.1rem;font-weight:800;color:var(--text,#f3f4f6);';
  title.textContent = 'Sign PDF Online — Draw & Place Signature';
  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  sub.textContent = 'Draw, type, or upload your signature and place it on any PDF page. 100% private — your PDF never leaves your browser.';
  head.appendChild(title);
  head.appendChild(sub);

  // Upload card
  const upCard = document.createElement('div');
  upCard.style.cssText = cardStyle + 'display:grid;gap:12px;';
  const fileRow = document.createElement('div');
  fileRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = 'application/pdf';
  fileInp.style.display = 'none';
  const chooseBtn = document.createElement('button');
  chooseBtn.type = 'button';
  chooseBtn.textContent = 'Choose PDF File';
  chooseBtn.style.cssText = btnPrimary;
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = '✕ Clear';
  clearBtn.style.cssText = btnGhost;
  const fileName = document.createElement('span');
  fileName.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';
  fileName.textContent = 'No file selected';
  fileRow.appendChild(chooseBtn);
  fileRow.appendChild(clearBtn);
  fileRow.appendChild(fileName);
  fileRow.appendChild(fileInp);
  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.82rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  statusMsg.textContent = 'Select a PDF to start.';
  upCard.appendChild(fileRow);
  upCard.appendChild(statusMsg);

  // Main grid: signature + settings
  const mainGrid = document.createElement('div');
  mainGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;';

  // Signature card
  const sigCard = document.createElement('div');
  sigCard.style.cssText = cardStyle + 'display:grid;gap:12px;';
  const sigTitle = document.createElement('div');
  sigTitle.style.cssText = 'font-weight:700;color:var(--text,#f3f4f6);';
  sigTitle.textContent = '1. Create your signature';

  const modeRow = document.createElement('div');
  modeRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
  const modes = ['Draw', 'Type', 'Upload'];
  let sigMode = 'Draw';
  const modeBtns = {};
  modes.forEach(m => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = m;
    b.style.cssText = btnSmall;
    b.addEventListener('click', () => { sigMode = m; updateModeUI(); });
    modeBtns[m] = b;
    modeRow.appendChild(b);
  });

  // Draw area
  const drawWrap = document.createElement('div');
  drawWrap.style.cssText = 'display:grid;gap:8px;';
  const canvasBox = document.createElement('div');
  canvasBox.style.cssText = 'background:#fff;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));overflow:hidden;touch-action:none;';
  const sigCanvas = document.createElement('canvas');
  sigCanvas.width = 520;
  sigCanvas.height = 180;
  sigCanvas.style.cssText = 'display:block;width:100%;height:180px;cursor:crosshair;touch-action:none;';
  canvasBox.appendChild(sigCanvas);
  const drawActions = document.createElement('div');
  drawActions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
  const undoBtn = document.createElement('button'); undoBtn.type='button'; undoBtn.textContent='Undo'; undoBtn.style.cssText=btnSmall;
  const clearSigBtn = document.createElement('button'); clearSigBtn.type='button'; clearSigBtn.textContent='Clear Signature'; clearSigBtn.style.cssText=btnSmall;
  const penColor = document.createElement('input'); penColor.type='color'; penColor.value='#111827';
  penColor.style.cssText = 'width:44px;height:36px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;padding:2px;cursor:pointer;';
  const penSize = document.createElement('input'); penSize.type='range'; penSize.min='1'; penSize.max='8'; penSize.value='2.5';
  penSize.style.cssText = 'width:120px;';
  const penSizeLbl = document.createElement('span'); penSizeLbl.style.cssText='font-size:0.78rem;color:var(--text-muted,#9aa4b2);'; penSizeLbl.textContent='Pen size';
  drawActions.appendChild(undoBtn);
  drawActions.appendChild(clearSigBtn);
  drawActions.appendChild(penColor);
  drawActions.appendChild(penSizeLbl);
  drawActions.appendChild(penSize);
  drawWrap.appendChild(canvasBox);
  drawWrap.appendChild(drawActions);

  // Type area
  const typeWrap = document.createElement('div');
  typeWrap.style.cssText = 'display:none;gap:10px;';
  const typeInp = document.createElement('input');
  typeInp.type = 'text';
  typeInp.placeholder = 'Type your full name';
  typeInp.style.cssText = inputStyle;
  const fontSel = document.createElement('select');
  fontSel.style.cssText = inputStyle;
  [['Cursive','cursive'],['Serif','Georgia, serif'],['Sans','Arial, sans-serif'],['Monospace','"Courier New", monospace']].forEach(([n,v])=>{
    const o=document.createElement('option'); o.value=v; o.textContent=n; fontSel.appendChild(o);
  });
  const typeColor = document.createElement('input'); typeColor.type='color'; typeColor.value='#111827';
  typeColor.style.cssText='width:44px;height:36px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;padding:2px;';
  const typeRow = document.createElement('div'); typeRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;align-items:end;';
  const fontField = mkField('Font style', fontSel); fontField.style.flex='1'; fontField.style.minWidth='160px';
  const colorField = mkField('Color', typeColor);
  typeRow.appendChild(fontField); typeRow.appendChild(colorField);
  typeWrap.appendChild(mkField('Your name', typeInp));
  typeWrap.appendChild(typeRow);

  // Upload signature image
  const uploadSigWrap = document.createElement('div');
  uploadSigWrap.style.cssText = 'display:none;gap:10px;';
  const sigImgInp = document.createElement('input'); sigImgInp.type='file'; sigImgInp.accept='image/png,image/jpeg,image/webp';
  sigImgInp.style.display='none';
  const sigImgBtn = document.createElement('button'); sigImgBtn.type='button'; sigImgBtn.textContent='Upload Signature Image'; sigImgBtn.style.cssText=btnGhost;
  const sigImgName = document.createElement('span'); sigImgName.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);'; sigImgName.textContent='PNG/JPG/WebP';
  const sigImgRow = document.createElement('div'); sigImgRow.style.cssText='display:flex;gap:10px;align-items:center;flex-wrap:wrap;';
  sigImgRow.appendChild(sigImgBtn); sigImgRow.appendChild(sigImgName); sigImgRow.appendChild(sigImgInp);
  uploadSigWrap.appendChild(sigImgRow);
  const sigPreview = document.createElement('div');
  sigPreview.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);';
  sigPreview.textContent = 'Tip: Draw your signature above. It will be placed on the PDF with transparent background.';

  sigCard.appendChild(sigTitle);
  sigCard.appendChild(modeRow);
  sigCard.appendChild(drawWrap);
  sigCard.appendChild(typeWrap);
  sigCard.appendChild(uploadSigWrap);
  sigCard.appendChild(sigPreview);

  // Settings card
  const setCard = document.createElement('div');
  setCard.style.cssText = cardStyle + 'display:grid;gap:12px;';
  const setTitle = document.createElement('div');
  setTitle.style.cssText = 'font-weight:700;color:var(--text,#f3f4f6);';
  setTitle.textContent = '2. Placement & options';

  const pageSel = document.createElement('select'); pageSel.style.cssText=inputStyle;
  [['current','Current page only'],['all','All pages'],['range','Custom page range'],['first','First page only'],['last','Last page only']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;pageSel.appendChild(o);});
  const rangeInp = document.createElement('input'); rangeInp.type='text'; rangeInp.placeholder='e.g. 1-3, 5'; rangeInp.style.cssText=inputStyle; rangeInp.disabled=true;
  const sizeInp = document.createElement('input'); sizeInp.type='range'; sizeInp.min='10'; sizeInp.max='80'; sizeInp.value='35'; sizeInp.style.cssText='width:100%;';
  const sizeVal = document.createElement('span'); sizeVal.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; sizeVal.textContent='35% of page width';
  const opacityInp = document.createElement('input'); opacityInp.type='range'; opacityInp.min='20'; opacityInp.max='100'; opacityInp.value='100'; opacityInp.style.cssText='width:100%;';
  const opacityVal = document.createElement('span'); opacityVal.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; opacityVal.textContent='100%';
  const posSel = document.createElement('select'); posSel.style.cssText=inputStyle;
  [['custom','Where I click on preview'],['bottom-right','Bottom right'],['bottom-left','Bottom left'],['top-right','Top right'],['top-left','Top left'],['center','Center']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;posSel.appendChild(o);});
  const yOffset = document.createElement('input'); yOffset.type='number'; yOffset.value='40'; yOffset.style.cssText=inputStyle;
  const xOffset = document.createElement('input'); xOffset.type='number'; xOffset.value='40'; xOffset.style.cssText=inputStyle;

  const sizeRow = document.createElement('div'); sizeRow.style.cssText='display:flex;align-items:center;gap:10px;';
  sizeRow.appendChild(sizeInp); sizeRow.appendChild(sizeVal);
  const opRow = document.createElement('div'); opRow.style.cssText='display:flex;align-items:center;gap:10px;';
  opRow.appendChild(opacityInp); opRow.appendChild(opacityVal);

  const offsets = document.createElement('div'); offsets.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;';
  offsets.appendChild(mkField('X margin (pt)', xOffset));
  offsets.appendChild(mkField('Y margin (pt)', yOffset));

  setCard.appendChild(setTitle);
  setCard.appendChild(mkField('Apply signature to', pageSel));
  setCard.appendChild(mkField('Page range (if custom)', rangeInp));
  setCard.appendChild(mkField('Position', posSel));
  setCard.appendChild(mkField('Signature size', sizeRow));
  setCard.appendChild(mkField('Opacity', opRow));
  setCard.appendChild(offsets);

  mainGrid.appendChild(sigCard);
  mainGrid.appendChild(setCard);

  // Action card
  const actionCard = document.createElement('div');
  actionCard.style.cssText = cardStyle + 'display:grid;gap:12px;';
  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const applyBtn = document.createElement('button'); applyBtn.type='button'; applyBtn.textContent='Sign & Download PDF'; applyBtn.style.cssText=btnPrimary;
  const previewPlaceBtn = document.createElement('button'); previewPlaceBtn.type='button'; previewPlaceBtn.textContent='Preview Placement'; previewPlaceBtn.style.cssText=btnGhost;
  actionRow.appendChild(applyBtn); actionRow.appendChild(previewPlaceBtn);
  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'display:none;gap:8px;';
  const progressBarBg = document.createElement('div');
  progressBarBg.style.cssText = 'width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width 0.2s;';
  progressBarBg.appendChild(progressBar);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  progressText.textContent = '0%';
  progressWrap.appendChild(progressBarBg);
  progressWrap.appendChild(progressText);
  const resultMsg = document.createElement('div');
  resultMsg.style.cssText = 'font-size:0.84rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  actionCard.appendChild(actionRow);
  actionCard.appendChild(progressWrap);
  actionCard.appendChild(resultMsg);
  // Preview card
  const prevCard = document.createElement('div');
  prevCard.style.cssText = cardStyle + 'display:grid;gap:12px;';
  const prevTitleRow = document.createElement('div');
  prevTitleRow.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const prevTitle = document.createElement('div');
  prevTitle.style.cssText = 'font-weight:700;color:var(--text,#f3f4f6);';
  prevTitle.textContent = '3. Preview & place (click on page to set position)';
  const pageNav = document.createElement('div');
  pageNav.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;';
  const prevPageBtn = document.createElement('button'); prevPageBtn.type='button'; prevPageBtn.textContent='◀ Prev'; prevPageBtn.style.cssText=btnSmall;
  const nextPageBtn = document.createElement('button'); nextPageBtn.type='button'; nextPageBtn.textContent='Next ▶'; nextPageBtn.style.cssText=btnSmall;
  const pageInfo = document.createElement('span'); pageInfo.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);min-width:90px;text-align:center;'; pageInfo.textContent='Page 0 / 0';
  pageNav.appendChild(prevPageBtn); pageNav.appendChild(pageInfo); pageNav.appendChild(nextPageBtn);
  prevTitleRow.appendChild(prevTitle); prevTitleRow.appendChild(pageNav);

  const previewOuter = document.createElement('div');
  previewOuter.style.cssText = 'width:100%;overflow:auto;border-radius:10px;background:rgba(255,255,255,0.03);border:1px dashed var(--border,rgba(255,255,255,0.14));min-height:220px;display:flex;justify-content:center;padding:10px;box-sizing:border-box;';
  const pageStage = document.createElement('div');
  pageStage.style.cssText = 'position:relative;display:inline-block;max-width:100%;';
  const pdfCanvas = document.createElement('canvas');
  pdfCanvas.style.cssText = 'display:block;max-width:100%;height:auto;background:#fff;border-radius:4px;';
  const sigOverlay = document.createElement('img');
  sigOverlay.alt = 'Signature placement preview';
  sigOverlay.style.cssText = 'position:absolute;left:60%;top:70%;width:30%;pointer-events:none;opacity:1;display:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,0.2));';
  const clickHint = document.createElement('div');
  clickHint.style.cssText = 'position:absolute;left:8px;bottom:8px;background:rgba(0,0,0,0.55);color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;pointer-events:none;';
  clickHint.textContent = 'Click to place signature';
  pageStage.appendChild(pdfCanvas);
  pageStage.appendChild(sigOverlay);
  pageStage.appendChild(clickHint);
  previewOuter.appendChild(pageStage);

  const placeInfo = document.createElement('div');
  placeInfo.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  placeInfo.textContent = 'No placement set yet. Click on the preview to choose where the signature goes.';

  prevCard.appendChild(prevTitleRow);
  prevCard.appendChild(previewOuter);
  prevCard.appendChild(placeInfo);
  // Assemble
  wrap.appendChild(head);
  wrap.appendChild(upCard);
  wrap.appendChild(mainGrid);
  wrap.appendChild(actionCard);
  wrap.appendChild(prevCard);
  container.replaceChildren(wrap);

  // State
  let pdfBytes = null;
  let pdfFileName = 'document.pdf';
  let pdfJsDoc = null;
  let totalPages = 0;
  let currentPage = 1;
  let placement = { xRatio: 0.62, yRatio: 0.78 }; // top-left ratio on page
  let sigDataUrl = '';
  let uploadedSigImg = null; // Image object
  let drawStrokes = [];
  let currentStroke = null;
  let isDrawing = false;
  let renderTask = null;

  function setStatus(msg, isErr) {
    statusMsg.textContent = msg;
    statusMsg.style.color = isErr ? '#f87171' : 'var(--text-muted,#9aa4b2)';
  }
  function setResult(msg, isErr) {
    resultMsg.textContent = msg;
    resultMsg.style.color = isErr ? '#f87171' : 'var(--text-muted,#9aa4b2)';
  }
  function showProgress(pct, label) {
    progressWrap.style.display = 'grid';
    const p = Math.max(0, Math.min(100, pct));
    progressBar.style.width = p + '%';
    progressText.textContent = Math.round(p) + '% ' + (label || '');
  }
  function hideProgress() { progressWrap.style.display = 'none'; progressBar.style.width='0%'; progressText.textContent='0%'; }

  function updateModeUI() {
    modes.forEach(m => {
      const active = sigMode === m;
      modeBtns[m].style.background = active ? 'var(--accent,#6366f1)' : 'transparent';
      modeBtns[m].style.color = active ? '#fff' : 'var(--text,#f3f4f6)';
      modeBtns[m].style.border = active ? '1px solid var(--accent,#6366f1)' : '1px solid var(--border,rgba(255,255,255,0.2))';
    });
    drawWrap.style.display = sigMode === 'Draw' ? 'grid' : 'none';
    typeWrap.style.display = sigMode === 'Type' ? 'grid' : 'none';
    uploadSigWrap.style.display = sigMode === 'Upload' ? 'grid' : 'none';
    refreshSignature();
  }

  // Signature drawing
  const sctx = sigCanvas.getContext('2d');
  function clearSigCanvas() {
    sctx.clearRect(0,0,sigCanvas.width,sigCanvas.height);
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0,0,sigCanvas.width,sigCanvas.height);
  }
  function redrawStrokes() {
    clearSigCanvas();
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    drawStrokes.forEach(st => {
      if (!st.points.length) return;
      sctx.strokeStyle = st.color;
      sctx.lineWidth = st.size;
      sctx.beginPath();
      st.points.forEach((p,i)=>{ if(i===0) sctx.moveTo(p.x,p.y); else sctx.lineTo(p.x,p.y); });
      sctx.stroke();
    });
  }
  function getCanvasPos(e) {
    const rect = sigCanvas.getBoundingClientRect();
    const scaleX = sigCanvas.width / rect.width;
    const scaleY = sigCanvas.height / rect.height;
    const touch = e.touches && e.touches[0];
    const src = touch || e;
    return { x: (src.clientX - rect.left) * scaleX, y: (src.clientY - rect.top) * scaleY };
  }
  function startDraw(e) {
    e.preventDefault();
    isDrawing = true;
    currentStroke = { color: penColor.value, size: parseFloat(penSize.value)||2.5, points: [getCanvasPos(e)] };
    drawStrokes.push(currentStroke);
    redrawStrokes();
  }
  function moveDraw(e) {
    if (!isDrawing || !currentStroke) return;
    e.preventDefault();
    currentStroke.points.push(getCanvasPos(e));
    redrawStrokes();
  }
  function endDraw(e) {
    if (!isDrawing) return;
    e.preventDefault();
    isDrawing = false;
    currentStroke = null;
    refreshSignature();
  }
  sigCanvas.addEventListener('mousedown', startDraw);
  sigCanvas.addEventListener('mousemove', moveDraw);
  window.addEventListener('mouseup', endDraw);
  sigCanvas.addEventListener('touchstart', startDraw, {passive:false});
  sigCanvas.addEventListener('touchmove', moveDraw, {passive:false});
  sigCanvas.addEventListener('touchend', endDraw, {passive:false});

  undoBtn.addEventListener('click', () => { drawStrokes.pop(); redrawStrokes(); refreshSignature(); });
  clearSigBtn.addEventListener('click', () => { drawStrokes = []; redrawStrokes(); refreshSignature(); });
  penColor.addEventListener('input', () => { /* color affects next stroke */ });

  // Typed signature render
  function renderTypedSignature() {
    const text = (typeInp.value || '').trim();
    if (!text) return '';
    const c = document.createElement('canvas');
    c.width = 800; c.height = 220;
    const ctx = c.getContext('2d');
    ctx.clearRect(0,0,c.width,c.height);
    ctx.fillStyle = typeColor.value || '#111827';
    const font = fontSel.value || 'cursive';
    // fit font size
    let size = 120;
    ctx.font = size + 'px ' + font;
    while (ctx.measureText(text).width > 740 && size > 28) { size -= 4; ctx.font = size + 'px ' + font; }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(text, c.width/2, c.height/2 + 10);
    // trim transparent bounds
    return trimCanvas(c).toDataURL('image/png');
  }

  function trimCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const data = ctx.getImageData(0,0,w,h).data;
    let top=h, left=w, right=0, bottom=0, found=false;
    for (let y=0;y<h;y++){
      for (let x=0;x<w;x++){
        const a = data[(y*w+x)*4+3];
        if (a > 10) { found=true; if(x<left) left=x; if(x>right) right=x; if(y<top) top=y; if(y>bottom) bottom=y; }
      }
    }
    if (!found) return canvas;
    const pad = 10;
    left=Math.max(0,left-pad); top=Math.max(0,top-pad); right=Math.min(w-1,right+pad); bottom=Math.min(h-1,bottom+pad);
    const out = document.createElement('canvas');
    out.width = right-left+1; out.height = bottom-top+1;
    out.getContext('2d').drawImage(canvas, left, top, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }

  function getDrawSignatureDataUrl() {
    if (!drawStrokes.length) return '';
    // render strokes onto transparent canvas
    const c = document.createElement('canvas');
    c.width = sigCanvas.width; c.height = sigCanvas.height;
    const ctx = c.getContext('2d');
    ctx.clearRect(0,0,c.width,c.height);
    ctx.lineCap='round'; ctx.lineJoin='round';
    drawStrokes.forEach(st => {
      if (!st.points.length) return;
      ctx.strokeStyle = st.color; ctx.lineWidth = st.size;
      ctx.beginPath();
      st.points.forEach((p,i)=>{ if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y); });
      ctx.stroke();
    });
    return trimCanvas(c).toDataURL('image/png');
  }

  function refreshSignature() {
    if (sigMode === 'Draw') {
      sigDataUrl = getDrawSignatureDataUrl();
    } else if (sigMode === 'Type') {
      sigDataUrl = renderTypedSignature();
    } else {
      // upload
      if (uploadedSigImg) {
        const c=document.createElement('canvas');
        c.width=uploadedSigImg.naturalWidth; c.height=uploadedSigImg.naturalHeight;
        c.getContext('2d').drawImage(uploadedSigImg,0,0);
        sigDataUrl = c.toDataURL('image/png');
      } else {
        sigDataUrl = '';
      }
    }
    updateOverlay();
  }

  typeInp.addEventListener('input', () => { if (sigMode==='Type') refreshSignature(); });
  fontSel.addEventListener('change', () => { if (sigMode==='Type') refreshSignature(); });
  typeColor.addEventListener('input', () => { if (sigMode==='Type') refreshSignature(); });

  sigImgBtn.addEventListener('click', () => sigImgInp.click());
  sigImgInp.addEventListener('change', () => {
    const f = sigImgInp.files && sigImgInp.files[0];
    if (!f) return;
    sigImgName.textContent = f.name;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => { uploadedSigImg = img; URL.revokeObjectURL(url); refreshSignature(); };
    img.onerror = () => { URL.revokeObjectURL(url); setResult('Could not load signature image.', true); };
    img.src = url;
  });
  function updateOverlay() {
    if (!sigDataUrl) { sigOverlay.style.display='none'; return; }
    sigOverlay.src = sigDataUrl;
    sigOverlay.style.display = 'block';
    const pct = (parseInt(sizeInp.value,10)||35);
    sigOverlay.style.width = pct + '%';
    sigOverlay.style.opacity = String((parseInt(opacityInp.value,10)||100) / 100);
    // position by ratio
    sigOverlay.style.left = (placement.xRatio * 100) + '%';
    sigOverlay.style.top = (placement.yRatio * 100) + '%';
    sigOverlay.style.transform = 'translate(0, 0)';
  }
  sizeInp.addEventListener('input', ()=>{ sizeVal.textContent = sizeInp.value + '% of page width'; updateOverlay(); });
  opacityInp.addEventListener('input', ()=>{ opacityVal.textContent = opacityInp.value + '%'; updateOverlay(); });

  pageSel.addEventListener('change', () => {
    rangeInp.disabled = pageSel.value !== 'range';
    if (pageSel.value === 'range') rangeInp.focus();
  });

  function positionFromPreset(preset) {
    const wPct = (parseInt(sizeInp.value,10)||35) / 100;
    // approximate height ratio based on overlay aspect (unknown until loaded), assume 0.35*h
    const hPct = 0.10; // rough
    const mX = (parseFloat(xOffset.value)||40) / 600; // normalized-ish
    const mY = (parseFloat(yOffset.value)||40) / 800;
    switch(preset) {
      case 'bottom-right': return { xRatio: Math.max(0.02, 0.98 - wPct - mX), yRatio: Math.max(0.02, 0.98 - hPct - mY) };
      case 'bottom-left': return { xRatio: Math.min(0.9, 0.02 + mX), yRatio: Math.max(0.02, 0.98 - hPct - mY) };
      case 'top-right': return { xRatio: Math.max(0.02, 0.98 - wPct - mX), yRatio: Math.min(0.9, 0.02 + mY) };
      case 'top-left': return { xRatio: Math.min(0.9, 0.02 + mX), yRatio: Math.min(0.9, 0.02 + mY) };
      case 'center': return { xRatio: Math.max(0.05, (1-wPct)/2), yRatio: 0.45 };
      default: return null;
    }
  }
  posSel.addEventListener('change', () => {
    const p = positionFromPreset(posSel.value);
    if (p) { placement = p; updateOverlay(); placeInfo.textContent = 'Position set: ' + posSel.options[posSel.selectedIndex].textContent + '.'; }
    else { placeInfo.textContent = 'Click on the preview to choose where the signature goes.'; }
  });
  xOffset.addEventListener('input', ()=>{ const p=positionFromPreset(posSel.value); if(p){placement=p; updateOverlay();} });
  yOffset.addEventListener('input', ()=>{ const p=positionFromPreset(posSel.value); if(p){placement=p; updateOverlay();} });

  // Click-to-place on preview
  pageStage.addEventListener('click', (e) => {
    if (!pdfJsDoc) return;
    const rect = pdfCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    placement = { xRatio: Math.min(0.95, Math.max(0, x)), yRatio: Math.min(0.95, Math.max(0, y)) };
    posSel.value = 'custom';
    updateOverlay();
    placeInfo.textContent = 'Placement set at ' + Math.round(x*100) + '% from left, ' + Math.round(y*100) + '% from top (page ' + currentPage + ').';
  });

  // PDF.js loader (vendored)
  const PDFJS_SOURCES = ['/tools/vendor/pdfjs/pdf.min.js'];
  const PDFJS_WORKERS = ['/tools/vendor/pdfjs/pdf.worker.min.js'];
  let pdfjsPromise = null;
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise((resolve, reject) => {
      let idx = 0;
      const tryNext = () => {
        if (idx >= PDFJS_SOURCES.length) { pdfjsPromise = null; reject(new Error('Could not load the PDF engine. Please refresh and try again.')); return; }
        const s = document.createElement('script');
        s.src = PDFJS_SOURCES[idx];
        s.onload = () => {
          if (!window.pdfjsLib) { idx++; tryNext(); return; }
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKERS[Math.min(idx, PDFJS_WORKERS.length - 1)];
          resolve(window.pdfjsLib);
        };
        s.onerror = () => { idx++; tryNext(); };
        document.head.appendChild(s);
      };
      tryNext();
    });
    return pdfjsPromise;
  }

  // pdf-lib loader
  let pdfLibPromise = null;
  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (pdfLibPromise) return pdfLibPromise;
    pdfLibPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
      s.onload = () => window.PDFLib ? resolve(window.PDFLib) : reject(new Error('pdf-lib did not load.'));
      s.onerror = () => { pdfLibPromise = null; reject(new Error('Failed to load pdf-lib. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
    return pdfLibPromise;
  }
  async function renderPage(num) {
    if (!pdfJsDoc) return;
    if (renderTask) { try { renderTask.cancel(); } catch(e) {} renderTask = null; }
    const page = await pdfJsDoc.getPage(num);
    const natural = page.getViewport({ scale: 1 });
    const containerW = Math.max(280, Math.min(900, (previewOuter.clientWidth || 800) - 24));
    const scale = Math.min(1.8, containerW / natural.width);
    const viewport = page.getViewport({ scale });
    const dpr = window.devicePixelRatio || 1;
    pdfCanvas.width = Math.floor(viewport.width * dpr);
    pdfCanvas.height = Math.floor(viewport.height * dpr);
    pdfCanvas.style.width = Math.floor(viewport.width) + 'px';
    pdfCanvas.style.height = Math.floor(viewport.height) + 'px';
    const ctx = pdfCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0,0,viewport.width,viewport.height);
    renderTask = page.render({ canvasContext: ctx, viewport });
    try { await renderTask.promise; } catch(e) { if (e && e.name === 'RenderingCancelledException') return; throw e; }
    renderTask = null;
    pageInfo.textContent = 'Page ' + num + ' / ' + totalPages;
    updateOverlay();
  }

  async function loadPdfFile(file) {
    if (!file) return;
    pdfFileName = file.name || 'document.pdf';
    fileName.textContent = file.name + ' (' + fmtBytes(file.size) + ')';
    setStatus('Loading PDF...', false);
    setResult('', false);
    hideProgress();
    try {
      showProgress(10, 'Reading file...');
      const buf = await file.arrayBuffer();
      pdfBytes = new Uint8Array(buf);
      showProgress(30, 'Loading PDF engine...');
      const pdfjsLib = await loadPdfJs();
      showProgress(55, 'Parsing PDF...');
      const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice(0) });
      pdfJsDoc = await loadingTask.promise;
      totalPages = pdfJsDoc.numPages;
      currentPage = 1;
      showProgress(85, 'Rendering preview...');
      await renderPage(currentPage);
      showProgress(100, 'Ready');
      setStatus('PDF loaded: ' + totalPages + ' page(s). Draw or type your signature, then click "Sign & Download PDF".', false);
      setTimeout(hideProgress, 600);
    } catch (err) {
      console.error(err);
      pdfBytes = null; pdfJsDoc = null; totalPages = 0; currentPage = 1;
      pageInfo.textContent = 'Page 0 / 0';
      const ctx = pdfCanvas.getContext('2d');
      ctx && ctx.clearRect(0,0,pdfCanvas.width,pdfCanvas.height);
      hideProgress();
      setStatus('Could not load this PDF. Please try another file. (' + (err && err.message ? err.message : 'error') + ')', true);
    }
  }

  function fmtBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    const kb = bytes / 1024;
    if (kb < 1024) return Math.round(kb) + ' KB';
    return (kb / 1024).toFixed(2) + ' MB';
  }

  chooseBtn.addEventListener('click', () => fileInp.click());
  fileInp.addEventListener('change', () => {
    const f = fileInp.files && fileInp.files[0];
    if (f) loadPdfFile(f);
  });

  clearBtn.addEventListener('click', () => {
    fileInp.value = '';
    pdfBytes = null; pdfJsDoc = null; totalPages = 0; currentPage = 1; pdfFileName = 'document.pdf';
    fileName.textContent = 'No file selected';
    pageInfo.textContent = 'Page 0 / 0';
    const ctx = pdfCanvas.getContext('2d'); ctx && ctx.clearRect(0,0,pdfCanvas.width,pdfCanvas.height);
    setStatus('Select a PDF to start.', false);
    setResult('', false);
    hideProgress();
  });

  prevPageBtn.addEventListener('click', async () => {
    if (!pdfJsDoc || currentPage <= 1) return;
    currentPage -= 1;
    await renderPage(currentPage);
  });
  nextPageBtn.addEventListener('click', async () => {
    if (!pdfJsDoc || currentPage >= totalPages) return;
    currentPage += 1;
    await renderPage(currentPage);
  });

  function parseRanges(input, max) {
    const out = new Set();
    const raw = String(input || '').trim();
    if (!raw) return [];
    for (const part of raw.split(',')) {
      const p = part.trim();
      if (!p) continue;
      const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        let a = parseInt(m[1], 10), b = parseInt(m[2], 10);
        if (a > b) { const t=a; a=b; b=t; }
        for (let i=Math.max(1,a); i<=Math.min(max,b); i++) out.add(i);
      } else if (/^\d+$/.test(p)) {
        const n = parseInt(p, 10);
        if (n>=1 && n<=max) out.add(n);
      }
    }
    return Array.from(out).sort((a,b)=>a-b);
  }

  function getTargetPages() {
    const mode = pageSel.value;
    if (mode === 'all') return Array.from({length: totalPages}, (_,i)=>i+1);
    if (mode === 'first') return [1];
    if (mode === 'last') return [totalPages];
    if (mode === 'range') return parseRanges(rangeInp.value, totalPages);
    return [currentPage];
  }
  async function dataUrlToBytes(dataUrl) {
    const res = await fetch(dataUrl);
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  }

  async function signAndDownload() {
    if (!pdfBytes || !pdfJsDoc) { setResult('Please choose a PDF file first.', true); return; }
    refreshSignature();
    if (!sigDataUrl) { setResult('Please create a signature first (Draw, Type, or Upload).', true); return; }
    const targets = getTargetPages();
    if (!targets.length) { setResult('Please choose at least one valid page.', true); return; }

    applyBtn.disabled = true;
    applyBtn.textContent = 'Signing...';
    setResult('', false);
    showProgress(2, 'Preparing signature...');

    try {
      const sigBytes = await dataUrlToBytes(sigDataUrl);
      showProgress(10, 'Loading PDF engine...');
      const PDFLib = await loadPdfLib();
      showProgress(20, 'Loading PDF document...');
      const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes, { ignoreEncryption: false });
      showProgress(35, 'Embedding signature...');
      const sigImgEmbed = await pdfDoc.embedPng(sigBytes);

      const pages = pdfDoc.getPages();
      const totalTargets = targets.length;
      const opacity = Math.max(0.2, Math.min(1, (parseInt(opacityInp.value,10)||100) / 100));
      const widthPct = Math.max(0.1, Math.min(0.8, (parseInt(sizeInp.value,10)||35) / 100));

      for (let i = 0; i < targets.length; i++) {
        const pNum = targets[i];
        const page = pages[pNum - 1];
        if (!page) continue;
        const { width: pw, height: ph } = page.getSize();
        const sigW = pw * widthPct;
        const scale = sigW / sigImgEmbed.width;
        const sigH = sigImgEmbed.height * scale;

        let xRatio = placement.xRatio;
        let yRatio = placement.yRatio;
        // if preset chosen, recompute for accuracy based on actual sig dims
        const preset = posSel.value;
        if (preset !== 'custom') {
          const mX = parseFloat(xOffset.value) || 40;
          const mY = parseFloat(yOffset.value) || 40;
          if (preset === 'bottom-right') { xRatio = (pw - sigW - mX) / pw; yRatio = 1 - ((ph - mY) / ph); }
          else if (preset === 'bottom-left') { xRatio = mX / pw; yRatio = 1 - ((ph - mY) / ph); }
          else if (preset === 'top-right') { xRatio = (pw - sigW - mX) / pw; yRatio = 1 - ((mY + sigH) / ph); }
          else if (preset === 'top-left') { xRatio = mX / pw; yRatio = 1 - ((mY + sigH) / ph); }
          else if (preset === 'center') { xRatio = ((pw - sigW) / 2) / pw; yRatio = ((ph - sigH) / 2) / ph; }
        }

        // Convert top-left ratio to PDF bottom-left coords
        let x = xRatio * pw;
        let yTop = yRatio * ph;
        let y = ph - yTop - sigH;

        // Clamp inside page
        if (x < 0) x = 0;
        if (y < 0) y = 0;
        if (x + sigW > pw) x = Math.max(0, pw - sigW);
        if (y + sigH > ph) y = Math.max(0, ph - sigH);

        page.drawImage(sigImgEmbed, { x, y, width: sigW, height: sigH, opacity });
        const pct = 35 + ((i + 1) / totalTargets) * 55;
        showProgress(pct, 'Signing page ' + pNum + ' (' + (i+1) + '/' + totalTargets + ')...');
        // yield to UI
        await new Promise(r => setTimeout(r, 0));
      }

      showProgress(94, 'Saving PDF...');
      const outBytes = await pdfDoc.save({ useObjectStreams: true });
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const base = (pdfFileName || 'document').replace(/\.pdf$/i, '');
      a.download = base + '-signed.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showProgress(100, 'Done');
      setResult('Signed PDF downloaded (' + fmtBytes(blob.size) + '). Signature applied to ' + targets.length + ' page(s).', false);
      setTimeout(hideProgress, 1200);
    } catch (err) {
      console.error(err);
      hideProgress();
      const msg = (err && err.message) ? err.message : 'Unknown error';
      if (/encrypt/i.test(msg) || /password/i.test(msg)) {
        setResult('This PDF is encrypted/password-protected. Please unlock it first, then sign.', true);
      } else {
        setResult('Could not sign this PDF: ' + msg, true);
      }
    } finally {
      applyBtn.disabled = false;
      applyBtn.textContent = 'Sign & Download PDF';
    }
  }

  applyBtn.addEventListener('click', signAndDownload);
  previewPlaceBtn.addEventListener('click', async () => {
    refreshSignature();
    if (!pdfJsDoc) { setResult('Please load a PDF first.', true); return; }
    if (!sigDataUrl) { setResult('Create a signature first to preview placement.', true); return; }
    updateOverlay();
    setResult('Preview updated. Click on the page to adjust position, then press "Sign & Download PDF".', false);
    prevCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // Initial state
  clearSigCanvas();
  updateModeUI();
  updateOverlay();
}
