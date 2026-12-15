/*
 * Free Online Teleprompter — 100% client-side.
 * Paste or type your script, then read it on a smooth auto-scrolling screen.
 * Controls: play/pause, speed, font size, line height, width, mirror/flip,
 * fullscreen, countdown, live progress %, reset, local save, copy/export.
 * No uploads, no sign-up, no ads, no eval, no innerHTML with untrusted input.
 */

const STORAGE_KEY = 'toolsmaya-free-online-teleprompter';

const SAMPLE_SCRIPT = `Welcome to your free online teleprompter.

Paste your script here, set your reading speed, and press Play.

Tips for a natural delivery:
• Look slightly above the lens, not directly at it.
• Keep your scroll speed a little slower than you think you need.
• Use short paragraphs and blank lines as breathing points.
• Practice once, then record.

This teleprompter runs 100% in your browser. Your script never leaves your device.`;

const SPEEDS = [
  { label: 'Very slow', pxPerSec: 18 },
  { label: 'Slow', pxPerSec: 28 },
  { label: 'Medium', pxPerSec: 42 },
  { label: 'Fast', pxPerSec: 62 },
  { label: 'Very fast', pxPerSec: 86 }
];

function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

function fmtTime(totalSec) {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

export function mount(container) {
  container.textContent = '';

  const saved = loadState() || {};
  const state = {
    text: typeof saved.text === 'string' && saved.text.trim() ? saved.text : SAMPLE_SCRIPT,
    speedIndex: Number.isFinite(saved.speedIndex) ? clamp(saved.speedIndex, 0, SPEEDS.length - 1) : 2,
    fontSize: Number.isFinite(saved.fontSize) ? clamp(saved.fontSize, 20, 96) : 42,
    lineHeight: Number.isFinite(saved.lineHeight) ? clamp(saved.lineHeight, 1.1, 2.2) : 1.5,
    widthPct: Number.isFinite(saved.widthPct) ? clamp(saved.widthPct, 40, 100) : 80,
    mirrorH: !!saved.mirrorH,
    mirrorV: !!saved.mirrorV,
    countdown: [0, 3, 5, 10].includes(saved.countdown) ? saved.countdown : 3,
    playing: false,
    countdownLeft: 0
  };

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--text,#111827);';

  // ---------- Intro ----------
  const intro = document.createElement('div');
  intro.style.cssText = 'background:var(--surface,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;padding:16px;';
  const introTitle = document.createElement('div');
  introTitle.style.cssText = 'font-size:1.1rem;font-weight:700;margin-bottom:6px;';
  introTitle.textContent = 'Free Online Teleprompter';
  const introDesc = document.createElement('div');
  introDesc.style.cssText = 'font-size:0.88rem;color:var(--muted,#6b7280);line-height:1.6;';
  introDesc.textContent = 'Write or paste your script, set your speed, and read naturally on screen. Mirror/flip for beam-splitter setups, go fullscreen for recording, and keep everything private — 100% in your browser.';
  intro.appendChild(introTitle);
  intro.appendChild(introDesc);
  root.appendChild(intro);

  // ---------- Layout ----------
  const layout = document.createElement('div');
  layout.style.cssText = 'display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:14px;align-items:start;';

  // Left: editor + controls
  const left = document.createElement('div');
  left.style.cssText = 'display:flex;flex-direction:column;gap:14px;min-width:0;';

  const editorCard = document.createElement('div');
  editorCard.style.cssText = 'background:var(--surface,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;padding:14px;min-width:0;';
  const editorLabel = document.createElement('label');
  editorLabel.style.cssText = 'display:block;font-size:0.92rem;font-weight:700;margin-bottom:8px;color:var(--text,#111827);';
  editorLabel.textContent = 'Your script';
  editorLabel.htmlFor = 'tp-script';
  const scriptArea = document.createElement('textarea');
  scriptArea.id = 'tp-script';
  scriptArea.value = state.text;
  scriptArea.placeholder = 'Paste your script here...';
  scriptArea.style.cssText = 'width:100%;min-height:220px;resize:vertical;padding:12px;border:1px solid var(--border-outer,#d1d5db);border-radius:10px;background:var(--bg,#fff);color:var(--text,#111827);font-size:0.92rem;line-height:1.6;box-sizing:border-box;';
  const editorMeta = document.createElement('div');
  editorMeta.style.cssText = 'display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:0.78rem;color:var(--muted,#6b7280);';
  const wordCount = document.createElement('span');
  const charCount = document.createElement('span');
  editorMeta.appendChild(wordCount);
  editorMeta.appendChild(charCount);
  editorCard.appendChild(editorLabel);
  editorCard.appendChild(scriptArea);
  editorCard.appendChild(editorMeta);
  left.appendChild(editorCard);

  // Controls
  const controlsCard = document.createElement('div');
  controlsCard.style.cssText = 'background:var(--surface,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;padding:14px;min-width:0;';
  const controlsTitle = document.createElement('div');
  controlsTitle.style.cssText = 'font-size:0.95rem;font-weight:700;margin-bottom:10px;';
  controlsTitle.textContent = 'Controls';
  controlsCard.appendChild(controlsTitle);

  const controlsGrid = document.createElement('div');
  controlsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  function makeSelect(labelText, id) {
    const wrap = document.createElement('div');
    const lab = document.createElement('label');
    lab.textContent = labelText;
    lab.htmlFor = id;
    lab.style.cssText = 'display:block;font-size:0.78rem;color:var(--muted,#6b7280);margin-bottom:5px;';
    const sel = document.createElement('select');
    sel.id = id;
    sel.style.cssText = 'width:100%;padding:9px 10px;border:1px solid var(--border-outer,#d1d5db);border-radius:8px;background:var(--bg,#fff);color:var(--text,#111827);font-size:0.88rem;box-sizing:border-box;';
    wrap.appendChild(lab);
    wrap.appendChild(sel);
    controlsGrid.appendChild(wrap);
    return sel;
  }

  function makeRange(labelText, id, min, max, step, value) {
    const wrap = document.createElement('div');
    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;gap:8px;font-size:0.78rem;color:var(--muted,#6b7280);margin-bottom:5px;';
    const lab = document.createElement('label');
    lab.textContent = labelText;
    lab.htmlFor = id;
    const val = document.createElement('span');
    val.style.cssText = 'font-weight:600;color:var(--text,#111827);';
    top.appendChild(lab);
    top.appendChild(val);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.id = id;
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(value);
    inp.style.cssText = 'width:100%;';
    wrap.appendChild(top);
    wrap.appendChild(inp);
    controlsGrid.appendChild(wrap);
    return { inp, val };
  }

  const speedSel = makeSelect('Scroll speed', 'tp-speed');
  SPEEDS.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = s.label + ' (' + s.pxPerSec + ' px/s)';
    if (i === state.speedIndex) opt.selected = true;
    speedSel.appendChild(opt);
  });

  const countdownSel = makeSelect('Countdown before start', 'tp-countdown');
  [0, 3, 5, 10].forEach(sec => {
    const opt = document.createElement('option');
    opt.value = String(sec);
    opt.textContent = sec === 0 ? 'Off' : sec + ' seconds';
    if (sec === state.countdown) opt.selected = true;
    countdownSel.appendChild(opt);
  });

  const fontRange = makeRange('Font size', 'tp-font', 20, 96, 1, state.fontSize);
  const lineRange = makeRange('Line height', 'tp-line', 1.1, 2.2, 0.05, state.lineHeight);
  const widthRange = makeRange('Reading width', 'tp-width', 40, 100, 1, state.widthPct);

  controlsCard.appendChild(controlsGrid);

  // Toggle buttons
  const toggles = document.createElement('div');
  toggles.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;';

  function makeToggle(label, active) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.style.cssText = 'padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer,#d1d5db);background:' + (active ? 'var(--accent,#2563eb)' : 'var(--bg,#fff)') + ';color:' + (active ? '#fff' : 'var(--text,#111827)') + ';font-size:0.82rem;font-weight:600;cursor:pointer;';
    return btn;
  }
  const mirrorHBtn = makeToggle('Mirror horizontal', state.mirrorH);
  const mirrorVBtn = makeToggle('Mirror vertical', state.mirrorV);
  toggles.appendChild(mirrorHBtn);
  toggles.appendChild(mirrorVBtn);
  controlsCard.appendChild(toggles);
  left.appendChild(controlsCard);

  // Action buttons
  const actionsCard = document.createElement('div');
  actionsCard.style.cssText = 'background:var(--surface,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;padding:14px;min-width:0;';
  const actionsTitle = document.createElement('div');
  actionsTitle.style.cssText = 'font-size:0.95rem;font-weight:700;margin-bottom:10px;';
  actionsTitle.textContent = 'Actions';
  actionsCard.appendChild(actionsTitle);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';

  function makeBtn(label, primary) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'padding:10px 14px;border-radius:8px;border:1px solid ' + (primary ? 'var(--accent,#2563eb)' : 'var(--border-outer,#d1d5db)') + ';background:' + (primary ? 'var(--accent,#2563eb)' : 'var(--bg,#fff)') + ';color:' + (primary ? '#fff' : 'var(--text,#111827)') + ';font-size:0.86rem;font-weight:700;cursor:pointer;';
    return b;
  }

  const playBtn = makeBtn('Play', true);
  const resetBtn = makeBtn('Reset to top', false);
  const fullscreenBtn = makeBtn('Fullscreen', false);
  const copyBtn = makeBtn('Copy script', false);
  const exportBtn = makeBtn('Export .txt', false);
  const saveBtn = makeBtn('Save locally', false);
  const clearBtn = makeBtn('Clear', false);
  [playBtn, resetBtn, fullscreenBtn, copyBtn, exportBtn, saveBtn, clearBtn].forEach(b => btnRow.appendChild(b));
  actionsCard.appendChild(btnRow);

  const statusLine = document.createElement('div');
  statusLine.style.cssText = 'margin-top:10px;font-size:0.8rem;color:var(--muted,#6b7280);min-height:1.2em;';
  statusLine.textContent = 'Ready. Paste your script and press Play.';
  actionsCard.appendChild(statusLine);
  left.appendChild(actionsCard);

  layout.appendChild(left);

  // Right: teleprompter display
  const right = document.createElement('div');
  right.style.cssText = 'min-width:0;display:flex;flex-direction:column;gap:10px;';

  const displayCard = document.createElement('div');
  displayCard.style.cssText = 'background:#0b1020;border:1px solid #1f2937;border-radius:14px;padding:12px;min-width:0;';

  const displayTop = document.createElement('div');
  displayTop.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;';
  const displayTitle = document.createElement('div');
  displayTitle.style.cssText = 'color:#e5e7eb;font-size:0.88rem;font-weight:700;';
  displayTitle.textContent = 'Teleprompter screen';
  const liveBadge = document.createElement('div');
  liveBadge.style.cssText = 'font-size:0.75rem;color:#93c5fd;background:#111827;border:1px solid #334155;padding:4px 8px;border-radius:999px;';
  liveBadge.textContent = 'Stopped';
  displayTop.appendChild(displayTitle);
  displayTop.appendChild(liveBadge);
  displayCard.appendChild(displayTop);

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-bottom:10px;';
  const progressMeta = document.createElement('div');
  progressMeta.style.cssText = 'display:flex;justify-content:space-between;gap:10px;font-size:0.75rem;color:#cbd5e1;margin-bottom:6px;flex-wrap:wrap;';
  const progressPct = document.createElement('span');
  progressPct.textContent = 'Progress: 0%';
  const progressTime = document.createElement('span');
  progressTime.textContent = 'Elapsed 0:00 / Remaining 0:00';
  progressMeta.appendChild(progressPct);
  progressMeta.appendChild(progressTime);
  const progressTrack = document.createElement('div');
  progressTrack.style.cssText = 'width:100%;height:8px;background:#1f2937;border-radius:999px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:linear-gradient(90deg,#3b82f6,#22c55e);border-radius:999px;transition:width 0.15s linear;';
  progressTrack.appendChild(progressFill);
  progressWrap.appendChild(progressMeta);
  progressWrap.appendChild(progressTrack);
  displayCard.appendChild(progressWrap);

  const viewport = document.createElement('div');
  viewport.style.cssText = 'position:relative;height:420px;overflow:auto;border-radius:10px;background:#050814;border:1px solid #243047;scroll-behavior:auto;';
  viewport.setAttribute('tabindex', '0');
  viewport.setAttribute('aria-label', 'Teleprompter scrolling area');

  const centerGuide = document.createElement('div');
  centerGuide.style.cssText = 'position:sticky;top:50%;left:0;right:0;height:0;border-top:1px dashed rgba(147,197,253,0.35);z-index:2;pointer-events:none;';

  const contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'min-height:100%;padding:120px 0 260px;display:flex;justify-content:center;';

  const scriptText = document.createElement('div');
  scriptText.style.cssText = 'color:#f8fafc;white-space:pre-wrap;word-break:break-word;max-width:80%;padding:0 18px;';
  scriptText.textContent = state.text;
  contentWrap.appendChild(scriptText);

  // countdown overlay
  const overlay = document.createElement('div');
  overlay.style.cssText = 'display:none;position:absolute;inset:0;align-items:center;justify-content:center;background:rgba(2,6,23,0.55);color:#fff;font-size:64px;font-weight:800;z-index:5;';
  overlay.textContent = '3';

  viewport.appendChild(centerGuide);
  viewport.appendChild(contentWrap);
  viewport.appendChild(overlay);
  displayCard.appendChild(viewport);

  const hint = document.createElement('div');
  hint.style.cssText = 'margin-top:10px;font-size:0.75rem;color:#94a3b8;line-height:1.5;';
  hint.textContent = 'Tip: Use Fullscreen for recording. Mirror modes help when using a beam-splitter glass. Your script is saved only on this device when you click “Save locally”.';
  displayCard.appendChild(hint);
  right.appendChild(displayCard);

  layout.appendChild(right);
  root.appendChild(layout);

  // Mobile stacking
  const style = document.createElement('style');
  style.textContent = '@media (max-width: 900px){ .tm-tp-layout{grid-template-columns:1fr !important;} }';
  root.appendChild(style);
  layout.className = 'tm-tp-layout';

  container.appendChild(root);

  // ---------- Logic ----------
  let rafId = 0;
  let lastTs = 0;
  let countdownTimer = 0;
  let statusTimer = 0;

  function persist() {
    saveState({
      text: state.text,
      speedIndex: state.speedIndex,
      fontSize: state.fontSize,
      lineHeight: state.lineHeight,
      widthPct: state.widthPct,
      mirrorH: state.mirrorH,
      mirrorV: state.mirrorV,
      countdown: state.countdown
    });
  }

  function updateCounts() {
    const text = scriptArea.value || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    wordCount.textContent = words + ' words';
    charCount.textContent = chars + ' characters';
  }

  function getScrollMax() {
    return Math.max(0, viewport.scrollHeight - viewport.clientHeight);
  }

  function getProgress() {
    const max = getScrollMax();
    if (max <= 0) return 1;
    return clamp(viewport.scrollTop / max, 0, 1);
  }

  function updateProgressUI() {
    const pct = Math.round(getProgress() * 100);
    progressPct.textContent = 'Progress: ' + pct + '%';
    progressFill.style.width = pct + '%';
    const total = getEstimatedTotalSeconds();
    const elapsed = total * (pct / 100);
    const remaining = Math.max(0, total - elapsed);
    progressTime.textContent = 'Elapsed ' + fmtTime(elapsed) + ' / Remaining ' + fmtTime(remaining);
  }

  function getEstimatedTotalSeconds() {
    const max = getScrollMax();
    const speed = SPEEDS[state.speedIndex].pxPerSec;
    return speed > 0 ? (max / speed) : 0;
  }

  function applyVisuals() {
    scriptText.style.fontSize = state.fontSize + 'px';
    scriptText.style.lineHeight = String(state.lineHeight);
    scriptText.style.maxWidth = state.widthPct + '%';
    const sx = state.mirrorH ? -1 : 1;
    const sy = state.mirrorV ? -1 : 1;
    scriptText.style.transform = 'scale(' + sx + ',' + sy + ')';
    scriptText.style.transformOrigin = 'center top';
    fontRange.val.textContent = state.fontSize + 'px';
    lineRange.val.textContent = state.lineHeight.toFixed(2);
    widthRange.val.textContent = state.widthPct + '%';
    mirrorHBtn.style.background = state.mirrorH ? 'var(--accent,#2563eb)' : 'var(--bg,#fff)';
    mirrorHBtn.style.color = state.mirrorH ? '#fff' : 'var(--text,#111827)';
    mirrorVBtn.style.background = state.mirrorV ? 'var(--accent,#2563eb)' : 'var(--bg,#fff)';
    mirrorVBtn.style.color = state.mirrorV ? '#fff' : 'var(--text,#111827)';
    updateProgressUI();
  }

  function syncTextFromEditor() {
    state.text = scriptArea.value;
    scriptText.textContent = state.text;
    // if content shrank, keep scroll in range
    viewport.scrollTop = clamp(viewport.scrollTop, 0, getScrollMax());
    updateCounts();
    updateProgressUI();
    persist();
  }

  function setStatus(msg) {
    statusLine.textContent = msg;
  }

  function setPlayingUI(isPlaying) {
    playBtn.textContent = isPlaying ? 'Pause' : 'Play';
    playBtn.style.background = isPlaying ? '#dc2626' : 'var(--accent,#2563eb)';
    playBtn.style.borderColor = isPlaying ? '#dc2626' : 'var(--accent,#2563eb)';
    liveBadge.textContent = isPlaying ? 'Playing' : 'Stopped';
    liveBadge.style.color = isPlaying ? '#86efac' : '#93c5fd';
    liveBadge.style.borderColor = isPlaying ? '#166534' : '#334155';
  }

  function stopScrolling(endMessage) {
    state.playing = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (countdownTimer) { window.clearInterval(countdownTimer); countdownTimer = 0; }
    overlay.style.display = 'none';
    setPlayingUI(false);
    if (endMessage) setStatus(endMessage);
  }

  function finishPlayback() {
    stopScrolling('Finished. You reached the end of the script.');
    updateProgressUI();
  }

  function step(ts) {
    if (!state.playing) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); // cap delta to avoid jumps
    lastTs = ts;
    const speed = SPEEDS[state.speedIndex].pxPerSec;
    viewport.scrollTop = clamp(viewport.scrollTop + (speed * dt), 0, getScrollMax());
    updateProgressUI();
    if (viewport.scrollTop >= getScrollMax() - 1) {
      viewport.scrollTop = getScrollMax();
      updateProgressUI();
      finishPlayback();
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  function startScrolling() {
    if (state.playing) return;
    if (getScrollMax() <= 0) {
      setStatus('Nothing to scroll yet. Add a longer script or increase font size.');
      return;
    }
    if (viewport.scrollTop >= getScrollMax() - 1) {
      viewport.scrollTop = 0;
    }
    const begin = () => {
      state.playing = true;
      lastTs = 0;
      setPlayingUI(true);
      setStatus('Playing at ' + SPEEDS[state.speedIndex].label.toLowerCase() + ' speed.');
      rafId = requestAnimationFrame(step);
    };

    const cd = state.countdown;
    if (cd > 0) {
      state.countdownLeft = cd;
      overlay.textContent = String(state.countdownLeft);
      overlay.style.display = 'flex';
      setStatus('Starting in ' + state.countdownLeft + '...');
      if (countdownTimer) window.clearInterval(countdownTimer);
      countdownTimer = window.setInterval(() => {
        state.countdownLeft -= 1;
        if (state.countdownLeft <= 0) {
          window.clearInterval(countdownTimer);
          countdownTimer = 0;
          overlay.style.display = 'none';
          begin();
        } else {
          overlay.textContent = String(state.countdownLeft);
          setStatus('Starting in ' + state.countdownLeft + '...');
        }
      }, 1000);
    } else {
      begin();
    }
  }

  function togglePlay() {
    if (state.playing || countdownTimer) {
      stopScrolling('Paused at ' + Math.round(getProgress() * 100) + '%.');
    } else {
      startScrolling();
    }
  }

  function resetToTop() {
    stopScrolling('Reset to top. Ready to play.');
    viewport.scrollTop = 0;
    updateProgressUI();
  }

  function updateToggleLabels() {
    mirrorHBtn.textContent = state.mirrorH ? 'Mirror horizontal: ON' : 'Mirror horizontal';
    mirrorVBtn.textContent = state.mirrorV ? 'Mirror vertical: ON' : 'Mirror vertical';
  }

  // ---------- Events ----------
  scriptArea.addEventListener('input', () => {
    syncTextFromEditor();
    if (!state.playing && !countdownTimer) setStatus('Script updated. Ready.');
  });

  speedSel.addEventListener('change', () => {
    state.speedIndex = clamp(Number(speedSel.value) || 0, 0, SPEEDS.length - 1);
    persist();
    updateProgressUI();
    if (state.playing) setStatus('Speed changed to ' + SPEEDS[state.speedIndex].label.toLowerCase() + '.');
  });

  countdownSel.addEventListener('change', () => {
    state.countdown = Number(countdownSel.value) || 0;
    persist();
    setStatus('Countdown set to ' + (state.countdown === 0 ? 'off' : state.countdown + ' seconds') + '.');
  });

  fontRange.inp.addEventListener('input', () => {
    state.fontSize = clamp(Number(fontRange.inp.value) || 42, 20, 96);
    applyVisuals();
    persist();
  });
  lineRange.inp.addEventListener('input', () => {
    state.lineHeight = clamp(Number(lineRange.inp.value) || 1.5, 1.1, 2.2);
    applyVisuals();
    persist();
  });
  widthRange.inp.addEventListener('input', () => {
    state.widthPct = clamp(Number(widthRange.inp.value) || 80, 40, 100);
    applyVisuals();
    persist();
  });

  mirrorHBtn.addEventListener('click', () => {
    state.mirrorH = !state.mirrorH;
    updateToggleLabels();
    applyVisuals();
    persist();
  });
  mirrorVBtn.addEventListener('click', () => {
    state.mirrorV = !state.mirrorV;
    updateToggleLabels();
    applyVisuals();
    persist();
  });

  playBtn.addEventListener('click', togglePlay);
  resetBtn.addEventListener('click', resetToTop);

  fullscreenBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setStatus('Exited fullscreen.');
      } else if (viewport.requestFullscreen) {
        await viewport.requestFullscreen();
        setStatus('Fullscreen on. Press Esc or Fullscreen to exit.');
      } else {
        setStatus('Fullscreen is not supported on this browser.');
      }
    } catch (e) {
      setStatus('Could not toggle fullscreen on this device.');
    }
  });

  copyBtn.addEventListener('click', async () => {
    const text = scriptArea.value || '';
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Script copied to clipboard.');
    } catch (e) {
      // Fallback
      scriptArea.focus();
      scriptArea.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      window.getSelection && window.getSelection().removeAllRanges && window.getSelection().removeAllRanges();
      setStatus(ok ? 'Script copied to clipboard.' : 'Copy failed. Please copy manually.');
    }
  });

  exportBtn.addEventListener('click', () => {
    const blob = new Blob([scriptArea.value || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'teleprompter-script.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus('Script exported as teleprompter-script.txt.');
  });

  saveBtn.addEventListener('click', () => {
    syncTextFromEditor();
    persist();
    setStatus('Saved locally on this device.');
  });

  clearBtn.addEventListener('click', () => {
    stopScrolling('Cleared. Ready for a new script.');
    scriptArea.value = '';
    syncTextFromEditor();
    viewport.scrollTop = 0;
    updateProgressUI();
  });

  viewport.addEventListener('scroll', () => {
    updateProgressUI();
  });

  // Keep progress accurate on resize
  window.addEventListener('resize', updateProgressUI);

  // Space key toggles play/pause when focus is inside viewport (not typing in textarea)
  viewport.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      togglePlay();
    }
  });

  // Initial render
  updateToggleLabels();
  updateCounts();
  applyVisuals();
  syncTextFromEditor();
  updateProgressUI();
  setPlayingUI(false);
}
