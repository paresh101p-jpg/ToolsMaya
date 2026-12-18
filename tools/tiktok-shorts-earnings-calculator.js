export function mount(container) {
  container.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    .ttcalc-wrap { max-width: 960px; margin: 0 auto; font-family: system-ui, -apple-system, sans-serif; color: var(--text, #e2e8f0); }
    .ttcalc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    @media (max-width: 780px) { .ttcalc-grid { grid-template-columns: 1fr; } }
    .ttcalc-card { background: var(--card, #111827); border: 1px solid var(--border, #1f2937); border-radius: 14px; padding: 18px; }
    .ttcalc-field { margin-bottom: 12px; }
    .ttcalc-label { display: block; font-size: 12px; font-weight: 600; color: var(--muted, #9ca3af); margin-bottom: 5px; text-transform: uppercase; letter-spacing: .04em; }
    .ttcalc-input, .ttcalc-select { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #0f172a); color: var(--text, #f9fafb); font-size: 14px; box-sizing: border-box; }
    .ttcalc-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .ttcalc-btn-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
    .ttcalc-btn { padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border, #374151); background: var(--bg, #1f2937); color: var(--text, #f9fafb); cursor: pointer; font-weight: 600; font-size: 13px; }
    .ttcalc-btn-primary { background: linear-gradient(135deg, #fe2c55, #25f4ee); border: none; color: #090d16; }
    .ttcalc-stat { background: rgba(255,255,255,.03); border: 1px solid var(--border, #1f2937); border-radius: 12px; padding: 14px; margin-bottom: 12px; }
    .ttcalc-stat-title { font-size: 12px; color: var(--muted, #9ca3af); margin-bottom: 4px; }
    .ttcalc-stat-val { font-size: 24px; font-weight: 800; color: #fff; }
    .ttcalc-stat-sub { font-size: 12px; color: var(--muted, #9ca3af); margin-top: 4px; }
    .ttcalc-bar-bg { height: 8px; background: #1f2937; border-radius: 999px; overflow: hidden; margin-top: 8px; }
    .ttcalc-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #25f4ee, #fe2c55); transition: width .25s ease; }
  `;
  container.appendChild(style);

  const currencies = {
    USD: { symbol: '$', rate: 1, name: 'USD ($)' },
    EUR: { symbol: '€', rate: 0.92, name: 'EUR (€)' },
    GBP: { symbol: '£', rate: 0.79, name: 'GBP (£)' },
    INR: { symbol: '₹', rate: 84.5, name: 'INR (₹)' },
    CAD: { symbol: 'C$', rate: 1.41, name: 'CAD (C$)' },
    AUD: { symbol: 'A$', rate: 1.56, name: 'AUD (A$)' },
    JPY: { symbol: '¥', rate: 154, name: 'JPY (¥)' },
    AED: { symbol: 'AED ', rate: 3.67, name: 'AED' },
    SGD: { symbol: 'S$', rate: 1.35, name: 'SGD (S$)' },
    BRL: { symbol: 'R$', rate: 5.8, name: 'BRL (R$)' },
    IDR: { symbol: 'Rp', rate: 15900, name: 'IDR (Rp)' },
    SAR: { symbol: 'SAR ', rate: 3.75, name: 'SAR' }
  };

  const wrap = document.createElement('div');
  wrap.className = 'ttcalc-wrap';
  const grid = document.createElement('div');
  grid.className = 'ttcalc-grid';

  const left = document.createElement('div');
  left.className = 'ttcalc-card';

  const right = document.createElement('div');
  right.className = 'ttcalc-card';

  function makeSelect(label, options) {
    const f = document.createElement('div');
    f.className = 'ttcalc-field';
    const l = document.createElement('label');
    l.className = 'ttcalc-label';
    l.textContent = label;
    const s = document.createElement('select');
    s.className = 'ttcalc-select';
    options.forEach(([val, txt]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = txt;
      s.appendChild(o);
    });
    f.append(l, s);
    return { f, s };
  }

  function makeInput(label, defVal) {
    const f = document.createElement('div');
    f.className = 'ttcalc-field';
    const l = document.createElement('label');
    l.className = 'ttcalc-label';
    l.textContent = label;
    const i = document.createElement('input');
    i.type = 'number';
    i.min = '0';
    i.value = String(defVal);
    i.className = 'ttcalc-input';
    f.append(l, i);
    return { f, i };
  }

  const rowTop = document.createElement('div');
  rowTop.className = 'ttcalc-row2';
  const plat = makeSelect('Platform', [
    ['tiktok', 'TikTok (Creator Rewards)'],
    ['shorts', 'YouTube Shorts (Ad Share)']
  ]);
  const curr = makeSelect('Currency', Object.entries(currencies).map(([k, v]) => [k, v.name]));
  rowTop.append(plat.f, curr.f);

  const tier = makeSelect('Audience / Niche Tier', [
    ['1.0', 'Tier 1 (US, UK, CA, AU — High RPM)'],
    ['0.55', 'Tier 2 (EU, UAE, SG, JP — Medium RPM)'],
    ['0.22', 'Tier 3 (IN, BR, ID, Global — Volume RPM)']
  ]);

  const views = makeInput('Total Video Views', 100000);
  const rowMetrics1 = document.createElement('div');
  rowMetrics1.className = 'ttcalc-row2';
  const likes = makeInput('Likes', 8500);
  const comments = makeInput('Comments', 420);
  rowMetrics1.append(likes.f, comments.f);

  const rowMetrics2 = document.createElement('div');
  rowMetrics2.className = 'ttcalc-row2';
  const shares = makeInput('Shares / Reposts', 310);
  const saves = makeInput('Saves / Bookmarks', 640);
  rowMetrics2.append(shares.f, saves.f);

  const followers = makeInput('Account Followers', 25000);

  const btnRow = document.createElement('div');
  btnRow.className = 'ttcalc-btn-row';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'ttcalc-btn ttcalc-btn-primary';
  copyBtn.textContent = 'Copy Results Summary';
  const resetBtn = document.createElement('button');
  resetBtn.className = 'ttcalc-btn';
  resetBtn.textContent = 'Reset';
  btnRow.append(copyBtn, resetBtn);

  left.append(rowTop, tier.f, views.f, rowMetrics1, rowMetrics2, followers.f, btnRow);

  // Right stats
  function makeStat(title) {
    const box = document.createElement('div');
    box.className = 'ttcalc-stat';
    const t = document.createElement('div');
    t.className = 'ttcalc-stat-title';
    t.textContent = title;
    const v = document.createElement('div');
    v.className = 'ttcalc-stat-val';
    const s = document.createElement('div');
    s.className = 'ttcalc-stat-sub';
    box.append(t, v, s);
    return { box, v, s };
  }

  const statEarn = makeStat('Estimated Video Earnings');
  const statEng = makeStat('Engagement Rate');
  const statBrand = makeStat('Estimated Brand Deal Rate');
  const statViral = makeStat('Viral Potential Score');

  const barBg = document.createElement('div');
  barBg.className = 'ttcalc-bar-bg';
  const barFill = document.createElement('div');
  barFill.className = 'ttcalc-bar-fill';
  barBg.appendChild(barFill);
  statViral.box.appendChild(barBg);

  right.append(statEarn.box, statEng.box, statBrand.box, statViral.box);
  grid.append(left, right);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  function fmtMoney(usd, code) {
    const c = currencies[code] || currencies.USD;
    const val = usd * c.rate;
    const digits = c.rate >= 50 ? 0 : 2;
    return `${c.symbol}${val.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
  }

  function calculate() {
    const v = Math.max(0, Number(views.i.value) || 0);
    const l = Math.max(0, Number(likes.i.value) || 0);
    const c = Math.max(0, Number(comments.i.value) || 0);
    const sh = Math.max(0, Number(shares.i.value) || 0);
    const sv = Math.max(0, Number(saves.i.value) || 0);
    const f = Math.max(1, Number(followers.i.value) || 1);
    const mult = Number(tier.s.value) || 1;
    const code = curr.s.value;

    const totalEng = l + c + sh + sv;
    const engByViews = v > 0 ? (totalEng / v) * 100 : 0;
    const engByFollowers = (totalEng / f) * 100;

    // Base RPM in USD per 1,000 views
    const isTikTok = plat.s.value === 'tiktok';
    const rpmLow = (isTikTok ? 0.35 : 0.04) * mult;
    const rpmHigh = (isTikTok ? 1.15 : 0.14) * mult;

    const earnLow = (v / 1000) * rpmLow;
    const earnHigh = (v / 1000) * rpmHigh;

    statEarn.v.textContent = `${fmtMoney(earnLow, code)} – ${fmtMoney(earnHigh, code)}`;
    statEarn.s.textContent = `Est. RPM: ${fmtMoney(rpmLow, code)} – ${fmtMoney(rpmHigh, code)} per 1K views`;

    statEng.v.textContent = `${engByViews.toFixed(2)}%`;
    statEng.s.textContent = `${totalEng.toLocaleString()} total interactions (${engByFollowers.toFixed(1)}% of followers)`;

    // Brand sponsorship estimate
    const brandLow = Math.max(25, (f / 1000) * 6 * mult);
    const brandHigh = Math.max(75, (f / 1000) * 18 * mult);
    statBrand.v.textContent = `${fmtMoney(brandLow, code)} – ${fmtMoney(brandHigh, code)}`;
    statBrand.s.textContent = 'Typical sponsored post range based on followers & niche';

    // Viral score (0-100)
    const weighted = engByViews * 4.5 + (v > 0 ? ((sh + sv) / v) * 400 : 0);
    const score = Math.min(100, Math.max(0, Math.round(weighted)));
    statViral.v.textContent = `${score} / 100`;
    statViral.s.textContent = score >= 75 ? 'High viral momentum!' : score >= 45 ? 'Solid engagement' : 'Room to improve hook & shares';
    barFill.style.width = `${score}%`;
  }

  [plat.s, curr.s, tier.s, views.i, likes.i, comments.i, shares.i, saves.i, followers.i].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.onclick = () => {
    const text = [
      `Platform: ${plat.s.options[plat.s.selectedIndex].text}`,
      `Views: ${Number(views.i.value).toLocaleString()}`,
      `Engagement Rate: ${statEng.v.textContent}`,
      `Estimated Earnings: ${statEarn.v.textContent}`,
      `Brand Deal Estimate: ${statBrand.v.textContent}`,
      `Viral Score: ${statViral.v.textContent}`
    ].join('\n');
    navigator.clipboard?.writeText(text);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy Results Summary'; }, 1500);
  };

  resetBtn.onclick = () => {
    views.i.value = '100000';
    likes.i.value = '8500';
    comments.i.value = '420';
    shares.i.value = '310';
    saves.i.value = '640';
    followers.i.value = '25000';
    calculate();
  };

  calculate();
}
