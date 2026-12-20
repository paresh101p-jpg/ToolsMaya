export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:640px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:20px;text-align:center;';
  const btnStyle = 'padding:10px 18px;border-radius:10px;border:none;font-weight:600;cursor:pointer;font-size:0.95rem;';

  const timerCard = document.createElement('div');
  timerCard.style.cssText = cardStyle + 'display:grid;gap:16px;';

  const modeRow = document.createElement('div');
  modeRow.style.cssText = 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap;';

  const MODES = [
    { id: 'focus', label: 'Focus (25m)', mins: 25 },
    { id: 'short', label: 'Short Break (5m)', mins: 5 },
    { id: 'long', label: 'Long Break (15m)', mins: 15 },
  ];

  let currentMode = MODES[0];
  let secondsLeft = currentMode.mins * 60;
  let timerId = null;
  let completedSessions = 0;

  const modeBtns = MODES.map((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = m.label;
    b.style.cssText = btnStyle + 'background:var(--bg,#0d1117);color:var(--text,#f3f4f6);border:1px solid var(--border,rgba(255,255,255,0.15));';
    b.addEventListener('click', () => switchMode(m));
    modeRow.appendChild(b);
    return { m, b };
  });

  const display = document.createElement('div');
  display.style.cssText = 'font-size:4rem;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:2px;color:var(--text,#f3f4f6);';

  const ctrlRow = document.createElement('div');
  ctrlRow.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;';

  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.textContent = 'Start';
  startBtn.style.cssText = btnStyle + 'background:var(--accent,#6366f1);color:#fff;min-width:110px;';

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset';
  resetBtn.style.cssText = btnStyle + 'background:transparent;color:var(--text,#f3f4f6);border:1px solid var(--border,rgba(255,255,255,0.2));';

  ctrlRow.appendChild(startBtn);
  ctrlRow.appendChild(resetBtn);

  const statsEl = document.createElement('div');
  statsEl.style.cssText = 'font-size:0.9rem;color:var(--text-muted,#9aa4b2);';
  statsEl.textContent = 'Completed Focus Sessions: 0';

  timerCard.appendChild(modeRow);
  timerCard.appendChild(display);
  timerCard.appendChild(ctrlRow);
  timerCard.appendChild(statsEl);

  wrap.appendChild(timerCard);
  container.replaceChildren(wrap);

  function render() {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    display.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    modeBtns.forEach(({ m: mode, b }) => {
      b.style.borderColor = mode.id === currentMode.id ? 'var(--accent,#6366f1)' : 'rgba(255,255,255,0.15)';
    });
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    startBtn.textContent = 'Start';
  }

  function switchMode(m) {
    stopTimer();
    currentMode = m;
    secondsLeft = m.mins * 60;
    render();
  }

  startBtn.addEventListener('click', () => {
    if (timerId !== null) {
      stopTimer();
      return;
    }
    startBtn.textContent = 'Pause';
    timerId = setInterval(() => {
      if (secondsLeft > 0) {
        secondsLeft -= 1;
        render();
      } else {
        stopTimer();
        if (currentMode.id === 'focus') {
          completedSessions += 1;
          statsEl.textContent = `Completed Focus Sessions: ${completedSessions}`;
        }
      }
    }, 1000);
  });

  resetBtn.addEventListener('click', () => {
    stopTimer();
    secondsLeft = currentMode.mins * 60;
    render();
  });

  render();
}
