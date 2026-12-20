export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:10px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Enter Password to Analyze (100% Local)';
  lbl.style.cssText = labelStyle;

  const pwInp = document.createElement('input');
  pwInp.type = 'text';
  pwInp.value = 'Tr0ub4dor&3!Maya';
  pwInp.style.cssText = inputStyle;

  inCard.appendChild(lbl);
  inCard.appendChild(pwInp);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;';

  function makeStat(title) {
    const box = document.createElement('div');
    box.style.cssText = 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));';
    const t = document.createElement('div');
    t.textContent = title;
    t.style.cssText = 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;';
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.2rem;font-weight:700;color:var(--text,#f3f4f6);';
    box.appendChild(t);
    box.appendChild(v);
    return { box, valEl: v };
  }

  const lenStat = makeStat('Length');
  const entStat = makeStat('Entropy (bits)');
  const strStat = makeStat('Strength');
  const crackStat = makeStat('Est. Brute-Force Time');

  [lenStat, entStat, strStat, crackStat].forEach((s) => grid.appendChild(s.box));
  outCard.appendChild(grid);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  function fmtTime(sec) {
    if (sec < 1) return 'Instant';
    if (sec < 60) return `${Math.round(sec)} secs`;
    if (sec < 3600) return `${Math.round(sec / 60)} mins`;
    if (sec < 86400) return `${Math.round(sec / 3600)} hours`;
    if (sec < 31536000) return `${Math.round(sec / 86400)} days`;
    const yrs = sec / 31536000;
    if (yrs > 1e9) return `${(yrs / 1e9).toFixed(1)}B years`;
    if (yrs > 1e6) return `${(yrs / 1e6).toFixed(1)}M years`;
    if (yrs > 1e3) return `${(yrs / 1e3).toFixed(1)}K years`;
    return `${Math.round(yrs)} years`;
  }

  function analyze() {
    const pw = pwInp.value;
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;

    const bits = pw.length && pool ? pw.length * Math.log2(pool) : 0;
    const guesses = Math.pow(2, bits);
    const secs = guesses / 1e10; // 10B guesses/sec GPU rig

    let label = 'Very Weak';
    if (bits >= 80) label = 'Very Strong';
    else if (bits >= 60) label = 'Strong';
    else if (bits >= 40) label = 'Moderate';
    else if (bits >= 25) label = 'Weak';

    lenStat.valEl.textContent = `${pw.length} chars`;
    entStat.valEl.textContent = `${bits.toFixed(1)} bits`;
    strStat.valEl.textContent = label;
    crackStat.valEl.textContent = fmtTime(secs);
  }

  pwInp.addEventListener('input', analyze);
  analyze();
}
