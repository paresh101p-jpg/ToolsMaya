const BENCHMARKS = {
  instagram: { name: 'Instagram', good: 3.0, high: 6.0, avg: 1.5 },
  tiktok: { name: 'TikTok', good: 5.0, high: 9.0, avg: 3.5 },
  youtube: { name: 'YouTube', good: 4.0, high: 7.0, avg: 2.0 },
  x: { name: 'X (Twitter)', good: 1.0, high: 2.5, avg: 0.5 },
  linkedin: { name: 'LinkedIn', good: 2.5, high: 5.0, avg: 1.5 }
};

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(container) {
  const wrap = el('div', 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.82rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';

  const inCard = el('div', cardCss + 'display:grid;gap:12px;');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;');

  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }

  const platSel = el('select', inputCss);
  Object.entries(BENCHMARKS).forEach(([k, v]) => {
    const o = el('option', '', v.name); o.value = k;
    platSel.appendChild(o);
  });

  const follIn = el('input', inputCss); follIn.type = 'number'; follIn.min = '0'; follIn.value = '25000';
  const viewsIn = el('input', inputCss); viewsIn.type = 'number'; viewsIn.min = '0'; viewsIn.value = '18000';
  const likesIn = el('input', inputCss); likesIn.type = 'number'; likesIn.min = '0'; likesIn.value = '920';
  const commIn = el('input', inputCss); commIn.type = 'number'; commIn.min = '0'; commIn.value = '65';
  const shareIn = el('input', inputCss); shareIn.type = 'number'; shareIn.min = '0'; shareIn.value = '110';
  const savesIn = el('input', inputCss); savesIn.type = 'number'; savesIn.min = '0'; savesIn.value = '140';

  grid.append(
    field('Platform', platSel),
    field('Followers / Subscribers', follIn),
    field('Reach / Views (per post)', viewsIn),
    field('Likes', likesIn),
    field('Comments', commIn),
    field('Shares / Reposts', shareIn),
    field('Saves / Bookmarks', savesIn)
  );

  const copyBtn = el('button', 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;justify-self:start;', 'Copy Engagement Report');
  copyBtn.type = 'button';

  inCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Social Media Engagement Rate Calculator'), grid, copyBtn);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;');

  function makeKpi(title) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', title);
    const v = el('div', 'font-size:1.25rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }

  const kTotal = makeKpi('Total Engagements');
  const kErF = makeKpi('ER by Followers');
  const kErV = makeKpi('ER by Reach / Views');
  const kRating = makeKpi('Benchmark Rating');
  kpiGrid.append(kTotal.b, kErF.b, kErV.b, kRating.b);

  const noteBox = el('div', 'padding:12px 14px;border-radius:10px;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.3);font-size:0.9rem;line-height:1.5;');
  outCard.append(el('div', 'font-size:1rem;font-weight:700;', 'Results & Benchmark Comparison'), kpiGrid, noteBox);

  wrap.append(inCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side creator analytics. Zero logins, zero API keys needed.'));
  container.replaceChildren(wrap);

  let lastReport = '';

  function calc() {
    const bm = BENCHMARKS[platSel.value] || BENCHMARKS.instagram;
    const foll = Math.max(0, Number(follIn.value) || 0);
    const views = Math.max(0, Number(viewsIn.value) || 0);
    const total = Math.max(0, (Number(likesIn.value) || 0) + (Number(commIn.value) || 0) + (Number(shareIn.value) || 0) + (Number(savesIn.value) || 0));
    const erF = foll > 0 ? (total / foll) * 100 : 0;
    const erV = views > 0 ? (total / views) * 100 : 0;

    let rating = 'Below Avg';
    let color = '#ef4444';
    if (erF >= bm.high) { rating = 'Viral / Elite'; color = '#22c55e'; }
    else if (erF >= bm.good) { rating = 'High / Great'; color = '#4ade80'; }
    else if (erF >= bm.avg) { rating = 'Good / Average'; color = '#f59e0b'; }

    kTotal.v.textContent = total.toLocaleString('en-US');
    kErF.v.textContent = `${erF.toFixed(2)}%`;
    kErV.v.textContent = `${erV.toFixed(2)}%`;
    kRating.v.textContent = rating;
    kRating.v.style.color = color;

    noteBox.textContent = `${bm.name} Benchmark: Average ~${bm.avg}%, Good ≥${bm.good}%, Elite ≥${bm.high}%. Your ER by followers is ${erF.toFixed(2)}% (${rating}) and ER by reach/views is ${erV.toFixed(2)}%.`;

    lastReport = [
      `Social Engagement Report (${bm.name}) - Tools Maya`,
      `Total Engagements: ${total.toLocaleString('en-US')}`,
      `ER by Followers: ${erF.toFixed(2)}% (${rating})`,
      `ER by Reach/Views: ${erV.toFixed(2)}%`,
      `Benchmark: Avg ${bm.avg}% | Good ${bm.good}% | Elite ${bm.high}%`
    ].join('\n');
  }

  [platSel, follIn, viewsIn, likesIn, commIn, shareIn, savesIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(lastReport).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Engagement Report'; }, 1200);
    }).catch(() => {});
  });

  calc();
}
