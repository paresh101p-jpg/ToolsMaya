/*
 * Credit Card Payoff Calculator — 100% client-side.
 * Multi-card debt payoff with avalanche vs snowball strategy comparison.
 * Includes extra monthly payment, lump-sum windfall, strict validation,
 * accurate interest calculation, and month-by-month amortization schedule.
 */

const inputStyle = 'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
  ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
];

const DEFAULT_CARDS = [
  { balance: 5000, apr: 24.99, min: 125 },
  { balance: 3000, apr: 19.99, min: 75 },
  { balance: 1200, apr: 14.99, min: 30 }
];

export function mount(container) {
  let CUR = 'USD';

  function money(n) {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, maximumFractionDigits: 2 }).format(Number(n) || 0);
    } catch {
      return CUR + ' ' + (Number(n) || 0).toFixed(2);
    }
  }

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <div style="display:flex;gap:8px;align-items:center;">
        <label for="cc-currency" style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Currency</label>
        <select id="cc-currency" style="${selectStyle}"></select>
      </div>

      <section id="cc-input-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;">Payoff Strategy &amp; Budget</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="cc-total-pay" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Total Monthly Payment</label>
            <input id="cc-total-pay" type="number" min="0" step="0.01" value="500" style="${inputStyle}" />
          </div>
          <div>
            <label for="cc-strategy" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Table Strategy</label>
            <select id="cc-strategy" style="${selectStyle}">
              <option value="avalanche">Avalanche (highest APR first)</option>
              <option value="snowball">Snowball (lowest balance first)</option>
            </select>
          </div>
          <div>
            <label for="cc-extra-pay" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra Monthly Payment</label>
            <input id="cc-extra-pay" type="number" min="0" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label for="cc-windfall" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Lump-Sum Windfall</label>
            <input id="cc-windfall" type="number" min="0" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label for="cc-windfall-month" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Windfall Month</label>
            <input id="cc-windfall-month" type="number" min="1" max="600" step="1" value="1" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;gap:8px;">
            <button id="cc-add-card" type="button" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.88rem;">+ Add Card</button>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Credit Cards</h3>
        <div id="cc-cards" style="display:flex;flex-direction:column;gap:8px;min-width:0;"></div>
      </section>

      <section id="cc-bt-section" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">0% APR Balance Transfer Savings</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;min-width:0;margin-bottom:12px;">
          <div>
            <label for="cc-bt-fee" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Transfer Fee (%)</label>
            <input id="cc-bt-fee" type="number" min="0" max="20" step="0.1" value="3" style="${inputStyle}" />
          </div>
          <div>
            <label for="cc-bt-promo-months" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Promo Months</label>
            <input id="cc-bt-promo-months" type="number" min="0" max="60" step="1" value="18" style="${inputStyle}" />
          </div>
          <div>
            <label for="cc-bt-promo-apr" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Intro APR (%)</label>
            <input id="cc-bt-promo-apr" type="number" min="0" max="50" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label for="cc-bt-post-apr" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Post-Promo APR (%)</label>
            <input id="cc-bt-post-apr" type="number" min="0" max="100" step="0.01" value="24.99" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;">
            <div style="font-size:0.78rem;color:var(--muted);">Transfer Fee</div>
            <div style="font-size:1.15rem;font-weight:700;" id="res-bt-fee">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;">
            <div style="font-size:0.78rem;color:var(--muted);">BT Payoff Months</div>
            <div style="font-size:1.15rem;font-weight:700;" id="res-bt-months">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;">
            <div style="font-size:0.78rem;color:var(--muted);">BT Total Cost</div>
            <div style="font-size:1.15rem;font-weight:700;" id="res-bt-cost">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;">
            <div style="font-size:0.78rem;color:var(--muted);">Savings vs Avalanche</div>
            <div style="font-size:1.15rem;font-weight:700;color:#10b981;" id="res-bt-saved">–</div>
          </div>
        </div>
        <p id="cc-bt-note" style="font-size:0.82rem;color:var(--muted);margin:10px 0 0;"></p>
      </section>

      <section id="cc-result-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;">Strategy Comparison</h3>
        <div id="cc-neg-amort-alert" role="status" style="display:none;background:rgba(245,158,11,0.12);border:1px solid #f59e0b;color:#b45309;border-radius:8px;padding:10px 12px;font-size:0.84rem;margin-bottom:12px;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Avalanche Months</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-ava-months">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Avalanche Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-ava-interest">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Snowball Months</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-sno-months">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Snowball Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-sno-interest">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Best Strategy</div>
            <div style="font-size:1.1rem;font-weight:700;" id="res-best">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Interest Saved</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-saved">–</div>
          </div>
        </div>
        <div id="cc-payoff-chart-wrap" style="margin:14px 0 6px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:0.8rem;color:var(--muted);">
            <strong style="color:var(--text);">Remaining Balance Curve</strong>
            <span style="display:inline-flex;gap:12px;align-items:center;">
              <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:10px;height:3px;background:#10b981;display:inline-block;border-radius:2px;"></span>Avalanche</span>
              <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:10px;height:3px;background:#ef4444;display:inline-block;border-radius:2px;"></span>Snowball</span>
            </span>
          </div>
          <svg id="cc-payoff-chart" viewBox="0 0 600 180" style="width:100%;height:auto;display:block;" role="img" aria-label="Avalanche vs Snowball remaining balance curve"></svg>
        </div>
        <p id="cc-status" role="alert" style="font-size:0.85rem;color:var(--muted);margin:10px 0;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;min-width:0;">
          <button id="btn-copy" type="button" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" type="button" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" type="button" class="btn-ghost btn-sm">Reset Defaults</button>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Month-by-Month Breakdown (<span id="cc-table-label">Avalanche</span>)</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Month</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Payment</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Interest</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Principal</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Balance</th>
              </tr>
            </thead>
            <tbody id="amort-table"></tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#cc-status');
  const cardsEl = q('#cc-cards');
  const copyBtn = q('#btn-copy');

  const curSel = q('#cc-currency');
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code;
    o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curSel.value = CUR;
  curSel.addEventListener('change', () => { CUR = curSel.value; renderResults(); });

  function buildCardRow(card = { balance: 0, apr: 20, min: 50 }) {
    const row = document.createElement('div');
    row.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;align-items:end;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;';
    row.innerHTML = `
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Balance</label>
        <input type="number" min="0" step="0.01" value="${card.balance}" class="cc-bal" aria-label="Card balance" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">APR (%)</label>
        <input type="number" min="0" max="100" step="0.01" value="${card.apr}" class="cc-apr" aria-label="Card APR percent" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Min Payment</label>
        <input type="number" min="0" step="0.01" value="${card.min}" class="cc-min" aria-label="Card minimum payment" style="${inputStyle}" />
      </div>
      <button type="button" class="cc-rm" aria-label="Remove card" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:#fee2e2;color:#b91c1c;cursor:pointer;font-size:0.8rem;">×</button>
    `;
    row.querySelector('.cc-rm').addEventListener('click', () => { row.remove(); renderResults(); });
    row.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('input', renderResults);
      inp.addEventListener('change', renderResults);
    });
    return row;
  }

  function clearOutputs(message) {
    status.style.color = '#ef4444';
    status.textContent = message;
    ['#res-ava-months', '#res-ava-interest', '#res-sno-months', '#res-sno-interest', '#res-best', '#res-saved',
     '#res-bt-fee', '#res-bt-months', '#res-bt-cost', '#res-bt-saved']
      .forEach((id) => { q(id).textContent = '–'; });
    q('#cc-bt-note').textContent = '';
    const negAlert = q('#cc-neg-amort-alert');
    if (negAlert) { negAlert.style.display = 'none'; negAlert.textContent = ''; }
    const chart = q('#cc-payoff-chart');
    if (chart) chart.replaceChildren();
    q('#amort-table').replaceChildren();
    copyBtn.disabled = true;
    copyBtn.style.opacity = '0.5';
    copyBtn.style.cursor = 'not-allowed';
  }

  function parseNumberStrict(el, label, min, max) {
    const raw = el.value.trim();
    if (raw === '') return { error: `${label} is required.` };
    const n = Number(raw);
    if (!Number.isFinite(n)) return { error: `${label} must be a valid number.` };
    if (n < min || n > max) return { error: `${label} must be between ${min} and ${max}.` };
    return { value: n };
  }

  function simulate(cardsIn, monthlyBudget, windfall, windfallMonth, strategy) {
    const cards = cardsIn.map((c) => ({ balance: c.balance, apr: c.apr, min: c.min }));
    let totalInterest = 0;
    let totalPaid = 0;
    let month = 0;
    const schedule = [];

    while (cards.some((c) => c.balance > 0.005) && month < 1200) {
      month++;
      let interestThisMonth = 0;

      // Accurate monthly interest on pre-interest balance
      cards.forEach((c) => {
        if (c.balance <= 0.005) return;
        const intr = c.balance * (c.apr / 100 / 12);
        c.balance += intr;
        interestThisMonth += intr;
        totalInterest += intr;
      });

      // Minimum payments first
      let paidThisMonth = 0;
      cards.forEach((c) => {
        if (c.balance <= 0.005) return;
        const minPay = Math.min(c.min, c.balance);
        c.balance -= minPay;
        paidThisMonth += minPay;
      });

      // Remaining budget + optional windfall directed at target card
      let extra = Math.max(0, monthlyBudget - paidThisMonth) + (month === windfallMonth ? windfall : 0);
      while (extra > 0.005) {
        let targetIdx = -1;
        if (strategy === 'avalanche') {
          let maxApr = -1;
          cards.forEach((c, i) => {
            if (c.balance > 0.005 && c.apr > maxApr) { maxApr = c.apr; targetIdx = i; }
          });
        } else {
          let minBal = Infinity;
          cards.forEach((c, i) => {
            if (c.balance > 0.005 && c.balance < minBal) { minBal = c.balance; targetIdx = i; }
          });
        }
        if (targetIdx < 0) break;
        const pay = Math.min(extra, cards[targetIdx].balance);
        cards[targetIdx].balance -= pay;
        paidThisMonth += pay;
        extra -= pay;
      }

      const endBalance = cards.reduce((s, c) => s + Math.max(0, c.balance), 0);
      totalPaid += paidThisMonth;
      schedule.push({
        month,
        paid: paidThisMonth,
        interest: interestThisMonth,
        principal: Math.max(0, paidThisMonth - interestThisMonth),
        balance: endBalance
      });
    }

    return { months: month, interest: totalInterest, total: totalPaid, valid: month < 1200, schedule };
  }

  function simulateBalanceTransfer(totalBalance, feePct, promoMonths, promoApr, postApr, monthlyBudget, windfall, windfallMonth) {
    const fee = totalBalance * (feePct / 100);
    let balance = totalBalance + fee;
    let totalInterest = 0;
    let month = 0;
    while (balance > 0.005 && month < 1200) {
      month++;
      const apr = month <= promoMonths ? promoApr : postApr;
      const intr = balance * (apr / 100 / 12);
      balance += intr;
      totalInterest += intr;
      const pay = monthlyBudget + (month === windfallMonth ? windfall : 0);
      balance -= Math.min(pay, balance);
    }
    return {
      fee,
      months: month,
      interest: totalInterest,
      totalCost: fee + totalInterest,
      valid: month < 1200,
    };
  }

  function renderChart(avaSchedule, snoSchedule, startBalance) {
    const svg = q('#cc-payoff-chart');
    if (!svg) return;
    svg.replaceChildren();
    const NS = 'http://www.w3.org/2000/svg';
    const W = 600;
    const H = 180;
    const padL = 48;
    const padR = 14;
    const padT = 12;
    const padB = 26;
    const maxM = Math.max(avaSchedule.length, snoSchedule.length, 1);
    const maxB = Math.max(startBalance, 1);
    const xOf = (m) => padL + (m / maxM) * (W - padL - padR);
    const yOf = (b) => padT + (1 - Math.max(0, b) / maxB) * (H - padT - padB);

    [0, 0.5, 1].forEach((f) => {
      const y = yOf(maxB * f);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', String(padL));
      line.setAttribute('x2', String(W - padR));
      line.setAttribute('y1', String(y.toFixed(1)));
      line.setAttribute('y2', String(y.toFixed(1)));
      line.setAttribute('stroke', 'currentColor');
      line.setAttribute('stroke-opacity', '0.14');
      svg.appendChild(line);

      const label = document.createElementNS(NS, 'text');
      label.setAttribute('x', String(padL - 6));
      label.setAttribute('y', String((y + 4).toFixed(1)));
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('font-size', '10');
      label.setAttribute('fill', 'currentColor');
      label.setAttribute('fill-opacity', '0.6');
      label.textContent = `$${Math.round(maxB * f).toLocaleString('en-US')}`;
      svg.appendChild(label);
    });

    const addCurve = (schedule, color) => {
      const pts = [`${xOf(0).toFixed(1)},${yOf(startBalance).toFixed(1)}`];
      schedule.forEach((row) => {
        pts.push(`${xOf(row.month).toFixed(1)},${yOf(row.balance).toFixed(1)}`);
      });
      const poly = document.createElementNS(NS, 'polyline');
      poly.setAttribute('fill', 'none');
      poly.setAttribute('stroke', color);
      poly.setAttribute('stroke-width', '2.5');
      poly.setAttribute('stroke-linejoin', 'round');
      poly.setAttribute('points', pts.join(' '));
      svg.appendChild(poly);
    };

    addCurve(snoSchedule, '#ef4444');
    addCurve(avaSchedule, '#10b981');

    const xLabel = document.createElementNS(NS, 'text');
    xLabel.setAttribute('x', String((padL + W - padR) / 2));
    xLabel.setAttribute('y', String(H - 6));
    xLabel.setAttribute('text-anchor', 'middle');
    xLabel.setAttribute('font-size', '10');
    xLabel.setAttribute('fill', 'currentColor');
    xLabel.setAttribute('fill-opacity', '0.6');
    xLabel.textContent = `Months (0 to ${maxM})`;
    svg.appendChild(xLabel);
  }

  function renderResults() {
    const strategy = q('#cc-strategy').value;
    q('#cc-table-label').textContent = strategy === 'avalanche' ? 'Avalanche' : 'Snowball';

    const payCheck = parseNumberStrict(q('#cc-total-pay'), 'Total monthly payment', 0.01, 1000000);
    if (payCheck.error) return clearOutputs(payCheck.error);
    const extraCheck = parseNumberStrict(q('#cc-extra-pay'), 'Extra monthly payment', 0, 1000000);
    if (extraCheck.error) return clearOutputs(extraCheck.error);
    const wfCheck = parseNumberStrict(q('#cc-windfall'), 'Lump-sum windfall', 0, 10000000);
    if (wfCheck.error) return clearOutputs(wfCheck.error);
    const wfMonthCheck = parseNumberStrict(q('#cc-windfall-month'), 'Windfall month', 1, 600);
    if (wfMonthCheck.error) return clearOutputs(wfMonthCheck.error);

    const cardList = [];
    for (const row of [...cardsEl.children]) {
      const bal = parseNumberStrict(row.querySelector('.cc-bal'), 'Card balance', 0, 10000000);
      if (bal.error) return clearOutputs(bal.error);
      const apr = parseNumberStrict(row.querySelector('.cc-apr'), 'Card APR', 0, 100);
      if (apr.error) return clearOutputs(apr.error);
      const min = parseNumberStrict(row.querySelector('.cc-min'), 'Minimum payment', 0, 1000000);
      if (min.error) return clearOutputs(min.error);
      if (bal.value > 0) cardList.push({ balance: bal.value, apr: apr.value, min: min.value });
    }

    if (cardList.length === 0) {
      return clearOutputs('Please add at least one card with a balance greater than 0.');
    }

    const monthlyBudget = payCheck.value + extraCheck.value;
    const minNeeded = cardList.reduce((s, c) => s + c.min, 0);
    if (monthlyBudget < minNeeded) {
      return clearOutputs(`Total monthly budget (${money(monthlyBudget)}) must cover minimum payments (${money(minNeeded)}).`);
    }

    const ava = simulate(cardList, monthlyBudget, wfCheck.value, Math.round(wfMonthCheck.value), 'avalanche');
    const sno = simulate(cardList, monthlyBudget, wfCheck.value, Math.round(wfMonthCheck.value), 'snowball');
    const startBalance = cardList.reduce((s, c) => s + c.balance, 0);

    // Minimum payment negative-amortization warning
    const negCards = cardList.filter((c) => c.min <= c.balance * (c.apr / 100 / 12));
    const negAlert = q('#cc-neg-amort-alert');
    if (negCards.length > 0) {
      negAlert.style.display = 'block';
      negAlert.textContent = `Minimum payment warning: ${negCards.length} card${negCards.length > 1 ? 's have' : ' has'} a minimum payment that does not cover the first month's interest. Balances can grow if you only pay minimums.`;
    } else {
      negAlert.style.display = 'none';
      negAlert.textContent = '';
    }

    // Balance transfer comparison
    const btFeeCheck = parseNumberStrict(q('#cc-bt-fee'), 'Transfer fee', 0, 20);
    const btPromoCheck = parseNumberStrict(q('#cc-bt-promo-months'), 'Promo months', 0, 60);
    const btPromoAprCheck = parseNumberStrict(q('#cc-bt-promo-apr'), 'Intro APR', 0, 50);
    const btPostAprCheck = parseNumberStrict(q('#cc-bt-post-apr'), 'Post-promo APR', 0, 100);
    if (!btFeeCheck.error && !btPromoCheck.error && !btPromoAprCheck.error && !btPostAprCheck.error) {
      const bt = simulateBalanceTransfer(
        startBalance,
        btFeeCheck.value,
        Math.round(btPromoCheck.value),
        btPromoAprCheck.value,
        btPostAprCheck.value,
        monthlyBudget,
        wfCheck.value,
        Math.round(wfMonthCheck.value)
      );
      q('#res-bt-fee').textContent = money(bt.fee);
      q('#res-bt-months').textContent = bt.valid ? String(bt.months) : '–';
      q('#res-bt-cost').textContent = bt.valid ? money(bt.totalCost) : '–';
      if (bt.valid && ava.valid) {
        const diff = ava.interest - bt.totalCost;
        q('#res-bt-saved').textContent = diff >= 0 ? money(diff) : `-${money(Math.abs(diff))}`;
        q('#res-bt-saved').style.color = diff >= 0 ? '#10b981' : '#ef4444';
        q('#cc-bt-note').textContent = diff >= 0
          ? `Moving ${money(startBalance)} to a ${btPromoAprCheck.value}% intro APR (${btFeeCheck.value}% fee) saves ${money(diff)} vs Avalanche.`
          : `The ${btFeeCheck.value}% transfer fee plus post-promo interest costs ${money(Math.abs(diff))} more than Avalanche.`;
      }
    }

    renderChart(ava.schedule, sno.schedule, startBalance);

    q('#res-ava-months').textContent = ava.valid ? String(ava.months) : '–';
    q('#res-ava-interest').textContent = ava.valid ? money(ava.interest) : '–';
    q('#res-sno-months').textContent = sno.valid ? String(sno.months) : '–';
    q('#res-sno-interest').textContent = sno.valid ? money(sno.interest) : '–';

    let best = '–';
    let saved = 0;
    if (ava.valid && sno.valid) {
      if (Math.abs(ava.interest - sno.interest) < 0.01) {
        best = 'Tie';
      } else if (ava.interest < sno.interest) {
        best = 'Avalanche';
        saved = sno.interest - ava.interest;
      } else {
        best = 'Snowball';
        saved = ava.interest - sno.interest;
      }
    } else if (ava.valid) {
      best = 'Avalanche';
    } else if (sno.valid) {
      best = 'Snowball';
    }

    q('#res-best').textContent = best;
    q('#res-saved').textContent = saved > 0 ? money(saved) : '$0.00';

    copyBtn.disabled = false;
    copyBtn.style.opacity = '1';
    copyBtn.style.cursor = 'pointer';

    status.style.color = 'var(--badge-text, #10b981)';
    status.textContent = best === 'Tie'
      ? 'Avalanche and Snowball cost the same total interest for these cards.'
      : `${best} saves ${money(saved)} in interest vs the other strategy.`;

    const sel = strategy === 'avalanche' ? ava : sno;
    const tbody = q('#amort-table');
    tbody.replaceChildren();
    for (const row of sel.schedule.slice(0, 60)) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      [
        { text: String(row.month), align: 'left' },
        { text: money(row.paid), align: 'right' },
        { text: money(row.interest), align: 'right' },
        { text: money(row.principal), align: 'right' },
        { text: money(row.balance), align: 'right', bold: true }
      ].forEach((cell) => {
        const td = document.createElement('td');
        td.textContent = cell.text;
        td.style.cssText = `padding:6px 4px;text-align:${cell.align};${cell.bold ? 'font-weight:600;' : ''}`;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
  }

  function resetDefaults() {
    CUR = 'USD';
    curSel.value = 'USD';
    q('#cc-total-pay').value = '500';
    q('#cc-strategy').value = 'avalanche';
    q('#cc-extra-pay').value = '0';
    q('#cc-windfall').value = '0';
    q('#cc-windfall-month').value = '1';
    q('#cc-bt-fee').value = '3';
    q('#cc-bt-promo-months').value = '18';
    q('#cc-bt-promo-apr').value = '0';
    q('#cc-bt-post-apr').value = '24.99';
    cardsEl.replaceChildren();
    DEFAULT_CARDS.forEach((c) => cardsEl.appendChild(buildCardRow(c)));
    renderResults();
  }

  q('#cc-add-card').addEventListener('click', () => {
    cardsEl.appendChild(buildCardRow());
    renderResults();
  });
  ['#cc-total-pay', '#cc-extra-pay', '#cc-windfall', '#cc-windfall-month',
   '#cc-bt-fee', '#cc-bt-promo-months', '#cc-bt-promo-apr', '#cc-bt-post-apr'].forEach((id) => {
    q(id).addEventListener('input', renderResults);
    q(id).addEventListener('change', renderResults);
  });
  q('#cc-strategy').addEventListener('change', renderResults);

  copyBtn.addEventListener('click', () => {
    if (copyBtn.disabled) return;
    const txt = `Credit Card Payoff — Avalanche: ${q('#res-ava-months').textContent} mo / ${q('#res-ava-interest').textContent} interest | Snowball: ${q('#res-sno-months').textContent} mo / ${q('#res-sno-interest').textContent} interest | Best: ${q('#res-best').textContent} | Saved: ${q('#res-saved').textContent}`;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #10b981)';
      status.textContent = 'Result copied to clipboard.';
    }).catch(() => {
      status.style.color = '#ef4444';
      status.textContent = 'Copy failed — please copy manually.';
    });
  });

  q('#btn-print').addEventListener('click', () => window.print());
  q('#btn-reset').addEventListener('click', resetDefaults);

  resetDefaults();
}
