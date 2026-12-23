// Guided Meditation & Binaural Soundscape Timer — 100% Client-Side
// Built for Tools Maya (toolsmaya.com)

const MODES = [
  { id: 'theta', name: 'Theta (6 Hz) — Deep Meditation', base: 200, beat: 6 },
  { id: 'alpha', name: 'Alpha (10 Hz) — Calm Focus', base: 220, beat: 10 },
  { id: 'delta', name: 'Delta (2 Hz) — Deep Sleep', base: 160, beat: 2 },
  { id: '432', name: '432 Hz — Harmonic Grounding', base: 432, beat: 0 },
  { id: '528', name: '528 Hz — Solfeggio Clarity', base: 528, beat: 0 },
  { id: 'silent', name: 'Silent Timer (Bell Only)', base: 0, beat: 0 }
];

export function mount(container) {
  let minutes = 10;
  let intervalMin = 5;
  let selectedMode = 'theta';
  let volume = 0.25;
  let running = false;
  let remainingSec = minutes * 60;
  let totalSec = minutes * 60;
  let timerId = null;
  let audioCtx = null;
  let oscL = null;
  let oscR = null;
  let masterGain = null;

  const STORAGE_KEY = 'tm_meditation_stats_v1';
  let stats = { sessions: 0, totalMin: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved && typeof saved.sessions === 'number') stats = saved;
  } catch (_) {}

  const styleCard = 'background:var(--card-bg,#fff);border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:16px;';
  const styleInput = 'width:100%;padding:8px 10px;border:1px solid var(--border-color,#d1d5db);border-radius:8px;font-size:0.9rem;background:var(--input-bg,#fff);color:var(--text-color,#111827);box-sizing:border-box;';
  const styleBtn = 'padding:10px 16px;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.9rem;';

  container.textContent = '';
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;font-family:inherit;';
  container.appendChild(root);

  const setupCard = document.createElement('div');
  setupCard.style.cssText = styleCard;
  setupCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <h3 style="margin:0;font-size:1rem;">Session Setup</h3>
      <span id="mb-stats" style="font-size:0.82rem;font-weight:600;color:#10b981;">Sessions: ${stats.sessions} (${stats.totalMin} min)</span>
    </div>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));">
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Soundscape / Frequency</label>
        <select id="mb-mode" style="${styleInput}">
          ${MODES.map(m => `<option value="${m.id}" ${m.id === selectedMode ? 'selected' : ''}>${m.name}</option>`).join('')}
        </select>
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Duration (minutes)</label>
        <input id="mb-min" type="number" min="1" max="120" value="${minutes}" style="${styleInput}" />
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Interval Bell (min, 0=off)</label>
        <input id="mb-int" type="number" min="0" max="60" value="${intervalMin}" style="${styleInput}" />
      </div>
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Volume (${Math.round(volume * 100)}%)</label>
        <input id="mb-vol" type="range" min="0" max="1" step="0.05" value="${volume}" style="width:100%;" />
      </div>
    </div>
  `;
  root.appendChild(setupCard);

  const timerCard = document.createElement('div');
  timerCard.style.cssText = styleCard + 'text-align:center;';
  timerCard.innerHTML = `
    <div id="mb-clock" style="font-size:3rem;font-weight:800;letter-spacing:2px;margin:8px 0;">10:00</div>
    <div style="max-width:420px;margin:0 auto 14px auto;">
      <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
        <span id="mb-status">Ready to begin</span>
        <span id="mb-pct">0%</span>
      </div>
      <div style="width:100%;height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;">
        <div id="mb-bar" style="width:0%;height:100%;background:#6366f1;transition:width 0.25s;"></div>
      </div>
    </div>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
      <button id="mb-start" type="button" style="${styleBtn}background:#6366f1;color:#fff;min-width:130px;">Start Session</button>
      <button id="mb-reset" type="button" style="${styleBtn}background:#f3f4f6;color:#111827;">Reset</button>
      <button id="mb-bell" type="button" style="${styleBtn}background:#f3f4f6;color:#111827;">Test Bell</button>
    </div>
  `;
  root.appendChild(timerCard);

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playBell() {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    if (typeof osc.frequency.setValueAtTime === 'function') osc.frequency.setValueAtTime(528, now);
    if (typeof osc.frequency.exponentialRampToValueAtTime === 'function') osc.frequency.exponentialRampToValueAtTime(264, now + 2.5);
    if (typeof gain.gain.setValueAtTime === 'function') gain.gain.setValueAtTime(0.35, now);
    if (typeof gain.gain.exponentialRampToValueAtTime === 'function') gain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 2.9);
  }

  function startAudio() {
    stopAudio();
    const m = MODES.find(x => x.id === selectedMode);
    if (!m || m.base === 0) return;
    ensureAudio();
    if (!audioCtx) return;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = volume * 0.4;
    masterGain.connect(audioCtx.destination);

    if (m.beat > 0 && audioCtx.createStereoPanner) {
      const panL = audioCtx.createStereoPanner();
      const panR = audioCtx.createStereoPanner();
      panL.pan.value = -1;
      panR.pan.value = 1;
      oscL = audioCtx.createOscillator();
      oscR = audioCtx.createOscillator();
      oscL.frequency.value = m.base;
      oscR.frequency.value = m.base + m.beat;
      oscL.connect(panL); panL.connect(masterGain);
      oscR.connect(panR); panR.connect(masterGain);
      oscL.start(); oscR.start();
    } else {
      oscL = audioCtx.createOscillator();
      oscL.frequency.value = m.base;
      oscL.connect(masterGain);
      oscL.start();
    }
  }

  function stopAudio() {
    try { if (oscL) { oscL.stop(); oscL.disconnect(); } } catch (_) {}
    try { if (oscR) { oscR.stop(); oscR.disconnect(); } } catch (_) {}
    oscL = null; oscR = null;
  }

  function updateUI() {
    const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
    const ss = String(remainingSec % 60).padStart(2, '0');
    timerCard.querySelector('#mb-clock').textContent = `${mm}:${ss}`;
    const pct = totalSec > 0 ? Math.min(100, Math.round(((totalSec - remainingSec) / totalSec) * 100)) : 0;
    timerCard.querySelector('#mb-pct').textContent = `${pct}%`;
    timerCard.querySelector('#mb-bar').style.width = `${pct}%`;
  }

  function finishSession() {
    running = false;
    clearInterval(timerId);
    stopAudio();
    playBell();
    timerCard.querySelector('#mb-start').textContent = 'Start Session';
    timerCard.querySelector('#mb-status').textContent = 'Session complete!';
    stats.sessions += 1;
    stats.totalMin += minutes;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch (_) {}
    setupCard.querySelector('#mb-stats').textContent = `Sessions: ${stats.sessions} (${stats.totalMin} min)`;
  }

  timerCard.querySelector('#mb-start').addEventListener('click', () => {
    if (running) {
      running = false;
      clearInterval(timerId);
      stopAudio();
      timerCard.querySelector('#mb-start').textContent = 'Resume';
      timerCard.querySelector('#mb-status').textContent = 'Paused';
      return;
    }
    if (remainingSec <= 0) {
      totalSec = minutes * 60;
      remainingSec = totalSec;
    }
    running = true;
    timerCard.querySelector('#mb-start').textContent = 'Pause';
    timerCard.querySelector('#mb-status').textContent = 'Session in progress...';
    playBell();
    startAudio();

    timerId = setInterval(() => {
      remainingSec -= 1;
      updateUI();
      const elapsed = totalSec - remainingSec;
      if (intervalMin > 0 && remainingSec > 0 && elapsed > 0 && elapsed % (intervalMin * 60) === 0) {
        playBell();
      }
      if (remainingSec <= 0) {
        finishSession();
      }
    }, 1000);
  });

  timerCard.querySelector('#mb-reset').addEventListener('click', () => {
    running = false;
    clearInterval(timerId);
    stopAudio();
    totalSec = minutes * 60;
    remainingSec = totalSec;
    timerCard.querySelector('#mb-start').textContent = 'Start Session';
    timerCard.querySelector('#mb-status').textContent = 'Ready to begin';
    updateUI();
  });

  timerCard.querySelector('#mb-bell').addEventListener('click', playBell);

  setupCard.querySelector('#mb-mode').addEventListener('change', e => {
    selectedMode = e.target.value;
    if (running) startAudio();
  });
  setupCard.querySelector('#mb-min').addEventListener('input', e => {
    minutes = Math.max(1, Math.min(120, Number(e.target.value) || 10));
    if (!running) {
      totalSec = minutes * 60;
      remainingSec = totalSec;
      updateUI();
    }
  });
  setupCard.querySelector('#mb-int').addEventListener('input', e => {
    intervalMin = Math.max(0, Number(e.target.value) || 0);
  });
  setupCard.querySelector('#mb-vol').addEventListener('input', e => {
    volume = Number(e.target.value);
    if (masterGain) masterGain.gain.value = volume * 0.4;
  });

  updateUI();
}
