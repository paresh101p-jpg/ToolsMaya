/*
 * Customer Acquisition Cost Calculator — 100% client-side.
 *
 * Enter total sales & marketing spend, new customers acquired, and average
 * revenue per customer (or LTV). The tool computes CAC, payback period, and
 * LTV:CAC ratio, with a sustainability alert. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'Customer Acquisition Cost Calculator';
  h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your total sales & marketing spend, new customers acquired, and average revenue per customer. Get CAC, payback period, and LTV:CAC ratio. Everything stays in your browser.';
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const field = (label, placeholder, type) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = label; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
    const inEl = el('input'); inEl.type = type || 'text'; inEl.placeholder = placeholder;
    inEl.style.cssText = inputStyle;
    box.appendChild(lab); box.appendChild(inEl);
    return { box, in: inEl };
  };

  const spend = field('Total sales & marketing spend', 'e.g. 500000');
  const customers = field('New customers acquired', 'e.g. 250');
  const arpu = field('Average revenue per customer (period)', 'e.g. 8000');

  ctrl.appendChild(spend.box); ctrl.appendChild(customers.box); ctrl.appendChild(arpu.box);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'cac-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'cac-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar);
  progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt);
  wrap.appendChild(progSec);

  // --- Results ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your metrics'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const warn = el('div'); warn.className = 'cac-warning'; warn.style.cssText = 'color:var(--danger,#ef4444);font-size:0.85rem;margin-bottom:10px;display:none;';
  const out = el('div'); out.id = 'cac-output'; out.className = 'cac-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  res.appendChild(rh3); res.appendChild(warn); res.appendChild(out);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋 Copy result';
  copyBtn.style.cssText = btnPrimaryStyle;
  copyBtn.addEventListener('click', async () => {
    const lines = [];
    out.querySelectorAll('.cac-metric').forEach(el => lines.push(el.textContent));
    try { await navigator.clipboard.writeText(lines.join('\
')); copyBtn.textContent = '✅ Copied!'; setTimeout(() => { copyBtn.textContent = '📋 Copy result'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '📋 Copy result'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link';
  linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=customer-acquisition-cost-calculator';
    try { await navigator.clipboard.writeText(url); linkBtn.textContent = '✅ Link copied!'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { linkBtn.textContent = 'Copy failed.'; setTimeout(() => { linkBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(linkBtn);
  wrap.appendChild(act);

  let renderScheduled = false;
  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    requestAnimationFrame(() => { renderScheduled = false; render(); });
  }

  function money(v) {
    v = (v || '').trim();
    return v ? parseFloat(v) : 0;
  }

  function render() {
    const s = money(spend.in.value);
    const c = money(customers.in.value);
    const r = money(arpu.in.value);

    const ready = s > 0 && c > 0 && r > 0;
    const pct = (s > 0 ? 34 : 0) + (c > 0 ? 33 : 0) + (r > 0 ? 33 : 0);
    setProgress(pct, ready ? 'Ready — all metrics calculated' : 'Enter all three values — ' + pct + '%');

    out.innerHTML = '';
    warn.style.display = 'none';

    if (!ready) {
      const hint = el('div');
      hint.textContent = 'Enter spend, new customers, and revenue per customer to see your CAC and LTV:CAC ratio.';
      hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;';
      out.appendChild(hint);
      return;
    }

    const cac = s / c;
    const ltv = r;
    const ratio = cac > 0 ? ltv / cac : 0;
    const payback = r > 0 ? cac / r : 0;
    const sustainable = ratio >= 3;

    const metric = (label, value, note) => {
      const card = el('div'); card.className = 'cac-metric';
      card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;';
      const head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;font-size:0.85rem;color:var(--muted);';
      head.textContent = label;
      const val = el('div'); val.textContent = value; val.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-top:2px;';
      const nt = el('div'); nt.textContent = note; nt.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:2px;';
      card.appendChild(head); card.appendChild(val); card.appendChild(nt);
      out.appendChild(card);
    };

    metric('Customer Acquisition Cost (CAC)', cac.toFixed(0) + ' per customer', 'Spend ÷ new customers');
    metric('LTV : CAC ratio', ratio.toFixed(2) + ' : 1', 'Lifetime value ÷ CAC · 3:1 or higher is healthy');
    metric('Payback period', payback.toFixed(1) + ' months', 'Months to recover acquisition cost');

    if (!sustainable) {
      warn.style.display = 'block';
      warn.textContent = 'CAC is high relative to LTV (below 3:1). Consider lowering spend or improving conversion/retention.';
    }
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct === 100 ? 'var(--success,#22c55e)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  spend.in.addEventListener('input', scheduleRender);
  customers.in.addEventListener('input', scheduleRender);
  arpu.in.addEventListener('input', scheduleRender);

  // Seed defaults
  spend.in.value = '500000';
  customers.in.value = '250';
  arpu.in.value = '8000';
  render();
}
