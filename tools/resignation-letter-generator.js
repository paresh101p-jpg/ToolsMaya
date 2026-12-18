/*
 * Resignation Letter Generator & Last Working Day Calculator — 100% client-side.
 * Build a professional resignation letter, calculate your last working day from
 * notice period, then copy/download/print. No upload, no sign-up, no ads.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.93rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = inputStyle;
const labelStyle = 'font-size:0.8rem;opacity:0.85;display:block;';
const smallBtn = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;font-weight:700;cursor:pointer;';
const primaryBtn = 'padding:12px 16px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.92rem;font-weight:800;cursor:pointer;';
const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

const COUNTRIES = [
  { code: 'US', name: 'United States', notice: 14, format: 'US' },
  { code: 'IN', name: 'India', notice: 30, format: 'IN' },
  { code: 'GB', name: 'United Kingdom', notice: 28, format: 'UK' },
  { code: 'CA', name: 'Canada', notice: 14, format: 'US' },
  { code: 'AU', name: 'Australia', notice: 28, format: 'UK' },
  { code: 'AE', name: 'UAE', notice: 30, format: 'IN' },
  { code: 'SG', name: 'Singapore', notice: 30, format: 'UK' },
  { code: 'DE', name: 'Germany', notice: 28, format: 'UK' },
  { code: 'FR', name: 'France', notice: 30, format: 'UK' },
  { code: 'BR', name: 'Brazil', notice: 30, format: 'US' },
  { code: 'JP', name: 'Japan', notice: 30, format: 'UK' },
  { code: 'ID', name: 'Indonesia', notice: 30, format: 'US' },
  { code: 'PH', name: 'Philippines', notice: 30, format: 'US' },
  { code: 'ZA', name: 'South Africa', notice: 30, format: 'UK' },
  { code: 'MX', name: 'Mexico', notice: 15, format: 'US' },
  { code: 'SA', name: 'Saudi Arabia', notice: 30, format: 'IN' },
  { code: 'PK', name: 'Pakistan', notice: 30, format: 'IN' },
  { code: 'NG', name: 'Nigeria', notice: 30, format: 'UK' },
  { code: 'OTHER', name: 'Other / Custom', notice: 14, format: 'US' }
];

function escapeHtml(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function fmtDateLong(iso, localeHint) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return d.toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
  } catch (e) { return iso; }
}

function fmtDateShort(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });
}

function addCalendarDays(iso, days) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + Number(days || 0));
  return d.toISOString().slice(0,10);
}

function addWorkingDays(iso, days) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return '';
  let remaining = Math.max(0, Math.floor(Number(days || 0)));
  // include start day as day 0? common: notice starts today, last day is after N working days
  while (remaining > 0) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return d.toISOString().slice(0,10);
}

function daysBetween(aIso, bIso) {
  const a = new Date(aIso + 'T00:00:00');
  const b = new Date(bIso + 'T00:00:00');
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
  return Math.round((b - a) / 86400000);
}

function todayIso() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off*60000);
  return local.toISOString().slice(0,10);
}

function buildLetter(data) {
  const name = data.yourName || '[Your Full Name]';
  const manager = data.managerName || '[Manager/HR Name]';
  const company = data.company || '[Company Name]';
  const role = data.role || '[Your Job Title]';
  const email = data.email || '';
  const phone = data.phone || '';
  const city = data.city || '';
  const letterDate = fmtDateLong(data.letterDate) || '[Date]';
  const lastDay = fmtDateLong(data.lastDay) || '[Last Working Day]';
  const notice = data.noticeDays || '';
  const reason = (data.reason || '').trim();
  const tone = data.tone || 'professional';
  const handover = data.handover;
  const gratitude = data.gratitude;
  const short = data.short;

  const contactLines = [name, role ? role : null, company ? company : null, city || null, email || null, phone || null].filter(Boolean);
  const recipientLines = [manager, company].filter(Boolean);

  const greeting = manager && manager !== '[Manager/HR Name]' ? `Dear ${manager},` : 'Dear [Manager/HR Name],';

  let opening = '';
  if (tone === 'friendly') {
    opening = `I am writing to let you know that I am resigning from my position as ${role} at ${company}. My last working day will be ${lastDay}${notice ? `, in line with my ${notice}-day notice period` : ''}.`;
  } else if (tone === 'formal') {
    opening = `Please accept this letter as formal notice of my resignation from the position of ${role} at ${company}. My final day of employment will be ${lastDay}${notice ? `, providing ${notice} days' notice as required` : ''}.`;
  } else { // professional / short default
    opening = `Please accept this letter as notice of my resignation from my role as ${role} at ${company}. My last working day will be ${lastDay}${notice ? `, giving ${notice} days' notice` : ''}.`;
  }

  let reasonPara = '';
  if (reason) {
    if (tone === 'friendly') reasonPara = `I have decided to move on ${reason.startsWith('to ') || reason.startsWith('for ') ? reason : 'for ' + reason}. This was not an easy decision, and I am grateful for the time I have spent here.`;
    else if (tone === 'formal') reasonPara = `This decision follows careful consideration${reason ? ` and is based on ${reason.replace(/^for\s+/i,'')}` : ''}.`;
    else reasonPara = `I am making this decision ${reason.startsWith('to ') || reason.startsWith('for ') ? reason : 'for ' + reason}.`;
  }

  let gratitudePara = '';
  if (gratitude) {
    if (tone === 'friendly') gratitudePara = `Thank you for the support, guidance, and opportunities you and the team have given me. I have learned a lot during my time at ${company}, and I truly appreciate it.`;
    else if (tone === 'formal') gratitudePara = `I wish to express my sincere appreciation for the professional opportunities and support provided to me during my tenure at ${company}.`;
    else gratitudePara = `I am grateful for the opportunities, support, and experience I have gained while working at ${company}.`;
  }

  let handoverPara = '';
  if (handover) {
    if (tone === 'friendly') handoverPara = `I want to make this transition as smooth as possible. I’m happy to help hand over my work, document my responsibilities, and support the team before I leave.`;
    else if (tone === 'formal') handoverPara = `I will do my utmost to ensure a smooth transition of my responsibilities prior to my departure, including the handover of current projects and documentation.`;
    else handoverPara = `I will do my best to complete pending work and hand over my responsibilities smoothly before my last day.`;
  }

  const closing = tone === 'formal' ? 'Yours sincerely,' : (tone === 'friendly' ? 'Warm regards,' : 'Sincerely,');

  const paras = [opening];
  if (!short && reasonPara) paras.push(reasonPara);
  if (!short && gratitudePara) paras.push(gratitudePara);
  if (handoverPara) paras.push(handoverPara);
  if (short && gratitudePara && !reasonPara) paras.push('Thank you for the opportunity to work at ' + company + '.');

  const lines = [];
  lines.push(contactLines.join('\n'));
  lines.push('');
  lines.push(letterDate);
  lines.push('');
  lines.push(recipientLines.join('\n'));
  lines.push('');
  lines.push(greeting);
  lines.push('');
  paras.forEach(p => { lines.push(p); lines.push(''); });
  lines.push(closing);
  lines.push('');
  lines.push(name);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between;margin-bottom:10px;">
          <div>
            <h3 style="margin:0 0 4px;font-size:1.05rem;">Resignation Letter Generator</h3>
            <p style="margin:0;font-size:0.84rem;color:var(--muted);">Write a professional resignation letter and calculate your last working day — privately in your browser.</p>
          </div>
          <label style="font-size:0.8rem;min-width:180px;">Country / format
            <select id="rl-country" style="${selectStyle}">${COUNTRIES.map(c=>`<option value="${c.code}" ${c.code==='US'?'selected':''}>${c.name}</option>`).join('')}</select>
          </label>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <label style="${labelStyle}">Your full name<input id="rl-name" type="text" placeholder="e.g. Alex Morgan" style="${inputStyle}"/></label>
          <label style="${labelStyle}">Your job title<input id="rl-role" type="text" placeholder="e.g. Marketing Manager" style="${inputStyle}"/></label>
          <label style="${labelStyle}">Company name<input id="rl-company" type="text" placeholder="e.g. Acme Inc." style="${inputStyle}"/></label>
          <label style="${labelStyle}">Manager / HR name<input id="rl-manager" type="text" placeholder="e.g. Jordan Lee" style="${inputStyle}"/></label>
          <label style="${labelStyle}">Your email (optional)<input id="rl-email" type="email" placeholder="you@example.com" style="${inputStyle}"/></label>
          <label style="${labelStyle}">Phone (optional)<input id="rl-phone" type="text" placeholder="+1 555 000 0000" style="${inputStyle}"/></label>
          <label style="${labelStyle}">City / Location (optional)<input id="rl-city" type="text" placeholder="New York, NY" style="${inputStyle}"/></label>
          <label style="${labelStyle}">Tone<select id="rl-tone" style="${selectStyle}">
            <option value="professional" selected>Professional (recommended)</option>
            <option value="formal">Formal</option>
            <option value="friendly">Friendly</option>
            <option value="short">Short & simple</option>
          </select></label>
        </div>

        <div style="margin-top:12px;padding:12px;border:1px dashed var(--border-outer);border-radius:10px;">
          <div style="font-size:0.86rem;font-weight:700;margin-bottom:8px;">Notice period & last working day</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
            <label style="${labelStyle}">Resignation / letter date<input id="rl-date" type="date" style="${inputStyle}"/></label>
            <label style="${labelStyle}">Notice period<select id="rl-notice-preset" style="${selectStyle}">
              <option value="0">Same day (0 days)</option>
              <option value="7">1 week (7 days)</option>
              <option value="14" selected>2 weeks (14 days)</option>
              <option value="15">15 days</option>
              <option value="30">1 month (30 days)</option>
              <option value="60">2 months (60 days)</option>
              <option value="90">3 months (90 days)</option>
              <option value="custom">Custom</option>
            </select></label>
            <label style="${labelStyle}">Custom notice days<input id="rl-notice-days" type="number" min="0" step="1" value="14" style="${inputStyle}"/></label>
            <label style="${labelStyle}">Count notice as<select id="rl-day-type" style="${selectStyle}">
              <option value="calendar" selected>Calendar days</option>
              <option value="working">Working days (Mon–Fri)</option>
            </select></label>
          </div>
          <div id="rl-lastday-row" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <div style="font-size:0.84rem;color:var(--muted);">Calculated last working day:</div>
            <div id="rl-lastday-pill" style="padding:8px 12px;border-radius:999px;background:rgba(99,102,241,0.12);color:var(--primary);font-weight:800;font-size:0.9rem;">—</div>
            <label style="font-size:0.8rem;display:flex;gap:8px;align-items:center;cursor:pointer;"><input id="rl-override" type="checkbox"/> Set manually</label>
            <input id="rl-lastday" type="date" style="${inputStyle};max-width:200px;margin-top:0;display:none;"/>
          </div>
          <div id="rl-day-math" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
        </div>

        <div style="margin-top:12px;display:grid;gap:10px;">
          <label style="${labelStyle}">Reason (optional, keep it brief)
            <input id="rl-reason" type="text" placeholder="e.g. a new opportunity / personal reasons / relocation" style="${inputStyle}"/>
          </label>
          <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:0.84rem;">
            <label style="display:flex;gap:8px;align-items:center;cursor:pointer;"><input id="rl-gratitude" type="checkbox" checked/> Include gratitude</label>
            <label style="display:flex;gap:8px;align-items:center;cursor:pointer;"><input id="rl-handover" type="checkbox" checked/> Offer handover help</label>
            <label style="display:flex;gap:8px;align-items:center;cursor:pointer;"><input id="rl-short" type="checkbox"/> Keep it very short</label>
          </div>
        </div>

        <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" id="rl-generate" style="${primaryBtn}">Update letter preview</button>
          <button type="button" id="rl-sample" style="${smallBtn}">Load sample</button>
          <button type="button" id="rl-reset" style="${smallBtn}">Clear</button>
        </div>
        <div id="rl-status" style="margin-top:10px;font-size:0.8rem;color:var(--muted);min-height:1.1em;"></div>
      </section>

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">Letter preview</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" id="rl-copy" style="${smallBtn}">Copy</button>
            <button type="button" id="rl-download" style="${smallBtn}">Download .txt</button>
            <button type="button" id="rl-print" style="${smallBtn}">Print / Save as PDF</button>
          </div>
        </div>
        <div id="rl-progress-wrap" style="display:none;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--muted);margin-bottom:4px;"><span id="rl-progress-label">Preparing…</span><span id="rl-progress-pct">0%</span></div>
          <div style="height:8px;background:var(--border-outer);border-radius:999px;overflow:hidden;"><div id="rl-progress-bar" style="height:100%;width:0%;background:var(--primary);transition:width .15s;"></div></div>
        </div>
        <div style="border:1px solid var(--border-outer);border-radius:10px;background:#fff;color:#111;overflow:auto;">
          <pre id="rl-preview" style="margin:0;padding:18px;white-space:pre-wrap;word-break:break-word;font-family:Georgia,'Times New Roman',serif;font-size:0.92rem;line-height:1.7;min-height:320px;"></pre>
        </div>
        <p style="margin:10px 0 0;font-size:0.76rem;color:var(--muted);">This is a general template, not legal advice. Check your contract/company policy for required notice period and local rules.</p>
      </section>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">No upload</span>
        <span class="badge-local">No sign-up</span>
        <span class="badge-local">100% client-side</span>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const state = { lastDayManual: false };

  function setStatus(msg, bad) {
    const el = $('rl-status');
    el.textContent = msg || '';
    el.style.color = bad ? '#ef4444' : 'var(--muted)';
  }

  function getCountry() {
    return COUNTRIES.find(c => c.code === $('rl-country').value) || COUNTRIES[0];
  }

  function syncNoticeFromPreset() {
    const preset = $('rl-notice-preset').value;
    const custom = $('rl-notice-days');
    if (preset === 'custom') {
      custom.disabled = false;
      custom.focus();
    } else {
      custom.disabled = false;
      custom.value = preset;
    }
  }

  function calcLastDay() {
    const start = $('rl-date').value;
    const days = Math.max(0, parseInt($('rl-notice-days').value, 10) || 0);
    const mode = $('rl-day-type').value;
    if (!start) { $('rl-lastday-pill').textContent = '—'; $('rl-day-math').textContent = ''; return ''; }
    const last = mode === 'working' ? addWorkingDays(start, days) : addCalendarDays(start, days);
    $('rl-lastday-pill').textContent = fmtDateShort(last) + ' (' + last + ')';
    const calDays = daysBetween(start, last);
    $('rl-day-math').textContent = mode === 'working'
      ? `${days} working day(s) from ${fmtDateShort(start)} → last working day ${fmtDateShort(last)} (${calDays} calendar day(s) total span). Weekends are skipped.`
      : `${days} calendar day(s) from ${fmtDateShort(start)} → last working day ${fmtDateShort(last)}.`;
    if (!$('rl-override').checked) $('rl-lastday').value = last;
    return last;
  }

  function getData() {
    const lastDay = $('rl-override').checked ? $('rl-lastday').value : (calcLastDay() || $('rl-lastday').value);
    return {
      yourName: $('rl-name').value.trim(),
      role: $('rl-role').value.trim(),
      company: $('rl-company').value.trim(),
      managerName: $('rl-manager').value.trim(),
      email: $('rl-email').value.trim(),
      phone: $('rl-phone').value.trim(),
      city: $('rl-city').value.trim(),
      tone: $('rl-tone').value,
      letterDate: $('rl-date').value,
      noticeDays: Math.max(0, parseInt($('rl-notice-days').value, 10) || 0),
      lastDay: lastDay,
      reason: $('rl-reason').value.trim(),
      gratitude: $('rl-gratitude').checked,
      handover: $('rl-handover').checked,
      short: $('rl-short').checked,
      country: getCountry().name
    };
  }

  function render() {
    const d = getData();
    $('rl-preview').textContent = buildLetter(d);
  }

  function showProgress(pct, label) {
    $('rl-progress-wrap').style.display = '';
    $('rl-progress-bar').style.width = pct + '%';
    $('rl-progress-pct').textContent = pct + '%';
    $('rl-progress-label').textContent = label || '';
  }
  function hideProgress() { $('rl-progress-wrap').style.display = 'none'; }

  async function withProgress(actionLabel, fn) {
    showProgress(5, actionLabel);
    await new Promise(r => setTimeout(r, 40));
    showProgress(35, actionLabel);
    await new Promise(r => setTimeout(r, 40));
    showProgress(70, 'Generating…');
    const res = await fn();
    showProgress(100, 'Done');
    await new Promise(r => setTimeout(r, 180));
    hideProgress();
    return res;
  }

  function downloadText() {
    const name = ($('rl-name').value.trim() || 'resignation-letter').replace(/[^a-z0-9\-_ ]/gi,'').replace(/\s+/g,'-').slice(0,40);
    const blob = new Blob([$('rl-preview').textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name + '.txt'; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 5000);
  }

  function printLetter() {
    const text = $('rl-preview').textContent;
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) { setStatus('Popup blocked. Allow popups to print/save as PDF.', true); return; }
    const safe = escapeHtml(text).replace(/\n/g, '<br/>');
    const printHtml = `<!doctype html><html><head><meta charset="utf-8"><title>Resignation Letter</title>
      <style>body{font-family:Georgia,'Times New Roman',serif;font-size:12pt;line-height:1.7;margin:40px;color:#111;}@media print{body{margin:20mm;}}</style>
      </head><body><div>${safe}</div><script>window.onload=function(){window.print();};<\/script></body></html>`;
    const blob = new Blob([printHtml], { type: 'text/html' });
    win.location = URL.createObjectURL(blob);
  }

  // Events
  $('rl-country').addEventListener('change', () => {
    const c = getCountry();
    $('rl-notice-preset').value = String([0,7,14,15,30,60,90].includes(c.notice) ? c.notice : 'custom');
    $('rl-notice-days').value = c.notice;
    syncNoticeFromPreset();
    calcLastDay(); render();
    setStatus(`Default notice set to ${c.notice} days for ${c.name}. You can change it.`);
  });

  $('rl-notice-preset').addEventListener('change', () => { syncNoticeFromPreset(); calcLastDay(); render(); });
  $('rl-notice-days').addEventListener('input', () => { $('rl-notice-preset').value = 'custom'; calcLastDay(); render(); });
  $('rl-date').addEventListener('change', () => { calcLastDay(); render(); });
  $('rl-day-type').addEventListener('change', () => { calcLastDay(); render(); });

  $('rl-override').addEventListener('change', () => {
    const manual = $('rl-override').checked;
    $('rl-lastday').style.display = manual ? '' : 'none';
    if (!manual) calcLastDay();
    render();
  });
  $('rl-lastday').addEventListener('change', render);

  ['rl-name','rl-role','rl-company','rl-manager','rl-email','rl-phone','rl-city','rl-reason'].forEach(id => $(id).addEventListener('input', render));
  ['rl-tone','rl-gratitude','rl-handover','rl-short'].forEach(id => $(id).addEventListener('change', render));

  $('rl-generate').addEventListener('click', async () => {
    await withProgress('Updating preview…', async () => { calcLastDay(); render(); });
    setStatus('Letter updated. You can copy, download, or print/save as PDF.');
  });

  $('rl-copy').addEventListener('click', async () => {
    await withProgress('Copying…', async () => {
      try { await navigator.clipboard.writeText($('rl-preview').textContent); setStatus('Copied to clipboard.'); }
      catch (e) { setStatus('Could not copy automatically. Select the text and copy manually.', true); }
    });
  });

  $('rl-download').addEventListener('click', async () => {
    await withProgress('Preparing download…', async () => { downloadText(); });
    setStatus('Downloaded .txt file.');
  });

  $('rl-print').addEventListener('click', async () => {
    await withProgress('Opening print view…', async () => { printLetter(); });
  });

  $('rl-sample').addEventListener('click', () => {
    $('rl-name').value = 'Alex Morgan';
    $('rl-role').value = 'Product Designer';
    $('rl-company').value = 'Brightwave Labs';
    $('rl-manager').value = 'Jordan Lee';
    $('rl-email').value = 'alex.morgan@example.com';
    $('rl-phone').value = '+1 555 0142';
    $('rl-city').value = 'Austin, TX';
    $('rl-tone').value = 'professional';
    $('rl-date').value = todayIso();
    $('rl-notice-preset').value = '14';
    $('rl-notice-days').value = '14';
    $('rl-day-type').value = 'calendar';
    $('rl-reason').value = 'for a new opportunity';
    $('rl-gratitude').checked = true;
    $('rl-handover').checked = true;
    $('rl-short').checked = false;
    $('rl-override').checked = false;
    $('rl-lastday').style.display = 'none';
    calcLastDay(); render();
    setStatus('Sample loaded. Replace with your details.');
  });

  $('rl-reset').addEventListener('click', () => {
    container.querySelectorAll('input[type="text"], input[type="email"], input[type="number"]').forEach(el => { if (el.id !== 'rl-notice-days') el.value = ''; });
    $('rl-reason').value = '';
    $('rl-date').value = todayIso();
    $('rl-notice-preset').value = '14';
    $('rl-notice-days').value = '14';
    $('rl-day-type').value = 'calendar';
    $('rl-tone').value = 'professional';
    $('rl-country').value = 'US';
    $('rl-gratitude').checked = true;
    $('rl-handover').checked = true;
    $('rl-short').checked = false;
    $('rl-override').checked = false;
    $('rl-lastday').style.display = 'none';
    calcLastDay(); render();
    setStatus('Cleared.');
  });

  // Init
  $('rl-date').value = todayIso();
  syncNoticeFromPreset();
  calcLastDay();
  render();
}
