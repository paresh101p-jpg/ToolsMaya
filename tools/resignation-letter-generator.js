function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:900px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const formCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:10px;');

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const toneSel = el('select', inputCss);
  [
    ['standard', 'Standard (2-Weeks Notice)'],
    ['grateful', 'Warm & Grateful'],
    ['short', 'Short & Simple'],
    ['immediate', 'Immediate Resignation']
  ].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v;
    toneSel.appendChild(o);
  });

  const nameIn = el('input', inputCss); nameIn.type = 'text'; nameIn.value = 'Alex Morgan';
  const roleIn = el('input', inputCss); roleIn.type = 'text'; roleIn.value = 'Software Engineer';
  const managerIn = el('input', inputCss); managerIn.type = 'text'; managerIn.value = 'Jordan Lee';
  const companyIn = el('input', inputCss); companyIn.type = 'text'; companyIn.value = 'Acme Corp';
  const lastDayIn = el('input', inputCss); lastDayIn.type = 'date';
  const d = new Date(); d.setDate(d.getDate() + 14);
  lastDayIn.value = d.toISOString().slice(0, 10);
  const emailIn = el('input', inputCss); emailIn.type = 'text'; emailIn.value = 'alex.morgan@email.com';

  grid.append(
    field('Letter Tone', toneSel),
    field('Your Full Name', nameIn),
    field('Your Job Title', roleIn),
    field('Manager Name', managerIn),
    field('Company Name', companyIn),
    field('Last Working Day', lastDayIn),
    field('Your Contact Email (Optional)', emailIn)
  );

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const letterArea = el('textarea', inputCss + 'resize:vertical;font-family:inherit;line-height:1.65;min-height:280px;');

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const copyBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Copy Letter');
  copyBtn.type = 'button';
  const dlBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download .TXT');
  dlBtn.type = 'button';
  const printBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Print / Save PDF');
  printBtn.type = 'button';
  btnRow.append(copyBtn, dlBtn, printBtn);

  formCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Resignation Letter Generator'), grid);
  outCard.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Editable Letter Preview'), letterArea, btnRow);

  wrap.append(formCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side. No sign-up, no data uploaded.'));
  container.replaceChildren(wrap);

  function buildLetter() {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const name = (nameIn.value || 'Your Name').trim();
    const role = (roleIn.value || 'Your Position').trim();
    const mgr = (managerIn.value || 'Manager').trim();
    const comp = (companyIn.value || 'Company').trim();
    const email = (emailIn.value || '').trim();
    const lastDay = lastDayIn.value
      ? new Date(lastDayIn.value + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : 'two weeks from today';

    let body = '';
    if (toneSel.value === 'short') {
      body = `Please accept this letter as formal notice that I am resigning from my position as ${role} at ${comp}. My last working day will be ${lastDay}.\n\nThank you for the opportunities I have had during my time with the team. I will do my best to ensure a smooth handover before I leave.`;
    } else if (toneSel.value === 'immediate') {
      body = `Please accept this letter as formal notification of my immediate resignation from my position as ${role} at ${comp}, effective ${today}.\n\nI understand this is short notice and sincerely apologize for any inconvenience this may cause. I am happy to assist with a brief transition plan to help hand over my ongoing responsibilities.`;
    } else if (toneSel.value === 'grateful') {
      body = `I am writing to formally announce my resignation from my position as ${role} at ${comp}, effective ${lastDay}.\n\nWorking with you and the entire team has been an incredible learning experience. I am truly grateful for the mentorship, trust, and opportunities for growth I have received here.\n\nOver the next two weeks, I am committed to completing my pending projects and training my replacement to make this transition as seamless as possible.`;
    } else {
      body = `Please accept this letter as formal notice of my resignation from my position as ${role} at ${comp}. In accordance with the standard notice period, my last working day will be ${lastDay}.\n\nDuring my remaining time here, I will prioritize handing over my responsibilities, documenting key processes, and supporting the team to ensure a smooth transition.\n\nThank you for the support and experience during my tenure at ${comp}. I wish you and the team continued success.`;
    }

    letterArea.value = `${today}\n\nDear ${mgr},\n\n${body}\n\nSincerely,\n\n${name}${email ? `\n${email}` : ''}`;
  }

  [toneSel, nameIn, roleIn, managerIn, companyIn, lastDayIn, emailIn].forEach((n) => {
    n.addEventListener('input', buildLetter);
    n.addEventListener('change', buildLetter);
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(letterArea.value).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Letter'; }, 1200);
    }).catch(() => {});
  });
  dlBtn.addEventListener('click', () => {
    const blob = new Blob([letterArea.value], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resignation-letter.txt';
    a.click();
    URL.revokeObjectURL(url);
  });
  printBtn.addEventListener('click', () => window.print());

  buildLetter();
}
