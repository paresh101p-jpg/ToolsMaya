/*
 * Salary Negotiation Email Generator — 100% client-side.
 *
 * Enter current offer, target salary, and key achievements. The tool drafts a
 * polite, confident salary negotiation email ready to copy and send.
 * Nothing is uploaded. No innerHTML / eval.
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
  const h3 = el('h3'); h3.textContent = 'Salary Negotiation Email Generator';
  h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Enter your current offer, target salary, and key achievements. Get a polite, confident negotiation email ready to copy and send. Everything stays in your browser.';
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

  const cur = field('Current offer (₹ / $ / per year)', 'e.g. 12 LPA or $95,000');
  const tgt = field('Target salary', 'e.g. 15 LPA or $115,000');
  const ach = el('div');
  const achLab = el('label'); achLab.textContent = 'Key achievements (2-3)'; achLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const achIn = el('textarea'); achIn.placeholder = 'e.g. Increased sales by 20%, led a team of 5, shipped 3 major features';
  achIn.rows = 3;
  achIn.style.cssText = inputStyle + ';resize:vertical;';
  ach.appendChild(achLab); ach.appendChild(achIn);

  ctrl.appendChild(cur.box); ctrl.appendChild(tgt.box); ctrl.appendChild(ach);
  wrap.appendChild(ctrl);

  // --- Progress bar ---
  const progSec = el('section'); progSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px;min-width:0;';
  const ph3 = el('h3'); ph3.textContent = 'Readiness'; ph3.style.cssText = 'margin:0 0 8px;font-size:1rem;';
  const progTrack = el('div'); progTrack.style.cssText = 'width:100%;height:10px;background:var(--border-outer);border-radius:6px;overflow:hidden;';
  const progBar = el('div'); progBar.id = 'sne-progress-bar'; progBar.style.cssText = 'height:100%;width:0%;background:var(--primary,#6366f1);border-radius:6px;transition:width 0.4s ease;';
  const progTxt = el('div'); progTxt.id = 'sne-progress-text'; progTxt.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;text-align:right;';
  progTrack.appendChild(progBar);
  progSec.appendChild(ph3); progSec.appendChild(progTrack); progSec.appendChild(progTxt);
  wrap.appendChild(progSec);

  // --- Result ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your negotiation email'; rh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const out = el('div'); out.id = 'sne-output'; out.className = 'sne-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  const emailBox = el('div'); emailBox.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:14px;min-width:0;background:var(--bg);';
  const emailText = el('div'); emailText.id = 'sne-email'; emailText.style.cssText = 'font-size:0.9rem;color:var(--text);white-space:pre-wrap;line-height:1.6;';
  emailBox.appendChild(emailText);
  res.appendChild(rh3); res.appendChild(emailBox); res.appendChild(out);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '📋 Copy email';
  copyBtn.style.cssText = btnPrimaryStyle;
  copyBtn.addEventListener('click', async () => {
    const text = emailText.textContent;
    try { await navigator.clipboard.writeText(text); copyBtn.textContent = '✅ Copied!'; setTimeout(() => { copyBtn.textContent = '📋 Copy email'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '📋 Copy email'; }, 1800); }
  });
  act.appendChild(copyBtn);
  const linkBtn = el('button'); linkBtn.type = 'button'; linkBtn.textContent = '🔗 Copy result link';
  linkBtn.style.cssText = btnStyle;
  linkBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=salary-negotiation-email-generator';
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
    return v ? v : '—';
  }

  function render() {
    const cOffer = money(cur.in.value);
    const tSalary = money(tgt.in.value);
    const achievements = (achIn.value || '').trim();

    // readiness: all three fields filled
    const ready = cur.in.value.trim() !== '' && tgt.in.value.trim() !== '' && achievements !== '';
    const pct = ready ? 100 : (cur.in.value.trim() !== '' ? 35 : 0) + (tgt.in.value.trim() !== '' ? 35 : 0) + (achievements !== '' ? 30 : 0);
    setProgress(pct, `${ready ? 'Ready to send' : 'Fill all fields'} — ${pct}%`);

    // email template
    const subj = `Salary discussion — ${tSalary}`;
    const greeting = 'Dear Hiring Manager,';
    const body = `Thank you for extending the offer of ${cOffer}. I am excited about the opportunity to join the team and contribute to the role.

Based on my experience and the achievements below, I would like to discuss a base salary of ${tSalary}:

• ${achievements.replace(/\n/g, '\n• ')}

I am confident I can deliver strong results from day one and would welcome the opportunity to align on compensation that reflects the value I will bring. I am open to discussing the full compensation package, including benefits and growth opportunities.

Thank you for your consideration.

Best regards,
[Your Name]`;

    emailText.textContent = `Subject: ${subj}

${greeting}

${body}`;

    out.innerHTML = '';
    if (!ready) {
      const hint = el('div');
      hint.textContent = 'Fill in your current offer, target salary, and achievements to generate the email.';
      hint.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;';
      out.appendChild(hint);
    }
  }

  function setProgress(pct, text) {
    pct = Math.max(0, Math.min(100, pct));
    progBar.style.width = pct + '%';
    progBar.style.background = pct === 100 ? 'var(--success,#22c55e)' : 'var(--primary,#6366f1)';
    progTxt.textContent = text;
  }

  cur.in.addEventListener('input', scheduleRender);
  tgt.in.addEventListener('input', scheduleRender);
  achIn.addEventListener('input', scheduleRender);

  // Seed defaults
  cur.in.value = '₹12 LPA';
  tgt.in.value = '₹15 LPA';
  achIn.value = 'Increased sales by 20%\nLed a team of 5\nShipped 3 major features';
  render();
}
