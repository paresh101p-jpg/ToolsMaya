/*
 * Google Ads ROI Calculator — 100% client-side.
 *
 * Enter ad spend, clicks, conversion rate, and average order value. The tool
 * computes ROAS, cost per conversion, profit, margin, and break-even point,
 * with a profitability alert. Nothing is uploaded.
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
  const h3 = el('h3'); h3.textContent = 'Google Ads ROI Calculator';
  h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your ad spend, clicks, conversion rate, and average order value. Get ROAS, profit, cost per conversion, and break-even point. Everything stays in your browser.';
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const field = (label, placeholder, type, suffix) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = label; lab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
    const row = el('div'); row.style.cssText = 'display:flex;gap:6px;';
    const inEl = el('input'); inEl.type = type || 'text'; inEl.placeholder = placeholder;
    inEl.style.cssText = inputStyle + ';flex:1;';
    const suf = el('span'); suf.textContent = suffix || ''; suf.style.cssText = 'font-size:0.8rem;color:var(--muted);align-self:center;white-space:nowrap;';
    row.appendChild(inEl); row.appendChild(suf);
    box.appendChild(lab); box.appendChild(row);
    return { box, in: inEl };
  };

  const spend = field('Ad spend', 'e.g. 50000', 'number', '₹ / $');
  const clicks = field('Clicks', 'e.g. 1000', 'number');
  const convRate = field('Conversion rate (%)', 'e.g. 3', 'number', '%');
  const aov = field('Average order value', 'e.g. 2000', 'number', '₹ / $');

  ctrl.appendChild(spend.box); ctrl.appendChild(clicks.box); ctrl.appendChild(convRate.box); ctrl.appendChild(aov.box);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'roi-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'roi-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar);
  progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt);
  wrap.appendChild(progSec);

  // --- Results ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your campaign metrics'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const warn = el('div'); warn.className = 'roi-warning'; warn.style.cssText = 'color:var(--danger,#ef4444);font-size:0.85rem;margin-bottom:10px;display:none;';
  const out = el('div'); out.id = 'roi-output'; out.className = 'roi-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  res.appendChild(rh3); res.appendChild(warn); res.appendChild(out);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋 Copy result';
  copyBtn.style.cssText = btnPrimaryStyle;
  copyBtn.addEventListener('click', async () => {
    const lines = [];
    out.querySelectorAll('.roi-metric').forEach(el => lines.push(el.textContent));
    try { await navigator.clipboard.writeText(lines.join('\
')); copyBtn.textContent = '✅ Copied!'; setTimeout(() => { copyBtn.textContent = '📋 Copy result'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '📋 Copy result'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link';
  linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=google-ads-roi-calculator';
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

  function num(v) {
    v = (v || '').trim();
    return v ? parseFloat(v) : 0;
  }

  function render() {
    const s = num(spend.in.value);
    const c = num(clicks.in.value);
    const cr = num(convRate.in.value);
    const aovVal = num(aov.in.value);

    const ready = s > 0 && c > 0 && cr > 0 && aovVal > 0;
    const pct = (s > 0 ? 25 : 0) + (c > 0 ? 25 : 0) + (cr > 0 ? 25 : 0) + (aovVal > 0 ? 25 : 0);
    setProgress(pct, ready ? 'Ready — all metrics calculated' : 'Enter all four values — ' + pct + '%');

    out.innerHTML = '';
    warn.style.display = 'none';

    if (!ready) {
      const hint = el('div');
      hint.textContent = 'Enter spend, clicks, conversion rate, and order value to see your ROAS and profit.';
      hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;';
      out.appendChild(hint);
      return;
    }

    const conversions = c * (cr / 100);
    const revenue = conversions * aovVal;
    const roas = s > 0 ? revenue / s : 0;
    const costPerConv = s > 0 && conversions > 0 ? s / conversions : 0;
    const profit = revenue - s;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    const breakEvenRoas = aovVal > 0 && cr > 0 ? 100 / cr : 0;
    const profitable = roas >= breakEvenRoas;

    const metric = (label, value, note) => {
      const card = el('div'); card.className = 'roi-metric';
      card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;';
      const head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;font-size:0.85rem;color:var(--muted);';
      head.textContent = label;
      const val = el('div'); val.textContent = value; val.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-top:2px;';
      const nt = el('div'); nt.textContent = note; nt.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:2px;';
      card.appendChild(head); card.appendChild(val); card.appendChild(nt);
      out.appendChild(card);
    };

    metric('Return on Ad Spend (ROAS)', roas.toFixed(2) + ' : 1', 'Revenue ÷ ad spend · 4:1 or higher is healthy');
    metric('Cost per conversion', costPerConv.toFixed(0), 'Ad spend ÷ conversions');
    metric('Total profit', profit.toFixed(0), 'Revenue minus ad spend');
    metric('Profit margin', margin.toFixed(0) + '%', 'Profit ÷ revenue');
    metric('Break-even ROAS', breakEvenRoas.toFixed(2) + ' : 1', 'Minimum ROAS to avoid losing money');

    if (!profitable) {
      warn.style.display = 'block';
      warn.textContent = 'Campaign is below break-even ROAS. Lower bids, improve ad copy, or raise prices before scaling spend.';
    }
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct === 100 ? 'var(--success,#22c55e)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  spend.in.addEventListener('input', scheduleRender);
  clicks.in.addEventListener('input', scheduleRender);
  convRate.in.addEventListener('input', scheduleRender);
  aov.in.addEventListener('input', scheduleRender);

  // Seed defaults
  spend.in.value = '50000';
  clicks.in.value = '1000';
  convRate.in.value = '3';
  aov.in.value = '2000';
  render();
}
