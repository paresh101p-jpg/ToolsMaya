export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnP = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const mkLabel = (t) => { const l = document.createElement('label'); l.textContent = t; l.style.cssText = labelS; return l; };
  const mkField = (t, el) => { const d = document.createElement('div'); d.appendChild(mkLabel(t)); d.appendChild(el); return d; };

  const head = document.createElement('div'); head.style.cssText = card + 'display:grid;gap:8px;';
  const title = document.createElement('div'); title.style.cssText='font-size:1.15rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='Easter Date Calculator & Holy Week Countdown';
  const sub = document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  sub.textContent='Find Easter Sunday and key Holy Week dates for any year (1900–2100). See a live countdown to the next Easter and copy or download a summary. 100% client-side — no data is uploaded.';
  head.appendChild(title); head.appendChild(sub);

  const form = document.createElement('div'); form.style.cssText = card + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;align-items:end;';
  const yearInp = document.createElement('input'); yearInp.type='number'; yearInp.min='1900'; yearInp.max='2100'; yearInp.step='1'; yearInp.style.cssText=inputS;
  const now = new Date(); yearInp.value = String(now.getFullYear());
  const tzNote = document.createElement('select'); tzNote.style.cssText=inputS;
  [{v:'local',l:'Local device time (countdown)'},{v:'utc',l:'UTC (fixed reference)'}].forEach(o=>{const op=document.createElement('option'); op.value=o.v; op.textContent=o.l; tzNote.appendChild(op);});
  form.appendChild(mkField('Year (1900–2100)', yearInp));
  form.appendChild(mkField('Countdown reference', tzNote));

  const actions = document.createElement('div'); actions.style.cssText = card + 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate Easter Dates'; calcBtn.style.cssText=btnP;
  const thisYearBtn=document.createElement('button'); thisYearBtn.type='button'; thisYearBtn.textContent='This Year'; thisYearBtn.style.cssText=btnG;
  const nextYearBtn=document.createElement('button'); nextYearBtn.type='button'; nextYearBtn.textContent='Next Year'; nextYearBtn.style.cssText=btnG;
  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy Summary'; copyBtn.style.cssText=btnG;
  const pngBtn=document.createElement('button'); pngBtn.type='button'; pngBtn.textContent='Download PNG'; pngBtn.style.cssText=btnG;
  const status=document.createElement('div'); status.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);flex-basis:100%;min-height:1.2em;';
  actions.appendChild(calcBtn); actions.appendChild(thisYearBtn); actions.appendChild(nextYearBtn); actions.appendChild(copyBtn); actions.appendChild(pngBtn); actions.appendChild(status);

  const progCard=document.createElement('div'); progCard.style.cssText=card+'display:none;gap:8px;';
  const progTop=document.createElement('div'); progTop.style.cssText='display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  const progLabel=document.createElement('span'); progLabel.textContent='Preparing PNG...'; const progPct=document.createElement('span'); progPct.textContent='0%';
  progTop.appendChild(progLabel); progTop.appendChild(progPct);
  const progBg=document.createElement('div'); progBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar=document.createElement('div'); progBar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s;';
  progBg.appendChild(progBar); progCard.appendChild(progTop); progCard.appendChild(progBg);

  const stats = document.createElement('div'); stats.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;';
  function mkStat(label,color){ const b=document.createElement('div'); b.style.cssText=card+'text-align:center;padding:14px;'; const l=document.createElement('div'); l.style.cssText='font-size:0.72rem;text-transform:uppercase;letter-spacing:.04em;color:var(--text-muted,#9aa4b2);font-weight:700;'; l.textContent=label; const v=document.createElement('div'); v.style.cssText='font-size:1.15rem;font-weight:800;margin-top:6px;color:'+color+';line-height:1.35;'; v.textContent='—'; b.appendChild(l); b.appendChild(v); return {b,v}; }
  const sEaster=mkStat('Easter Sunday','#22c55e');
  const sGoodFri=mkStat('Good Friday','#f59e0b');
  const sAsh=mkStat('Ash Wednesday','#60a5fa');
  const sCountdown=mkStat('Countdown to Easter','#a78bfa');
  [sEaster,sGoodFri,sAsh,sCountdown].forEach(s=>stats.appendChild(s.b));

  const tableCard=document.createElement('div'); tableCard.style.cssText=card+'display:grid;gap:10px;overflow-x:auto;';
  const tableTitle=document.createElement('div'); tableTitle.style.cssText='font-weight:800;color:var(--text,#f3f4f6);'; tableTitle.textContent='Holy Week & Related Dates';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;min-width:520px;font-size:0.86rem;';
  const thead=document.createElement('thead'); const trh=document.createElement('tr');
  ['Observance','Date','Day','Relative to Easter'].forEach(h=>{const th=document.createElement('th'); th.textContent=h; th.style.cssText='text-align:left;padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));color:var(--text-muted,#9aa4b2);font-size:0.76rem;text-transform:uppercase;letter-spacing:.03em;'; trh.appendChild(th);});
  thead.appendChild(trh); const tbody=document.createElement('tbody'); table.appendChild(thead); table.appendChild(tbody);
  tableCard.appendChild(tableTitle); tableCard.appendChild(table);

  const note=document.createElement('div'); note.style.cssText=card+'font-size:0.8rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  note.textContent='Note: This calculator uses the Gregorian (Western) Easter calculation (Anonymous Gregorian algorithm). Eastern Orthodox Easter can fall on a different date. Dates are shown for calendar planning and may differ from local liturgical observance times.';

  wrap.appendChild(head); wrap.appendChild(form); wrap.appendChild(actions); wrap.appendChild(progCard); wrap.appendChild(stats); wrap.appendChild(tableCard); wrap.appendChild(note);
  container.replaceChildren(wrap);

  let last=null; let timer=null;

  function pad(n){ return String(n).padStart(2,'0'); }
  function fmtDate(d){ const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']; const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; }
  function fmtShort(d){ const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; }
  function addDays(d, n){ const x=new Date(d.getTime()); x.setDate(x.getDate()+n); return x; }
  function easterWestern(year){ // Anonymous Gregorian algorithm
    const a = year % 19;
    const b = Math.floor(year/100);
    const c = year % 100;
    const d = Math.floor(b/4);
    const e = b % 4;
    const f = Math.floor((b+8)/25);
    const g = Math.floor((b-f+1)/3);
    const h = (19*a + b - d - g + 15) % 30;
    const i = Math.floor(c/4);
    const k = c % 4;
    const l = (32 + 2*e + 2*i - h - k) % 7;
    const m = Math.floor((a + 11*h + 22*l) / 451);
    const month = Math.floor((h + l - 7*m + 114) / 31); // 3=March,4=April
    const day = ((h + l - 7*m + 114) % 31) + 1;
    return new Date(year, month-1, day, 0,0,0,0);
  }
  function relLabel(n){ if(n===0) return 'Easter Sunday'; const abs=Math.abs(n); const unit=abs===1?'day':'days'; return n<0?`${abs} ${unit} before`:`${abs} ${unit} after`; }

  function getTargetDate(easterDate){
    // countdown to local midnight start of easter, or utc midnight depending on selection
    if (tzNote.value==='utc') return new Date(Date.UTC(easterDate.getFullYear(), easterDate.getMonth(), easterDate.getDate(), 0,0,0));
    return new Date(easterDate.getFullYear(), easterDate.getMonth(), easterDate.getDate(), 0,0,0,0);
  }
  function nowRef(){ return tzNote.value==='utc' ? new Date() : new Date(); }

  function renderCountdown(){
    if(!last) return;
    const target = getTargetDate(last.easter);
    const nowD = new Date();
    let diff = target.getTime() - nowD.getTime();
    if (tzNote.value==='utc') {
      // compare against UTC now by using epoch diff to UTC midnight target
      diff = target.getTime() - Date.now();
    }
    if (diff <= 0) {
      // if same day
      const sameDay = nowD.getFullYear()===last.easter.getFullYear() && nowD.getMonth()===last.easter.getMonth() && nowD.getDate()===last.easter.getDate();
      sCountdown.v.textContent = sameDay ? 'Today! 🎉' : 'Passed';
      sCountdown.v.style.color = sameDay ? '#22c55e' : '#9ca3af';
      return;
    }
    const totalSec = Math.floor(diff/1000);
    const days = Math.floor(totalSec/86400);
    const hrs = Math.floor((totalSec%86400)/3600);
    const mins = Math.floor((totalSec%3600)/60);
    const secs = totalSec%60;
    sCountdown.v.textContent = `${days}d ${hrs}h ${mins}m ${secs}s`;
    sCountdown.v.style.color = '#a78bfa';
  }

  function calculate(){
    const y = Math.floor(Number(yearInp.value));
    if(!Number.isFinite(y) || y<1900 || y>2100){ status.textContent='Please enter a valid year between 1900 and 2100.'; status.style.color='#f87171'; return; }
    yearInp.value=String(y);
    const easter = easterWestern(y);
    const items = [
      { name:'Shrove Tuesday (Mardi Gras)', offset:-47 },
      { name:'Ash Wednesday', offset:-46 },
      { name:'Palm Sunday', offset:-7 },
      { name:'Holy Thursday (Maundy Thursday)', offset:-3 },
      { name:'Good Friday', offset:-2 },
      { name:'Holy Saturday', offset:-1 },
      { name:'Easter Sunday', offset:0 },
      { name:'Easter Monday', offset:1 },
      { name:'Divine Mercy Sunday', offset:7 },
      { name:'Ascension Day', offset:39 },
      { name:'Pentecost Sunday', offset:49 },
      { name:'Trinity Sunday', offset:56 },
      { name:'Corpus Christi', offset:60 }
    ].map(it=>({ ...it, date:addDays(easter, it.offset) }));

    sEaster.v.textContent = fmtShort(easter);
    sGoodFri.v.textContent = fmtShort(addDays(easter,-2));
    sAsh.v.textContent = fmtShort(addDays(easter,-46));

    tbody.replaceChildren();
    items.forEach((it, idx)=>{
      const tr=document.createElement('tr');
      tr.style.background = idx % 2 ? 'rgba(255,255,255,0.02)' : 'transparent';
      const tdName=document.createElement('td'); tdName.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.06));color:'+(it.offset===0?'#22c55e':'var(--text,#e5e7eb)')+';font-weight:'+(it.offset===0?'800':'500')+';'; tdName.textContent=it.name;
      const tdDate=document.createElement('td'); tdDate.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.06));color:var(--text,#e5e7eb);white-space:nowrap;'; tdDate.textContent=fmtShort(it.date);
      const tdDay=document.createElement('td'); tdDay.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.06));color:var(--text-muted,#9aa4b2);'; tdDay.textContent=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][it.date.getDay()];
      const tdRel=document.createElement('td'); tdRel.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.06));color:var(--text-muted,#9aa4b2);'; tdRel.textContent=relLabel(it.offset);
      tr.appendChild(tdName); tr.appendChild(tdDate); tr.appendChild(tdDay); tr.appendChild(tdRel); tbody.appendChild(tr);
    });

    last = { year:y, easter, items };
    renderCountdown();
    if (timer) clearInterval(timer);
    timer = setInterval(renderCountdown, 1000);
    status.textContent = `Easter ${y} calculated. Countdown is live.`; status.style.color='#22c55e';
  }
  function showProg(p,label){ progCard.style.display='grid'; const v=Math.max(0,Math.min(100,p)); progBar.style.width=v+'%'; progPct.textContent=Math.round(v)+'%'; if(label) progLabel.textContent=label; }
  function hideProg(){ progCard.style.display='none'; progBar.style.width='0%'; progPct.textContent='0%'; }
  function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
  function roundRect(ctx,x,y,w,h,r,fill,stroke){ const rr=Math.min(r,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr); ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath(); if(fill) ctx.fill(); if(stroke) ctx.stroke(); }

  async function copySummary(){
    if(!last) calculate();
    if(!last) return;
    const lines=[`Easter Date Calculator — ${last.year} (ToolsMaya.com)`, `Easter Sunday: ${fmtDate(last.easter)}`, '', 'Key Dates:'];
    last.items.forEach(it=>{ lines.push(`- ${it.name}: ${fmtDate(it.date)} (${relLabel(it.offset)})`); });
    const text=lines.join('\n');
    try { await navigator.clipboard.writeText(text); status.textContent='Summary copied to clipboard.'; status.style.color='#22c55e'; }
    catch { const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); status.textContent='Summary copied to clipboard.'; status.style.color='#22c55e'; } catch { status.textContent='Could not copy. Please copy manually.'; status.style.color='#f87171'; } document.body.removeChild(ta); }
  }

  async function downloadPng(){
    if(!last) calculate();
    if(!last) return;
    try {
      showProg(0,'Preparing PNG...'); await wait(20);
      const W=1080,H=1350; const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H; const ctx=canvas.getContext('2d');
      ctx.fillStyle='#0f172a'; ctx.fillRect(0,0,W,H);
      const g1=ctx.createRadialGradient(220,200,40,220,200,500); g1.addColorStop(0,'rgba(99,102,241,0.35)'); g1.addColorStop(1,'rgba(99,102,241,0)'); ctx.fillStyle=g1; ctx.fillRect(0,0,W,H);
      const g2=ctx.createRadialGradient(880,1120,40,880,1120,500); g2.addColorStop(0,'rgba(34,197,94,0.20)'); g2.addColorStop(1,'rgba(34,197,94,0)'); ctx.fillStyle=g2; ctx.fillRect(0,0,W,H);
      showProg(15,'Drawing header...'); await wait(20);
      ctx.fillStyle='#f8fafc'; ctx.font='bold 48px Arial, sans-serif'; ctx.fillText(`Easter Dates ${last.year}`, 60, 90);
      ctx.fillStyle='#94a3b8'; ctx.font='24px Arial, sans-serif'; ctx.fillText('Western (Gregorian) Easter & Holy Week — ToolsMaya.com', 60, 130);
      ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(60,160); ctx.lineTo(W-60,160); ctx.stroke();
      showProg(35,'Drawing key dates...'); await wait(20);
      const cards=[{label:'Easter Sunday',value:fmtShort(last.easter),color:'#22c55e'},{label:'Good Friday',value:fmtShort(addDays(last.easter,-2)),color:'#f59e0b'},{label:'Ash Wednesday',value:fmtShort(addDays(last.easter,-46)),color:'#60a5fa'}];
      const cw=(W-120-40)/3; cards.forEach((c,i)=>{ const x=60+i*(cw+20); const y=190; ctx.fillStyle='rgba(255,255,255,0.05)'; roundRect(ctx,x,y,cw,120,16,true,false); ctx.strokeStyle='rgba(255,255,255,0.12)'; roundRect(ctx,x,y,cw,120,16,false,true); ctx.fillStyle='#94a3b8'; ctx.font='18px Arial, sans-serif'; ctx.fillText(c.label,x+18,y+38); ctx.fillStyle=c.color; ctx.font='bold 30px Arial, sans-serif'; ctx.fillText(c.value,x+18,y+84); });
      showProg(60,'Drawing list...'); await wait(20);
      let y=360; ctx.fillStyle='#f8fafc'; ctx.font='bold 28px Arial, sans-serif'; ctx.fillText('Key Observances', 60, y); y+=20;
      ctx.font='20px Arial, sans-serif';
      const list = last.items.filter(it => [-46,-7,-3,-2,0,1,39,49].includes(it.offset));
      list.forEach((it, idx)=>{
        y+=40;
        if (idx % 2 === 0) { ctx.fillStyle='rgba(255,255,255,0.03)'; roundRect(ctx,50,y-26,W-100,36,8,true,false); }
        ctx.fillStyle = it.offset===0 ? '#22c55e' : '#e2e8f0';
        ctx.fillText(it.name, 70, y);
        ctx.fillStyle='#94a3b8';
        const right = fmtShort(it.date);
        const tw=ctx.measureText(right).width;
        ctx.fillText(right, W-70-tw, y);
      });
      showProg(85,'Adding footer...'); await wait(20);
      ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(60,H-120); ctx.lineTo(W-60,H-120); ctx.stroke();
      ctx.fillStyle='#94a3b8'; ctx.font='20px Arial, sans-serif';
      ctx.fillText('Method: Gregorian (Western) Easter algorithm. For planning use; local observance may vary.', 60, H-80);
      ctx.fillStyle='#64748b'; ctx.fillText('Generated on toolsmaya.com — 100% private, client-side.', 60, H-48);
      showProg(96,'Exporting PNG...'); await wait(30);
      const a=document.createElement('a'); a.download=`easter-dates-${last.year}.png`; a.href=canvas.toDataURL('image/png'); a.click();
      showProg(100,'Done!'); status.textContent='PNG downloaded successfully.'; status.style.color='#22c55e';
      await wait(600); hideProg();
    } catch(e) {
      hideProg(); status.textContent='Could not generate PNG. Please try again.'; status.style.color='#f87171';
    }
  }

  function resetAll(){
    yearInp.value = String(new Date().getFullYear());
    tzNote.value='local';
    if (timer) { clearInterval(timer); timer=null; }
    tbody.replaceChildren();
    sEaster.v.textContent='—'; sGoodFri.v.textContent='—'; sAsh.v.textContent='—'; sCountdown.v.textContent='—'; sCountdown.v.style.color='#a78bfa';
    last=null; status.textContent='Reset done.'; status.style.color='#9aa4b2';
    calculate();
  }

  calcBtn.addEventListener('click', calculate);
  thisYearBtn.addEventListener('click', ()=>{ yearInp.value=String(new Date().getFullYear()); calculate(); });
  nextYearBtn.addEventListener('click', ()=>{ yearInp.value=String(new Date().getFullYear()+1); calculate(); });
  copyBtn.addEventListener('click', copySummary);
  pngBtn.addEventListener('click', downloadPng);
  yearInp.addEventListener('change', calculate);
  tzNote.addEventListener('change', ()=>{ if(last) renderCountdown(); });

  calculate();
}
