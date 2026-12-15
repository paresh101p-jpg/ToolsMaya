// Tools Maya — New Year's Eve Time Zone Converter
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#d946ef);background:var(--accent,#d946ef);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const CITIES = [
  { name: 'New York', zone: 'America/New_York', offset: -5 },
  { name: 'London', zone: 'Europe/London', offset: 0 },
  { name: 'Dubai', zone: 'Asia/Dubai', offset: 4 },
  { name: 'Mumbai', zone: 'Asia/Kolkata', offset: 5.5 },
  { name: 'Tokyo', zone: 'Asia/Tokyo', offset: 9 },
  { name: 'Sydney', zone: 'Australia/Sydney', offset: 11 },
  { name: 'Singapore', zone: 'Asia/Singapore', offset: 8 },
  { name: 'Bangkok', zone: 'Asia/Bangkok', offset: 7 },
  { name: 'Paris', zone: 'Europe/Paris', offset: 1 },
  { name: 'Berlin', zone: 'Europe/Berlin', offset: 1 },
  { name: 'Toronto', zone: 'America/Toronto', offset: -5 },
  { name: 'Los Angeles', zone: 'America/Los_Angeles', offset: -8 },
  { name: 'Chicago', zone: 'America/Chicago', offset: -6 },
  { name: 'Johannesburg', zone: 'Africa/Johannesburg', offset: 2 },
  { name: 'Cairo', zone: 'Africa/Cairo', offset: 2 },
  { name: 'Moscow', zone: 'Europe/Moscow', offset: 3 },
  { name: 'Seoul', zone: 'Asia/Seoul', offset: 9 },
  { name: 'Hong Kong', zone: 'Asia/Hong_Kong', offset: 8 },
  { name: 'Auckland', zone: 'Pacific/Auckland', offset: 13 },
  { name: 'Honolulu', zone: 'Pacific/Honolulu', offset: -10 }
];

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">New Year\'s Eve Time Zone Converter</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Convert New Year midnight across timezones. See when New Year starts in different cities worldwide. Plan global video calls and celebrations. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  const localSection = document.createElement('div');
  localSection.style.cssText = cardStyle;
  const lLabel = document.createElement('div');
  lLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  lLabel.textContent = 'Your Local New Year Time';
  localSection.appendChild(lLabel);
  const localInp = document.createElement('input');
  localInp.type = 'datetime-local';
  const ny = new Date();
  ny.setFullYear(2027); ny.setMonth(0); ny.setDate(1); ny.setHours(0); ny.setMinutes(0); ny.setSeconds(0);
  localInp.value = ny.toISOString().slice(0, 16);
  localInp.style.cssText = inputStyle;
  localSection.appendChild(localInp);
  root.appendChild(localSection);

  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Convert Time Zones';
  calcBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(calcBtn);

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#d946ef);transition:width 0.3s ease;';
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

  const h = document.createElement('div');
  h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:12px;';
  h.textContent = 'New Year Midnight Around the World';
  results.appendChild(h);

  const list = document.createElement('div');
  list.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
  results.appendChild(list);

  const actions = document.createElement('div');
  actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Schedule';
  copyBtn.style.cssText = btnOutline;
  actions.appendChild(copyBtn);
  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.textContent = 'Download .txt';
  downloadBtn.style.cssText = btnOutline;
  actions.appendChild(downloadBtn);
  results.appendChild(actions);

  function formatTime(date) {
    return date.toLocaleString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
  }

  calcBtn.addEventListener('click', () => {
    setProgress(30, 'Converting...');
    list.textContent = '';

    const localVal = localInp.value;
    if (!localVal) { setProgress(100, 'Invalid input'); return; }

    const localMs = new Date(localVal).getTime();
    if (isNaN(localMs)) { setProgress(100, 'Invalid date'); return; }

    const lines = ['New Year\'s Eve Time Zone Converter', 'Reference: ' + formatTime(new Date(localMs)), ''];
    CITIES.forEach((city) => {
      const row = document.createElement('div');
      row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:10px;';
      const name = document.createElement('div');
      name.style.cssText = 'font-size:0.88rem;color:var(--text);font-weight:600;';
      name.textContent = city.name;

      // Calculate offset difference from user's local timezone
      const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const userDate = new Date(localMs);
      const cityDate = new Date(localMs.toLocaleString('en-US', { timeZone: city.zone }));
      const userDateUtc = new Date(userDate.toLocaleString('en-US', { timeZone: 'UTC' }));
      const diffMs = cityDate.getTime() - userDateUtc.getTime();
      const diffHours = diffMs / 3600000;

      const time = document.createElement('div');
      time.style.cssText = 'font-size:0.88rem;font-weight:700;color:var(--accent,#d946ef);white-space:nowrap;';
      const absDiff = Math.abs(diffHours);
      const sign = diffHours >= 0 ? '+' : '-';
      const h = Math.floor(absDiff);
      const m = Math.round((absDiff - h) * 60);
      time.textContent = sign + h + ':' + (m < 10 ? '0' : '') + m + 'h · ' + cityDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      row.appendChild(name);
      row.appendChild(time);
      list.appendChild(row);

      lines.push(city.name + ': ' + sign + h + ':' + (m < 10 ? '0' : '') + m + 'h from local · ' + cityDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    });

    setProgress(100, 'Complete');

    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(lines.join('\n')).then(() => {
        const old = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = old; }, 1500);
      });
    });

    downloadBtn.addEventListener('click', () => {
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'new-year-timezones.txt';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  });

  calcBtn.click();
}