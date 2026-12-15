// Tools Maya — New Year Resolution Tracker
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#10b981);background:var(--accent,#10b981);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const CATEGORIES = ['Health', 'Career', 'Finance', 'Relationships', 'Personal Growth', 'Travel', 'Learning'];

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">New Year Resolution Tracker</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Set, track, and manage New Year resolutions. Add goals with categories, target dates, progress bars, and completion tracking. View success rate and streaks. 100% private, client-side.</div>';
  root.appendChild(intro);

  // Resolution input
  const resSection = document.createElement('div');
  resSection.style.cssText = cardStyle;
  const rLabel = document.createElement('div');
  rLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  rLabel.textContent = 'Add New Resolution';
  resSection.appendChild(rLabel);
  const resInp = document.createElement('input');
  resInp.placeholder = 'e.g. Exercise 3 times a week';
  resInp.style.cssText = inputStyle + 'margin-bottom:8px;';
  resSection.appendChild(resInp);
  const catSelect = document.createElement('select');
  catSelect.style.cssText = inputStyle + 'margin-bottom:8px;width:45%;display:inline-block;';
  CATEGORIES.forEach((c) => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    catSelect.appendChild(o);
  });
  resSection.appendChild(catSelect);
  const dateInp = document.createElement('input');
  dateInp.type = 'date';
  dateInp.style.cssText = inputStyle + 'margin-bottom:8px;width:45%;display:inline-block;';
  resSection.appendChild(dateInp);
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.textContent = 'Add Resolution';
  addBtn.style.cssText = btnStyle + 'width:100%;margin-top:6px;';
  resSection.appendChild(addBtn);
  root.appendChild(resSection);

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#10b981);transition:width 0.3s ease;';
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

  const stats = document.createElement('div');
  stats.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;';
  results.appendChild(stats);

  const statCards = [];
  ['Total', 'Completed', 'In Progress', 'Success Rate'].forEach((label) => {
    const card = document.createElement('div');
    card.style.cssText = 'flex:1;min-width:110px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;text-align:center;';
    const val = document.createElement('div');
    val.style.cssText = 'font-size:1.2rem;font-weight:800;color:var(--accent,#10b981);';
    val.textContent = '0';
    const lab = document.createElement('div');
    lab.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;';
    lab.textContent = label;
    card.appendChild(val);
    card.appendChild(lab);
    stats.appendChild(card);
    statCards.push(val);
  });

  const listSection = document.createElement('div');
  listSection.style.cssText = cardStyle;
  const listLabel = document.createElement('div');
  listLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  listLabel.textContent = 'Your Resolutions';
  listSection.appendChild(listLabel);
  const list = document.createElement('div');
  list.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
  listSection.appendChild(list);
  results.appendChild(listSection);

  const actions = document.createElement('div');
  actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy List';
  copyBtn.style.cssText = btnOutline;
  actions.appendChild(copyBtn);
  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.textContent = 'Download .txt';
  downloadBtn.style.cssText = btnOutline;
  actions.appendChild(downloadBtn);
  results.appendChild(actions);

  let resolutions = [];

  function updateStats() {
    const total = resolutions.length;
    const completed = resolutions.filter((r) => r.done).length;
    const inProgress = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    statCards[0].textContent = total;
    statCards[1].textContent = completed;
    statCards[2].textContent = inProgress;
    statCards[3].textContent = rate + '%';
    renderList();
  }

  function renderList() {
    list.textContent = '';
    resolutions.forEach((r, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;opacity:' + (r.done ? '0.6' : '1') + ';';
      const left = document.createElement('div');
      left.style.cssText = 'flex:1;font-size:0.88rem;color:var(--text);';
      left.textContent = escHtml(r.text) + ' [' + r.category + ']';
      if (r.target) left.textContent += ' · Target: ' + r.target;
      const right = document.createElement('div');
      right.style.cssText = 'display:flex;gap:6px;align-items:center;';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = r.done;
      cb.style.cssText = 'accent-color:var(--accent,#10b981);';
      cb.addEventListener('change', () => {
        r.done = cb.checked;
        updateStats();
      });
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '✕';
      del.style.cssText = 'background:transparent;border:none;color:#ef4444;cursor:pointer;font-size:0.9rem;';
      del.addEventListener('click', () => {
        resolutions.splice(idx, 1);
        updateStats();
      });
      right.appendChild(cb);
      right.appendChild(del);
      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    });
  }

  addBtn.addEventListener('click', () => {
    const text = resInp.value.trim();
    if (!text) return;
    resolutions.push({ text, category: catSelect.value, target: dateInp.value, done: false });
    resInp.value = '';
    updateStats();
    setProgress(100, 'Resolution added');
  });

  copyBtn.addEventListener('click', () => {
    const lines = ['New Year Resolutions', ...resolutions.map((r) => '- [' + (r.done ? '✓' : ' ') + '] ' + r.text + ' (' + r.category + ')' + (r.target ? ' · ' + r.target : ''))];
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = old; }, 1500);
    });
  });

  downloadBtn.addEventListener('click', () => {
    const lines = ['New Year Resolutions', ...resolutions.map((r) => '- [' + (r.done ? '✓' : ' ') + '] ' + r.text + ' (' + r.category + ')' + (r.target ? ' · ' + r.target : ''))];
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'new-year-resolutions.txt';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  updateStats();
  setProgress(100, 'Ready');
}