export function mount(container) {
  const currencies = [
    {code:'USD',symbol:'$'},{code:'EUR',symbol:'€'},{code:'GBP',symbol:'£'},{code:'INR',symbol:'₹'},
    {code:'CAD',symbol:'C$'},{code:'AUD',symbol:'A$'},{code:'JPY',symbol:'¥'},{code:'AED',symbol:'AED '},
    {code:'SGD',symbol:'S$'},{code:'CHF',symbol:'CHF '},{code:'CNY',symbol:'¥'},{code:'SAR',symbol:'SAR '},
    {code:'BRL',symbol:'R$'},{code:'MXN',symbol:'MX$'},{code:'ZAR',symbol:'R'}
  ];
  container.innerHTML = `
  <div class="tm-wfh" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-wfh *{box-sizing:border-box}
      .tm-wfh .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .tm-wfh h2{margin:0 0 6px;font-size:1.35rem}.tm-wfh p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-wfh .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .tm-wfh label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-wfh input,.tm-wfh select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff;color:#0f172a}
      .tm-wfh input:focus,.tm-wfh select:focus{outline:2px solid #bfdbfe;border-color:#60a5fa}
      .tm-wfh .summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}
      .tm-wfh .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px}
      .tm-wfh .stat .k{font-size:.75rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}
      .tm-wfh .stat .v{font-size:1.35rem;font-weight:800;color:#0f172a}.tm-wfh .stat .v.good{color:#166534}
      .tm-wfh .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-wfh .btn:hover{background:#f8fafc}.tm-wfh .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}
      .tm-wfh .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-wfh .progress-wrap{margin-top:10px;display:none}.tm-wfh .progress-bar{width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden}
      .tm-wfh .progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#2563eb,#60a5fa);transition:width .15s}
      .tm-wfh .progress-text{font-size:.8rem;color:#334155;margin-top:4px;font-weight:600}
      .tm-wfh .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
      .tm-wfh .breakdown{margin-top:12px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden}
      .tm-wfh .brow{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:.9rem}
      .tm-wfh .brow:last-child{border-bottom:none}.tm-wfh .brow .l{color:#475569}.tm-wfh .brow .r{font-weight:700;color:#0f172a}
      @media(max-width:900px){.tm-wfh .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-wfh .summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.tm-wfh .grid{grid-template-columns:1fr}.tm-wfh .summary{grid-template-columns:1fr 1fr}.tm-wfh h2{font-size:1.15rem}}
    </style>
    <div class="card">
      <h2>Work From Home Savings Calculator</h2>
      <p class="sub">See how much money and time you save by working from home. Adjust your commute, food, and daily costs — totals update instantly in your browser.</p>
      <div class="grid">
        <div><label for="wfh-currency">Currency</label><select id="wfh-currency"></select></div>
        <div><label for="wfh-days">WFH Days per Week</label><input id="wfh-days" type="number" min="0" max="7" step="1" value="3" /></div>
        <div><label for="wfh-weeks">Working Weeks per Year</label><input id="wfh-weeks" type="number" min="1" max="52" step="1" value="48" /></div>
        <div><label for="wfh-commute-cost">Commute Cost per Office Day</label><input id="wfh-commute-cost" type="number" min="0" step="0.5" value="12" /></div>
        <div><label for="wfh-commute-time">Commute Time per Day (hours)</label><input id="wfh-commute-time" type="number" min="0" step="0.25" value="1.5" /></div>
        <div><label for="wfh-time-value">Value of Your Time (per hour, optional)</label><input id="wfh-time-value" type="number" min="0" step="1" value="0" /></div>
        <div><label for="wfh-lunch">Lunch/Coffee Savings per WFH Day</label><input id="wfh-lunch" type="number" min="0" step="0.5" value="10" /></div>
        <div><label for="wfh-clothes">Clothing/Grooming Savings per Month</label><input id="wfh-clothes" type="number" min="0" step="1" value="30" /></div>
        <div><label for="wfh-car">Car/Maintenance Savings per Month</label><input id="wfh-car" type="number" min="0" step="1" value="25" /></div>
        <div><label for="wfh-other">Other Monthly Savings</label><input id="wfh-other" type="number" min="0" step="1" value="0" /></div>
        <div><label for="wfh-office-extra">Extra WFH Costs per Month (electricity/internet)</label><input id="wfh-office-extra" type="number" min="0" step="1" value="20" /></div>
        <div><label for="wfh-tax-note">Currency Display</label><select id="wfh-period"><option value="both" selected>Show Monthly & Annual</option><option value="monthly">Monthly Focus</option><option value="annual">Annual Focus</option></select></div>
      </div>
      <div class="btn-row">
        <button class="btn primary" id="wfh-csv" type="button">Download CSV</button>
        <button class="btn" id="wfh-copy" type="button">Copy Summary</button>
        <button class="btn" id="wfh-reset" type="button">Reset</button>
      </div>
      <div class="progress-wrap" id="wfh-progress-wrap"><div class="progress-bar"><div class="progress-fill" id="wfh-progress-fill"></div></div><div class="progress-text" id="wfh-progress-text">0%</div></div>
    </div>
    <div class="card">
      <div style="font-weight:700;color:#0f172a;margin-bottom:10px;">Your Savings</div>
      <div class="summary">
        <div class="stat"><div class="k">Monthly Savings</div><div class="v good" id="wfh-monthly">$0</div></div>
        <div class="stat"><div class="k">Annual Savings</div><div class="v good" id="wfh-annual">$0</div></div>
        <div class="stat"><div class="k">Hours Saved / Year</div><div class="v" id="wfh-hours">0</div></div>
        <div class="stat"><div class="k">Commute Days Avoided / Year</div><div class="v" id="wfh-days-saved">0</div></div>
      </div>
      <div class="breakdown" id="wfh-breakdown"></div>
      <div class="note">Estimates only. Actual savings depend on your location, habits, and employer policies. "Value of your time" is optional and shown separately.</div>
    </div>
  </div>`;
  const $ = (id) => container.querySelector('#' + id);
  const curSel = $('wfh-currency');
  currencies.forEach(c=>{ const o=document.createElement('option'); o.value=c.code; o.textContent=`${c.code} (${c.symbol.trim()})`; curSel.appendChild(o); });
  curSel.value='USD';
  const progressWrap=$('wfh-progress-wrap'), progressFill=$('wfh-progress-fill'), progressText=$('wfh-progress-text');
  function getCur(){ return currencies.find(c=>c.code===curSel.value)||currencies[0]; }
  function money(n){ const c=getCur(); const v=Number.isFinite(n)?n:0; const abs=Math.abs(v); const digits=c.code==='JPY'?0:2; return (v<0?'-':'')+c.symbol+abs.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}); }
  function num(id){ return Math.max(0, Number($(id).value)||0); }
  function showProgress(p,l){ progressWrap.style.display='block'; progressFill.style.width=Math.max(0,Math.min(100,p))+'%'; progressText.textContent=l||(Math.round(p)+'%'); }
  function hideProgress(){ progressWrap.style.display='none'; progressFill.style.width='0%'; progressText.textContent='0%'; }

  function calc(){
    const days = Math.min(7, num('wfh-days'));
    const weeks = Math.min(52, num('wfh-weeks'));
    const commuteCost = num('wfh-commute-cost');
    const commuteTime = num('wfh-commute-time');
    const timeValue = num('wfh-time-value');
    const lunch = num('wfh-lunch');
    const clothes = num('wfh-clothes');
    const car = num('wfh-car');
    const other = num('wfh-other');
    const extra = num('wfh-office-extra');
    const wfhDaysYear = days * weeks;
    const commuteSavingsYear = wfhDaysYear * commuteCost;
    const lunchSavingsYear = wfhDaysYear * lunch;
    const clothesYear = clothes * 12;
    const carYear = car * 12;
    const otherYear = other * 12;
    const extraYear = extra * 12;
    const annual = commuteSavingsYear + lunchSavingsYear + clothesYear + carYear + otherYear - extraYear;
    const monthly = annual / 12;
    const hoursSaved = wfhDaysYear * commuteTime;
    const timeValueYear = hoursSaved * timeValue;
    return { days,weeks,wfhDaysYear,commuteSavingsYear,lunchSavingsYear,clothesYear,carYear,otherYear,extraYear,annual,monthly,hoursSaved,timeValueYear };
  }

  function render(){
    const c = calc();
    $('wfh-monthly').textContent = money(c.monthly);
    $('wfh-annual').textContent = money(c.annual);
    $('wfh-hours').textContent = c.hoursSaved.toLocaleString('en-US',{maximumFractionDigits:1});
    $('wfh-days-saved').textContent = c.wfhDaysYear.toLocaleString('en-US');
    const rows = [
      ['Commute cost savings', c.commuteSavingsYear],
      ['Lunch/coffee savings', c.lunchSavingsYear],
      ['Clothing/grooming savings', c.clothesYear],
      ['Car/maintenance savings', c.carYear],
      ['Other savings', c.otherYear],
      ['Extra WFH costs (electricity/internet)', -c.extraYear],
      ['Net annual savings', c.annual],
      ['Time saved (hours/year)', null, c.hoursSaved.toLocaleString('en-US',{maximumFractionDigits:1}) + ' hrs'],
      ['Optional value of time saved/year', c.timeValueYear]
    ];
    const bd = $('wfh-breakdown');
    bd.textContent='';
    rows.forEach(r=>{
      const div=document.createElement('div'); div.className='brow';
      const l=document.createElement('div'); l.className='l'; l.textContent=r[0];
      const rv=document.createElement('div'); rv.className='r'; rv.textContent = r[2] ? r[2] : money(r[1]);
      if(r[0].startsWith('Extra')) rv.style.color='#b91c1c';
      if(r[0].startsWith('Net')) { rv.style.color = c.annual>=0 ? '#166534' : '#b91c1c'; l.style.fontWeight='700'; rv.style.fontWeight='800'; }
      div.appendChild(l); div.appendChild(rv); bd.appendChild(div);
    });
  }

  container.addEventListener('input', (e)=>{ if(e.target && (e.target.tagName==='INPUT'||e.target.tagName==='SELECT')) render(); });
  container.addEventListener('change', (e)=>{ if(e.target && (e.target.tagName==='INPUT'||e.target.tagName==='SELECT')) render(); });

  $('wfh-reset').addEventListener('click', ()=>{
    $('wfh-currency').value='USD'; $('wfh-days').value='3'; $('wfh-weeks').value='48'; $('wfh-commute-cost').value='12';
    $('wfh-commute-time').value='1.5'; $('wfh-time-value').value='0'; $('wfh-lunch').value='10'; $('wfh-clothes').value='30';
    $('wfh-car').value='25'; $('wfh-other').value='0'; $('wfh-office-extra').value='20'; $('wfh-period').value='both'; render();
  });

  $('wfh-copy').addEventListener('click', async ()=>{
    const c=calc();
    const text=[`Work From Home Savings Summary`,`WFH days/week: ${c.days}`,`Working weeks/year: ${c.weeks}`,`Monthly savings: ${money(c.monthly)}`,`Annual savings: ${money(c.annual)}`,`Commute days avoided/year: ${c.wfhDaysYear}`,`Hours saved/year: ${c.hoursSaved.toLocaleString('en-US',{maximumFractionDigits:1})}`,`Optional time value saved/year: ${money(c.timeValueYear)}`].join('\n');
    try{ await navigator.clipboard.writeText(text); const btn=$('wfh-copy'); const old=btn.textContent; btn.textContent='Copied!'; setTimeout(()=>btn.textContent=old,1200);}catch{}
  });

  $('wfh-csv').addEventListener('click', async ()=>{
    const c=calc();
    showProgress(30,'Preparing CSV... 30%'); await new Promise(r=>setTimeout(r,40));
    const rows=[
      ['WFH Days per Week', c.days],['Working Weeks per Year', c.weeks],['Commute Days Avoided per Year', c.wfhDaysYear],
      ['Commute Cost Savings (Annual)', c.commuteSavingsYear.toFixed(2)],['Lunch/Coffee Savings (Annual)', c.lunchSavingsYear.toFixed(2)],
      ['Clothing/Grooming Savings (Annual)', c.clothesYear.toFixed(2)],['Car/Maintenance Savings (Annual)', c.carYear.toFixed(2)],
      ['Other Savings (Annual)', c.otherYear.toFixed(2)],['Extra WFH Costs (Annual)', c.extraYear.toFixed(2)],
      ['Net Annual Savings', c.annual.toFixed(2)],['Net Monthly Savings', c.monthly.toFixed(2)],
      ['Hours Saved per Year', c.hoursSaved.toFixed(2)],['Optional Time Value Saved per Year', c.timeValueYear.toFixed(2)]
    ];
    showProgress(90,'Generating file... 90%');
    const blob=new Blob([rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv;charset=utf-8;'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='wfh-savings-report.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    showProgress(100,'Done! 100%'); setTimeout(hideProgress,1200);
  });

  render();
}
