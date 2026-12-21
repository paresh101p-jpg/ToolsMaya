export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:860px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const input = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';

  const inCard = document.createElement('div');
  inCard.style.cssText = card + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'Tracking number(s) — one per line for bulk check';
  lbl.style.cssText = label;

  const ta = document.createElement('textarea');
  ta.rows = 5;
  ta.placeholder = 'e.g. 1Z999AA10123456784\n94001118992234567890\nJD014600006123456789';
  ta.value = '1Z999AA10123456784\n94001118992234567890\nJD014600006123456789';
  ta.style.cssText = input + 'resize:vertical;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';

  const runBtn = document.createElement('button');
  runBtn.type = 'button';
  runBtn.textContent = 'Validate & Identify';
  runBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';

  const progWrap = document.createElement('div');
  progWrap.style.cssText = 'flex:1;min-width:160px;display:none;gap:8px;align-items:center;';
  const progBar = document.createElement('div');
  progBar.style.cssText = 'flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div');
  progFill.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .15s;';
  progBar.appendChild(progFill);
  const progTxt = document.createElement('span');
  progTxt.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;';
  progTxt.textContent = '0%';
  progWrap.appendChild(progBar);
  progWrap.appendChild(progTxt);

  btnRow.appendChild(runBtn);
  btnRow.appendChild(clearBtn);
  btnRow.appendChild(progWrap);
  inCard.appendChild(lbl);
  inCard.appendChild(ta);
  inCard.appendChild(btnRow);

  const outCard = document.createElement('div');
  outCard.style.cssText = card + 'display:grid;gap:10px;';
  const outTitle = document.createElement('div');
  outTitle.style.cssText = 'font-weight:700;color:var(--text,#f3f4f6);';
  outTitle.textContent = 'Results';
  const summary = document.createElement('div');
  summary.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);';
  summary.textContent = 'Enter a tracking number and click Validate.';
  const tableWrap = document.createElement('div');
  tableWrap.style.cssText = 'overflow-x:auto;';
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.86rem;min-width:560px;';
  table.innerHTML = '<thead><tr>' +
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Tracking #</th>' +
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Carrier</th>' +
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Format</th>' +
    '<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));">Track</th>' +
    '</tr></thead><tbody></tbody>';
  tableWrap.appendChild(table);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Results';
  copyBtn.style.cssText = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;justify-self:start;';

  const note = document.createElement('p');
  note.style.cssText = 'margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  note.textContent = 'Detection is pattern-based (client-side). It does not contact carriers or confirm delivery status. Always verify on the carrier\'s official tracking page.';

  outCard.appendChild(outTitle);
  outCard.appendChild(summary);
  outCard.appendChild(tableWrap);
  outCard.appendChild(copyBtn);
  outCard.appendChild(note);

  wrap.appendChild(inCard);
  wrap.appendChild(outCard);
  container.replaceChildren(wrap);

  const carriers = [
    { name: 'UPS', re: /^1Z[0-9A-Z]{16}$/i, url: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}` },
    { name: 'FedEx (Express)', re: /^(\d{12}|\d{15}|\d{20})$/, url: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}` },
    { name: 'USPS', re: /^(\d{20,22}|9\d{15,21}|[A-Z]{2}\d{9}US)$/i, url: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}` },
    { name: 'DHL Express', re: /^(\d{10}|\d{11})$/, url: (n) => `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}` },
    { name: 'DHL eCommerce / Global Mail', re: /^(GM|LX|RX|AU|TH|CN|MY|ID|HK|SG)[A-Z0-9]{8,20}$/i, url: (n) => `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}` },
    { name: 'India Post', re: /^[A-Z]{2}\d{9}IN$/i, url: (n) => `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx` },
    { name: 'Blue Dart', re: /^(\d{11}|\d{12}|[A-Z]{3,4}\d{7,10})$/i, url: (n) => `https://www.bluedart.com/tracking` },
    { name: 'Delhivery', re: /^(\d{12,14}|[0-9]{9,11})$/, url: (n) => `https://www.delhivery.com/track/package/${encodeURIComponent(n)}` },
    { name: 'DTDC', re: /^[A-Z]\d{8,11}$|^\d{9,16}$/i, url: () => `https://www.dtdc.in/tracking.asp` },
    { name: 'Aramex', re: /^\d{11,12}$/, url: (n) => `https://www.aramex.com/track/results?ShipmentNumber=${encodeURIComponent(n)}` },
    { name: 'Royal Mail (UK)', re: /^[A-Z]{2}\d{9}GB$/i, url: (n) => `https://www.royalmail.com/track-your-item#/tracking-results/${encodeURIComponent(n)}` },
    { name: 'Canada Post', re: /^[A-Z]{2}\d{9}CA$/i, url: (n) => `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor=${encodeURIComponent(n)}` },
    { name: 'Australia Post', re: /^[A-Z]{2}\d{9}AU$|^\d{13,23}$/i, url: (n) => `https://auspost.com.au/mypost/track/#/details/${encodeURIComponent(n)}` },
    { name: 'Amazon Logistics', re: /^TBA\d{12,}$/i, url: () => `https://www.amazon.com/gp/css/order-history` },
    { name: 'OnTrac / LaserShip', re: /^(1LS|LS|LX|BN)\d{10,20}$/i, url: (n) => `https://www.ontrac.com/tracking/?number=${encodeURIComponent(n)}` },
  ];

  function detect(raw) {
    const n = raw.trim().replace(/\s+/g, '');
    if (!n) return null;
    const matches = carriers.filter((c) => c.re.test(n));
    // disambiguate common numeric lengths
    let picked = matches[0] || null;
    if (matches.length > 1) {
      // prefer more specific named patterns
      picked = matches.find((m) => /UPS|USPS|Amazon|India Post|Royal Mail|Canada Post|OnTrac|DHL eCommerce/i.test(m.name)) || matches[0];
      // FedEx 12 is also common; if ambiguous numeric-only, show "Possible: ..."
      if (/^\d+$/.test(n)) {
        const names = matches.map((m) => m.name);
        return { number: n, carrier: `Possible: ${names.slice(0,3).join(' / ')}`, valid: true, url: matches[0].url(n), ambiguous: true };
      }
    }
    if (picked) return { number: n, carrier: picked.name, valid: true, url: picked.url(n), ambiguous: false };
    // generic sanity checks
    const ok = /^[A-Z0-9-]{8,35}$/i.test(n);
    return { number: n, carrier: 'Unknown carrier', valid: ok, url: `https://www.google.com/search?q=${encodeURIComponent(n + ' tracking')}`, ambiguous: false };
  }

  function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  let lastRows = [];

  async function run() {
    const lines = ta.value.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    const tbody = table.querySelector('tbody');
    tbody.innerHTML = '';
    lastRows = [];
    if (!lines.length) { summary.textContent = 'Please enter at least one tracking number.'; return; }
    progWrap.style.display = 'flex';
    runBtn.disabled = true;
    const total = lines.length;
    for (let i = 0; i < total; i++) {
      const r = detect(lines[i]);
      if (r) lastRows.push(r);
      const pct = Math.round(((i + 1) / total) * 100);
      progFill.style.width = pct + '%';
      progTxt.textContent = pct + '%';
      if (i % 25 === 0) await new Promise((res) => setTimeout(res, 0));
    }
    for (const r of lastRows) {
      const tr = document.createElement('tr');
      const statusColor = r.valid ? '#86efac' : '#fca5a5';
      const statusText = r.valid ? (r.ambiguous ? 'Ambiguous match' : 'Valid format') : 'Invalid format';
      tr.innerHTML =
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);font-family:monospace;word-break:break-all;">${esc(r.number)}</td>` +
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);">${esc(r.carrier)}</td>` +
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:${statusColor};font-weight:600;">${statusText}</td>` +
        `<td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);"><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" style="color:#93c5fd;text-decoration:underline;">Track</a></td>`;
      tbody.appendChild(tr);
    }
    const valid = lastRows.filter((r) => r.valid).length;
    summary.textContent = `${lastRows.length} number(s) checked · ${valid} valid format · ${lastRows.length - valid} invalid/unknown.`;
    runBtn.disabled = false;
  }

  runBtn.addEventListener('click', () => { run().catch((e) => { summary.textContent = 'Error: ' + e.message; runBtn.disabled = false; }); });
  clearBtn.addEventListener('click', () => {
    ta.value = '';
    table.querySelector('tbody').innerHTML = '';
    summary.textContent = 'Cleared.';
    progFill.style.width = '0%';
    progTxt.textContent = '0%';
    progWrap.style.display = 'none';
    lastRows = [];
  });
  copyBtn.addEventListener('click', async () => {
    const text = lastRows.map((r) => `${r.number}\t${r.carrier}\t${r.valid ? 'Valid' : 'Invalid'}\t${r.url}`).join('\n');
    try {
      await navigator.clipboard.writeText(text || 'No results');
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Results'; }, 1200);
    } catch {
      copyBtn.textContent = 'Copy failed';
      setTimeout(() => { copyBtn.textContent = 'Copy Results'; }, 1200);
    }
  });

  // initial run
  run().catch(() => {});
}
