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
  title.textContent = 'Color Blindness Simulator';

  const sub = document.createElement('div');
  sub.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:-6px;';
  sub.textContent = 'See how your image looks to someone with protanopia, deuteranopia or tritanopia. 100% in your browser — no upload, no watermark.';

  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = 'image/*';
  fileInp.style.cssText = inputStyle;

  const typeSel = document.createElement('select');
  typeSel.style.cssText = inputStyle;
  [
    { v: 'protanopia', t: 'Protanopia (red-blind)' },
    { v: 'deuteranopia', t: 'Deuteranopia (green-blind)' },
    { v: 'tritanopia', t: 'Tritanopia (blue-blind)' },
  ].forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.v; opt.textContent = o.t;
    if (o.v === 'protanopia') opt.selected = true;
    typeSel.appendChild(opt);
  });

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const loadBtn = document.createElement('button');
  loadBtn.type = 'button';
  loadBtn.textContent = 'Load Image';
  loadBtn.style.cssText = btnPrimary;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = btnGhost;

  actionRow.appendChild(loadBtn);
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
  inCard.appendChild(makeField('Choose an image', fileInp));
  inCard.appendChild(makeField('Color blindness type', typeSel));
  inCard.appendChild(actionRow);
  inCard.appendChild(progWrap);
  inCard.appendChild(statusMsg);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const outHeader = document.createElement('div');
  outHeader.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-size:0.95rem;font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Simulation';
  const stats = document.createElement('div');
  stats.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
  stats.textContent = '—';
  outHeader.appendChild(outTitle);
  outHeader.appendChild(stats);

  const viewWrap = document.createElement('div');
  viewWrap.style.cssText = 'display:grid;gap:10px;grid-template-columns:1fr 1fr;max-height:520px;overflow:auto;';
  viewWrap.style.display = 'none';

  function makeView(src, label) {
    const box = document.createElement('div');
    box.style.cssText = 'border:1px solid var(--border,rgba(255,255,255,0.14));border-radius:10px;background:var(--bg,#0d1117);overflow:hidden;display:flex;flex-direction:column;';
    const cap = document.createElement('div');
    cap.style.cssText = 'padding:8px 10px;font-size:0.8rem;font-weight:600;color:var(--text-muted,#9aa4b2);border-bottom:1px solid var(--border,rgba(255,255,255,0.1));';
    cap.textContent = label;
    const img = document.createElement('img');
    img.style.cssText = 'width:100%;height:auto;display:block;max-height:380px;object-fit:contain;background:#0d1117;';
    img.src = src;
    box.appendChild(cap);
    box.appendChild(img);
    return box;
  }

  const originalView = makeView('', 'Original');
  const simView = makeView('', 'Simulated');
  viewWrap.appendChild(originalView);
  viewWrap.appendChild(simView);

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download Simulated Image';
  dlBtn.style.cssText = btnPrimary;
  dlBtn.disabled = true;

  const copyMsg = document.createElement('span');
  copyMsg.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';

  outActions.appendChild(dlBtn);
  outActions.appendChild(copyMsg);

  const note = document.createElement('div');
  note.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Simulation uses standard color-blindness matrices (Vienot et al.) applied in the browser via canvas. Results are an approximation — always test designs with real users.';

  outCard.appendChild(outHeader);
  outCard.appendChild(viewWrap);
  outCard.appendChild(outActions);
  outCard.appendChild(note);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function setProgress(pct, show) {
    progWrap.style.display = show ? 'flex' : 'none';
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    progBar.style.width = v + '%';
    progText.textContent = v + '%';
  }

  // Color blindness simulation matrices (RGB -> simulated RGB)
  // Based on Vienot, Brettel & Mollon (1999) / standard approximations.
  const MATRICES = {
    protanopia: [
      [0.567, 0.433, 0],
      [0.558, 0.442, 0],
      [0, 0.242, 0.758],
    ],
    deuteranopia: [
      [0.625, 0.375, 0],
      [0.7, 0.3, 0],
      [0, 0.3, 0.7],
    ],
    tritanopia: [
      [0.95, 0.05, 0],
      [0, 0.433, 0.567],
      [0, 0.475, 0.525],
    ],
  };

  function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }

  function simulate(imageData, type) {
    const m = MATRICES[type];
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      data[i] = clamp(m[0][0] * r + m[0][1] * g + m[0][2] * b);
      data[i + 1] = clamp(m[1][0] * r + m[1][1] * g + m[1][2] * b);
      data[i + 2] = clamp(m[2][0] * r + m[2][1] * g + m[2][2] * b);
    }
    return imageData;
  }

  let currentSimUrl = null;

  function render(imgEl, type) {
    const canvas = document.createElement('canvas');
    canvas.width = imgEl.naturalWidth || imgEl.width;
    canvas.height = imgEl.naturalHeight || imgEl.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imgEl, 0, 0);
    const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const total = id.data.length / 4;
    let processed = 0;
    // process in chunks for progress
    function step() {
      const end = Math.min(processed + 40000, total);
      const m = MATRICES[type];
      for (let i = processed * 4; i < end * 4; i += 4) {
        const r = id.data[i];
        const g = id.data[i + 1];
        const b = id.data[i + 2];
        id.data[i] = clamp(m[0][0] * r + m[0][1] * g + m[0][2] * b);
        id.data[i + 1] = clamp(m[1][0] * r + m[1][1] * g + m[1][2] * b);
        id.data[i + 2] = clamp(m[2][0] * r + m[2][1] * g + m[2][2] * b);
      }
      processed = end;
      setProgress((processed / total) * 100, true);
      if (processed < total) {
        requestAnimationFrame(step);
      } else {
        ctx.putImageData(id, 0, 0);
        setProgress(100, true);
        statusMsg.textContent = 'Simulation complete.';
        loadBtn.disabled = false;
        loadBtn.style.opacity = '1';
        dlBtn.disabled = false;
        copyMsg.textContent = '';
      }
    }
    processed = 0;
    loadBtn.disabled = true;
    loadBtn.style.opacity = '0.7';
    statusMsg.textContent = 'Simulating...';
    requestAnimationFrame(step);

    return canvas.toDataURL('image/png');
  }

  fileInp.addEventListener('change', () => {
    const file = fileInp.files && fileInp.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { statusMsg.textContent = 'Please select an image file.'; return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      originalView.querySelector('img').src = url;
      viewWrap.style.display = 'grid';
      stats.textContent = img.naturalWidth + ' × ' + img.naturalHeight;
      const simUrl = render(img, typeSel.value);
      simView.querySelector('img').src = simUrl;
      currentSimUrl = simUrl;
      statusMsg.textContent = 'Loaded ' + file.name;
      dlBtn.disabled = false;
    };
    img.onerror = () => { statusMsg.textContent = 'Could not load that image.'; URL.revokeObjectURL(url); };
    img.src = url;
  });

  typeSel.addEventListener('change', () => {
    if (!currentSimUrl) return;
    const img = new Image();
    img.onload = () => {
      const simUrl = render(img, typeSel.value);
      simView.querySelector('img').src = simUrl;
      currentSimUrl = simUrl;
    };
    img.src = currentSimUrl;
  });

  clearBtn.addEventListener('click', () => {
    fileInp.value = '';
    originalView.querySelector('img').src = '';
    simView.querySelector('img').src = '';
    viewWrap.style.display = 'none';
    stats.textContent = '—';
    statusMsg.textContent = 'Cleared.';
    copyMsg.textContent = '';
    currentSimUrl = null;
    dlBtn.disabled = true;
    setProgress(0, false);
  });

  dlBtn.addEventListener('click', () => {
    if (!currentSimUrl) { copyMsg.textContent = 'No simulated image yet.'; return; }
    const a = document.createElement('a');
    a.href = currentSimUrl;
    a.download = 'color-blindness-simulation.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    copyMsg.textContent = 'Downloaded simulated image.';
    setTimeout(() => { copyMsg.textContent = ''; }, 2000);
  });
}
