// Spin the Wheel - Random Name Picker & Decision Wheel
// 100% client-side. No upload, no signup, no ads, no eval, no innerHTML with untrusted input.

const STORAGE_KEY = 'toolsmaya_spin_wheel_v1';

const PALETTES = [
  ['#ef4444','#f97316','#f59e0b','#84cc16','#22c55e','#14b8a6','#06b6d4','#3b82f6','#6366f1','#8b5cf6','#d946ef','#ec4899'],
  ['#0ea5e9','#22c55e','#eab308','#f97316','#ef4444','#a855f7'],
  ['#1d4ed8','#2563eb','#3b82f6','#60a5fa','#93c5fd','#bfdbfe']
];

const PRESETS = {
  'Yes / No': ['Yes', 'No', 'Yes', 'No', 'Maybe'],
  'Team lunch': ['Pizza', 'Biryani', 'Burgers', 'Salad', 'Tacos', 'Sushi'],
  'Classroom names': ['Aarav', 'Mia', 'Noah', 'Zara', 'Liam', 'Isha', 'Leo', 'Emma'],
  'Giveaway': ['Prize A', 'Prize B', 'Prize C', 'Try again', 'Prize A', 'Try again']
};

function safeParse(json, fallback) {
  try { const v = JSON.parse(json); return v ?? fallback; } catch { return fallback; }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return safeParse(raw, null);
  } catch { return null; }
}

function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function uid() { return Math.random().toString(36).slice(2, 9); }

function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

function normalizeEntries(entries) {
  const out = [];
  for (const e of entries || []) {
    const label = String(e && e.label != null ? e.label : '').trim();
    if (!label) continue;
    const weight = Math.max(1, Math.min(99, Math.round(Number(e.weight) || 1)));
    const color = typeof e.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(e.color) ? e.color : null;
    out.push({ id: String(e.id || uid()), label: label.slice(0, 60), weight, color, enabled: e.enabled !== false });
  }
  return out.length ? out : defaultEntries();
}

function defaultEntries() {
  return [
    { id: uid(), label: 'Pizza', weight: 1, color: null, enabled: true },
    { id: uid(), label: 'Biryani', weight: 1, color: null, enabled: true },
    { id: uid(), label: 'Tacos', weight: 1, color: null, enabled: true },
    { id: uid(), label: 'Salad', weight: 1, color: null, enabled: true },
    { id: uid(), label: 'Burger', weight: 1, color: null, enabled: true },
    { id: uid(), label: 'Sushi', weight: 1, color: null, enabled: true }
  ];
}

function pickColor(i, palette) { return palette[i % palette.length]; }

