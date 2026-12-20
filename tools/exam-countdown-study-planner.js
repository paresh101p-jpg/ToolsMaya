function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

const STORAGE_KEY = 'tm_exam_planner_v1';

function loadExams() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return [
    { id: 1, name: 'Mathematics Final', date: d.toISOString().slice(0, 10), topics: 10, hoursPerTopic: 1.5 }
  ];
}

function saveExams(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
}

export function mount(container) {
  const wrap = el('div', 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  // Add exam form
  const formCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;');

  function field(lbl, ctrl) {
    const d = el('div');
    d.append(el('label', labelCss, lbl), ctrl);
    return d;
  }

  const nameIn = el('input', inputCss); nameIn.type = 'text'; nameIn.placeholder = 'e.g. Physics Midterm';
  const dateIn = el('input', inputCss); dateIn.type = 'date';
  const def = new Date(); def.setDate(def.getDate() + 10);
  dateIn.value = def.toISOString().slice(0, 10);
  const topicsIn = el('input', inputCss); topicsIn.type = 'number'; topicsIn.min = '1'; topicsIn.value = '8';
  const hrsIn = el('input', inputCss); hrsIn.type = 'number'; hrsIn.min = '0.5'; hrsIn.step = '0.5'; hrsIn.value = '1.5';

  grid.append(
    field('Exam / Subject Name', nameIn),
    field('Exam Date', dateIn),
    field('Topics / Chapters Left', topicsIn),
    field('Hours per Topic', hrsIn)
  );

  const addBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;justify-self:start;', '+ Add Exam Countdown');
  addBtn.type = 'button';

  formCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Exam Countdown & Study Hours Planner'), grid, addBtn);

  // List card
  const listCard = el('div', cardCss + 'display:grid;gap:10px;');
  const listWrap = el('div', 'display:grid;gap:10px;');
  const summaryBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-weight:700;font-size:0.95rem;');
  listCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Your Upcoming Exams'), summaryBox, listWrap);

  wrap.append(formCard, listCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side. Saved automatically in your browser localStorage.'));
  container.replaceChildren(wrap);

  let exams = loadExams();

  function daysLeft(dateStr) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(dateStr + 'T00:00:00');
    return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  }

  function render() {
    listWrap.replaceChildren();
    let totalDailyHrs = 0;
    exams.sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    if (exams.length === 0) {
      listWrap.appendChild(el('div', 'color:var(--text-muted,#9aa4b2);font-size:0.9rem;', 'No exams added yet. Add your first exam above!'));
      summaryBox.textContent = 'Total Daily Study Target: 0.0 hrs/day';
      return;
    }

    exams.forEach((ex) => {
      const days = daysLeft(ex.date);
      const totalHrs = Math.max(0, (Number(ex.topics) || 1) * (Number(ex.hoursPerTopic) || 1));
      const daily = days > 0 ? totalHrs / days : totalHrs;
      if (days >= 0) totalDailyHrs += daily;

      const card = el('div', 'display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
      const left = el('div', 'display:grid;gap:2px;');
      left.append(
        el('div', 'font-weight:700;font-size:1rem;', ex.name),
        el('div', 'font-size:0.82rem;color:var(--text-muted,#9aa4b2);', `Date: ${ex.date} • ${ex.topics} topics × ${ex.hoursPerTopic}h = ${totalHrs.toFixed(1)} hrs total`)
      );

      const right = el('div', 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;');
      const badgeText = days > 0 ? `${days} days left • ${daily.toFixed(1)} h/day` : days === 0 ? 'TODAY!' : 'Passed';
      const badgeColor = days <= 3 ? '#ef4444' : days <= 7 ? '#f59e0b' : '#22c55e';
      right.appendChild(el('span', `padding:5px 10px;border-radius:999px;font-size:0.8rem;font-weight:700;background:${badgeColor}22;color:${badgeColor};border:1px solid ${badgeColor}55;`, badgeText));

      const delBtn = el('button', 'padding:6px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text-muted,#9aa4b2);cursor:pointer;', '✕');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        exams = exams.filter((item) => item.id !== ex.id);
        saveExams(exams);
        render();
      });
      right.appendChild(delBtn);

      card.append(left, right);
      listWrap.appendChild(card);
    });

    summaryBox.textContent = `Total Daily Study Target: ${totalDailyHrs.toFixed(1)} hrs/day across ${exams.length} exam(s)`;
  }

  addBtn.addEventListener('click', () => {
    const name = (nameIn.value || '').trim();
    if (!name || !dateIn.value) return;
    exams.push({
      id: Date.now(),
      name,
      date: dateIn.value,
      topics: Math.max(1, Number(topicsIn.value) || 1),
      hoursPerTopic: Math.max(0.5, Number(hrsIn.value) || 1)
    });
    nameIn.value = '';
    saveExams(exams);
    render();
  });

  render();
}
