/*
 * SPF Reapplication & Sun Safety Schedule Calculator
 * 100% client-side. No uploads, no sign-up, no ads. Educational guidance only.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const SKIN_TYPES=[
  {value:'1',label:'I - Very fair, always burns, never tans',factor:1},
  {value:'2',label:'II - Fair, burns easily, tans slowly',factor:1.5},
  {value:'3',label:'III - Medium, sometimes burns, tans gradually',factor:2},
  {value:'4',label:'IV - Olive, burns minimally, tans well',factor:3},
  {value:'5',label:'V - Brown, rarely burns, tans deeply',factor:4},
  {value:'6',label:'VI - Deep brown/black, very rarely burns',factor:6}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeField(label,id,value,type,step,min,max){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(step)input.step=step;if(min!=null)input.min=min;if(max!=null)input.max=max;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
function clockText(totalMin){const m=((Math.round(totalMin)%1440)+1440)%1440;const h=Math.floor(m/60);const mm=m%60;return String(h).padStart(2,'0')+':'+String(mm).padStart(2,'0');}
function parseClock(s){const parts=String(s||'10:00').split(':');return (safeNum(parts[0])*60)+safeNum(parts[1]);}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='SPF Reapplication & Sun Safety Schedule Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Plan exactly when to reapply sunscreen for your UV index, SPF, skin type, and activity level. Get a minute-by-minute clock schedule, a practical sun-safety checklist, and a CSV plan. Educational guidance only — not medical advice. 100% local and private.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Your Day Outdoors'));
  const sg=makeGrid('200px');
  const startTime=makeField('Start time','spf-start','10:00','time');
  const uv=makeField('UV index (0-12+)','spf-uv','8','number','0.5','0','15');
  const spf=makeField('Sunscreen SPF','spf-spf','50','number','1','1','100');
  const duration=makeField('Outdoor duration (hours)','spf-duration','6','number','0.5','0.5','16');
  const skin=makeSelect('Skin type (Fitzpatrick)', 'spf-skin', SKIN_TYPES.map(function(s,i){return {value:s.value,label:s.label,selected:i===1};}));
  const activity=makeSelect('Activity level','spf-activity',[
    {value:'low',label:'Low - sitting, light walking, indoor/outdoor',selected:true},
    {value:'moderate',label:'Moderate - active, light sweating'},
    {value:'high',label:'High - swimming, sports, heavy sweating'}
  ]);
  const waterRes=makeSelect('Water-resistant formula?','spf-water',[
    {value:'yes',label:'Yes (40 or 80 min labeled)',selected:true},
    {value:'no',label:'No'}
  ]);
  [startTime,uv,spf,duration,skin,activity,waterRes].forEach(function(f){sg.appendChild(f.wrap);}); settings.appendChild(sg); root.appendChild(settings);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Build Schedule & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Build My Schedule';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Schedule';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(calcBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Your Sun Safety Plan'));
  const summaryGrid=makeGrid('185px'); resultCard.appendChild(summaryGrid);
  const scheduleTitle=document.createElement('div'); scheduleTitle.style.cssText='font-size:0.95rem;font-weight:700;color:var(--text);margin:14px 0 8px;'; scheduleTitle.textContent='Reapplication Timeline'; resultCard.appendChild(scheduleTitle);
  const scheduleWrap=document.createElement('div'); scheduleWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:560px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Clock time','Elapsed','Action','Why'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); scheduleWrap.appendChild(table); resultCard.appendChild(scheduleWrap);
  const checklistTitle=document.createElement('div'); checklistTitle.style.cssText='font-size:0.95rem;font-weight:700;color:var(--text);margin:14px 0 6px;'; checklistTitle.textContent='Sun Safety Checklist'; resultCard.appendChild(checklistTitle);
  const checklist=document.createElement('ul'); checklist.style.cssText='margin:0;padding-left:20px;font-size:0.86rem;color:var(--text);line-height:1.7;'; resultCard.appendChild(checklist);
  const disclaimer=document.createElement('div'); disclaimer.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:12px;'; disclaimer.textContent='Educational planning estimates only. Sunscreen effectiveness varies with application thickness, sweating, water, and product formulation. Always follow the label directions and seek shade, especially between 10 am and 4 pm.';
  resultCard.appendChild(disclaimer); root.appendChild(resultCard);

  let last=null;
  function render(){
    const start=parseClock(startTime.input.value);
    const uvVal=Math.max(0,safeNum(uv.input.value));
    const spfVal=Math.max(1,safeNum(spf.input.value));
    const durationMin=clamp(safeNum(duration.input.value)*60,30,960);
    const skinOpt=SKIN_TYPES.find(function(s){return s.value===skin.select.value;})||SKIN_TYPES[1];
    const act=activity.select.value, wr=waterRes.select.value;
    let interval,why;
    if(act==='high'){ interval=wr==='yes'?80:40; why=wr==='yes'?'Water-resistant label: reapply after 80 min of swimming or heavy sweating':'Not water-resistant: reapply after 40 min of swimming or heavy sweating'; }
    else if(act==='moderate'){ interval=wr==='yes'?120:60; why=wr==='yes'?'Every 2 hours with moderate activity':'Not water-resistant with sweating: reapply every 60 min'; }
    else { interval=120; why='Standard dermatology guidance: reapply at least every 2 hours'; }
    const burnMin=uvVal>0?Math.round((250/uvVal)*skinOpt.factor/2):0;
    const risk=uvVal<3?'Low':(uvVal<6?'Moderate':(uvVal<8?'High':(uvVal<11?'Very High':'Extreme')));
    const entries=[];
    const count=Math.min(20,Math.ceil(durationMin/interval));
    for(let i=0;i<=count;i++){
      const elapsed=i*interval;
      if(elapsed>durationMin) break;
      entries.push({time:clockText(start+elapsed),elapsed,action:i===0?'Apply generously (initial coat)':'Reapply sunscreen',why:i===0?'About 2 mg/cm² — a shot-glass amount for the body':why});
    }
    const extraNote=(act==='high'||act==='moderate')?'Also reapply immediately after towel drying or leaving the water.':'';
    tbody.textContent='';
    entries.forEach(function(e){
      const tr=document.createElement('tr');
      function td(text,style){const c=document.createElement('td');c.style.cssText='padding:10px 8px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top;'+(style||'');c.textContent=text;return c;}
      tr.appendChild(td(e.time,'font-weight:800;min-width:80px;'));
      tr.appendChild(td(e.elapsed+' min'));
      tr.appendChild(td(e.action,'font-weight:700;'+(e.elapsed===0?'color:#16a34a;':'')));
      tr.appendChild(td(e.why,'color:var(--muted);font-size:0.82rem;'));
      tbody.appendChild(tr);
    });
    const items=[
      'Seek shade and avoid direct sun between 10 am and 4 pm, especially at UV '+(uvVal>=8?'High/Very High':'this level')+'.',
      'Wear a wide-brim hat, UV400 sunglasses, and tightly woven protective clothing.',
      'Use SPF '+spfVal.toFixed(0)+' broad-spectrum sunscreen on all exposed skin, including ears, neck, and tops of feet.',
      'Apply SPF lip balm and reapply it on the same schedule.',
      'Drink water regularly and watch for signs of overheating.'
    ];
    if(extraNote) items.splice(1,0,extraNote);
    checklist.textContent='';
    items.forEach(function(x){const li=document.createElement('li');li.textContent=x;checklist.appendChild(li);});
    summaryGrid.textContent='';
    const cards=[
      {label:'UV risk level',value:risk+' (UV '+uvVal.toFixed(1)+')'},
      {label:'Reapply every',value:interval+' minutes'},
      {label:'First reapplication',value:entries.length>1?entries[1].time:'After outing'},
      {label:'Reapplications needed',value:String(Math.max(0,entries.length-1))},
      {label:'Est. unprotected burn time',value:burnMin>0?burnMin+' min':'—'},
      {label:'Protected until (theoretical)',value:burnMin>0?(burnMin*spfVal)+' min':'—'},
      {label:'Outdoor end time',value:clockText(start+durationMin)}
    ];
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;line-height:1.4;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.02rem;font-weight:800;color:var(--text);word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    last={start,startStr:startTime.input.value,uv:uvVal,spf:spfVal,durationMin,skin:skinOpt.label,activity:act,waterResistant:wr,interval,why,burnMin,risk,entries,items};
    msg.style.color='#16a34a'; msg.textContent='Schedule built: '+entries.length+' step(s), reapply every '+interval+' minutes.';
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing CSV schedule...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last, lines=[];
      lines.push(['SPF Reapplication & Sun Safety Schedule'].map(escCsv).join(','));
      lines.push(['Start time',r.startStr].map(escCsv).join(','));
      lines.push(['UV index',r.uv].map(escCsv).join(','));
      lines.push(['UV risk',r.risk].map(escCsv).join(','));
      lines.push(['SPF',r.spf].map(escCsv).join(','));
      lines.push(['Skin type',r.skin].map(escCsv).join(','));
      lines.push(['Activity level',r.activity].map(escCsv).join(','));
      lines.push(['Reapply every (minutes)',r.interval].map(escCsv).join(','));
      lines.push(['Est. unprotected burn time (minutes)',r.burnMin].map(escCsv).join(','));
      lines.push('');
      lines.push(['Clock time','Elapsed (minutes)','Action','Reason'].map(escCsv).join(','));
      r.entries.forEach(function(e){lines.push([e.time,e.elapsed,e.action,e.why].map(escCsv).join(','));});
      lines.push('');
      lines.push(['Sun safety checklist'].map(escCsv).join(','));
      r.items.forEach(function(x){lines.push([x].map(escCsv).join(','));});
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='spf-reapplication-schedule.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='CSV schedule downloaded (100%).';
    });
  }
  function reset(){
    startTime.input.value='10:00'; uv.input.value='8'; spf.input.value='50'; duration.input.value='6';
    skin.select.value='2'; activity.select.value='low'; waterRes.select.value='yes';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Sample day restored.';
  }
  calcBtn.addEventListener('click',render);
  csvBtn.addEventListener('click',downloadCsv);
  resetBtn.addEventListener('click',reset);
  [startTime.input,uv.input,spf.input,duration.input,skin.select,activity.select,waterRes.select].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});
  render();
  container.appendChild(root);
}
