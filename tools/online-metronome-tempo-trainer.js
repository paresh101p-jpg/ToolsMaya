function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

const TEMPO_MARKINGS = [
  [40, 'Grave'],
  [60, 'Largo'],
  [66, 'Larghetto'],
  [76, 'Adagio'],
  [108, 'Andante'],
  [120, 'Moderato'],
  [156, 'Allegro'],
  [176, 'Vivace'],
  [200, 'Presto'],
  [999, 'Prestissimo']
];

function tempoName(bpm) {
  for (const [max, name] of TEMPO_MARKINGS) {
    if (bpm < max) return name;
  }
  return 'Presto';
}

export function mount(container) {
  const wrap = el('div', 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const mainCard = el('div', cardCss + 'display:grid;gap:16px;text-align:center;');
  const bpmDisplay = el('div', 'font-size:3.2rem;font-weight:800;line-height:1;letter-spacing:-0.02em;', '120');
  const bpmSub = el('div', 'font-size:0.95rem;color:var(--text-muted,#9aa4b2);', 'BPM • Moderato');

  const beatRow = el('div', 'display:flex;justify-content:center;gap:12px;flex-wrap:wrap;padding:6px 0;');

  const slider = el('input', 'width:100%;accent-color:var(--accent,#6366f1);cursor:pointer;');
  slider.type = 'range'; slider.min = '30'; slider.max = '260'; slider.value = '120';

  const btnRow = el('div', 'display:flex;justify-content:center;gap:10px;flex-wrap:wrap;');
  const minusBtn = el('button', 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;', '− 5');
  minusBtn.type = 'button';
  const toggleBtn = el('button', 'padding:12px 28px;border-radius:12px;border:none;background:var(--accent,#6366f1);color:#fff;font-size:1rem;font-weight:700;cursor:pointer;min-width:140px;', '▶ Start');
  toggleBtn.type = 'button';
  const plusBtn = el('button', 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;', '+ 5');
  plusBtn.type = 'button';
  const tapBtn = el('button', 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Tap Tempo');
  tapBtn.type = 'button';
  btnRow.append(minusBtn, toggleBtn, plusBtn, tapBtn);

  mainCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Online Metronome & Tempo Trainer'), bpmDisplay, bpmSub, beatRow, slider, btnRow);

  // Settings Card
  const optCard = el('div', cardCss + 'display:grid;gap:12px;');
  const optGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;');

  function field(lbl, ctrl) {
    const d = el('div');
    d.append(el('label', labelCss, lbl), ctrl);
    return d;
  }

  const sigSel = el('select', inputCss);
  [['2', '2/4'], ['3', '3/4'], ['4', '4/4'], ['5', '5/4'], ['6', '6/8'], ['7', '7/8']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v; if (v === '4') o.selected = true;
    sigSel.appendChild(o);
  });

  const soundSel = el('select', inputCss);
  [['click', 'Crisp Click'], ['wood', 'Woodblock'], ['beep', 'Studio Beep']].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v;
    soundSel.appendChild(o);
  });

  const volIn = el('input', inputCss);
  volIn.type = 'range'; volIn.min = '0.05'; volIn.max = '1'; volIn.step = '0.05'; volIn.value = '0.7';

  const rampStepIn = el('input', inputCss);
  rampStepIn.type = 'number'; rampStepIn.min = '0'; rampStepIn.max = '20'; rampStepIn.value = '0';

  const rampBarsIn = el('input', inputCss);
  rampBarsIn.type = 'number'; rampBarsIn.min = '1'; rampBarsIn.max = '32'; rampBarsIn.value = '4';

  const accentChk = el('input'); accentChk.type = 'checkbox'; accentChk.checked = true;
  const accentWrap = el('label', 'display:flex;align-items:center;gap:8px;font-size:0.88rem;color:var(--text,#f3f4f6);cursor:pointer;');
  accentWrap.append(accentChk, el('span', '', 'Accent Beat 1'));

  optGrid.append(
    field('Time Signature', sigSel),
    field('Sound Preset', soundSel),
    field('Volume', volIn),
    field('Tempo Trainer (+BPM)', rampStepIn),
    field('Increase Every (Bars)', rampBarsIn)
  );
  optCard.append(optGrid, accentWrap);

  wrap.append(mainCard, optCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side Web Audio metronome. Accurate timing, zero ads.'));
  container.replaceChildren(wrap);

  let audioCtx = null;
  let running = false;
  let timerId = null;
  let bpm = 120;
  let currentBeat = 0;
  let barCount = 0;
  let dots = [];
  let tapTimes = [];

  function buildDots() {
    const beats = Number(sigSel.value) || 4;
    beatRow.replaceChildren();
    dots = [];
    for (let i = 0; i < beats; i++) {
      const d = el('div', 'width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,0.12);border:2px solid rgba(255,255,255,0.15);transition:transform 0.08s ease,background 0.08s ease;');
      beatRow.appendChild(d);
      dots.push(d);
    }
  }

  function setBpm(next) {
    bpm = Math.max(30, Math.min(260, Math.round(next)));
    slider.value = String(bpm);
    bpmDisplay.textContent = String(bpm);
    bpmSub.textContent = `BPM • ${tempoName(bpm)}`;
  }

  function playClick(isAccent) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return; // Audio is unavailable in headless tests or unsupported browsers.
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const preset = soundSel.value;
    const vol = Math.max(0.05, Math.min(1, Number(volIn.value) || 0.7));

    if (preset === 'wood') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isAccent ? 1050 : 760, now);
    } else if (preset === 'beep') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isAccent ? 880 : 520, now);
    } else {
      osc.type = 'square';
      osc.frequency.setValueAtTime(isAccent ? 1200 : 800, now);
    }

    gain.gain.setValueAtTime(isAccent ? vol : vol * 0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  function tick() {
    const beats = Number(sigSel.value) || 4;
    const isAccent = accentChk.checked && currentBeat === 0;
    playClick(isAccent);

    dots.forEach((d, idx) => {
      if (idx === currentBeat) {
        d.style.background = isAccent ? '#f59e0b' : 'var(--accent,#6366f1)';
        d.style.transform = 'scale(1.25)';
      } else {
        d.style.background = 'rgba(255,255,255,0.12)';
        d.style.transform = 'scale(1)';
      }
    });

    currentBeat += 1;
    if (currentBeat >= beats) {
      currentBeat = 0;
      barCount += 1;
      const step = Math.max(0, Number(rampStepIn.value) || 0);
      const every = Math.max(1, Number(rampBarsIn.value) || 4);
      if (step > 0 && barCount % every === 0 && bpm < 260) {
        setBpm(bpm + step);
      }
    }

    if (running) {
      timerId = setTimeout(tick, (60 / bpm) * 1000);
    }
  }

  function stop() {
    running = false;
    clearTimeout(timerId);
    toggleBtn.textContent = '▶ Start';
    dots.forEach((d) => {
      d.style.background = 'rgba(255,255,255,0.12)';
      d.style.transform = 'scale(1)';
    });
  }

  toggleBtn.addEventListener('click', () => {
    if (running) {
      stop();
    } else {
      running = true;
      currentBeat = 0;
      barCount = 0;
      toggleBtn.textContent = '■ Stop';
      tick();
    }
  });

  slider.addEventListener('input', () => setBpm(Number(slider.value)));
  minusBtn.addEventListener('click', () => setBpm(bpm - 5));
  plusBtn.addEventListener('click', () => setBpm(bpm + 5));
  sigSel.addEventListener('change', () => { currentBeat = 0; buildDots(); });

  tapBtn.addEventListener('click', () => {
    const now = performance.now();
    tapTimes = tapTimes.filter((t) => now - t < 3000);
    tapTimes.push(now);
    if (tapTimes.length >= 2) {
      const intervals = [];
      for (let i = 1; i < tapTimes.length; i++) intervals.push(tapTimes[i] - tapTimes[i - 1]);
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      if (avg > 0) setBpm(60000 / avg);
    }
  });

  buildDots();
}
