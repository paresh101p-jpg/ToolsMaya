/*
 * Business Hours Sign Generator (Printable)
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeField(label,id,value,type){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle; const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Business Hours Sign Generator'; const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Create a clean opening-hours sign for your shop, salon, clinic, or office. Enter your hours, preview the sign, and download a printable PNG. 100% client-side.'; intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const info=document.createElement('div'); info.style.cssText=cardStyle; info.appendChild(sectionTitle('Business Info'));
  const ig=makeGrid('220px');
  const nameF=makeField('Business name','bh-name','Maya Coffee Shop');
  const phoneF=makeField('Phone / website (optional)','bh-phone','www.example.com');
  const noteF=makeField('Holiday / note (optional)','bh-note','Closed on public holidays');
  ig.appendChild(nameF.wrap); ig.appendChild(phoneF.wrap); ig.appendChild(noteF.wrap); info.appendChild(ig); root.appendChild(info);

  const hours=document.createElement('div'); hours.style.cssText=cardStyle; hours.appendChild(sectionTitle('Weekly Hours'));
  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;'; const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.9rem;min-width:420px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr'); ['Day','Open','Close','Closed?'].forEach(function(h){ const th=document.createElement('th'); th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);'; th.textContent=h; hr.appendChild(th); }); thead.appendChild(hr); table.appendChild(thead);
  const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); hours.appendChild(tableWrap); root.appendChild(hours);
  const dayRows=[];
  DAYS.forEach(function(day){
    const tr=document.createElement('tr');
    const tdDay=document.createElement('td'); tdDay.style.cssText='padding:8px;border-bottom:1px solid var(--border);color:var(--text);font-weight:600;'; tdDay.textContent=day;
    const tdOpen=document.createElement('td'); tdOpen.style.cssText='padding:8px;border-bottom:1px solid var(--border);'; const open=document.createElement('input'); open.type='time'; open.value=(day==='Saturday'?'10:00':(day==='Sunday'?'10:00':'09:00')); open.style.cssText=inputStyle+'margin-top:0;'; tdOpen.appendChild(open);
    const tdClose=document.createElement('td'); tdClose.style.cssText='padding:8px;border-bottom:1px solid var(--border);'; const close=document.createElement('input'); close.type='time'; close.value=(day==='Saturday'?'16:00':(day==='Sunday'?'16:00':'18:00')); close.style.cssText=inputStyle+'margin-top:0;'; tdClose.appendChild(close);
    const tdClosed=document.createElement('td'); tdClosed.style.cssText='padding:8px;border-bottom:1px solid var(--border);'; const closed=document.createElement('input'); closed.type='checkbox'; closed.checked=(day==='Sunday'); tdClosed.appendChild(closed);
    tr.appendChild(tdDay); tr.appendChild(tdOpen); tr.appendChild(tdClose); tr.appendChild(tdClosed); tbody.appendChild(tr);
    dayRows.push({day,open,close,closed});
  });

  const action=document.createElement('div'); action.style.cssText=cardStyle; action.appendChild(sectionTitle('Preview & Download'));
  const row=document.createElement('div'); row.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const previewBtn=document.createElement('button'); previewBtn.type='button'; previewBtn.style.cssText=btnPrimary; previewBtn.textContent='Update Preview';
  const dlBtn=document.createElement('button'); dlBtn.type='button'; dlBtn.style.cssText=btnSecondary; dlBtn.textContent='Download PNG';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  row.appendChild(previewBtn); row.appendChild(dlBtn); row.appendChild(resetBtn); action.appendChild(row);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;'; const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%'; const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;'; const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;'; progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); action.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; action.appendChild(msg); root.appendChild(action);

  const previewCard=document.createElement('div'); previewCard.style.cssText=cardStyle; previewCard.appendChild(sectionTitle('Sign Preview'));
  const canvasWrap=document.createElement('div'); canvasWrap.style.cssText='overflow-x:auto;';
  const canvas=document.createElement('canvas'); canvas.width=900; canvas.height=1200; canvas.style.cssText='max-width:100%;height:auto;border:1px solid var(--border-outer);border-radius:10px;background:#fff;';
  canvasWrap.appendChild(canvas); previewCard.appendChild(canvasWrap); root.appendChild(previewCard);

  function getData(){ return { name:(nameF.input.value||'Business Name').trim(), phone:(phoneF.input.value||'').trim(), note:(noteF.input.value||'').trim(), days: dayRows.map(function(r){ return {day:r.day, open:r.open.value, close:r.close.value, closed:r.closed.checked}; }) }; }
  function draw(){
    const data=getData(); const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#0f172a'; ctx.fillRect(0,0,canvas.width,170);
    ctx.fillStyle='#ffffff'; ctx.font='bold 52px Arial'; ctx.textAlign='center'; ctx.fillText(data.name || 'Business Name', 450, 80);
    ctx.font='28px Arial'; ctx.fillStyle='#cbd5e1'; ctx.fillText('OPENING HOURS', 450, 130);
    ctx.textAlign='left'; ctx.fillStyle='#111827'; ctx.font='bold 30px Arial';
    let y=240;
    data.days.forEach(function(d){
      ctx.fillStyle='#111827'; ctx.font='bold 30px Arial'; ctx.fillText(d.day, 90, y);
      ctx.font='30px Arial'; ctx.fillStyle=d.closed?'#dc2626':'#065f46';
      const timeText = d.closed ? 'Closed' : (d.open+' - '+d.close);
      ctx.fillText(timeText, 520, y);
      ctx.strokeStyle='#e5e7eb'; ctx.beginPath(); ctx.moveTo(70,y+20); ctx.lineTo(830,y+20); ctx.stroke();
      y+=85;
    });
    ctx.textAlign='center'; ctx.fillStyle='#334155'; ctx.font='24px Arial';
    if(data.phone) ctx.fillText(data.phone, 450, 1030);
    if(data.note) ctx.fillText(data.note, 450, 1080);
    ctx.fillStyle='#64748b'; ctx.font='20px Arial'; ctx.fillText('Made with toolsmaya.com', 450, 1145);
  }
  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*18)+12; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },120);} },60); }

  previewBtn.addEventListener('click', function(){ draw(); msg.style.color='#16a34a'; msg.textContent='Preview updated.'; });
  dlBtn.addEventListener('click', function(){ msg.textContent=''; dlBtn.disabled=true; runProgress(function(){ draw(); const a=document.createElement('a'); a.href=canvas.toDataURL('image/png'); a.download='business-hours-sign.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a); dlBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='PNG downloaded (100%).'; }); });
  resetBtn.addEventListener('click', function(){ nameF.input.value='Maya Coffee Shop'; phoneF.input.value='www.example.com'; noteF.input.value='Closed on public holidays'; dayRows.forEach(function(r){ r.closed.checked=(r.day==='Sunday'); r.open.value=(r.day==='Saturday'||r.day==='Sunday')?'10:00':'09:00'; r.close.value=(r.day==='Saturday'||r.day==='Sunday')?'16:00':'18:00'; }); progressWrap.style.display='none'; msg.style.color='var(--muted)'; msg.textContent='Reset done.'; draw(); });
  [nameF.input,phoneF.input,noteF.input].forEach(function(el){ el.addEventListener('input', draw); });
  dayRows.forEach(function(r){ [r.open,r.close,r.closed].forEach(function(el){ el.addEventListener('input', draw); el.addEventListener('change', draw); }); });
  draw();
  container.appendChild(root);
}
