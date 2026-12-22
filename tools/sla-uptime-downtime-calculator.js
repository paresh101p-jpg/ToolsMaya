export function mount(container){
  container.innerHTML=`
  <div class="tm-sla" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-sla *{box-sizing:border-box}.tm-sla .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px}
      .tm-sla h2{margin:0 0 6px;font-size:1.35rem}.tm-sla p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-sla .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .tm-sla label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-sla input,.tm-sla select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff}
      .tm-sla .summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}
      .tm-sla .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px}.tm-sla .stat .k{font-size:.75rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}.tm-sla .stat .v{font-size:1.2rem;font-weight:800;color:#0f172a}
      .tm-sla .table-wrap{overflow-x:auto;border:1px solid #e2e8f0;border-radius:12px;margin-top:12px}
      .tm-sla table{width:100%;border-collapse:collapse;min-width:620px}.tm-sla th,.tm-sla td{padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:.88rem}.tm-sla th{background:#f8fafc;font-size:.78rem;color:#334155;text-transform:uppercase}
      .tm-sla .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-sla .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}.tm-sla .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-sla .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
      @media(max-width:900px){.tm-sla .grid,.tm-sla .summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.tm-sla .grid,.tm-sla .summary{grid-template-columns:1fr 1fr}}
    </style>
    <div class="card">
      <h2>SLA Uptime & Downtime Calculator</h2>
      <p class="sub">Convert SLA uptime percentages (like 99.9%) into allowed downtime per day, week, month, and year. Quick, clear, and client-side.</p>
      <div class="grid">
        <div><label for="sla-pct">Uptime SLA (%)</label><input id="sla-pct" type="number" min="0" max="100" step="0.001" value="99.9" /></div>
        <div><label for="sla-period">Period</label><select id="sla-period"><option value="month" selected>Month (30.44 days)</option><option value="year">Year (365 days)</option><option value="quarter">Quarter (91.31 days)</option><option value="week">Week (7 days)</option><option value="day">Day (24 hours)</option></select></div>
        <div><label for="sla-incidents">Incidents per period (optional)</label><input id="sla-incidents" type="number" min="0" step="1" value="0" /></div>
        <div><label for="sla-mttr">Avg recovery time per incident (minutes)</label><input id="sla-mttr" type="number" min="0" step="1" value="30" /></div>
      </div>
      <div class="btn-row"><button class="btn primary" id="sla-copy" type="button">Copy Result</button></div>
      <div class="summary">
        <div class="stat"><div class="k">Allowed Downtime (Selected Period)</div><div class="v" id="sla-main">—</div></div>
        <div class="stat"><div class="k">Downtime per Month</div><div class="v" id="sla-month">—</div></div>
        <div class="stat"><div class="k">Downtime per Year</div><div class="v" id="sla-year">—</div></div>
        <div class="stat"><div class="k">SLA Status (from incidents)</div><div class="v" id="sla-status">—</div></div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>SLA</th><th>Per Day</th><th>Per Month</th><th>Per Year</th></tr></thead><tbody id="sla-table"></tbody></table></div>
      <div class="note">Estimates use 365 days/year and 30.44 days/month averages. Real SLAs may define months differently.</div>
    </div>
  </div>`;

  const $=(id)=>container.querySelector('#'+id);
  function fmtDur(seconds){
    seconds=Math.max(0,seconds);
    if(seconds < 60) return seconds.toFixed(1)+' sec';
    const m=seconds/60; if(m < 60) return m.toFixed(2)+' min';
    const h=m/60; if(h < 24) return h.toFixed(2)+' hr';
    const d=h/24; return d.toFixed(2)+' days';
  }
  function periodSeconds(p){
    if(p==='day') return 86400;
    if(p==='week') return 7*86400;
    if(p==='month') return 30.44*86400;
    if(p==='quarter') return 91.3125*86400;
    return 365*86400;
  }
  function calc(){
    const pct=Math.min(100,Math.max(0,Number($('sla-pct').value)||0));
    const period=$('sla-period').value;
    const allowedPct = 100-pct;
    const sec = periodSeconds(period) * (allowedPct/100);
    const month = periodSeconds('month')*(allowedPct/100);
    const year = periodSeconds('year')*(allowedPct/100);
    const incidents=Math.max(0,Number($('sla-incidents').value)||0);
    const mttr=Math.max(0,Number($('sla-mttr').value)||0)*60;
    const actual=incidents*mttr;
    return {pct,sec,month,year,actual,allowed:periodSeconds(period)*(allowedPct/100)};
  }
  function render(){
    const c=calc();
    $('sla-main').textContent=fmtDur(c.sec);
    $('sla-month').textContent=fmtDur(c.month);
    $('sla-year').textContent=fmtDur(c.year);
    if(c.actual===0 && (Number($('sla-incidents').value)||0)===0) $('sla-status').textContent='No incidents entered';
    else $('sla-status').textContent = c.actual <= c.allowed ? 'Within SLA' : 'SLA Breached';
    $('sla-status').style.color = (c.actual <= c.allowed) ? '#166534' : '#b91c1c';
    const rows=[99,99.5,99.9,99.95,99.99,99.999];
    const tb=$('sla-table'); tb.textContent='';
    rows.forEach(p=>{
      const down= (100-p)/100;
      const tr=document.createElement('tr');
      [p+'%', fmtDur(86400*down), fmtDur(30.44*86400*down), fmtDur(365*86400*down)].forEach((t,i)=>{
        const td=document.createElement('td'); td.textContent=t; if(i===0) td.style.fontWeight='700'; tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
  }
  ['sla-pct','sla-period','sla-incidents','sla-mttr'].forEach(id=>{$(id).addEventListener('input',render); $(id).addEventListener('change',render);});
  $('sla-copy').addEventListener('click', async ()=>{ const c=calc(); const text=`SLA ${c.pct}%\nAllowed downtime (selected period): ${fmtDur(c.sec)}\nPer month: ${fmtDur(c.month)}\nPer year: ${fmtDur(c.year)}`; try{ await navigator.clipboard.writeText(text); const b=$('sla-copy'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{} });
  render();
}
