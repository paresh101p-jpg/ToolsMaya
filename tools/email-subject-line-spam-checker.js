export function mount(container) {
  const spamWords = ['free', 'urgent', 'winner', 'act now', 'limited time', '100%', 'guarantee', 'cash', 'bonus', 'click here', 'buy now', 'risk-free', 'miracle', 'prize', 'earn money'];

  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:16px;';

  const makeInput = (label, val) => {
    const wrap = document.createElement('label');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;';
    wrap.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.value = val;
    inp.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;font-size:14px;';
    wrap.appendChild(inp);
    return { wrap, inp };
  };

  const subjF = makeInput('Email Subject Line', 'Quick question about your Q4 onboarding flow');
  const preF = makeInput('Preview / Preheader Text', 'Takes 2 minutes — no call required.');

  const cards = document.createElement('div');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;';
  const makeCard = (t) => {
    const c = document.createElement('div');
    c.style.cssText = 'padding:12px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,rgba(148,163,184,.08));';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:12px;opacity:.75;font-weight:600;';
    l.textContent = t;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
    c.append(l, v);
    return { c, v };
  };

  const cScore = makeCard('Open-Rate Score');
  const cLen = makeCard('Length');
  const cSpam = makeCard('Spam Triggers');
  const cMob = makeCard('Mobile Inbox Fit');
  cards.append(cScore.c, cLen.c, cSpam.c, cMob.c);

  const previewBox = document.createElement('div');
  previewBox.style.cssText = 'border:1px solid var(--border,#cbd5e1);border-radius:12px;padding:14px;background:var(--surface-2,rgba(148,163,184,.06));display:flex;flex-direction:column;gap:8px;';
  const pTitle = document.createElement('div');
  pTitle.style.cssText = 'font-size:11px;font-weight:700;opacity:.7;';
  pTitle.textContent = 'MOBILE INBOX PREVIEW (35 CHARS)';
  const pSubj = document.createElement('div');
  pSubj.style.cssText = 'font-size:14px;font-weight:700;';
  const pPre = document.createElement('div');
  pPre.style.cssText = 'font-size:13px;opacity:.75;';
  previewBox.append(pTitle, pSubj, pPre);

  const tipsBox = document.createElement('div');
  tipsBox.style.cssText = 'padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;';

  root.append(subjF.wrap, preF.wrap, cards, previewBox, tipsBox);
  container.appendChild(root);

  const update = () => {
    const s = subjF.inp.value.trim();
    const pre = preF.inp.value.trim();
    const lower = s.toLowerCase();
    const foundSpam = spamWords.filter(w => lower.includes(w));
    const hasAllCaps = /\b[A-Z]{4,}\b/.test(s);
    const exclamations = (s.match(/!/g) || []).length;

    let score = 90;
    if (s.length === 0) score = 0;
    else {
      if (s.length > 50) score -= 15;
      if (s.length < 15) score -= 10;
      score -= foundSpam.length * 18;
      if (hasAllCaps) score -= 15;
      if (exclamations > 1) score -= 10;
    }
    score = Math.max(0, Math.min(100, score));

    cScore.v.textContent = `${score}/100`;
    cLen.v.textContent = `${s.length} chars`;
    cSpam.v.textContent = String(foundSpam.length);
    cMob.v.textContent = s.length <= 35 ? 'Fits Cleanly' : `Cuts at 35`;

    pSubj.textContent = s.length > 35 ? `${s.slice(0, 35)}...` : (s || '(Empty subject)');
    pPre.textContent = pre.length > 55 ? `${pre.slice(0, 55)}...` : pre;

    const issues = [];
    if (foundSpam.length) issues.push(`Remove spam triggers: ${foundSpam.join(', ')}.`);
    if (hasAllCaps) issues.push('Avoid ALL-CAPS words.');
    if (exclamations > 1) issues.push('Use at most 1 exclamation mark.');
    if (s.length > 50) issues.push('Shorten under 50 chars for higher mobile open rates.');

    if (issues.length) {
      tipsBox.style.background = 'rgba(245,158,11,.14)';
      tipsBox.style.color = '#b45309';
      tipsBox.textContent = `Suggestions: ${issues.join(' ')}`;
    } else {
      tipsBox.style.background = 'rgba(16,185,129,.12)';
      tipsBox.style.color = '#047857';
      tipsBox.textContent = 'Clean subject line! No spam triggers detected and great length for inbox deliverability.';
    }
  };

  subjF.inp.oninput = update;
  preF.inp.oninput = update;
  update();
}
