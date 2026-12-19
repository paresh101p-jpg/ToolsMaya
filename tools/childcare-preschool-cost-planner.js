// Childcare, Preschool & Kids Activity Cost Planner — 100% Client-Side
// Built for Tools Maya (toolsmaya.com)

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'INR', symbol: '₹' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'JPY', symbol: '¥' },
  { code: 'AED', symbol: 'د.إ' },
  { code: 'SGD', symbol: 'S$' },
  { code: 'CHF', symbol: 'CHF ' },
  { code: 'CNY', symbol: '¥' },
  { code: 'SAR', symbol: '﷼' },
  { code: 'BRL', symbol: 'R$' }
];

export function mount(container) {
  let state = {
    currency: 'USD',
    children: 1,
    siblingDiscountPct: 10,
    monthlyTuitionPerChild: 1250,
    afterSchoolPerChild: 200,
    activitiesPerChild: 120,
    suppliesMonthly: 80,
    annualTaxSavings: 600,
    parentNetIncomeMonthly: 4500
  };

  const styleCard = 'background:var(--card-bg,#fff);border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:16px;';
  const styleInput = 'width:100%;padding:8px 10px;border:1px solid var(--border-color,#d1d5db);border-radius:8px;font-size:0.9rem;background:var(--input-bg,#fff);color:var(--text-color,#111827);box-sizing:border-box;';
  const styleBtn = 'padding:8px 14px;border:none;border-radius:8px;font-weight:600;cursor:pointer;font-size:0.88rem;';

  container.textContent = '';
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;width:100%;min-width:0;font-family:inherit;';
  container.appendChild(root);

  const formCard = document.createElement('div');
  formCard.style.cssText = styleCard;
  formCard.innerHTML = `
    <h3 style="margin:0 0 12px 0;font-size:1rem;">Childcare & Kids Expenses</h3>
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));">
      <div>
        <label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Currency</label>
        <select id="cc-curr" style="${styleInput}">
          ${CURRENCIES.map(c => `<option value="${c.code}" ${c.code === state.currency ? 'selected' : ''}>${c.code} (${c.symbol.trim()})</option>`).join('')}
        </select>
      </div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Number of Children</label><input id="cc-kids" type="number" min="1" max="10" value="${state.children}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Sibling Discount (%)</label><input id="cc-disc" type="number" min="0" max="50" value="${state.siblingDiscountPct}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Daycare / Preschool / mo</label><input id="cc-tuit" type="number" min="0" value="${state.monthlyTuitionPerChild}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">After-School Care / mo</label><input id="cc-after" type="number" min="0" value="${state.afterSchoolPerChild}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Sports / Classes / mo</label><input id="cc-act" type="number" min="0" value="${state.activitiesPerChild}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Supplies & Meals / mo</label><input id="cc-sup" type="number" min="0" value="${state.suppliesMonthly}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">Annual Tax / FSA Credit</label><input id="cc-tax" type="number" min="0" value="${state.annualTaxSavings}" style="${styleInput}" /></div>
      <div><label style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:4px;">2nd Parent Net Income / mo</label><input id="cc-inc" type="number" min="0" value="${state.parentNetIncomeMonthly}" style="${styleInput}" /></div>
    </div>
  `;
  root.appendChild(formCard);

  const resCard = document.createElement('div');
  resCard.style.cssText = styleCard;
  resCard.innerHTML = `
    <h3 style="margin:0 0 12px 0;font-size:1rem;">Cost Breakdown & Income Impact</h3>
    <div id="cc-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px;"></div>
    <div id="cc-prog-wrap" style="display:none;margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;">
        <span id="cc-prog-txt">Exporting CSV...</span>
        <span id="cc-prog-pct">0%</span>
      </div>
      <div style="width:100%;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;">
        <div id="cc-prog-bar" style="width:0%;height:100%;background:#10b981;transition:width 0.15s;"></div>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button id="cc-csv" type="button" style="${styleBtn}background:#10b981;color:#fff;">Download Cost Plan CSV</button>
      <button id="cc-copy" type="button" style="${styleBtn}background:#374151;color:#fff;">Copy Summary</button>
    </div>
  `;
  root.appendChild(resCard);

  function sym() {
    const c = CURRENCIES.find(x => x.code === state.currency);
    return c ? c.symbol : '$';
  }

  function compute() {
    const k = Math.max(1, state.children);
    const disc = Math.min(50, Math.max(0, state.siblingDiscountPct)) / 100;
    const tuitionTotal = state.monthlyTuitionPerChild + (k - 1) * state.monthlyTuitionPerChild * (1 - disc);
    const grossMonthly = tuitionTotal + k * (state.afterSchoolPerChild + state.activitiesPerChild) + state.suppliesMonthly;
    const netMonthly = Math.max(0, grossMonthly - state.annualTaxSavings / 12);
    const netAnnual = netMonthly * 12;
    const netAfterChildcare = state.parentNetIncomeMonthly - netMonthly;
    const pctOfIncome = state.parentNetIncomeMonthly > 0 ? Math.round((netMonthly / state.parentNetIncomeMonthly) * 100) : 0;
    return { tuitionTotal, grossMonthly, netMonthly, netAnnual, netAfterChildcare, pctOfIncome };
  }

  function render() {
    const r = compute();
    const s = sym();
    resCard.querySelector('#cc-cards').innerHTML = `
      <div style="padding:12px;border-radius:8px;background:#eff6ff;border:1px solid #bfdbfe;text-align:center;">
        <div style="font-size:0.75rem;color:#1d4ed8;">Net Monthly Cost</div>
        <div style="font-size:1.2rem;font-weight:800;color:#1d4ed8;">${s}${Math.round(r.netMonthly).toLocaleString()}</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Net Annual Cost</div>
        <div style="font-size:1.15rem;font-weight:700;">${s}${Math.round(r.netAnnual).toLocaleString()}</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">% of 2nd Income</div>
        <div style="font-size:1.15rem;font-weight:700;">${r.pctOfIncome}%</div>
      </div>
      <div style="padding:12px;border-radius:8px;background:var(--bg-muted,#f9fafb);text-align:center;">
        <div style="font-size:0.75rem;color:#6b7280;">Net Gain Working</div>
        <div style="font-size:1.15rem;font-weight:700;color:${r.netAfterChildcare >= 0 ? '#10b981' : '#ef4444'};">${s}${Math.round(r.netAfterChildcare).toLocaleString()}/mo</div>
      </div>
    `;
  }

  formCard.querySelector('#cc-curr').addEventListener('change', e => { state.currency = e.target.value; render(); });
  formCard.querySelector('#cc-kids').addEventListener('input', e => { state.children = Math.max(1, Number(e.target.value) || 1); render(); });
  formCard.querySelector('#cc-disc').addEventListener('input', e => { state.siblingDiscountPct = Number(e.target.value) || 0; render(); });
  formCard.querySelector('#cc-tuit').addEventListener('input', e => { state.monthlyTuitionPerChild = Number(e.target.value) || 0; render(); });
  formCard.querySelector('#cc-after').addEventListener('input', e => { state.afterSchoolPerChild = Number(e.target.value) || 0; render(); });
  formCard.querySelector('#cc-act').addEventListener('input', e => { state.activitiesPerChild = Number(e.target.value) || 0; render(); });
  formCard.querySelector('#cc-sup').addEventListener('input', e => { state.suppliesMonthly = Number(e.target.value) || 0; render(); });
  formCard.querySelector('#cc-tax').addEventListener('input', e => { state.annualTaxSavings = Number(e.target.value) || 0; render(); });
  formCard.querySelector('#cc-inc').addEventListener('input', e => { state.parentNetIncomeMonthly = Number(e.target.value) || 0; render(); });

  resCard.querySelector('#cc-csv').addEventListener('click', () => {
    const wrap = resCard.querySelector('#cc-prog-wrap');
    const pctEl = resCard.querySelector('#cc-prog-pct');
    const bar = resCard.querySelector('#cc-prog-bar');
    wrap.style.display = 'block';
    let pct = 0;
    const timer = setInterval(() => {
      pct += 25;
      pctEl.textContent = `${pct}%`;
      bar.style.width = `${pct}%`;
      if (pct >= 100) {
        clearInterval(timer);
        const r = compute();
        const rows = [
          ['Metric', `Amount (${state.currency})`],
          ['Children', state.children],
          ['Gross Monthly Cost', r.grossMonthly.toFixed(2)],
          ['Net Monthly Cost (After Tax Credit)', r.netMonthly.toFixed(2)],
          ['Net Annual Cost', r.netAnnual.toFixed(2)],
          ['2nd Parent Net Gain Working/mo', r.netAfterChildcare.toFixed(2)]
        ];
        const blob = new Blob([rows.map(x => x.join(',')).join('\n')], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'childcare-cost-plan.csv';
        a.click();
      }
    }, 60);
  });

  resCard.querySelector('#cc-copy').addEventListener('click', async () => {
    const r = compute();
    const s = sym();
    const txt = `Childcare Plan (${state.children} child): Net ${s}${Math.round(r.netMonthly)}/mo (${s}${Math.round(r.netAnnual)}/yr) | ${r.pctOfIncome}% of 2nd income`;
    try {
      await navigator.clipboard.writeText(txt);
      const btn = resCard.querySelector('#cc-copy');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Summary'; }, 1500);
    } catch (_) {}
  });

  render();
}