function escapeCsvCell(s) {
  const v = String(s ?? '');
  if (/[",\n]/.test(v)) return '"' + v.replace(/"/g, '""') + '"';
  return v;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function cryptoRandom() {
  try {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] / 4294967296;
    }
  } catch {}
  return Math.random();
}

export function mount(container) {
  container.textContent = '';

  const saved = loadState();
  let entries = normalizeEntries(saved && saved.entries);
  let paletteIndex = clamp(Number(saved && saved.paletteIndex) || 0, 0, PALETTES.length - 1);
  let removeWinner = !!(saved && saved.removeWinner);
  let soundOn = !!(saved && saved.soundOn);
  let history = Array.isArray(saved && saved.history) ? saved.history.slice(0, 20).map(String) : [];
  let spinning = false;
  let rotation = 0; // radians
  let angularVelocity = 0;
  let spinStartRotation = 0;
  let spinTargetRotation = 0;
  let spinDuration = 0;
  let spinStartTime = 0;
  let pendingWinner = null;
  let confettiPieces = [];
  let confettiUntil = 0;

  const root = document.createElement('div');
  root.style.cssText = 'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--text,#1f2937);max-width:1100px;margin:0 auto;padding:8px;';

  const style = document.createElement('style');
  style.textContent = `
    .stw-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,0.9fr);gap:16px;align-items:start;}
    @media (max-width:900px){.stw-grid{grid-template-columns:1fr;}}
    .stw-card{background:var(--surface,#fff);border:1px solid var(--border-outer,#d7deea);border-radius:16px;box-shadow:0 4px 16px rgba(0,0,0,0.06);padding:16px;}
    .stw-title{font-size:1.6rem;font-weight:800;margin:0 0 4px;color:var(--text,#111827);line-height:1.2;}
    .stw-sub{margin:0 0 14px;color:var(--muted,#6b7280);font-size:0.95rem;line-height:1.6;}
    .stw-wheel-wrap{position:relative;display:flex;justify-content:center;align-items:center;padding:8px;}
    .stw-canvas{width:min(100%,480px);height:auto;aspect-ratio:1/1;display:block;border-radius:50%;box-shadow:0 10px 30px rgba(0,0,0,0.12);}
    .stw-pointer{position:absolute;top:2px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:30px solid #ef4444;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));z-index:3;}
    .stw-center-btn{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:92px;height:92px;border-radius:50%;border:6px solid #fff;background:linear-gradient(180deg,#4f46e5,#4338ca);color:#fff;font-weight:800;font-size:1rem;cursor:pointer;box-shadow:0 8px 20px rgba(79,70,229,0.35);z-index:4;}
    .stw-center-btn:hover{filter:brightness(1.06);}
    .stw-center-btn:disabled{opacity:0.7;cursor:not-allowed;}
    .stw-result{margin-top:14px;padding:14px;border-radius:12px;background:linear-gradient(135deg,rgba(79,70,229,0.1),rgba(236,72,153,0.08));border:1px solid rgba(79,70,229,0.2);text-align:center;min-height:72px;display:flex;flex-direction:column;justify-content:center;}
    .stw-result-label{font-size:0.78rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted,#6b7280);margin-bottom:4px;}
    .stw-result-value{font-size:1.5rem;font-weight:800;color:var(--text,#111827);word-break:break-word;}
    .stw-progress-wrap{margin-top:12px;}
    .stw-progress-meta{display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted,#6b7280);margin-bottom:6px;}
    .stw-progress-track{width:100%;height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;}
    .stw-progress-bar{height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#ec4899);border-radius:999px;transition:width 0.1s linear;}
    .stw-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
    .stw-btn{padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer,#d1d5db);background:var(--bg,#fff);color:var(--text,#1f2937);font-weight:700;cursor:pointer;font-size:0.88rem;}
    .stw-btn:hover{background:var(--surface,#f9fafb);}
    .stw-btn.primary{background:#4f46e5;color:#fff;border-color:#4f46e5;}
    .stw-btn.primary:hover{background:#4338ca;}
    .stw-btn.danger{color:#dc2626;border-color:#fecaca;background:#fff;}
    .stw-btn.small{padding:7px 10px;font-size:0.8rem;}
    .stw-input{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--border-outer,#d1d5db);background:var(--bg,#fff);color:var(--text,#111827);font-size:0.92rem;box-sizing:border-box;}
    .stw-input:focus{outline:2px solid rgba(79,70,229,0.25);border-color:#6366f1;}
    .stw-label{display:block;font-size:0.8rem;font-weight:700;color:var(--muted,#4b5563);margin-bottom:6px;}
    .stw-list{margin-top:12px;display:flex;flex-direction:column;gap:8px;max-height:420px;overflow:auto;padding-right:4px;}
    .stw-item{display:grid;grid-template-columns:28px minmax(0,1fr) 84px 40px;gap:8px;align-items:center;padding:8px;border:1px solid var(--border-outer,#e5e7eb);border-radius:10px;background:var(--bg,#fff);}
    @media (max-width:560px){.stw-item{grid-template-columns:24px minmax(0,1fr) 72px 36px;gap:6px;}}
    .stw-dot{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,0.8);box-shadow:0 0 0 1px rgba(0,0,0,0.08);}
    .stw-weight{width:100%;padding:8px;border-radius:8px;border:1px solid var(--border-outer,#d1d5db);background:var(--bg,#fff);color:var(--text,#111827);font-size:0.85rem;box-sizing:border-box;}
    .stw-icon-btn{width:36px;height:36px;border-radius:8px;border:1px solid var(--border-outer,#e5e7eb);background:var(--bg,#fff);cursor:pointer;font-size:1rem;line-height:1;color:var(--muted,#6b7280);}
    .stw-icon-btn:hover{color:#dc2626;border-color:#fecaca;background:#fef2f2;}
    .stw-toggle{display:flex;align-items:center;gap:8px;font-size:0.88rem;color:var(--text,#374151);margin-top:10px;}
    .stw-history{margin-top:12px;padding:10px 12px;background:var(--bg,#f9fafb);border:1px solid var(--border-outer,#e5e7eb);border-radius:10px;max-height:160px;overflow:auto;}
    .stw-history-title{font-size:0.78rem;font-weight:700;color:var(--muted,#6b7280);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;}
    .stw-history ul{margin:0;padding-left:18px;color:var(--text,#374151);font-size:0.86rem;line-height:1.7;}
    .stw-note{margin-top:10px;font-size:0.78rem;color:var(--muted,#6b7280);line-height:1.6;}
    .stw-confetti{position:absolute;inset:0;pointer-events:none;border-radius:16px;}
  `;
  root.appendChild(style);

  const header = document.createElement('div');
  header.style.marginBottom = '14px';
  const h1 = document.createElement('h2');
  h1.className = 'stw-title';
  h1.textContent = 'Spin the Wheel - Random Name Picker';
  const sub = document.createElement('p');
  sub.className = 'stw-sub';
  sub.textContent = 'Add names or choices, give them weights, and spin a fair random wheel. Everything runs in your browser - no sign-up, no upload, no ads.';
  header.appendChild(h1);
  header.appendChild(sub);
  root.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'stw-grid';
  root.appendChild(grid);

  // Left: wheel
  const wheelCard = document.createElement('div');
  wheelCard.className = 'stw-card';
  wheelCard.style.position = 'relative';
  grid.appendChild(wheelCard);

  const wheelWrap = document.createElement('div');
  wheelWrap.className = 'stw-wheel-wrap';
  wheelCard.appendChild(wheelWrap);

  const pointer = document.createElement('div');
  pointer.className = 'stw-pointer';
  wheelWrap.appendChild(pointer);

  const canvas = document.createElement('canvas');
  canvas.className = 'stw-canvas';
  canvas.width = 900;
  canvas.height = 900;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Random picker wheel');
  wheelWrap.appendChild(canvas);

  const spinBtn = document.createElement('button');
  spinBtn.type = 'button';
  spinBtn.className = 'stw-center-btn';
  spinBtn.textContent = 'SPIN';
  wheelWrap.appendChild(spinBtn);

  const confettiCanvas = document.createElement('canvas');
  confettiCanvas.className = 'stw-confetti';
  confettiCanvas.width = 900;
  confettiCanvas.height = 900;
  wheelWrap.appendChild(confettiCanvas);

  const resultBox = document.createElement('div');
  resultBox.className = 'stw-result';
  const resultLabel = document.createElement('div');
  resultLabel.className = 'stw-result-label';
  resultLabel.textContent = 'Winner';
  const resultValue = document.createElement('div');
  resultValue.className = 'stw-result-value';
  resultValue.textContent = 'Add entries and press SPIN';
  resultBox.appendChild(resultLabel);
  resultBox.appendChild(resultValue);
  wheelCard.appendChild(resultBox);

  const progressWrap = document.createElement('div');
  progressWrap.className = 'stw-progress-wrap';
  const progressMeta = document.createElement('div');
  progressMeta.className = 'stw-progress-meta';
  const progressText = document.createElement('span');
  progressText.textContent = 'Ready to spin';
  const progressPct = document.createElement('span');
  progressPct.textContent = '0%';
  progressMeta.appendChild(progressText);
  progressMeta.appendChild(progressPct);
  const progressTrack = document.createElement('div');
  progressTrack.className = 'stw-progress-track';
  const progressBar = document.createElement('div');
  progressBar.className = 'stw-progress-bar';
  progressTrack.appendChild(progressBar);
  progressWrap.appendChild(progressMeta);
  progressWrap.appendChild(progressTrack);
  wheelCard.appendChild(progressWrap);

  const actionRow = document.createElement('div');
  actionRow.className = 'stw-row';
  actionRow.style.marginTop = '12px';
  wheelCard.appendChild(actionRow);

  const shuffleBtn = document.createElement('button'); shuffleBtn.type = 'button'; shuffleBtn.className = 'stw-btn small'; shuffleBtn.textContent = 'Shuffle';
  const sortBtn = document.createElement('button'); sortBtn.type = 'button'; sortBtn.className = 'stw-btn small'; sortBtn.textContent = 'Sort A-Z';
  const resetBtn = document.createElement('button'); resetBtn.type = 'button'; resetBtn.className = 'stw-btn small danger'; resetBtn.textContent = 'Reset';
  actionRow.appendChild(shuffleBtn);
  actionRow.appendChild(sortBtn);
  actionRow.appendChild(resetBtn);

  // Right: entries
  const listCard = document.createElement('div');
  listCard.className = 'stw-card';
  grid.appendChild(listCard);

  const listHeader = document.createElement('div');
  listHeader.className = 'stw-row';
  listHeader.style.justifyContent = 'space-between';
  listHeader.style.marginBottom = '10px';
  const listTitle = document.createElement('div');
  listTitle.style.fontWeight = '800';
  listTitle.style.fontSize = '1.05rem';
  listTitle.textContent = 'Entries';
  const countBadge = document.createElement('div');
  countBadge.style.fontSize = '0.8rem';
  countBadge.style.color = 'var(--muted,#6b7280)';
  listHeader.appendChild(listTitle);
  listHeader.appendChild(countBadge);
  listCard.appendChild(listHeader);

  const addRow = document.createElement('div');
  addRow.style.display = 'grid';
  addRow.style.gridTemplateColumns = 'minmax(0,1fr) auto';
  addRow.style.gap = '8px';
  const addInput = document.createElement('input');
  addInput.className = 'stw-input';
  addInput.type = 'text';
  addInput.placeholder = 'Type a name or option and press Add';
  addInput.maxLength = 60;
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'stw-btn primary';
  addBtn.textContent = 'Add';
  addRow.appendChild(addInput);
  addRow.appendChild(addBtn);
  listCard.appendChild(addRow);

  const bulkRow = document.createElement('div');
  bulkRow.className = 'stw-row';
  bulkRow.style.marginTop = '10px';
  const presetSelect = document.createElement('select');
  presetSelect.className = 'stw-input';
  presetSelect.style.maxWidth = '220px';
  const presetPlaceholder = document.createElement('option');
  presetPlaceholder.value = '';
  presetPlaceholder.textContent = 'Load a preset...';
  presetSelect.appendChild(presetPlaceholder);
  Object.keys(PRESETS).forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    presetSelect.appendChild(opt);
  });
  const bulkBtn = document.createElement('button'); bulkBtn.type = 'button'; bulkBtn.className = 'stw-btn small'; bulkBtn.textContent = 'Paste list';
  const exportBtn = document.createElement('button'); exportBtn.type = 'button'; exportBtn.className = 'stw-btn small'; exportBtn.textContent = 'Export CSV';
  const copyBtn = document.createElement('button'); copyBtn.type = 'button'; copyBtn.className = 'stw-btn small'; copyBtn.textContent = 'Copy result';
  bulkRow.appendChild(presetSelect);
  bulkRow.appendChild(bulkBtn);
  bulkRow.appendChild(exportBtn);
  bulkRow.appendChild(copyBtn);
  listCard.appendChild(bulkRow);

  const listEl = document.createElement('div');
  listEl.className = 'stw-list';
  listCard.appendChild(listEl);

  const toggles = document.createElement('div');
  toggles.style.marginTop = '12px';
  const removeWrap = document.createElement('label');
  removeWrap.className = 'stw-toggle';
  const removeCb = document.createElement('input'); removeCb.type = 'checkbox'; removeCb.checked = removeWinner;
  const removeText = document.createElement('span'); removeText.textContent = 'Remove winner after each spin';
  removeWrap.appendChild(removeCb); removeWrap.appendChild(removeText);
  const soundWrap = document.createElement('label');
  soundWrap.className = 'stw-toggle';
  const soundCb = document.createElement('input'); soundCb.type = 'checkbox'; soundCb.checked = soundOn;
  const soundText = document.createElement('span'); soundText.textContent = 'Play a small tick sound while spinning';
  soundWrap.appendChild(soundCb); soundWrap.appendChild(soundText);
  toggles.appendChild(removeWrap);
  toggles.appendChild(soundWrap);
  listCard.appendChild(toggles);

  const historyBox = document.createElement('div');
  historyBox.className = 'stw-history';
  const historyTitle = document.createElement('div');
  historyTitle.className = 'stw-history-title';
  historyTitle.textContent = 'Recent winners';
  const historyList = document.createElement('ul');
  historyBox.appendChild(historyTitle);
  historyBox.appendChild(historyList);
  listCard.appendChild(historyBox);

  const note = document.createElement('div');
  note.className = 'stw-note';
  note.textContent = 'Privacy: your entries and winners stay in this browser only. Tip: use weight to give an option more chances (for example weight 3 = three tickets).';
  listCard.appendChild(note);

  container.appendChild(root);

  // ---- logic ----
  function getActiveEntries() { return entries.filter(e => e && e.enabled && String(e.label).trim()); }

  function persist() {
    saveState({ entries, paletteIndex, removeWinner, soundOn, history: history.slice(0, 20) });
  }

  function setProgress(pct, text) {
    const p = clamp(Math.round(pct), 0, 100);
    progressBar.style.width = p + '%';
    progressPct.textContent = p + '%';
    progressText.textContent = text;
  }

  function announce(msg) {
    resultValue.textContent = msg;
  }

  function renderHistory() {
    historyList.textContent = '';
    const items = history.slice(0, 8);
    if (!items.length) {
      const li = document.createElement('li');
      li.textContent = 'No spins yet.';
      li.style.color = 'var(--muted,#6b7280)';
      historyList.appendChild(li);
      return;
    }
    for (const h of items) {
      const li = document.createElement('li');
      li.textContent = h;
      historyList.appendChild(li);
    }
  }
  function renderList() {
    listEl.textContent = '';
    const active = getActiveEntries();
    countBadge.textContent = active.length + ' active / ' + entries.length + ' total';
    const palette = PALETTES[paletteIndex];

    entries.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'stw-item';
      row.style.opacity = entry.enabled ? '1' : '0.55';

      const dot = document.createElement('div');
      dot.className = 'stw-dot';
      dot.style.background = entry.color || pickColor(index, palette);
      dot.title = 'Slice color';
      dot.style.cursor = 'pointer';
      dot.addEventListener('click', () => {
        // cycle to next palette color
        const cur = entry.color || pickColor(index, palette);
        const pos = palette.indexOf(cur);
        entry.color = palette[(pos + 1) % palette.length];
        persist();
        drawWheel();
        renderList();
      });

      const nameInput = document.createElement('input');
      nameInput.className = 'stw-input';
      nameInput.type = 'text';
      nameInput.value = entry.label;
      nameInput.maxLength = 60;
      nameInput.placeholder = 'Entry name';
      nameInput.style.padding = '8px 10px';
      nameInput.addEventListener('input', () => {
        entry.label = nameInput.value.slice(0, 60);
        persist();
        drawWheel();
      });

      const weightInput = document.createElement('input');
      weightInput.className = 'stw-weight';
      weightInput.type = 'number';
      weightInput.min = '1';
      weightInput.max = '99';
      weightInput.value = String(entry.weight || 1);
      weightInput.title = 'Weight (more = higher chance)';
      weightInput.addEventListener('input', () => {
        entry.weight = clamp(Math.round(Number(weightInput.value) || 1), 1, 99);
        weightInput.value = String(entry.weight);
        persist();
        drawWheel();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'stw-icon-btn';
      delBtn.title = 'Remove entry';
      delBtn.setAttribute('aria-label', 'Remove entry');
      delBtn.textContent = 'x';
      delBtn.addEventListener('click', () => {
        if (spinning) return;
        entries = entries.filter(e => e.id !== entry.id);
        if (!entries.length) entries = defaultEntries();
        persist();
        renderList();
        drawWheel();
      });

      // toggle enabled by double-clicking row color via right click alternative: small checkbox is overkill; use name blur empty disables? no.
      // Instead: clicking dot cycles color; we add a tiny enable toggle on title via context menu replacement: use long-press not possible.
      // Simple: add a checkbox before name using grid tweak not needed; we keep enabled always true, but keep field for future.

      row.appendChild(dot);
      row.appendChild(nameInput);
      row.appendChild(weightInput);
      row.appendChild(delBtn);
      listEl.appendChild(row);
    });
  }

  function getSlices() {
    const palette = PALETTES[paletteIndex];
    const active = getActiveEntries();
    const total = active.reduce((s, e) => s + (Number(e.weight) || 1), 0) || 1;
    let angle = 0;
    return active.map((e, i) => {
      const weight = Number(e.weight) || 1;
      const sliceAngle = (weight / total) * Math.PI * 2;
      const slice = { entry: e, start: angle, end: angle + sliceAngle, color: e.color || pickColor(i, palette), index: i };
      angle += sliceAngle;
      return slice;
    });
  }

  function drawWheel() {
    const ctx = canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const radius = Math.min(W, H) / 2 - 14;
    ctx.clearRect(0, 0, W, H);

    const slices = getSlices();
    if (!slices.length) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#e5e7eb';
      ctx.fill();
      ctx.fillStyle = '#6b7280';
      ctx.font = 'bold 36px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add entries', 0, 0);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    // slices
    for (const s of slices) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, s.start, s.end);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // label
      const mid = (s.start + s.end) / 2;
      const sliceAngle = s.end - s.start;
      ctx.save();
      ctx.rotate(mid);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold ' + (sliceAngle < 0.18 ? 20 : sliceAngle < 0.35 ? 26 : 32) + 'px system-ui, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 4;
      const label = String(s.entry.label || '').trim();
      const maxChars = sliceAngle < 0.2 ? 8 : sliceAngle < 0.35 ? 14 : 20;
      const text = label.length > maxChars ? label.slice(0, maxChars - 1) + '…' : label;
      ctx.fillText(text, radius - 28, 0);
      ctx.restore();
    }

    // outer ring
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#e5e7eb';
    ctx.stroke();

    // center cap
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e5e7eb';
    ctx.stroke();

    ctx.restore();
  }

  function getWinnerFromRotation(rot) {
    const slices = getSlices();
    if (!slices.length) return null;
    // pointer is at top ( -Math.PI/2 in canvas space ). Wheel is rotated by rot.
    // We want angle in wheel-local coordinates that sits under the pointer.
    const pointerAngle = -Math.PI / 2;
    let local = (pointerAngle - rot) % (Math.PI * 2);
    if (local < 0) local += Math.PI * 2;
    for (const s of slices) {
      if (local >= s.start && local < s.end) return s.entry;
    }
    return slices[slices.length - 1].entry;
  }

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function playTick() {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!playTick.ctx) playTick.ctx = new Ctx();
      const ctx = playTick.ctx;
      if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 900;
      gain.gain.value = 0.02;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.02);
    } catch {}
  }

  function resizeConfettiCanvas() {
    const rect = wheelWrap.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    confettiCanvas.width = Math.floor(rect.width * dpr);
    confettiCanvas.height = Math.floor(rect.height * dpr);
  }

  function launchConfetti() {
    resizeConfettiCanvas();
    confettiPieces = [];
    const W = confettiCanvas.width;
    const H = confettiCanvas.height;
    const colors = ['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7','#ec4899','#14b8a6'];
    for (let i = 0; i < 120; i++) {
      confettiPieces.push({
        x: W * 0.5 + (Math.random() - 0.5) * W * 0.2,
        y: H * 0.2 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * -6 - 2,
        g: 0.12 + Math.random() * 0.08,
        size: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length],
        life: 1
      });
    }
    confettiUntil = performance.now() + 1800;
  }

  function drawConfetti() {
    const ctx = confettiCanvas.getContext ? confettiCanvas.getContext('2d') : null;
    if (!ctx) { confettiPieces = []; return; }
    const W = confettiCanvas.width;
    const H = confettiCanvas.height;
    ctx.clearRect(0, 0, W, H);
    if (!confettiPieces.length) return;
    for (const p of confettiPieces) {
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.008;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }
    confettiPieces = confettiPieces.filter(p => p.life > 0 && p.y < H + 40);
    if (performance.now() < confettiUntil && confettiPieces.length) {
      requestAnimationFrame(drawConfetti);
    } else {
      confettiPieces = [];
      ctx.clearRect(0, 0, W, H);
    }
  }

  function finishSpin() {
    spinning = false;
    spinBtn.disabled = false;
    spinBtn.textContent = 'SPIN';
    const winner = getWinnerFromRotation(rotation);
    if (!winner) {
      announce('Add at least one entry to spin.');
      setProgress(0, 'Ready to spin');
      return;
    }
    announce(winner.label);
    setProgress(100, 'Winner selected');
    history.unshift(winner.label + ' - ' + new Date().toLocaleTimeString());
    history = history.slice(0, 20);
    persist();
    renderHistory();
    launchConfetti();
    drawConfetti();

    if (removeWinner) {
      entries = entries.filter(e => e.id !== winner.id);
      if (!entries.length) entries = defaultEntries();
      persist();
      renderList();
      drawWheel();
    }
  }

  function animateSpin(now) {
    if (!spinning) return;
    const elapsed = now - spinStartTime;
    const t = clamp(elapsed / spinDuration, 0, 1);
    const eased = easeOutCubic(t);
    const prevRotation = rotation;
    rotation = spinStartRotation + (spinTargetRotation - spinStartRotation) * eased;
    drawWheel();

    // progress
    setProgress(t * 100, t < 1 ? 'Spinning...' : 'Picking winner...');

    // tick when crossing slice boundaries
    const prevWinner = getWinnerFromRotation(prevRotation);
    const curWinner = getWinnerFromRotation(rotation);
    if (prevWinner && curWinner && prevWinner.id !== curWinner.id) playTick();

    if (t < 1) {
      requestAnimationFrame(animateSpin);
    } else {
      finishSpin();
    }
  }

  function startSpin() {
    if (spinning) return;
    const slices = getSlices();
    if (!slices.length) {
      announce('Add at least one entry first.');
      setProgress(0, 'No entries to spin');
      return;
    }
    spinning = true;
    spinBtn.disabled = true;
    spinBtn.textContent = '...';
    setProgress(0, 'Spinning...');

    const winnerIndex = Math.floor(cryptoRandom() * slices.length);
    const winnerSlice = slices[winnerIndex];
    // pick a random point inside winner slice
    const sliceSpan = winnerSlice.end - winnerSlice.start;
    const margin = Math.min(sliceSpan * 0.15, 0.06);
    const targetLocal = winnerSlice.start + margin + cryptoRandom() * Math.max(0.001, sliceSpan - margin * 2);

    // We need local = (pointerAngle - rotationFinal) mod 2pi == targetLocal
    const pointerAngle = -Math.PI / 2;
    const minTurns = 5;
    const extraTurns = minTurns + Math.floor(cryptoRandom() * 3); // 5-7 full spins
    // Solve for rotationFinal: rotationFinal = pointerAngle - targetLocal - k*2pi
    let rotationFinal = pointerAngle - targetLocal;
    // Ensure we go forward by extraTurns
    const current = rotation;
    while (rotationFinal <= current + extraTurns * Math.PI * 2) {
      rotationFinal += Math.PI * 2;
    }
    // but we might have overshot; adjust to be exactly extraTurns..extraTurns+1 ahead
    const minTarget = current + extraTurns * Math.PI * 2;
    while (rotationFinal - Math.PI * 2 >= minTarget) rotationFinal -= Math.PI * 2;
    if (rotationFinal < minTarget) {
      while (rotationFinal < minTarget) rotationFinal += Math.PI * 2;
    }

    spinStartRotation = rotation;
    spinTargetRotation = rotationFinal;
    spinDuration = 4200 + Math.floor(cryptoRandom() * 1200);
    spinStartTime = performance.now();
    requestAnimationFrame(animateSpin);
  }
  // ---- events ----
  spinBtn.addEventListener('click', startSpin);

  addBtn.addEventListener('click', () => {
    const val = addInput.value.trim();
    if (!val) { addInput.focus(); return; }
    const parts = val.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
    for (const p of parts) {
      entries.push({ id: uid(), label: p.slice(0, 60), weight: 1, color: null, enabled: true });
    }
    addInput.value = '';
    persist();
    renderList();
    drawWheel();
  });
  addInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addBtn.click(); }
  });

  presetSelect.addEventListener('change', () => {
    const name = presetSelect.value;
    if (!name || !PRESETS[name]) return;
    entries = PRESETS[name].map(label => ({ id: uid(), label, weight: 1, color: null, enabled: true }));
    presetSelect.value = '';
    persist();
    renderList();
    drawWheel();
    announce('Preset loaded. Ready to spin.');
    setProgress(0, 'Ready to spin');
  });

  bulkBtn.addEventListener('click', () => {
    if (spinning) return;
    const box = document.createElement('div');
    box.style.marginTop = '10px';
    box.style.padding = '10px';
    box.style.border = '1px solid var(--border-outer,#e5e7eb)';
    box.style.borderRadius = '10px';
    box.style.background = 'var(--bg,#fafafa)';
    const lbl = document.createElement('div');
    lbl.className = 'stw-label';
    lbl.textContent = 'Paste one entry per line (or comma-separated)';
    const ta = document.createElement('textarea');
    ta.className = 'stw-input';
    ta.rows = 5;
    ta.placeholder = 'Alice\nBob\nCharlie';
    const row = document.createElement('div');
    row.className = 'stw-row';
    row.style.marginTop = '8px';
    const apply = document.createElement('button'); apply.type = 'button'; apply.className = 'stw-btn primary small'; apply.textContent = 'Add entries';
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'stw-btn small'; cancel.textContent = 'Cancel';
    row.appendChild(apply); row.appendChild(cancel);
    box.appendChild(lbl); box.appendChild(ta); box.appendChild(row);
    listCard.insertBefore(box, listEl);
    ta.focus();
    cancel.addEventListener('click', () => box.remove());
    apply.addEventListener('click', () => {
      const parts = ta.value.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
      if (!parts.length) { ta.focus(); return; }
      for (const p of parts) entries.push({ id: uid(), label: p.slice(0, 60), weight: 1, color: null, enabled: true });
      persist();
      renderList();
      drawWheel();
      box.remove();
    });
  });

  shuffleBtn.addEventListener('click', () => {
    if (spinning) return;
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRandom() * (i + 1));
      const tmp = entries[i]; entries[i] = entries[j]; entries[j] = tmp;
    }
    persist();
    renderList();
    drawWheel();
  });

  sortBtn.addEventListener('click', () => {
    if (spinning) return;
    entries.sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));
    persist();
    renderList();
    drawWheel();
  });

  resetBtn.addEventListener('click', () => {
    if (spinning) return;
    entries = defaultEntries();
    history = [];
    rotation = 0;
    removeWinner = false;
    removeCb.checked = false;
    persist();
    renderList();
    renderHistory();
    drawWheel();
    announce('Add entries and press SPIN');
    setProgress(0, 'Ready to spin');
  });

  removeCb.addEventListener('change', () => { removeWinner = !!removeCb.checked; persist(); });
  soundCb.addEventListener('change', () => { soundOn = !!soundCb.checked; persist(); });

  exportBtn.addEventListener('click', () => {
    const header = ['label', 'weight', 'enabled', 'color'];
    const rows = entries.map(e => [e.label, String(e.weight || 1), e.enabled ? 'yes' : 'no', e.color || ''].map(escapeCsvCell).join(','));
    const csv = header.join(',') + '\n' + rows.join('\n') + '\n';
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'spin-the-wheel-entries.csv');
  });

  copyBtn.addEventListener('click', async () => {
    const text = resultValue.textContent || '';
    if (!text || text === 'Add entries and press SPIN') return;
    try {
      await navigator.clipboard.writeText(text);
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = old; }, 1200);
    } catch {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy result'; }, 1200); } catch {}
      ta.remove();
    }
  });

  // ---- init ----
  renderList();
  renderHistory();
  drawWheel();
  setProgress(0, 'Ready to spin');
  window.addEventListener('resize', () => {
    // confetti canvas is sized on launch; wheel canvas is fixed resolution
  });
}
