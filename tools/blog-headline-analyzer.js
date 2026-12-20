const POWER_WORDS = new Set(['free', 'proven', 'secret', 'ultimate', 'instant', 'complete', 'essential', 'best', 'top', 'easy', 'fast', 'simple', 'step-by-step', 'guide', 'hack', 'mistake', 'mistakes', 'boost', 'master', 'powerful', 'guaranteed', 'blueprint', 'checklist']);
const EMOTIONAL_WORDS = new Set(['amazing', 'shocking', 'brilliant', 'fearless', 'effortless', 'insane', 'smart', 'honest', 'powerful', 'dangerous', 'unstoppable', 'stress-free', 'love', 'hate', 'surprising', 'hidden', 'critical', 'genius']);
const COMMON_WORDS = new Set(['the', 'a', 'an', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'and', 'or', 'your', 'you', 'how', 'what', 'why', 'is', 'are', 'this', 'that', 'it']);

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const inputCss = 'width:100%;box-sizing:border-box;padding:12px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:1.05rem;font-weight:600;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  inCard.appendChild(el('div', 'font-size:1.05rem;font-weight:700;', 'Blog Headline Analyzer & Score Checker'));
  const titleIn = el('input', inputCss);
  titleIn.type = 'text';
  titleIn.value = '7 Proven Ways to Write Simple Blog Headlines That Boost Clicks';

  const scoreRow = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));text-align:center;');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.35rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kScore = kpi('Headline Score');
  const kWords = kpi('Words');
  const kChars = kpi('Characters');
  const kPower = kpi('Power Words');
  const kEmo = kpi('Emotional Words');
  scoreRow.append(kScore.b, kWords.b, kChars.b, kPower.b, kEmo.b);

  const serpBox = el('div', 'padding:12px 14px;border-radius:10px;background:#ffffff;color:#1f2937;display:grid;gap:2px;');
  serpBox.appendChild(el('div', 'font-size:0.74rem;color:#4b5563;', 'Google Search Preview (60-char limit)'));
  const serpTitle = el('div', 'font-size:1.08rem;color:#1a0dab;font-weight:500;', '');
  serpBox.appendChild(serpTitle);

  const tipsBox = el('div', 'display:grid;gap:6px;font-size:0.88rem;');
  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;', 'Copy Headline');
  copyBtn.type = 'button';

  inCard.append(titleIn, scoreRow, serpBox, el('div', 'font-size:0.9rem;font-weight:700;', 'Actionable Improvements'), tipsBox, copyBtn);
  wrap.append(inCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side headline scoring. Zero sign-up, zero email wall.'));
  container.replaceChildren(wrap);

  function analyze() {
    const raw = (titleIn.value || '').trim();
    const chars = raw.length;
    const words = raw ? raw.split(/\s+/).filter(Boolean) : [];
    const lowerWords = words.map((w) => w.toLowerCase().replace(/[^a-z0-9-]/g, ''));

    const powerHits = lowerWords.filter((w) => POWER_WORDS.has(w)).length;
    const emoHits = lowerWords.filter((w) => EMOTIONAL_WORDS.has(w)).length;
    const commonHits = lowerWords.filter((w) => COMMON_WORDS.has(w)).length;
    const hasNumber = /\d/.test(raw);
    const isQuestion = raw.endsWith('?') || /^(how|what|why|when|where|which|who)\b/i.test(raw);

    let score = 40;
    if (words.length >= 6 && words.length <= 13) score += 16;
    else if (words.length >= 4 && words.length <= 15) score += 8;
    if (chars >= 40 && chars <= 65) score += 14;
    else if (chars >= 25 && chars <= 75) score += 6;
    if (powerHits > 0) score += Math.min(12, powerHits * 6);
    if (emoHits > 0) score += Math.min(10, emoHits * 5);
    if (hasNumber) score += 8;
    if (isQuestion) score += 4;
    score = Math.min(100, Math.max(0, words.length === 0 ? 0 : score));

    kScore.v.textContent = `${score}/100`;
    kScore.v.style.color = score >= 75 ? '#22c55e' : score >= 55 ? '#f59e0b' : '#ef4444';
    kWords.v.textContent = String(words.length);
    kChars.v.textContent = String(chars);
    kPower.v.textContent = String(powerHits);
    kEmo.v.textContent = String(emoHits);

    serpTitle.textContent = chars > 60 ? raw.slice(0, 57) + '...' : raw || 'Your headline preview will appear here';

    const tips = [];
    if (words.length < 6) tips.push('• Aim for 6–13 words so your headline feels complete yet scannable.');
    if (chars > 65) tips.push('• Over 65 characters — Google may truncate the end in search results.');
    if (!hasNumber) tips.push('• Adding a specific number (e.g., "7 Tips" or "2026") often improves CTR.');
    if (powerHits === 0) tips.push('• Try adding a power word like "proven", "simple", "complete", or "guide".');
    if (emoHits === 0) tips.push('• Consider an emotional word like "smart", "honest", or "effortless".');
    if (commonHits >= 1) tips.push(`• Good balance: ${commonHits} common filler word(s) detected.`);
    if (tips.length === 0) tips.push('• Great headline! Clear, balanced, and well-sized for Google Search.');

    tipsBox.replaceChildren(...tips.map((t) => el('div', 'color:var(--text-muted,#9aa4b2);', t)));
  }

  titleIn.addEventListener('input', analyze);
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(titleIn.value).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Headline'; }, 1200);
    }).catch(() => {});
  });

  analyze();
}
