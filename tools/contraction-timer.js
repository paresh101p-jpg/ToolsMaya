/*
 * Contraction Timer — 100% client-side.
 * Time contractions (start/stop), auto-calculate duration and frequency,
 * show a session log saved in localStorage, and give 5-1-1 hospital guidance.
 * No uploads, no sign-up, no ads, no dynamic code execution, no innerHTML.
 * General information only — not medical advice.
 */

const STORAGE_KEY = 'toolsmaya_contraction_timer_v1';

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const buttonStyle = 'padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const primaryButtonStyle = buttonStyle + 'background:var(--accent,#6366f1);color:#fff;border-color:var(--accent,#6366f1);';
const dangerButtonStyle = buttonStyle + 'background:#ef4444;color:#fff;border-color:#ef4444;';
const sectionStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const labelStyle = 'font-size:0.85rem;display:block;margin-bottom:6px;color:var(--text);';
const hintStyle = 'font-size:0.8rem;opacity:0.7;color:var(--muted);';

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${pad(m)}:${pad(s)}`;
}

function formatClock(date) {
  try {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return date.toISOString().slice(11, 19);
  }
}

function formatDateTime(date) {
  try {
    return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return date.toISOString();
  }
}

function uid() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { contractions: [], activeStart: null };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.contractions)) return { contractions: [], activeStart: null };
    return {
      contractions: parsed.contractions.filter(c => c && typeof c.start === 'number' && typeof c.end === 'number'),
      activeStart: typeof parsed.activeStart === 'number' ? parsed.activeStart : null,
    };
  } catch {
    return { contractions: [], activeStart: null };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors (private mode/quota)
  }
}

function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function computeStats(contractions) {
  const sorted = [...contractions].sort((a, b) => a.start - b.start);
  const durations = sorted.map(c => Math.max(0, c.end - c.start));
  const frequencies = [];
  for (let i = 1; i < sorted.length; i++) {
    frequencies.push(Math.max(0, sorted[i].start - sorted[i - 1].start));
  }
  const last = sorted[sorted.length - 1] || null;
  const lastHour = sorted.filter(c => c.start >= Date.now() - 60 * 60 * 1000);
  const recent = sorted.slice(-3);
  const recentDurations = recent.map(c => Math.max(0, c.end - c.start));
  const recentFreqs = [];
  for (let i = 1; i < recent.length; i++) {
    recentFreqs.push(Math.max(0, recent[i].start - recent[i - 1].start));
  }
  return {
    sorted,
    count: sorted.length,
    avgDuration: avg(durations),
    avgFrequency: avg(frequencies),
    lastDuration: last ? Math.max(0, last.end - last.start) : 0,
    lastFrequency: frequencies.length ? frequencies[frequencies.length - 1] : 0,
    lastHourCount: lastHour.length,
    recentAvgDuration: avg(recentDurations),
    recentAvgFrequency: avg(recentFreqs),
  };
}

function getGuidance(stats) {
  // 5-1-1 rule: contractions ~5 min apart, lasting ~1 min, for ~1 hour.
  const freqMin = stats.recentAvgFrequency / 60000;
  const durSec = stats.recentAvgDuration / 1000;
  const hasEnough = stats.count >= 3;
  if (!hasEnough) {
    return {
      level: 'info',
      title: 'Keep timing',
      message: 'Record at least 3 contractions to see a pattern. Tap "Start Contraction" when one begins and "Stop" when it ends.',
    };
  }
  if (freqMin > 0 && freqMin <= 5 && durSec >= 60 && stats.lastHourCount >= 6) {
    return {
      level: 'alert',
      title: 'Pattern matches 5-1-1',
      message: 'Your recent contractions average about 5 minutes apart and about 1 minute long over the last hour. This can be a sign of active labor. Contact your doctor or midwife or go to your hospital/birthing center as advised.',
    };
  }
  if (freqMin > 0 && freqMin <= 7 && durSec >= 45) {
    return {
      level: 'warn',
      title: 'Getting closer',
      message: 'Contractions are becoming more regular. Keep timing, rest, hydrate, and follow your provider\'s guidance. Call your provider if pain increases, water breaks, or you notice reduced baby movement or bleeding.',
    };
  }
  return {
    level: 'ok',
    title: 'Early / irregular pattern',
    message: 'Contractions do not yet match the typical 5-1-1 pattern. Keep timing and watch for changes. Contact your provider anytime you are worried or have warning signs.',
  };
}

export function mount(container) {
  container.textContent = '';

  let state = loadState();
  let tickTimer = null;

  const root = document.createElement('div');

  // Header / timer section
  const timerSection = document.createElement('div');
  timerSection.style.cssText = sectionStyle;

  const titleRow = document.createElement('div');
  titleRow.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:12px;';

  const titleWrap = document.createElement('div');
  const h = document.createElement('div');
  h.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);';
  h.textContent = 'Contraction Timer';
  const sub = document.createElement('div');
  sub.style.cssText = hintStyle + 'margin-top:4px;';
  sub.textContent = 'Tap start when a contraction begins and stop when it ends. Everything stays on your device.';
  titleWrap.appendChild(h);
  titleWrap.appendChild(sub);

  const liveBadge = document.createElement('div');
  liveBadge.style.cssText = 'font-size:0.75rem;padding:6px 10px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--muted);white-space:nowrap;';
  liveBadge.textContent = 'Ready';

  titleRow.appendChild(titleWrap);
  titleRow.appendChild(liveBadge);
  timerSection.appendChild(titleRow);

  const timerDisplay = document.createElement('div');
  timerDisplay.style.cssText = 'font-size:2.6rem;font-weight:800;letter-spacing:1px;color:var(--text);text-align:center;margin:10px 0 4px;';
  timerDisplay.textContent = '00:00';

  const timerHint = document.createElement('div');
  timerHint.style.cssText = hintStyle + 'text-align:center;margin-bottom:14px;';
  timerHint.textContent = 'Current contraction duration';

  timerSection.appendChild(timerDisplay);
  timerSection.appendChild(timerHint);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center;';

  const startStopBtn = document.createElement('button');
  startStopBtn.type = 'button';
  startStopBtn.style.cssText = primaryButtonStyle + 'min-width:180px;font-size:1rem;padding:14px 18px;';
  startStopBtn.textContent = 'Start Contraction';

  const undoBtn = document.createElement('button');
  undoBtn.type = 'button';
  undoBtn.style.cssText = buttonStyle;
  undoBtn.textContent = 'Undo Last';

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.style.cssText = dangerButtonStyle;
  clearBtn.textContent = 'Clear All';

  btnRow.appendChild(startStopBtn);
  btnRow.appendChild(undoBtn);
  btnRow.appendChild(clearBtn);
  timerSection.appendChild(btnRow);

  const noteWrap = document.createElement('div');
  noteWrap.style.cssText = 'margin-top:14px;';
  const noteLabel = document.createElement('label');
  noteLabel.style.cssText = labelStyle;
  noteLabel.textContent = 'Optional note for next contraction (e.g., strong, water broke, back pain)';
  noteLabel.htmlFor = 'ct-note';
  const noteInput = document.createElement('input');
  noteInput.id = 'ct-note';
  noteInput.type = 'text';
  noteInput.placeholder = 'Add a note (optional)';
  noteInput.style.cssText = inputStyle;
  noteWrap.appendChild(noteLabel);
  noteWrap.appendChild(noteInput);
  timerSection.appendChild(noteWrap);

  // Stats section
  const statsSection = document.createElement('div');
  statsSection.style.cssText = sectionStyle;
  const statsTitle = document.createElement('div');
  statsTitle.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  statsTitle.textContent = 'Summary';
  statsSection.appendChild(statsTitle);

  const statsGrid = document.createElement('div');
  statsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';
  statsSection.appendChild(statsGrid);

  function makeStatCard(label) {
    const card = document.createElement('div');
    card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-bottom:4px;';
    l.textContent = label;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.2rem;font-weight:700;color:var(--text);';
    v.textContent = '—';
    card.appendChild(l);
    card.appendChild(v);
    return { card, v };
  }

  const sCount = makeStatCard('Contractions');
  const sAvgDur = makeStatCard('Avg duration');
  const sAvgFreq = makeStatCard('Avg frequency');
  const sLastDur = makeStatCard('Last duration');
  const sLastFreq = makeStatCard('Last frequency');
  const sLastHour = makeStatCard('Last 1 hour');
  [sCount, sAvgDur, sAvgFreq, sLastDur, sLastFreq, sLastHour].forEach(s => statsGrid.appendChild(s.card));

  // Guidance section
  const guidanceSection = document.createElement('div');
  guidanceSection.style.cssText = sectionStyle;
  const guidanceTitle = document.createElement('div');
  guidanceTitle.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  guidanceTitle.textContent = '5-1-1 Guidance';
  const guidanceBox = document.createElement('div');
  guidanceBox.style.cssText = 'border-radius:10px;padding:12px;border:1px solid var(--border-outer);background:var(--bg);';
  const guidanceHead = document.createElement('div');
  guidanceHead.style.cssText = 'font-weight:700;margin-bottom:6px;color:var(--text);';
  const guidanceMsg = document.createElement('div');
  guidanceMsg.style.cssText = 'font-size:0.88rem;color:var(--muted);line-height:1.6;';
  guidanceBox.appendChild(guidanceHead);
  guidanceBox.appendChild(guidanceMsg);
  const guidanceDisclaimer = document.createElement('div');
  guidanceDisclaimer.style.cssText = hintStyle + 'margin-top:10px;';
  guidanceDisclaimer.textContent = 'This is general information, not medical advice. Always follow your doctor/midwife\'s instructions. Call emergency services if you have heavy bleeding, severe pain, fever, water breaks with green/brown fluid, or reduced baby movement.';
  guidanceSection.appendChild(guidanceTitle);
  guidanceSection.appendChild(guidanceBox);
  guidanceSection.appendChild(guidanceDisclaimer);

  // History section
  const historySection = document.createElement('div');
  historySection.style.cssText = sectionStyle;
  const historyTop = document.createElement('div');
  historyTop.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;';
  const historyTitle = document.createElement('div');
  historyTitle.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);';
  historyTitle.textContent = 'Contraction history';
  const exportBtn = document.createElement('button');
  exportBtn.type = 'button';
  exportBtn.style.cssText = buttonStyle;
  exportBtn.textContent = 'Copy Summary';
  historyTop.appendChild(historyTitle);
  historyTop.appendChild(exportBtn);
  historySection.appendChild(historyTop);

  const historyList = document.createElement('div');
  historyList.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
  historySection.appendChild(historyList);

  const copyStatus = document.createElement('div');
  copyStatus.style.cssText = hintStyle + 'margin-top:8px;min-height:1.2em;';
  historySection.appendChild(copyStatus);

  root.appendChild(timerSection);
  root.appendChild(statsSection);
  root.appendChild(guidanceSection);
  root.appendChild(historySection);
  container.appendChild(root);

  function setGuidance(level, title, message) {
    guidanceHead.textContent = title;
    guidanceMsg.textContent = message;
    if (level === 'alert') {
      guidanceBox.style.borderColor = '#ef4444';
      guidanceBox.style.background = 'rgba(239,68,68,0.08)';
      guidanceHead.style.color = '#ef4444';
    } else if (level === 'warn') {
      guidanceBox.style.borderColor = '#f59e0b';
      guidanceBox.style.background = 'rgba(245,158,11,0.08)';
      guidanceHead.style.color = '#b45309';
    } else if (level === 'ok') {
      guidanceBox.style.borderColor = '#10b981';
      guidanceBox.style.background = 'rgba(16,185,129,0.08)';
      guidanceHead.style.color = '#047857';
    } else {
      guidanceBox.style.borderColor = 'var(--border-outer)';
      guidanceBox.style.background = 'var(--bg)';
      guidanceHead.style.color = 'var(--text)';
    }
  }

  function render() {
    const running = typeof state.activeStart === 'number';
    const now = Date.now();
    timerDisplay.textContent = running ? formatDuration(now - state.activeStart) : '00:00';
    startStopBtn.textContent = running ? 'Stop Contraction' : 'Start Contraction';
    startStopBtn.style.cssText = (running ? dangerButtonStyle : primaryButtonStyle) + 'min-width:180px;font-size:1rem;padding:14px 18px;';
    liveBadge.textContent = running ? `Timing since ${formatClock(new Date(state.activeStart))}` : 'Ready';
    liveBadge.style.borderColor = running ? '#ef4444' : 'var(--border-outer)';
    liveBadge.style.color = running ? '#ef4444' : 'var(--muted)';

    const stats = computeStats(state.contractions);
    sCount.v.textContent = String(stats.count);
    sAvgDur.v.textContent = stats.count ? formatDuration(stats.avgDuration) : '—';
    sAvgFreq.v.textContent = stats.count > 1 ? formatDuration(stats.avgFrequency) : '—';
    sLastDur.v.textContent = stats.count ? formatDuration(stats.lastDuration) : '—';
    sLastFreq.v.textContent = stats.count > 1 ? formatDuration(stats.lastFrequency) : '—';
    sLastHour.v.textContent = String(stats.lastHourCount);

    const g = getGuidance(stats);
    setGuidance(g.level, g.title, g.message);

    // History
    historyList.textContent = '';
    if (!stats.sorted.length) {
      const empty = document.createElement('div');
      empty.style.cssText = hintStyle;
      empty.textContent = 'No contractions recorded yet.';
      historyList.appendChild(empty);
      return;
    }

    const sortedDesc = [...stats.sorted].reverse();
    sortedDesc.forEach((c, idxDesc) => {
      const idx = stats.sorted.length - 1 - idxDesc;
      const prev = stats.sorted[idx - 1];
      const duration = Math.max(0, c.end - c.start);
      const freq = prev ? Math.max(0, c.start - prev.start) : null;

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);flex-wrap:wrap;';

      const left = document.createElement('div');
      left.style.cssText = 'min-width:0;';
      const top = document.createElement('div');
      top.style.cssText = 'font-size:0.9rem;font-weight:600;color:var(--text);';
      top.textContent = `#${idx + 1} • ${formatDateTime(new Date(c.start))}`;
      const meta = document.createElement('div');
      meta.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:4px;';
      meta.textContent = `Duration: ${formatDuration(duration)}${freq !== null ? ` • Since previous: ${formatDuration(freq)}` : ' • First contraction'}`;
      left.appendChild(top);
      left.appendChild(meta);
      if (c.note) {
        const note = document.createElement('div');
        note.style.cssText = 'font-size:0.8rem;color:var(--text);margin-top:4px;opacity:0.85;';
        note.textContent = `Note: ${c.note}`;
        left.appendChild(note);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.style.cssText = buttonStyle + 'padding:6px 10px;font-size:0.78rem;';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        state.contractions = state.contractions.filter(x => x.id !== c.id);
        saveState(state);
        render();
      });

      row.appendChild(left);
      row.appendChild(delBtn);
      historyList.appendChild(row);
    });
  }

  function startTick() {
    stopTick();
    tickTimer = setInterval(() => {
      if (typeof state.activeStart === 'number') {
        timerDisplay.textContent = formatDuration(Date.now() - state.activeStart);
        liveBadge.textContent = `Timing since ${formatClock(new Date(state.activeStart))}`;
      }
    }, 250);
  }

  function stopTick() {
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  startStopBtn.addEventListener('click', () => {
    const now = Date.now();
    if (typeof state.activeStart === 'number') {
      // Stop
      const end = now;
      const start = state.activeStart;
      const note = noteInput.value.trim();
      state.contractions.push({
        id: uid(),
        start,
        end,
        note: note || '',
      });
      state.activeStart = null;
      noteInput.value = '';
      saveState(state);
      render();
      return;
    }
    // Start
    state.activeStart = now;
    saveState(state);
    render();
    startTick();
  });

  undoBtn.addEventListener('click', () => {
    if (typeof state.activeStart === 'number') {
      state.activeStart = null;
      saveState(state);
      render();
      return;
    }
    if (!state.contractions.length) return;
    state.contractions.sort((a, b) => a.start - b.start);
    state.contractions.pop();
    saveState(state);
    render();
  });

  clearBtn.addEventListener('click', () => {
    const ok = window.confirm('Clear all contraction records? This cannot be undone.');
    if (!ok) return;
    state = { contractions: [], activeStart: null };
    saveState(state);
    render();
  });

  exportBtn.addEventListener('click', async () => {
    const stats = computeStats(state.contractions);
    const lines = [];
    lines.push('Contraction Timer Summary (Tools Maya)');
    lines.push(`Total contractions: ${stats.count}`);
    lines.push(`Average duration: ${stats.count ? formatDuration(stats.avgDuration) : '-'}`);
    lines.push(`Average frequency: ${stats.count > 1 ? formatDuration(stats.avgFrequency) : '-'}`);
    lines.push(`Last 1 hour: ${stats.lastHourCount}`);
    lines.push('');
    stats.sorted.forEach((c, i) => {
      const prev = stats.sorted[i - 1];
      const dur = formatDuration(Math.max(0, c.end - c.start));
      const freq = prev ? formatDuration(Math.max(0, c.start - prev.start)) : '-';
      lines.push(`#${i + 1} ${formatDateTime(new Date(c.start))} | duration ${dur} | since previous ${freq}${c.note ? ` | note: ${c.note}` : ''}`);
    });
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = 'Summary copied to clipboard.';
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        copyStatus.textContent = 'Summary copied to clipboard.';
      } catch {
        copyStatus.textContent = 'Could not copy automatically. You can manually select and copy from the history.';
      }
      document.body.removeChild(ta);
    }
    setTimeout(() => { copyStatus.textContent = ''; }, 2500);
  });

  render();
  if (typeof state.activeStart === 'number') startTick();
}
