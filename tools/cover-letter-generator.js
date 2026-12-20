function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:920px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';

  const formCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;');

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const toneSel = el('select', inputCss);
  [
    ['professional', 'Professional & Balanced'],
    ['confident', 'Confident & Impact-Driven'],
    ['entry', 'Entry-Level / Fresher'],
    ['switch', 'Career Switch']
  ].forEach(([v, t]) => {
    const o = el('option', '', t); o.value = v;
    toneSel.appendChild(o);
  });

  const nameIn = el('input', inputCss); nameIn.type = 'text'; nameIn.value = 'Maya Patel';
  const emailIn = el('input', inputCss); emailIn.type = 'text'; emailIn.value = 'maya.patel@email.com';
  const phoneIn = el('input', inputCss); phoneIn.type = 'text'; phoneIn.value = '+1 (555) 234-5678';
  const roleIn = el('input', inputCss); roleIn.type = 'text'; roleIn.value = 'Product Designer';
  const companyIn = el('input', inputCss); companyIn.type = 'text'; companyIn.value = 'Northstar Labs';
  const managerIn = el('input', inputCss); managerIn.type = 'text'; managerIn.value = 'Hiring Manager';
  const expIn = el('input', inputCss); expIn.type = 'text'; expIn.value = '4 years';
  const skillsIn = el('input', inputCss); skillsIn.type = 'text'; skillsIn.value = 'UI/UX design, Figma, user research, and design systems';
  const winIn = el('input', inputCss); winIn.type = 'text'; winIn.value = 'improved onboarding completion by 28% across web and mobile';

  grid.append(
    field('Tone / Template', toneSel),
    field('Your Full Name', nameIn),
    field('Your Email', emailIn),
    field('Phone (Optional)', phoneIn),
    field('Target Job Title', roleIn),
    field('Company Name', companyIn),
    field('Hiring Manager Name', managerIn),
    field('Years of Experience', expIn),
    field('Key Skills', skillsIn),
    field('Top Achievement', winIn)
  );

  formCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Cover Letter Generator'), grid);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const metaRow = el('div', 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;');
  const wcBadge = el('span', 'font-size:0.82rem;color:var(--text-muted,#9aa4b2);', '0 words');
  metaRow.append(el('div', 'font-size:0.95rem;font-weight:700;', 'Editable Cover Letter Preview'), wcBadge);

  const letterArea = el('textarea', inputCss + 'resize:vertical;font-family:inherit;line-height:1.65;min-height:310px;');

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const copyBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Copy Cover Letter');
  copyBtn.type = 'button';
  const dlBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Download .TXT');
  dlBtn.type = 'button';
  const printBtn = el('button', 'padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Print / Save PDF');
  printBtn.type = 'button';
  btnRow.append(copyBtn, dlBtn, printBtn);

  outCard.append(metaRow, letterArea, btnRow);

  wrap.append(formCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side. Free forever, no sign-up required.'));
  container.replaceChildren(wrap);

  function updateWc() {
    const words = letterArea.value.trim().split(/\s+/).filter(Boolean).length;
    wcBadge.textContent = `${words} words`;
  }

  function build() {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const name = (nameIn.value || 'Your Name').trim();
    const email = (emailIn.value || '').trim();
    const phone = (phoneIn.value || '').trim();
    const role = (roleIn.value || 'the role').trim();
    const comp = (companyIn.value || 'your company').trim();
    const mgr = (managerIn.value || 'Hiring Manager').trim();
    const exp = (expIn.value || 'several years').trim();
    const skills = (skillsIn.value || 'relevant skills').trim();
    const win = (winIn.value || 'delivered measurable results').trim();

    const header = [name, [email, phone].filter(Boolean).join(' | '), today].filter(Boolean).join('\n');
    let body = '';

    if (toneSel.value === 'entry') {
      body = `I am excited to apply for the ${role} position at ${comp}. As a motivated candidate eager to contribute from day one, I have built strong hands-on foundations in ${skills}.\n\nIn a recent project, I ${win}. That experience taught me how to learn quickly, collaborate thoughtfully, and focus on outcomes that matter to users.\n\nI admire ${comp}'s commitment to quality and would love the opportunity to bring my energy and fresh perspective to your team.`;
    } else if (toneSel.value === 'switch') {
      body = `I am writing to express my strong interest in the ${role} role at ${comp}. Over the past ${exp}, I have built transferable strengths in ${skills} while adapting rapidly to new challenges.\n\nMost recently, I ${win}. Transitioning into this focus has been an intentional step driven by curiosity and a desire to create even greater impact.\n\nI would welcome the chance to discuss how my cross-functional background can add immediate value to ${comp}.`;
    } else if (toneSel.value === 'confident') {
      body = `I am applying for the ${role} position at ${comp} because my track record directly aligns with your goals. With ${exp} specializing in ${skills}, I focus on shipping high-impact work fast.\n\nIn my previous role, I ${win}. I thrive in collaborative environments where ownership, speed, and clear thinking drive measurable growth.\n\nLet's connect soon to discuss how I can help ${comp} hit its next set of milestones.`;
    } else {
      body = `I am pleased to submit my application for the ${role} position at ${comp}. With ${exp} of experience in ${skills}, I bring a practical, user-focused approach to solving complex problems.\n\nOne highlight of my recent work is that I ${win}. Working closely with cross-functional partners, I consistently aim to balance quality, clarity, and timely delivery.\n\nThank you for considering my application. I would be delighted to speak with you about how my background can support ${comp}'s team.`;
    }

    letterArea.value = `${header}\n\nDear ${mgr},\n\n${body}\n\nSincerely,\n${name}`;
    updateWc();
  }

  [toneSel, nameIn, emailIn, phoneIn, roleIn, companyIn, managerIn, expIn, skillsIn, winIn].forEach((n) => {
    n.addEventListener('input', build);
    n.addEventListener('change', build);
  });
  letterArea.addEventListener('input', updateWc);

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(letterArea.value).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Cover Letter'; }, 1200);
    }).catch(() => {});
  });
  dlBtn.addEventListener('click', () => {
    const blob = new Blob([letterArea.value], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cover-letter.txt';
    a.click();
    URL.revokeObjectURL(url);
  });
  printBtn.addEventListener('click', () => window.print());

  build();
}
