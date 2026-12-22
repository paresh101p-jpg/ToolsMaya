export function mount(container) {
  const currencies = [
    { code:'USD', symbol:'$' },{ code:'EUR', symbol:'€' },{ code:'GBP', symbol:'£' },{ code:'INR', symbol:'₹' },
    { code:'CAD', symbol:'C$' },{ code:'AUD', symbol:'A$' },{ code:'JPY', symbol:'¥' },{ code:'AED', symbol:'AED ' },
    { code:'SGD', symbol:'S$' },{ code:'CHF', symbol:'CHF ' },{ code:'CNY', symbol:'¥' },{ code:'SAR', symbol:'SAR ' },
    { code:'BRL', symbol:'R$' },{ code:'MXN', symbol:'MX$' },{ code:'ZAR', symbol:'R' }
  ];
  let groups = [
    { name: 'Manager', count: 1, hourly: 60 },
    { name: 'Team Members', count: 5, hourly: 35 },
  ];
  container.innerHTML = `
  <div class="tm-mcc" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-mcc *{box-sizing:border-box}
      .tm-mcc .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .tm-mcc h2{margin:0 0 6px;font-size:1.35rem}.tm-mcc p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-mcc .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .tm-mcc label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-mcc input,.tm-mcc select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff;color:#0f172a}
      .tm-mcc input:focus,.tm-mcc select:focus{outline:2px solid #bfdbfe;border-color:#60a5fa}
      .tm-mcc .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e2e8f0;border-radius:12px}
      .tm-mcc table{width:100%;border-collapse:collapse;min-width:620px}
      .tm-mcc th,.tm-mcc td{padding:8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:.88rem;vertical-align:middle}
      .tm-mcc th{background:#f8fafc;color:#334155;font-size:.76rem;text-transform:uppercase;letter-spacing:.03em}
      .tm-mcc .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-mcc .btn:hover{background:#f8fafc}.tm-mcc .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}
      .tm-mcc .btn.danger{color:#b91c1c;border-color:#fecaca;background:#fff}.tm-mcc .btn.small{padding:6px 10px;font-size:.8rem}
      .tm-mcc .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-mcc .summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}
      .tm-mcc .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px}
      .tm-mcc .stat .k{font-size:.75rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}
      .tm-mcc .stat .v{font-size:1.35rem;font-weight:800;color:#0f172a}
      .tm-mcc .stat .v.bad{color:#b91c1c}.tm-mcc .stat .v.good{color:#166534}
      .tm-mcc .progress-wrap{margin-top:10px;display:none}.tm-mcc .progress-bar{width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden}
      .tm-mcc .progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#2563eb,#60a5fa);transition:width .15s}
      .tm-mcc .progress-text{font-size:.8rem;color:#334155;margin-top:4px;font-weight:600}
      .tm-mcc .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
      @media(max-width:900px){.tm-mcc .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-mcc .summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.tm-mcc .grid{grid-template-columns:1fr}.tm-mcc .summary{grid-template-columns:1fr 1fr}.tm-mcc h2{font-size:1.15rem}}
    </style>
    <div class="card">
      <h2>Meeting Cost Calculator</h2>
      <p class="sub">See what a meeting really costs in money and time. Add attendees, set hourly rates, and get instant per-meeting and annual totals — all in your browser.</p>
      <div class="grid">
        <div><label for="mcc-currency">Currency</label><select id="mcc-currency"></select></div>
        <div><label for="mcc-duration">Meeting Duration (minutes)</label><input id="mcc-duration" type="number" min="1" step="5" value="60" /></div>
        <div><label for="mcc-freq">Frequency</label>
          <select id="mcc-freq">
            <option value="once">One-time</option>
            <option value="weekly" selected>Weekly</option>
            <option value="daily">Daily (weekdays)</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <div><label for="mcc-occ">Meetings per Year</label><input id="mcc-occ" type="number" min="1" step="1" value="52" /></div>
      </div>
      <div class="note" id="mcc-freq-note">Weekly = 52 meetings/year (you can adjust).</div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
        <div style="font-weight:700;color:#0f172a;">Attendee Groups</div>
        <div style="font-size:.82rem;color:#64748b;">Use average hourly cost (salary + overhead) per person.</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th style="min-width:160px;">Group / Role</th><th style="min-width:100px;">People</th><th style="min-width:140px;">Hourly Cost (per person)</th><th style="min-width:120px;">Group Cost / Meeting</th><th style="min-width:70px;">Action</th></tr></thead>
          <tbody id="mcc-body"></tbody>
        </table>
      </div>
      <div class="btn-row">
        <button class="btn" id="mcc-add" type="button">+ Add Group</button>
        <button class="btn primary" id="mcc-csv" type="button">Download CSV</button>
        <button class="btn" id="mcc-copy" type="button">Copy Summary</button>
        <button class="btn" id="mcc-print" type="button">Print Report</button>
        <button class="btn danger" id="mcc-reset" type="button">Reset</button>
      </div>
      <div class="progress-wrap" id="mcc-progress-wrap"><div class="progress-bar"><div class="progress-fill" id="mcc-progress-fill"></div></div><div class="progress-text" id="mcc-progress-text">0%</div></div>
    </div>
    <div class="card">
      <div style="font-weight:700;color:#0f172a;margin-bottom:10px;">Cost Summary</div>
      <div class="summary">
        <div class="stat"><div class="k">Cost Per Meeting</div><div class="v bad" id="mcc-per-meeting">$0</div></div>
        <div class="stat"><div class="k">Cost Per Minute</div><div class="v" id="mcc-per-minute">$0</div></div>
        <div class="stat"><div class="k">Annual Cost</div><div class="v bad" id="mcc-annual">$0</div></div>
        <div class="stat"><div class="k">Total Attendees</div><div class="v" id="mcc-attendees">0</div></div>
        <div class="stat"><div class="k">People-Minutes / Meeting</div><div class="v" id="mcc-people-min">0</div></div>
        <div class="stat"><div class="k">People-Hours / Year</div><div class="v" id="mcc-people-hours">0</div></div>
        <div class="stat"><div class="k">10-Meeting Cost</div><div class="v" id="mcc-ten">$0</div></div>
        <div class="stat"><div class="k">Cost If 15 Min Shorter</div><div class="v good" id="mcc-save">$0</div></div>
      </div>
      <div class="note">"Cost if 15 min shorter" shows how much you save per year by trimming 15 minutes from each meeting (same frequency).</div>
    </div>
  </div>`;
  const $ = (id) => container.querySelector('#' + id);
  const curSel = $('mcc-currency');
  currencies.forEach(c => { const o=document.createElement('option'); o.value=c.code; o.textContent=`${c.code} (${c.symbol.trim()})`; curSel.appendChild(o); });
  curSel.value='USD';
  const body = $('mcc-body');
  const progressWrap=$('mcc-progress-wrap'), progressFill=$('mcc-progress-fill'), progressText=$('mcc-progress-text');

  function getCur(){ return currencies.find(c=>c.code===curSel.value)||currencies[0]; }
  function money(n){ const c=getCur(); const v=Number.isFinite(n)?n:0; const abs=Math.abs(v); const digits=c.code==='JPY'?0:2; return (v<0?'-':'')+c.symbol+abs.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}); }
  function showProgress(p,l){ progressWrap.style.display='block'; progressFill.style.width=Math.max(0,Math.min(100,p))+'%'; progressText.textContent=l||(Math.round(p)+'%'); }
  function hideProgress(){ progressWrap.style.display='none'; progressFill.style.width='0%'; progressText.textContent='0%'; }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

  function calc(){
    const duration = Math.max(0, Number($('mcc-duration').value)||0);
    const occ = Math.max(0, Number($('mcc-occ').value)||0);
    const hours = duration/60;
    let perMeeting=0, attendees=0;
    const rows = groups.map(g=>{
      const count=Math.max(0, Number(g.count)||0);
      const hourly=Math.max(0, Number(g.hourly)||0);
      const cost=count*hourly*hours;
      perMeeting+=cost; attendees+=count;
      return { ...g, cost };
    });
    const perMinute = duration>0 ? perMeeting/duration : 0;
    const annual = perMeeting*occ;
    const peopleMin = attendees*duration;
    const peopleHours = attendees*hours*occ;
    const ten = perMeeting*10;
    const shorter = Math.max(0, duration-15);
    const saveAnnual = (perMeeting - (attendees * (shorter/60) * (groups.reduce((s,g)=>s+Math.max(0,Number(g.count)||0)*Math.max(0,Number(g.hourly)||0),0) / Math.max(1,attendees)))) * occ;
    // simpler save calc:
    const hourlyTotal = groups.reduce((s,g)=>s+Math.max(0,Number(g.count)||0)*Math.max(0,Number(g.hourly)||0),0);
    const saveAnnual2 = hourlyTotal*(15/60)*occ;
    return { rows, perMeeting, perMinute, annual, attendees, peopleMin, peopleHours, ten, saveAnnual: saveAnnual2, duration, occ, hourlyTotal };
  }

  function render(){
    const c=calc();
    body.textContent='';
    c.rows.forEach((r,idx)=>{
      const tr=document.createElement('tr');
      const tdName=document.createElement('td'); const inName=document.createElement('input'); inName.type='text'; inName.value=r.name; inName.dataset.i=String(idx); inName.dataset.f='name'; tdName.appendChild(inName);
      const tdCount=document.createElement('td'); const inCount=document.createElement('input'); inCount.type='number'; inCount.min='0'; inCount.step='1'; inCount.value=String(r.count); inCount.dataset.i=String(idx); inCount.dataset.f='count'; tdCount.appendChild(inCount);
      const tdRate=document.createElement('td'); const inRate=document.createElement('input'); inRate.type='number'; inRate.min='0'; inRate.step='1'; inRate.value=String(r.hourly); inRate.dataset.i=String(idx); inRate.dataset.f='hourly'; tdRate.appendChild(inRate);
      const tdCost=document.createElement('td'); tdCost.textContent=money(r.cost); tdCost.style.fontWeight='700'; tdCost.style.color='#b91c1c';
      const tdAct=document.createElement('td'); const del=document.createElement('button'); del.type='button'; del.className='btn danger small'; del.textContent='✕'; del.addEventListener('click',()=>{ if(groups.length<=1){groups=[{name:'Team',count:1,hourly:0}];} else {groups.splice(idx,1);} render(); }); tdAct.appendChild(del);
      tr.appendChild(tdName); tr.appendChild(tdCount); tr.appendChild(tdRate); tr.appendChild(tdCost); tr.appendChild(tdAct);
      body.appendChild(tr);
    });
    $('mcc-per-meeting').textContent=money(c.perMeeting);
    $('mcc-per-minute').textContent=money(c.perMinute);
    $('mcc-annual').textContent=money(c.annual);
    $('mcc-attendees').textContent=String(c.attendees);
    $('mcc-people-min').textContent=c.peopleMin.toLocaleString('en-US');
    $('mcc-people-hours').textContent=c.peopleHours.toLocaleString('en-US',{maximumFractionDigits:1});
    $('mcc-ten').textContent=money(c.ten);
    $('mcc-save').textContent=money(c.saveAnnual);
  }

  body.addEventListener('input',(e)=>{
    const t=e.target; if(!t||!t.dataset||t.dataset.i===undefined) return;
    const i=Number(t.dataset.i); if(!groups[i]) return;
    const f=t.dataset.f;
    if(f==='name') groups[i].name=t.value;
    else if(f==='count') groups[i].count=t.value;
    else if(f==='hourly') groups[i].hourly=t.value;
    // update only calcs
    const c=calc();
    // update row cost cell
    const row=body.querySelectorAll('tr')[i];
    if(row && row.children[3]) row.children[3].textContent=money(c.rows[i]?c.rows[i].cost:0);
    $('mcc-per-meeting').textContent=money(c.perMeeting);
    $('mcc-per-minute').textContent=money(c.perMinute);
    $('mcc-annual').textContent=money(c.annual);
    $('mcc-attendees').textContent=String(c.attendees);
    $('mcc-people-min').textContent=c.peopleMin.toLocaleString('en-US');
    $('mcc-people-hours').textContent=c.peopleHours.toLocaleString('en-US',{maximumFractionDigits:1});
    $('mcc-ten').textContent=money(c.ten);
    $('mcc-save').textContent=money(c.saveAnnual);
  });

  function syncFreq(){
    const f=$('mcc-freq').value; const occ=$('mcc-occ');
    if(f==='once'){ occ.value='1'; $('mcc-freq-note').textContent='One-time meeting = 1 occurrence.'; }
    else if(f==='daily'){ occ.value='260'; $('mcc-freq-note').textContent='Daily weekdays ≈ 260 meetings/year (adjust as needed).'; }
    else if(f==='weekly'){ occ.value='52'; $('mcc-freq-note').textContent='Weekly = 52 meetings/year (you can adjust).'; }
    else if(f==='monthly'){ occ.value='12'; $('mcc-freq-note').textContent='Monthly = 12 meetings/year (you can adjust).'; }
    render();
  }
  $('mcc-freq').addEventListener('change', syncFreq);
  ['mcc-currency','mcc-duration','mcc-occ'].forEach(id=>$(id).addEventListener('input', render));
  $('mcc-currency').addEventListener('change', render);

  $('mcc-add').addEventListener('click',()=>{ groups.push({name:'New Group',count:1,hourly:30}); render(); });
  $('mcc-reset').addEventListener('click',()=>{ groups=[{name:'Manager',count:1,hourly:60},{name:'Team Members',count:5,hourly:35}]; $('mcc-duration').value='60'; $('mcc-freq').value='weekly'; $('mcc-occ').value='52'; $('mcc-currency').value='USD'; render(); $('mcc-freq-note').textContent='Weekly = 52 meetings/year (you can adjust).'; });

  $('mcc-csv').addEventListener('click', async ()=>{
    const c=calc();
    showProgress(20,'Preparing CSV... 20%');
    const lines=[['Group / Role','People','Hourly Cost','Group Cost Per Meeting']];
    c.rows.forEach(r=>lines.push([r.name,r.count,r.hourly,r.cost.toFixed(2)]));
    lines.push([]);
    lines.push(['Cost Per Meeting', c.perMeeting.toFixed(2)]);
    lines.push(['Annual Cost', c.annual.toFixed(2)]);
    lines.push(['Meetings Per Year', c.occ]);
    lines.push(['Duration (minutes)', c.duration]);
    showProgress(90,'Generating file... 90%');
    const blob=new Blob([lines.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv;charset=utf-8;'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='meeting-cost-report.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    showProgress(100,'Done! 100%'); setTimeout(hideProgress,1200);
  });

  $('mcc-copy').addEventListener('click', async ()=>{
    const c=calc();
    const text=[`Meeting Cost Summary`, `Cost per meeting: ${money(c.perMeeting)}`, `Cost per minute: ${money(c.perMinute)}`, `Annual cost (${c.occ} meetings): ${money(c.annual)}`, `Attendees: ${c.attendees}`, `People-hours/year: ${c.peopleHours.toLocaleString('en-US',{maximumFractionDigits:1})}`, `Savings if 15 min shorter/year: ${money(c.saveAnnual)}`].join('\n');
    try{ await navigator.clipboard.writeText(text); const btn=$('mcc-copy'); const old=btn.textContent; btn.textContent='Copied!'; setTimeout(()=>btn.textContent=old,1200);}catch{}
  });

  $('mcc-print').addEventListener('click', async ()=>{
    showProgress(10,'Preparing report... 10%'); await new Promise(r=>setTimeout(r,60));
    const c=calc(); showProgress(70,'Formatting... 70%'); await new Promise(r=>setTimeout(r,60));
    const rows=c.rows.map(r=>`<tr><td style="padding:6px;border:1px solid #cbd5e1;">${esc(r.name)}</td><td style="padding:6px;border:1px solid #cbd5e1;">${esc(String(r.count))}</td><td style="padding:6px;border:1px solid #cbd5e1;">${money(Number(r.hourly)||0)}</td><td style="padding:6px;border:1px solid #cbd5e1;">${money(r.cost)}</td></tr>`).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Meeting Cost Report</title><style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#0f172a}h1{font-size:20px;margin:0 0 8px}table{width:100%;border-collapse:collapse;margin-top:12px}th{background:#f8fafc;padding:6px;border:1px solid #cbd5e1;text-align:left}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:560px;margin-top:16px}.box{border:1px solid #e2e8f0;border-radius:8px;padding:10px}.k{font-size:11px;color:#64748b;text-transform:uppercase}.v{font-size:18px;font-weight:700}</style></head><body>
      <h1>Meeting Cost Report</h1><p style="color:#475569">Generated locally by ToolsMaya.com</p>
      <table><thead><tr><th>Group / Role</th><th>People</th><th>Hourly Cost</th><th>Group Cost / Meeting</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="grid">
        <div class="box"><div class="k">Cost Per Meeting</div><div class="v">${money(c.perMeeting)}</div></div>
        <div class="box"><div class="k">Annual Cost</div><div class="v">${money(c.annual)}</div></div>
        <div class="box"><div class="k">Cost Per Minute</div><div class="v">${money(c.perMinute)}</div></div>
        <div class="box"><div class="k">Meetings / Year</div><div class="v">${c.occ}</div></div>
        <div class="box"><div class="k">Attendees</div><div class="v">${c.attendees}</div></div>
        <div class="box"><div class="k">Savings if 15 min shorter/year</div><div class="v">${money(c.saveAnnual)}</div></div>
      </div></body></html>`;
    showProgress(100,'Opening print preview... 100%');
    const w=window.open('','_blank'); if(w){w.document.open();w.document.write(html);w.document.close();w.focus(); setTimeout(()=>{try{w.print();}catch{}},250);} 
    setTimeout(hideProgress,1200);
  });

  render();
}
