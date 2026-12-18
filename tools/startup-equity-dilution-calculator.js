/*
 * Startup Equity Dilution & Valuation Calculator — 100% client-side.
 * Model founders, option pool, SAFE/convertible notes and priced rounds.
 * Shows pre/post money, price per share, round-by-round dilution and a
 * final cap table with CSV export. Nothing is uploaded or stored on a server.
 */

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
  ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
];

const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const h3 = 'margin:0 0 10px;font-size:1.05rem;';
const inp = 'width:100%;padding:9px 10px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;font-family:inherit;';
const sel = 'width:100%;padding:9px 10px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;font-family:inherit;';
const btn = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.84rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:13px 18px;border-radius:11px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.96rem;font-weight:800;cursor:pointer;';
const label = 'display:block;font-size:0.76rem;opacity:0.8;margin-bottom:4px;';
const hint = 'font-size:0.74rem;color:var(--muted);line-height:1.5;margin-top:8px;';
const delBtn = 'padding:6px 10px;border-radius:8px;border:1px solid var(--border-outer);background:transparent;color:var(--danger);font-size:0.78rem;font-weight:700;cursor:pointer;';

function el(tag, attrs = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'html') n.innerHTML = v; // only static strings from this file
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
    else n.setAttribute(k, v);
  }
  (Array.isArray(children) ? children : [children]).forEach((c) => {
    if (c == null) return;
    n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return n;
}

function money(value, currency) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value || 0);
  } catch { return (currency || '') + ' ' + Math.round(value || 0).toLocaleString('en-US'); }
}
function price(value, currency) {
  if (!(value > 0)) return '—';
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
  } catch { return currency + ' ' + value.toFixed(4); }
}
function num(value) { return Math.round(value || 0).toLocaleString('en-US'); }
function pct(value) { return (value || 0).toFixed(2) + '%'; }
function val(node, fallback = 0) {
  const n = Number(node && node.value);
  return Number.isFinite(n) ? n : fallback;
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="${card}">
        <h3 style="${h3}">Startup Equity Dilution &amp; Valuation</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">Model your cap table through SAFE conversions and priced rounds. See who owns what, and how much each round dilutes you — all in your browser.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <div><label class="${label}" for="sed-currency">Currency</label><select id="sed-currency" style="${sel}"></select></div>
          <div><label class="${label}" for="sed-pool">Starting option pool (shares)</label><input id="sed-pool" type="number" min="0" step="100000" value="2000000" style="${inp}"/></div>
        </div>
        <div style="margin-top:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:0.9rem;">Founders &amp; existing holders</strong>
            <button type="button" id="sed-add-founder" class="${btn}">+ Add holder</button>
          </div>
          <div id="sed-founders" style="display:grid;gap:8px;margin-top:8px;"></div>
        </div>
        <div class="${hint}">Use whole shares. A typical starting point is 4,000,000 shares per founder. The option pool is part of your fully diluted count.</div>
      </section>

      <section style="${card}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:0.98rem;">Funding rounds</strong>
          <button type="button" id="sed-add-round" class="${btn}">+ Add round</button>
        </div>
        <div id="sed-rounds" style="display:grid;gap:12px;margin-top:10px;"></div>
        <div class="${hint}">SAFEs convert in the round where you list them. Conversion price is the lower of the valuation cap price and the discounted price. Option pool targets are expressed as a percentage of the fully diluted post-round cap table.</div>
      </section>

      <section style="${card}">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="sed-run" class="${primaryBtn}">Run projection</button>
          <button type="button" id="sed-sample" class="${btn}">Load sample</button>
          <button type="button" id="sed-clear" class="${btn}">Clear</button>
          <button type="button" id="sed-copy" class="${btn}">Copy summary</button>
          <button type="button" id="sed-csv" class="${btn}">Download CSV</button>
        </div>
        <div style="margin-top:12px;height:8px;border-radius:99px;background:var(--border-outer);overflow:hidden;">
          <div id="sed-bar" style="height:100%;width:0%;background:var(--primary);transition:width 0.15s;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:0.74rem;color:var(--muted);">
          <span id="sed-status">Ready.</span><span id="sed-pct">0%</span>
        </div>
      </section>

      <section style="${card}">
        <h3 style="${h3}">Result</h3>
        <div id="sed-summary" style="display:grid;gap:10px;"></div>
        <div style="overflow-x:auto;margin-top:14px;" id="sed-table-wrap"></div>
        <div id="sed-history" style="margin-top:14px;overflow-x:auto;"></div>
      </section>

      <p style="font-size:0.72rem;color:var(--muted);margin:0;">Estimates only. SAFE terms, pool top-ups and legal documents vary — check the real agreements and speak to a professional before relying on these numbers.</p>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let lastResult = null;

  function setStatus(msg, color = 'var(--muted)') {
    $('sed-status').textContent = msg;
    $('sed-status').style.color = color;
  }
  function progress(pctValue) {
    $('sed-bar').style.width = clamp(pctValue, 0, 100) + '%';
    $('sed-pct').textContent = Math.round(clamp(pctValue, 0, 100)) + '%';
  }
  let animationId = 0;
  function animateProgress(done) {
    const id = ++animationId;
    let p = 0;
    progress(0);
    const step = () => {
      if (id !== animationId) return; // a newer action took over
      p = Math.min(100, p + 8 + Math.random() * 14);
      progress(p);
      if (p < 100) requestAnimationFrame(step);
      else if (typeof done === 'function') done();
    };
    requestAnimationFrame(step);
  }

  /* ---------- dynamic rows ---------- */

  function addFounder(name = '', shares = '') {
    const row = el('div', { class: 'f-row', style: 'display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end;' }, [
      el('div', {}, [el('label', { class: label, text: 'Holder' }), el('input', { class: 'f-name', type: 'text', placeholder: 'e.g. Founder 1', value: name, style: inp })]),
      el('div', {}, [el('label', { class: label, text: 'Shares' }), el('input', { class: 'f-shares', type: 'number', min: '0', step: '100000', placeholder: '0', value: String(shares), style: inp })]),
      el('button', { type: 'button', class: 'f-del', style: delBtn, text: '✕', title: 'Remove holder', onclick: () => row.remove() })
    ]);
    $('sed-founders').appendChild(row);
  }

  function addSafe(host, data = {}) {
    const row = el('div', { class: 's-row', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr)) auto;gap:8px;align-items:end;padding:8px;border:1px dashed var(--border-outer);border-radius:10px;' }, [
      el('div', {}, [el('label', { class: label, text: 'Note name' }), el('input', { class: 's-name', type: 'text', placeholder: 'SAFE 1', value: data.name || '', style: inp })]),
      el('div', {}, [el('label', { class: label, text: 'Amount' }), el('input', { class: 's-amt', type: 'number', min: '0', step: '10000', placeholder: '0', value: data.amount != null ? String(data.amount) : '', style: inp })]),
      el('div', {}, [el('label', { class: label, text: 'Valuation cap' }), el('input', { class: 's-cap', type: 'number', min: '0', step: '100000', placeholder: '0 = none', value: data.cap != null ? String(data.cap) : '', style: inp })]),
      el('div', {}, [el('label', { class: label, text: 'Discount %' }), el('input', { class: 's-disc', type: 'number', min: '0', max: '99', step: '1', placeholder: '0', value: data.discount != null ? String(data.discount) : '', style: inp })]),
      el('button', { type: 'button', style: delBtn, text: '✕', title: 'Remove note', onclick: () => row.remove() })
    ]);
    host.appendChild(row);
  }

  function addRound(data = {}) {
    const safeHost = el('div', { class: 's-host', style: 'display:grid;gap:8px;margin-top:8px;' });
    const cardEl = el('div', { class: 'r-card', style: 'border:1px solid var(--border-outer);border-radius:12px;padding:12px;' }, [
      el('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;' }, [
        el('strong', { text: data.name || 'New round', class: 'r-title' }),
        el('button', { type: 'button', class: 'r-del', style: delBtn, text: 'Remove round', onclick: () => cardEl.remove() })
      ]),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:8px;' }, [
        el('div', {}, [el('label', { class: label, text: 'Round name' }), el('input', { class: 'r-name', type: 'text', placeholder: 'Seed', value: data.name || '', style: inp, oninput: (e) => { cardEl.querySelector('.r-title').textContent = e.target.value || 'New round'; } })]),
        el('div', {}, [el('label', { class: label, text: 'Pre-money valuation' }), el('input', { class: 'r-pre', type: 'number', min: '0', step: '100000', placeholder: '0', value: data.pre != null ? String(data.pre) : '', style: inp })]),
        el('div', {}, [el('label', { class: label, text: 'New investment' }), el('input', { class: 'r-inv', type: 'number', min: '0', step: '10000', placeholder: '0', value: data.inv != null ? String(data.inv) : '', style: inp })]),
        el('div', {}, [el('label', { class: label, text: 'Pool target % (post)' }), el('input', { class: 'r-pool', type: 'number', min: '0', max: '99', step: '1', placeholder: '0', value: data.pool != null ? String(data.pool) : '10', style: inp })])
      ]),
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-top:10px;' }, [
        el('strong', { text: 'Converting SAFEs / notes', style: 'font-size:0.82rem;' }),
        el('button', { type: 'button', class: 's-add', style: btn, text: '+ Add note', onclick: () => addSafe(safeHost) })
      ]),
      safeHost
    ]);
    (data.safes || []).forEach((s) => addSafe(safeHost, s));
    $('sed-rounds').appendChild(cardEl);
  }

  /* ---------- model ---------- */

  function readState() {
    const currency = $('sed-currency').value || 'USD';
    const founders = [...container.querySelectorAll('.f-row')].map((row) => ({
      name: row.querySelector('.f-name').value.trim() || 'Holder',
      shares: Math.max(0, val(row.querySelector('.f-shares')))
    }));
    const poolShares = Math.max(0, val($('sed-pool')));
    const rounds = [...container.querySelectorAll('.r-card')].map((cardEl) => ({
      name: cardEl.querySelector('.r-name').value.trim() || 'Round',
      pre: Math.max(0, val(cardEl.querySelector('.r-pre'))),
      inv: Math.max(0, val(cardEl.querySelector('.r-inv'))),
      pool: clamp(val(cardEl.querySelector('.r-pool')), 0, 99),
      safes: [...cardEl.querySelectorAll('.s-row')].map((row) => ({
        name: row.querySelector('.s-name').value.trim() || 'SAFE note',
        amount: Math.max(0, val(row.querySelector('.s-amt'))),
        cap: Math.max(0, val(row.querySelector('.s-cap'))),
        discount: clamp(val(row.querySelector('.s-disc')), 0, 99)
      }))
    }));
    return { currency, founders, poolShares, rounds };
  }

  function totalShares(holders) { return holders.reduce((s, h) => s + h.shares, 0); }

  function project(state) {
    const holders = [];
    state.founders.forEach((f) => holders.push({ name: f.name, shares: f.shares, type: 'Founder', start: true }));
    if (state.poolShares > 0) holders.push({ name: 'Employee Option Pool', shares: state.poolShares, type: 'Pool', start: true });
    const originalNames = holders.map((h) => h.name);
    const startTotal = totalShares(holders);
    const history = [];

    state.rounds.forEach((r) => {
      const base = totalShares(holders);
      if (base <= 0 || (r.pre <= 0 && r.inv <= 0)) return;
      const prePps = r.pre > 0 ? r.pre / base : 0;
      const conversions = [];
      let safeShares = 0;
      r.safes.forEach((s) => {
        if (s.amount <= 0) return;
        const capPps = s.cap > 0 ? s.cap / base : Infinity;
        const discPps = prePps * (1 - s.discount / 100);
        const convPps = Math.max(1e-9, Math.min(capPps, discPps));
        const shares = s.amount / convPps;
        safeShares += shares;
        conversions.push({ name: s.name, shares: shares, pps: convPps, amount: s.amount });
      });
      const preWithSafe = base + safeShares;
      const roundPps = r.pre > 0 ? r.pre / preWithSafe : 0;
      const investorShares = roundPps > 0 ? r.inv / roundPps : 0;
      const target = r.pool / 100;
      const currentPool = holders.filter((h) => h.type === 'Pool').reduce((s, h) => s + h.shares, 0);
      let poolAdded = 0;
      if (target > 0 && target < 1) {
        poolAdded = Math.max(0, (target * (preWithSafe + investorShares) - currentPool) / (1 - target));
      }
      conversions.forEach((c) => holders.push({ name: c.name, shares: c.shares, type: 'SAFE' }));
      if (investorShares > 0) holders.push({ name: r.name, shares: investorShares, type: 'Investor' });
      if (poolAdded > 0) {
        const p = holders.find((h) => h.type === 'Pool');
        if (p) p.shares += poolAdded;
        else holders.push({ name: 'Employee Option Pool', shares: poolAdded, type: 'Pool' });
      }
      const finalShares = totalShares(holders);
      history.push({
        name: r.name,
        pre: r.pre,
        inv: r.inv,
        post: r.pre + r.inv,
        pps: roundPps,
        investorPct: finalShares > 0 ? (investorShares / finalShares) * 100 : 0,
        safeShares: safeShares,
        poolAdded: poolAdded,
        conversions: conversions
      });
    });

    const finalTotal = totalShares(holders);
    const last = history[history.length - 1] || null;
    const originals = originalNames.map((name) => {
      const h = holders.find((x) => x.name === name && x.start);
      const after = h && finalTotal > 0 ? (h.shares / finalTotal) * 100 : 0;
      const before = startTotal > 0 ? ((state.founders.find((f) => f.name === name)?.shares || (name === 'Employee Option Pool' ? state.poolShares : 0)) / startTotal) * 100 : 0;
      return { name, before, after, dilution: before - after };
    });
    return { holders, history, finalTotal, last, originals, currency: state.currency };
  }

  /* ---------- rendering ---------- */

  function statCard(title, value, sub) {
    return el('div', { style: 'border:1px solid var(--border-outer);border-radius:11px;padding:12px;background:var(--bg);' }, [
      el('div', { text: title, style: 'font-size:0.74rem;opacity:0.7;' }),
      el('div', { text: value, style: 'font-size:1.18rem;font-weight:800;margin-top:4px;word-break:break-word;' }),
      el('div', { text: sub || '', style: 'font-size:0.7rem;color:var(--muted);margin-top:2px;' })
    ]);
  }

  function table(headers, rows) {
    const wrap = el('div', { style: 'overflow-x:auto;' });
    const t = el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.84rem;min-width:520px;' });
    const thead = el('thead', {});
    const hr = el('tr', {});
    headers.forEach((h) => hr.appendChild(el('th', { text: h, style: 'text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);white-space:nowrap;' })));
    thead.appendChild(hr);
    const tbody = el('tbody', {});
    rows.forEach((r) => {
      const tr = el('tr', {});
      r.forEach((c, i) => tr.appendChild(el('td', { text: String(c), style: `padding:8px;border-bottom:1px solid var(--border-outer);${i > 0 ? 'white-space:nowrap;' : ''}` })));
      tbody.appendChild(tr);
    });
    t.appendChild(thead);
    t.appendChild(tbody);
    wrap.appendChild(t);
    return wrap;
  }

  function render(result) {
    lastResult = result;
    const cur = result.currency;
    const last = result.last;
    const summary = $('sed-summary');
    summary.textContent = '';
    summary.appendChild(el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;' }, [
      statCard('Final post-money', last ? money(last.post, cur) : '—', last ? last.name : 'No rounds yet'),
      statCard('Price per share', price(last ? last.pps : 0, cur), 'Latest round'),
      statCard('Total shares', num(result.finalTotal), 'Fully diluted'),
      statCard('Investor stake', last ? pct(last.investorPct) : '—', 'Latest round')
    ]));

    const holderRows = result.holders.map((h) => [
      h.name, h.type, num(h.shares), pct(result.finalTotal > 0 ? (h.shares / result.finalTotal) * 100 : 0)
    ]);
    holderRows.push(['TOTAL', '—', num(result.finalTotal), '100.00%']);
    const tw = $('sed-table-wrap');
    tw.textContent = '';
    tw.appendChild(el('h4', { text: 'Final cap table', style: 'margin:0 0 8px;font-size:0.9rem;' }));
    tw.appendChild(table(['Holder', 'Type', 'Shares', 'Ownership'], holderRows));

    if (result.originals.length) {
      const dw = el('div', { style: 'overflow-x:auto;margin-top:12px;' });
      dw.appendChild(el('h4', { text: 'Dilution of starting holders', style: 'margin:0 0 8px;font-size:0.9rem;' }));
      dw.appendChild(table(['Holder', 'Before', 'After', 'Dilution'], result.originals.map((o) => [
        o.name, pct(o.before), pct(o.after), '-' + pct(Math.max(0, o.dilution))
      ])));
      tw.appendChild(dw);
    }

    const hist = $('sed-history');
    hist.textContent = '';
    if (result.history.length) {
      hist.appendChild(el('h4', { text: 'Round history', style: 'margin:0 0 8px;font-size:0.9rem;' }));
      hist.appendChild(table(
        ['Round', 'Pre-money', 'Investment', 'Post-money', 'Price/share', 'New investor', 'SAFE shares', 'Pool added'],
        result.history.map((h) => [
          h.name, money(h.pre, cur), money(h.inv, cur), money(h.post, cur),
          price(h.pps, cur), pct(h.investorPct), num(h.safeShares), num(h.poolAdded)
        ])
      ));
    }
  }

  function run() {
    const result = project(readState());
    animateProgress(() => {
      render(result);
      setStatus('Projection ready.', 'var(--success)');
    });
  }

  function summaryText() {
    const r = lastResult;
    if (!r) return '';
    const lines = ['Startup Equity Dilution — Tools Maya', 'Currency: ' + r.currency];
    if (r.last) {
      lines.push('Latest round: ' + r.last.name);
      lines.push('Pre-money: ' + money(r.last.pre, r.currency));
      lines.push('Investment: ' + money(r.last.inv, r.currency));
      lines.push('Post-money: ' + money(r.last.post, r.currency));
      lines.push('Price/share: ' + price(r.last.pps, r.currency));
    }
    lines.push('Total fully diluted shares: ' + num(r.finalTotal));
    lines.push('', 'Final cap table:');
    r.holders.forEach((h) => lines.push(`${h.name} — ${num(h.shares)} shares (${pct(r.finalTotal > 0 ? (h.shares / r.finalTotal) * 100 : 0)})`));
    return lines.join('\n');
  }

  function csvCell(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }
  function download(text, name, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = el('a', { href: url, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ---------- events ---------- */

  $('sed-add-founder').addEventListener('click', () => addFounder());
  $('sed-add-round').addEventListener('click', () => addRound());
  $('sed-run').addEventListener('click', run);
  $('sed-sample').addEventListener('click', () => {
    $('sed-currency').value = 'USD';
    $('sed-pool').value = '2000000';
    $('sed-founders').textContent = '';
    addFounder('Aarav (Founder)', 4000000);
    addFounder('Meera (Co-founder)', 4000000);
    $('sed-rounds').textContent = '';
    addRound({ name: 'Seed', pre: 8000000, inv: 2000000, pool: 12, safes: [{ name: 'Angel SAFE', amount: 500000, cap: 6000000, discount: 20 }] });
    addRound({ name: 'Series A', pre: 30000000, inv: 8000000, pool: 10, safes: [] });
    run();
    setStatus('Sample loaded.', 'var(--success)');
  });
  $('sed-clear').addEventListener('click', () => {
    $('sed-founders').textContent = '';
    $('sed-rounds').textContent = '';
    addFounder('', '');
    addRound();
    lastResult = null;
    $('sed-summary').textContent = '';
    $('sed-table-wrap').textContent = '';
    $('sed-history').textContent = '';
    progress(0);
    setStatus('Cleared.');
  });
  $('sed-copy').addEventListener('click', async () => {
    const text = summaryText();
    if (!text) { setStatus('Run a projection first.', 'var(--danger)'); return; }
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Summary copied.', 'var(--success)');
    } catch { setStatus('Clipboard unavailable — select the table instead.', 'var(--danger)'); }
  });
  $('sed-csv').addEventListener('click', () => {
    if (!lastResult) { setStatus('Run a projection first.', 'var(--danger)'); return; }
    animateProgress(() => {
      const r = lastResult;
      const rows = [['Holder', 'Type', 'Shares', 'Ownership %']];
      r.holders.forEach((h) => rows.push([h.name, h.type, Math.round(h.shares), ((h.shares / r.finalTotal) * 100).toFixed(2)]));
      rows.push([]);
      rows.push(['Round', 'Pre-money', 'Investment', 'Post-money', 'Price/share', 'Investor %', 'SAFE shares', 'Pool added']);
      r.history.forEach((h) => rows.push([h.name, h.pre, h.inv, h.post, h.pps.toFixed(4), h.investorPct.toFixed(2), Math.round(h.safeShares), Math.round(h.poolAdded)]));
      download(rows.map((row) => row.map(csvCell).join(',')).join('\n'), 'tools-maya-equity-projection.csv', 'text/csv;charset=utf-8');
      setStatus('CSV downloaded.', 'var(--success)');
    });
  });

  /* ---------- init ---------- */

  CURRENCIES.forEach(([code, name]) => {
    const option = el('option', { value: code, text: `${code} — ${name}` });
    $('sed-currency').appendChild(option);
  });
  $('sed-currency').value = 'USD';
  $('sed-currency').addEventListener('change', () => { if (lastResult) render(project(readState())); });
  $('sed-pool').addEventListener('input', () => { if (lastResult) render(project(readState())); });
  $('sed-founders').addEventListener('input', () => { if (lastResult) render(project(readState())); });
  $('sed-rounds').addEventListener('input', () => { if (lastResult) render(project(readState())); });
  addFounder('Founder 1', 4000000);
  addFounder('Founder 2', 4000000);
  addRound();
  run();
}
