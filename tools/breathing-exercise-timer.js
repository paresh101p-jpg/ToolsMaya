// Tools Maya — Breathing Exercise Timer (4-7-8, Box, Equal, Custom)
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
(function () {
  'use strict';

  const PATTERNS = [
    { id: '4-7-8', name: '4-7-8 Relaxing Breath', phases: [4, 7, 8, 0], labels: ['Inhale', 'Hold', 'Exhale', ''] },
    { id: 'box', name: 'Box Breathing', phases: [4, 4, 4, 4], labels: ['Inhale', 'Hold', 'Exhale', 'Hold'] },
    { id: 'equal', name: 'Equal Breathing', phases: [4, 4, 4, 4], labels: ['Inhale', 'Exhale', 'Inhale', 'Exhale'] },
    { id: 'custom', name: 'Custom', phases: [4, 4, 4, 4], labels: ['Inhale', 'Hold 1', 'Exhale', 'Hold 2'] }
  ];

  const STORAGE_KEY = 'toolsmaya-breathing-timer';

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return { patternId: '4-7-8', secondsPerUnit: 1, cycles: 5, sound: true };
  }

  function savePrefs(prefs) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function mount(container) {
    if (!container) return;
    container.innerHTML = '';
    const prefs = loadPrefs();

    let audioCtx = null;
    function ensureAudio() {
      if (!audioCtx && typeof AudioContext !== 'undefined') audioCtx = new AudioContext();
      return audioCtx;
    }
    function beep(freq, ms) {
      if (!prefs.sound) return;
      const ctx = ensureAudio();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.01, ms / 1000));
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + Math.max(0.02, ms / 1000));
    }

    const root = document.createElement('div');
    root.className = 'breathing-tool';
    const style = document.createElement('style');
    style.textContent =
      '.breathing-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:420px;margin:0 auto;padding:16px;color:#111827;}' +
      '.breathing-tool *{box-sizing:border-box;}' +
      '.breath-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,0.05);}' +
      '.breath-title{font-size:1.25rem;font-weight:700;margin:0 0 8px;display:flex;align-items:center;gap:10px;}' +
      '.breath-title em{font-weight:400;font-size:0.9rem;color:#6b7280;}' +
      '.breath-stage{display:flex;flex-direction:column;align-items:center;margin:18px 0;position:relative;}' +
      '.breath-circle{width:150px;height:150px;border:3px solid #e5e7eb;border-radius:50%;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:#f3f4f6;}' +
      '.breath-text{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:2.2rem;font-weight:800;color:#111827;pointer-events:none;}' +
      '.breath-label{font-size:0.85rem;color:#6b7280;margin-top:6px;text-transform:uppercase;letter-spacing:0.08em;}' +
      '.breath-controls{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;}' +
      '.breath-btn{border:1px solid #e5e7eb;background:#fff;border-radius:10px;padding:10px 12px;font-size:0.9rem;cursor:pointer;color:#111827;}' +
      '.breath-btn:active{background:#f3f4f6;}' +
      '.breath-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
      '.breath-btn.primary:active{background:#1d4ed8;}' +
      '.breath-select,.breath-input{width:100%;border:1px solid #e5e7eb;border-radius:8px;padding:8px 10px;font-size:0.95rem;background:#fff;}' +
      '.breath-row{display:flex;gap:8px;align-items:center;margin-top:10px;}' +
      '.breath-hint{font-size:0.85rem;color:#6b7280;margin-top:10px;line-height:1.4;}' +
      '.breath-chip{display:inline-block;border:1px solid #e5e7eb;border-radius:999px;padding:4px 10px;font-size:0.8rem;margin:2px 4px 2px 0;cursor:pointer;background:#fff;}' +
      '.breath-chip.active{border-color:#2563eb;color:#2563eb;background:#eff6ff;}' +
      '.breath-progress{height:6px;background:#e5e7eb;border-radius:3px;margin-top:12px;overflow:hidden;}' +
      '.breath-bar{height:100%;background:#2563eb;width:0%;transition:none;}' +
      '@media (max-width:480px){.breath-card{padding:16px;}.breath-text{font-size:1.7rem;}}';
    root.appendChild(style);

    const card = document.createElement('div');
    card.className = 'breath-card';

    const title = document.createElement('h2');
    title.className = 'breath-title';
    title.innerHTML = '<span class="breath-icon" aria-hidden="true">🌬️</span> Breathing Exercise Timer <em>— free, private, offline</em>';
    card.appendChild(title);

    const stage = document.createElement('div');
    stage.className = 'breath-stage';
    const circle = document.createElement('div');
    circle.className = 'breath-circle';
    const text = document.createElement('div');
    text.className = 'breath-text';
    text.textContent = '—';
    const label = document.createElement('div');
    label.className = 'breath-label';
    label.textContent = 'Ready';
    circle.appendChild(text);
    stage.appendChild(circle);
    stage.appendChild(label);
    card.appendChild(stage);

    const controls = document.createElement('div');
    controls.className = 'breath-controls';
    const patternSel = document.createElement('select');
    patternSel.className = 'breath-select';
    PATTERNS.forEach((p) => {
      const o = document.createElement('option');
      o.value = p.id; o.textContent = p.name;
      if (p.id === prefs.patternId) o.selected = true;
      patternSel.appendChild(o);
    });
    controls.appendChild(patternSel);
    const soundBtn = document.createElement('button');
    soundBtn.className = 'breath-btn ' + (prefs.sound ? 'primary' : 'secondary');
    soundBtn.textContent = prefs.sound ? '🔊 Sound On' : '🔇 Sound Off';
    controls.appendChild(soundBtn);
    card.appendChild(controls);

    const customWrap = document.createElement('div');
    customWrap.className = 'breath-row';
    customWrap.style.display = prefs.patternId === 'custom' ? 'flex' : 'none';
    const phaseInputs = [];
    PATTERNS[3].labels.forEach((lbl) => {
      const box = document.createElement('div');
      box.style.display = 'flex'; box.style.flexDirection = 'column'; box.style.gap = '2px';
      const cap = document.createElement('div');
      cap.textContent = lbl; cap.style.fontSize = '0.75rem'; cap.style.color = '#6b7280';
      const inp = document.createElement('input');
      inp.type = 'number'; inp.min = '1'; inp.value = '4';
      inp.style.width = '55px'; inp.style.padding = '6px';
      inp.style.border = '1px solid #e5e7eb'; inp.style.borderRadius = '6px'; inp.style.fontSize = '0.9rem';
      phaseInputs.push(inp);
      box.appendChild(cap); box.appendChild(inp);
      customWrap.appendChild(box);
    });
    card.appendChild(customWrap);

    const settings = document.createElement('div');
    settings.className = 'breath-row';
    settings.style.marginTop = '10px';
    const cyclesBox = document.createElement('div');
    cyclesBox.style.display = 'flex'; cyclesBox.style.flexDirection = 'column'; cyclesBox.style.gap = '2px';
    const cyclesCap = document.createElement('div');
    cyclesCap.textContent = 'Cycles'; cyclesCap.style.fontSize = '0.75rem'; cyclesCap.style.color = '#6b7280';
    const cyclesInp = document.createElement('input');
    cyclesInp.type = 'number'; cyclesInp.min = '1'; cyclesInp.value = String(prefs.cycles);
    cyclesInp.style.width = '60px'; cyclesInp.style.padding = '6px';
    cyclesInp.style.border = '1px solid #e5e7eb'; cyclesInp.style.borderRadius = '6px'; cyclesInp.style.fontSize = '0.9rem';
    cyclesBox.appendChild(cyclesCap); cyclesBox.appendChild(cyclesInp);
    settings.appendChild(cyclesBox);
    const durBox = document.createElement('div');
    durBox.style.display = 'flex'; durBox.style.flexDirection = 'column'; durBox.style.gap = '2px';
    durBox.style.marginLeft = '8px';
    const durCap = document.createElement('div');
    durCap.textContent = 'Sec/unit'; durCap.style.fontSize = '0.75rem'; durCap.style.color = '#6b7280';
    const durInp = document.createElement('input');
    durInp.type = 'number'; durInp.min = '1'; durInp.value = String(prefs.secondsPerUnit);
    durInp.style.width = '60px'; durInp.style.padding = '6px';
    durInp.style.border = '1px solid #e5e7eb'; durInp.style.borderRadius = '6px'; durInp.style.fontSize = '0.9rem';
    durBox.appendChild(durCap); durBox.appendChild(durInp);
    settings.appendChild(durBox);
    card.appendChild(settings);

    const progressWrap = document.createElement('div');
    progressWrap.className = 'breath-progress';
    const bar = document.createElement('div');
    bar.className = 'breath-bar';
    progressWrap.appendChild(bar);
    card.appendChild(progressWrap);

    const hint = document.createElement('div');
    hint.className = 'breath-hint';
    hint.textContent = 'Breathe with the circle. Audio cues mark each phase. Works offline.';
    card.appendChild(hint);

    root.appendChild(card);
    container.appendChild(root);

    // ---- Timer logic ----
    let running = false;
    let animId = null;
    let phaseIdx = 0;
    let cycleCount = 0;
    let phaseLeft = 0;
    let totalPhases = 0;
    let startTime = 0;

    const patternObj = PATTERNS.find(p => p.id === prefs.patternId) || PATTERNS[0];

    function getPhaseSeconds(i) {
      if (prefs.patternId === 'custom') {
        return parseInt(phaseInputs[i] && phaseInputs[i].value, 10) || 4;
      }
      return patternObj.phases[i] || 4;
    }

    function totalCycleSeconds() {
      return getPhaseSeconds(0) + getPhaseSeconds(1) + getPhaseSeconds(2) + getPhaseSeconds(3);
    }

    function updateUI(phase, left, total, runningNow) {
      const p = PATTERNS.find(p => p.id === prefs.patternId);
      const lbl = (p && p.labels[phase]) || '';
      text.textContent = left > 0 ? String(left) : '—';
      label.textContent = lbl ? lbl : (runningNow ? 'Breathe' : 'Ready');
      ringColor(phase);
      bar.style.width = total > 0 ? Math.round((1 - left / total) * 100) + '%' : '0%';
    }

    function ringColor(phase) {
      circle.style.borderColor = phase === 0 ? '#2563eb' : (phase === 1 ? '#7c3aed' : (phase === 2 ? '#dc2626' : '#059669'));
      circle.style.background = phase === 0 ? '#eff6ff' : (phase === 1 ? '#f5f3ff' : (phase === 2 ? '#fef2f2' : '#f0fdf4'));
    }

    function start() {
      if (running) return;
      running = true;
      cycleCount = 0;
      phaseIdx = 0;
      phaseLeft = getPhaseSeconds(0);
      totalPhases = totalCycleSeconds();
      startTime = Date.now();
      beep(880, 120);
      tick();
    }

    function pause() {
      running = false;
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    }

    function reset() {
      pause();
      cycleCount = 0; phaseIdx = 0; phaseLeft = 0;
      text.textContent = '—'; label.textContent = 'Ready';
      bar.style.width = '0%';
      ringColor(0);
    }

    function tick() {
      if (!running) return;
      const now = Date.now();
      const elapsed = (now - startTime) / 1000;
      const target = (prefs.secondsPerUnit || 1) * getPhaseSeconds(phaseIdx);
      let left = Math.ceil(target - elapsed);
      if (left < 0) left = 0;
      phaseLeft = left;
      updateUI(phaseIdx, left, target, true);
      if (left <= 0) {
        beep(660, 100);
        phaseIdx++;
        if (phaseIdx >= 4) {
          phaseIdx = 0;
          cycleCount++;
          if (cycleCount >= prefs.cycles) {
            running = false;
            updateUI(0, 0, target, false);
            label.textContent = 'Complete';
            beep(440, 300);
            return;
          }
        }
        startTime = Date.now();
      }
      animId = requestAnimationFrame(tick);
    }

    patternSel.addEventListener('change', () => {
      prefs.patternId = patternSel.value;
      savePrefs(prefs);
      customWrap.style.display = prefs.patternId === 'custom' ? 'flex' : 'none';
      if (!running) reset();
    });
    soundBtn.addEventListener('click', () => {
      prefs.sound = !prefs.sound;
      savePrefs(prefs);
      soundBtn.textContent = prefs.sound ? '🔊 Sound On' : '🔇 Sound Off';
      soundBtn.className = 'breath-btn ' + (prefs.sound ? 'primary' : 'secondary');
    });
    cyclesInp.addEventListener('change', () => { prefs.cycles = Math.max(1, parseInt(cyclesInp.value, 10) || 1); savePrefs(prefs); });
    durInp.addEventListener('change', () => { prefs.secondsPerUnit = Math.max(1, parseInt(durInp.value, 10) || 1); savePrefs(prefs); });

    const startBtn = document.createElement('button');
    startBtn.className = 'breath-btn primary';
    startBtn.textContent = '▶ Start';
    startBtn.style.marginTop = '10px';
    startBtn.addEventListener('click', start);
    card.appendChild(startBtn);

    const pauseBtn = document.createElement('button');
    pauseBtn.className = 'breath-btn secondary';
    pauseBtn.textContent = '⏸ Pause';
    pauseBtn.style.marginTop = '10px';
    pauseBtn.addEventListener('click', pause);
    card.appendChild(pauseBtn);

    const resetBtn = document.createElement('button');
    resetBtn.className = 'breath-btn';
    resetBtn.textContent = '↻ Reset';
    resetBtn.style.marginTop = '10px';
    resetBtn.addEventListener('click', reset);
    card.appendChild(resetBtn);

    reset();
  }

  window.toolsmaya = window.toolsmaya || {};
  window.toolsmaya.breathingExerciseTimer = { mount };
})();
