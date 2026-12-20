const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) - United States' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Eurozone' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - United Kingdom' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) - India' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$) - Canada' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$) - Australia' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥) - Japan' },
  { code: 'AED', symbol: 'AED ', label: 'AED - UAE' },
  { code: 'SGD', symbol: 'S$', label: 'SGD (S$) - Singapore' },
  { code: 'CHF', symbol: 'CHF ', label: 'CHF - Switzerland' },
  { code: 'CNY', symbol: '¥', label: 'CNY (¥) - China' },
  { code: 'SAR', symbol: 'SAR ', label: 'SAR - Saudi Arabia' }
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function toMins(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

export function mount(container) {
  const wrap = el('div', 'max-width:940px;margin:0 auto;display:grid;gap:16px;font-family:inherit;');
  const cardCss = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelCss = 'display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;color:var(--text-muted,#9aa4b2);';
  const inputCss = 'width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';

  const topCard = el('div', cardCss + 'display:grid;gap:12px;');
  const opts = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;');
  function field(lbl, ctrl) {
    const d = el('div'); d.append(el('label', labelCss, lbl), ctrl); return d;
  }
  const curSel = el('select', inputCss);
  CURRENCIES.forEach((c) => {
    const o = el('option', '', c.label); o.value = c.code; curSel.appendChild(o);
  });
  const rateIn = el('input', inputCss); rateIn.type = 'number'; rateIn.min = '0'; rateIn.step = '0.5'; rateIn.value = '28';
  const otAfterIn = el('input', inputCss); otAfterIn.type = 'number'; otAfterIn.min = '1'; otAfterIn.value = '40';
  const otMultIn = el('input', inputCss); otMultIn.type = 'number'; otMultIn.min = '1'; otMultIn.step = '0.25'; otMultIn.value = '1.5';
  opts.append(field('Currency', curSel), field('Hourly Rate', rateIn), field('Overtime After (hrs/wk)', otAfterIn), field('Overtime Multiplier (×)', otMultIn));

  const tableWrap = el('div', 'overflow-x:auto;');
  const table = el('table', 'width:100%;border-collapse:collapse;font-size:0.86rem;min-width:520px;');
  const thead = el('thead');
  const htr = el('tr');
  ['Day', 'Start Time', 'End Time', 'Break (mins)', 'Hours'].forEach((h, i) => {
    htr.appendChild(el('th', `padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${i === 4 ? 'right' : 'left'};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`, h));
  });
  thead.appendChild(htr);
  const tbody = el('tbody');
  table.append(thead, tbody);
  tableWrap.appendChild(table);

  const dayRows = DAYS.map((day, i) => {
    const isWeekday = i < 5;
    const sIn = el('input', inputCss); sIn.type = 'time'; sIn.value = isWeekday ? '09:00' : '';
    const eIn = el('input', inputCss); eIn.type = 'time'; eIn.value = isWeekday ? '17:30' : '';
    const bIn = el('input', inputCss); bIn.type = 'number'; bIn.min = '0'; bIn.value = isWeekday ? '30' : '0';
    const hCell = el('td', 'padding:8px;text-align:right;font-weight:700;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));', '0.00');

    const tr = el('tr', i % 2 === 0 ? 'background:rgba(255,255,255,0.02);' : '');
    const tdDay = el('td', 'padding:8px;font-weight:600;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));', day);
    const tdS = el('td', 'padding:6px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));'); tdS.appendChild(sIn);
    const tdE = el('td', 'padding:6px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));'); tdE.appendChild(eIn);
    const tdB = el('td', 'padding:6px;border-bottom:1px solid var(--border,rgba(255,255,255,0.08));'); tdB.appendChild(bIn);
    tr.append(tdDay, tdS, tdE, tdB, hCell);
    tbody.appendChild(tr);
    return { day, sIn, eIn, bIn, hCell, hrs: 0 };
  });

  topCard.append(el('div', 'font-size:1.05rem;font-weight:700;', 'Weekly Time Card & Overtime Calculator'), opts, tableWrap);

  const outCard = el('div', cardCss + 'display:grid;gap:12px;');
  const kpiGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;');
  function kpi(lbl) {
    const b = el('div', 'padding:12px;border-radius:10px;background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.08));');
    const t = el('div', 'font-size:0.75rem;color:var(--text-muted,#9aa4b2);margin-bottom:4px;', lbl);
    const v = el('div', 'font-size:1.2rem;font-weight:800;', '-');
    b.append(t, v);
    return { b, v };
  }
  const kTotalH = kpi('Total Hours');
  const kRegH = kpi('Regular Hours');
  const kOtH = kpi('Overtime Hours');
  const kGross = kpi('Total Gross Pay');
  kpiGrid.append(kTotalH.b, kRegH.b, kOtH.b, kGross.b);

  const btnRow = el('div', 'display:flex;gap:10px;flex-wrap:wrap;');
  const csvBtn = el('button', 'padding:9px 14px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;', 'Download CSV Timesheet');
  csvBtn.type = 'button';
  const copyBtn = el('button', 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;', 'Copy Summary');
  copyBtn.type = 'button';
  btnRow.append(csvBtn, copyBtn);

  outCard.append(kpiGrid, btnRow);
  wrap.append(topCard, outCard, el('div', 'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:center;', '100% client-side payroll timesheet. 12 global currencies supported.'));
  container.replaceChildren(wrap);

  let lastSummary = '';

  function fmt(num) {
    const c = CURRENCIES.find((x) => x.code === curSel.value) || CURRENCIES[0];
    return `${c.symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function calc() {
    let total = 0;
    dayRows.forEach((r) => {
      const s = toMins(r.sIn.value);
      const e = toMins(r.eIn.value);
      const brk = Math.max(0, Number(r.bIn.value) || 0);
      if (s !== null && e !== null) {
        let diff = e - s;
        if (diff < 0) diff += 24 * 60;
        r.hrs = Math.max(0, (diff - brk) / 60);
      } else {
        r.hrs = 0;
      }
      r.hCell.textContent = r.hrs.toFixed(2);
      total += r.hrs;
    });

    const otAfter = Math.max(1, Number(otAfterIn.value) || 40);
    const otMult = Math.max(1, Number(otMultIn.value) || 1.5);
    const rate = Math.max(0, Number(rateIn.value) || 0);
    const reg = Math.min(total, otAfter);
    const ot = Math.max(0, total - otAfter);
    const gross = reg * rate + ot * rate * otMult;

    kTotalH.v.textContent = total.toFixed(2);
    kRegH.v.textContent = reg.toFixed(2);
    kOtH.v.textContent = ot.toFixed(2);
    kGross.v.textContent = fmt(gross);
    lastSummary = `Weekly Time Card Summary\nTotal Hours: ${total.toFixed(2)} (Regular: ${reg.toFixed(2)}, OT: ${ot.toFixed(2)})\nGross Pay: ${fmt(gross)}`;
  }

  [curSel, rateIn, otAfterIn, otMultIn].forEach((n) => {
    n.addEventListener('input', calc);
    n.addEventListener('change', calc);
  });
  dayRows.forEach((r) => [r.sIn, r.eIn, r.bIn].forEach((n) => n.addEventListener('input', calc)));

  csvBtn.addEventListener('click', () => {
    const rows = ['Day,Start,End,Break (mins),Hours', ...dayRows.map((r) => `${r.day},${r.sIn.value},${r.eIn.value},${r.bIn.value},${r.hrs.toFixed(2)}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'weekly-time-card.csv';
    a.click();
    URL.revokeObjectURL(url);
  });
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(lastSummary).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Summary'; }, 1200);
    }).catch(() => {});
  });

  calc();
}
