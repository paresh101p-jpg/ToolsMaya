export function mount(container) {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const timerCard = document.createElement('div');
  timerCard.style.cssText = 'padding:18px;border-radius:12px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));display:flex;flex-direction:column;gap:12px;align-items:center;';

  const modeLbl = document.createElement('div');
  modeLbl.style.cssText = 'font-size:13px;font-weight:700;opacity:.8;';
  modeLbl.textContent = 'DEEP WORK FOCUS';

  const clockEl = document.createElement('div');
  clockEl.style.cssText = 'font-size:44px;font-weight:800;font-variant-numeric:tabular-nums;';
  clockEl.textContent = '50:00';

  const progOuter = document.createElement('div');
  progOuter.style.cssText = 'width:100%;max-width:360px;height:8px;border-radius:999px;background:rgba(148,163,184,.25);overflow:hidden;';
  const progInner = document.createElement('div');
  progInner.style.cssText = 'height:100%;width:0%;background:#10b981;transition:width .25s;';
  progOuter.appendChild(progInner);

  const pctEl = document.createElement('div');
  pctEl.style.cssText = 'font-size:12px;font-weight:600;opacity:.75;';
  pctEl.textContent = '0% complete';

  const ctrlRow = document.createElement('div');
  ctrlRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;';
  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.className = 'btn btn-primary';
  startBtn.textContent = 'Start';
  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'btn';
  pauseBtn.textContent = 'Pause';
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'btn';
  resetBtn.textContent = 'Reset';
  const switchBtn = document.createElement('button');
  switchBtn.type = 'button';
  switchBtn.className = 'btn';
  switchBtn.textContent = 'Switch to Break (10m)';
  ctrlRow.append(startBtn, pauseBtn, resetBtn, switchBtn);

  timerCard.append(modeLbl, clockEl, progOuter, pctEl, ctrlRow);

  const addRow = document.createElement('div');
  addRow.style.cssText = 'display:grid;grid-template-columns:100px 1fr 90px auto;gap:8px;align-items:center;';
  const timeInp = document.createElement('input');
  timeInp.type = 'time';
  timeInp.value = '09:00';
  const taskInp = document.createElement('input');
  taskInp.type = 'text';
  taskInp.placeholder = 'Deep work task (e.g. Write API docs)';
  const durInp = document.createElement('input');
  durInp.type = 'number';
  durInp.min = '10';
  durInp.step = '5';
  durInp.value = '50';
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn-primary';
  addBtn.textContent = '+ Block';
  for (const el of [timeInp, taskInp, durInp]) {
    el.style.cssText = 'padding:9px 10px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:13px;';
  }
  addRow.append(timeInp, taskInp, durInp, addBtn);

  const listBox = document.createElement('div');
  listBox.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn';
  copyBtn.textContent = 'Copy Daily Time-Block Schedule';
  copyBtn.style.alignSelf = 'flex-start';

  root.append(timerCard, addRow, listBox, copyBtn);
  container.appendChild(root);

  let isBreak = false;
  let totalSec = 50 * 60;
  let remSec = totalSec;
  let timerId = null;

  const blocks = [
    { time: '09:00', task: 'Core Deep Work Sprint #1', mins: 50, done: false },
    { time: '10:00', task: 'Inbox & Quick Replies', mins: 25, done: false },
    { time: '10:30', task: 'Deep Work Sprint #2', mins: 50, done: false }
  ];

  const renderTimer = () => {
    const m = Math.floor(remSec / 60);
    const s = remSec % 60;
    clockEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const pct = totalSec > 0 ? Math.round(((totalSec - remSec) / totalSec) * 100) : 0;
    progInner.style.width = `${pct}%`;
    pctEl.textContent = `${pct}% complete`;
  };

  startBtn.onclick = () => {
    if (timerId) return;
    timerId = setInterval(() => {
      if (remSec > 0) {
        remSec -= 1;
        renderTimer();
      } else {
        clearInterval(timerId);
        timerId = null;
        modeLbl.textContent = isBreak ? 'BREAK COMPLETE!' : 'FOCUS SESSION COMPLETE!';
      }
    }, 1000);
  };

  pauseBtn.onclick = () => {
    if (timerId) { clearInterval(timerId); timerId = null; }
  };

  resetBtn.onclick = () => {
    if (timerId) { clearInterval(timerId); timerId = null; }
    remSec = totalSec;
    modeLbl.textContent = isBreak ? 'SHORT BREAK' : 'DEEP WORK FOCUS';
    renderTimer();
  };

  switchBtn.onclick = () => {
    if (timerId) { clearInterval(timerId); timerId = null; }
    isBreak = !isBreak;
    totalSec = (isBreak ? 10 : 50) * 60;
    remSec = totalSec;
    modeLbl.textContent = isBreak ? 'SHORT BREAK' : 'DEEP WORK FOCUS';
    switchBtn.textContent = isBreak ? 'Switch to Focus (50m)' : 'Switch to Break (10m)';
    renderTimer();
  };

  const renderBlocks = () => {
    listBox.textContent = '';
    blocks.forEach((b, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);font-size:13px;';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = b.done;
      chk.onchange = () => { b.done = chk.checked; renderBlocks(); };
      const txt = document.createElement('span');
      txt.style.cssText = `flex:1;${b.done ? 'text-decoration:line-through;opacity:.6;' : ''}`;
      txt.textContent = `${b.time}  |  ${b.task} (${b.mins} min)`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn';
      del.textContent = '×';
      del.onclick = () => { blocks.splice(idx, 1); renderBlocks(); };
      row.append(chk, txt, del);
      listBox.appendChild(row);
    });
  };

  addBtn.onclick = () => {
    const task = taskInp.value.trim();
    if (!task) return;
    blocks.push({ time: timeInp.value || '09:00', task, mins: Math.max(5, Number(durInp.value) || 50), done: false });
    taskInp.value = '';
    renderBlocks();
  };

  copyBtn.onclick = async () => {
    const text = blocks.map(b => `${b.done ? '[x]' : '[ ]'} ${b.time} - ${b.task} (${b.mins}m)`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Daily Time-Block Schedule'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy Failed';
    }
  };

  renderTimer();
  renderBlocks();
}
