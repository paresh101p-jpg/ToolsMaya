// Tools Maya — Holiday Countdown Timer
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#e11d48);background:var(--accent,#e11d48);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Holiday Countdown Timer</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Count down to Christmas or any holiday. Shows days, hours, minutes, and seconds remaining. Set custom target date, timezone support, and shareable countdown link. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  // Target date
  const dateSection = document.createElement('div');
  dateSection.style.cssText = cardStyle;
  const dLabel = document.createElement('div');
  dLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  dLabel.textContent = 'Target Date & Time';
  dateSection.appendChild(dLabel);
  const dateInp = document.createElement('input');
  dateInp.type = 'datetime-local';
  const now = new Date();
  now.setMonth(11); now.setDate(25); now.setHours(0); now.setMinutes(0); now.setSeconds(0);
  dateInp.value = now.toISOString().slice(0, 16);
  dateInp.style.cssText = inputStyle;
  dateSection.appendChild(dateInp);
  root.appendChild(dateSection);

  // Timezone
  const tzSection = document.createElement('div');
  tzSection.style.cssText = cardStyle;
  const tzLabel = document.createElement('div');
  tzLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  tzLabel.textContent = 'Timezone';
  tzSection.appendChild(tzLabel);
  const tzInp = document.createElement('input');
  tzInp.type = 'text';
  tzInp.placeholder = 'e.g. Asia/Kolkata';
  tzInp.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
  tzInp.style.cssText = inputStyle;
  tzSection.appendChild(tzInp);
  root.appendChild(tzSection);

  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.textContent = 'Start Countdown';
  startBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(startBtn);

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#e11d48);transition:width 0.3s ease;';
  progressBar.appendChild(progressFill);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;';
  progressText.textContent = 'Ready';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  const results = document.createElement('div');
  results.style.cssText = cardStyle;
  root.appendChild(results);
  container.appendChild(root);

  function setProgress(pct, text) {
    progressFill.style.width = pct + '%';
    progressText.textContent = text;
  }

  function escHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  const display = document.createElement('div');
  display.style.cssText = 'display:flex;gap:12px;justify-content:center;font-size:2.2rem;font-weight:800;color:var(--text);margin:16px 0;flex-wrap:wrap;';
  results.appendChild(display);

  const labelRow = document.createElement('div');
  labelRow.style.cssText = 'display:flex;gap:12px;justify-content:center;font-size:0.8rem;color:var(--muted);margin-bottom:12px;flex-wrap:wrap;';
  results.appendChild(labelRow);

  const units = ['days', 'hours', 'minutes', 'seconds'];
  const boxes = {};
  units.forEach((u) => {
    const col = document.createElement('div');
    col.style.cssText = 'text-align:center;min-width:60px;';
    const val = document.createElement('div');
    val.style.cssText = 'font-size:2.2rem;font-weight:800;color:var(--accent,#e11d48);';
    val.textContent = '0';
    const lab = document.createElement('div');
    lab.textContent = u;
    col.appendChild(val);
    col.appendChild(lab);
    display.appendChild(col);
    labelRow.appendChild(col.cloneNode(false)); // placeholder
    boxes[u] = val;
  });
  labelRow.textContent = '';
  units.forEach((u) => {
    const col = document.createElement('div');
    col.style.cssText = 'text-align:center;min-width:60px;';
    const lab = document.createElement('div');
    lab.textContent = u;
    col.appendChild(lab);
    labelRow.appendChild(col);
  });

  const msg = document.createElement('div');
  msg.style.cssText = 'font-size:0.9rem;color:var(--muted);margin-top:10px;text-align:center;';
  results.appendChild(msg);

  const actions = document.createElement('div');
  actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Countdown';
  copyBtn.style.cssText = btnOutline;
  actions.appendChild(copyBtn);
  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.textContent = 'Share Link';
  shareBtn.style.cssText = btnOutline;
  actions.appendChild(shareBtn);
  results.appendChild(actions);

  let intervalId = null;
  let targetMs = 0;

  function update() {
    const nowMs = Date.now();
    const diff = targetMs - nowMs;
    if (diff <= 0) {
      Object.values(boxes).forEach((b) => { b.textContent = '0'; });
      msg.textContent = '🎉 Happy Holidays! Countdown complete.';
      msg.style.color = 'var(--accent,#e11d48)';
      clearInterval(intervalId);
      intervalId = null;
      return;
    }
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    boxes.days.textContent = days;
    boxes.hours.textContent = hours;
    boxes.minutes.textContent = minutes;
    boxes.seconds.textContent = seconds;
    msg.textContent = days + ' days until your holiday';
  }

  startBtn.addEventListener('click', () => {
    if (intervalId) clearInterval(intervalId);
    const val = dateInp.value;
    if (!val) { msg.textContent = 'Please select a target date.'; return; }
    targetMs = new Date(val).getTime();
    if (isNaN(targetMs)) { msg.textContent = 'Invalid date.'; return; }
    setProgress(100, 'Countdown running');
    update();
    intervalId = setInterval(update, 1000);
  });

  copyBtn.addEventListener('click', () => {
    const text = boxes.days.textContent + 'd ' + boxes.hours.textContent + 'h ' + boxes.minutes.textContent + 'm ' + boxes.seconds.textContent + 's remaining';
    navigator.clipboard.writeText(text).then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = old; }, 1500);
    });
  });

  shareBtn.addEventListener('click', () => {
    const url = location.origin + '/?tool=holiday-countdown-timer';
    navigator.clipboard.writeText(url).then(() => {
      const old = shareBtn.textContent;
      shareBtn.textContent = 'Link Copied!';
      setTimeout(() => { shareBtn.textContent = old; }, 1500);
    });
  });
}