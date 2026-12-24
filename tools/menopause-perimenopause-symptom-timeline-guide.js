/*
 * Menopause & Perimenopause Symptom Timeline Guide
 * 100% client-side. No uploads, no sign-up, no ads. Educational, non-diagnostic.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const SYMPTOMS=[
  {name:'Hot flashes',group:'Vasomotor'},
  {name:'Night sweats',group:'Vasomotor'},
  {name:'Sleep trouble / waking up',group:'Sleep & Mood'},
  {name:'Mood swings / irritability',group:'Sleep & Mood'},
  {name:'Brain fog / memory lapses',group:'Sleep & Mood'},
  {name:'Anxiety or low mood',group:'Sleep & Mood'},
  {name:'Vaginal dryness / discomfort',group:'Physical'},
  {name:'Joint or muscle aches',group:'Physical'},
  {name:'Fatigue / low energy',group:'Physical'},
  {name:'Heart palpitations',group:'Physical'},
  {name:'Headaches / migraines',group:'Physical'},
  {name:'Changes in libido',group:'Physical'}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeField(label,id,value,type,min,max){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=type||'text';input.value=value;if(min!=null)input.min=min;if(max!=null)input.max=max;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function safeNum(v){const n=parseFloat(v);return isFinite(n)?n:0;}
function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Menopause & Perimenopause Symptom Timeline Guide';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Understand where you might be in the menopause transition and keep a clear symptom summary for your doctor. This is educational guidance, not a medical diagnosis. Everything stays in your browser — nothing is uploaded.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const profile=document.createElement('div'); profile.style.cssText=cardStyle; profile.appendChild(sectionTitle('Your Profile'));
  const pg=makeGrid('200px');
  const age=makeField('Age','mp-age','47','number','18','90');
  const cycle=makeSelect('Menstrual cycle pattern','mp-cycle',[
    {value:'regular',label:'Regular cycles',selected:true},
    {value:'changing',label:'Cycles becoming irregular / shorter / longer'},
    {value:'sporadic',label:'Missed periods for 3-6 months'},
    {value:'stopped',label:'No bleeding for 12+ months'},
    {value:'unsure',label:'Not sure (e.g. after surgery or medication)'}
  ]);
  const duration=makeField('Months with symptoms','mp-months','12','number','0','120');
  const impact=makeSelect('How much does this affect daily life?','mp-impact',[
    {value:'0',label:'Not much'},{value:'1',label:'A little'},{value:'2',label:'Moderately',selected:true},{value:'3',label:'A lot'}
  ]);
  [age,cycle,duration,impact].forEach(function(f){pg.appendChild(f.wrap);}); profile.appendChild(pg); root.appendChild(profile);

  const symCard=document.createElement('div'); symCard.style.cssText=cardStyle; symCard.appendChild(sectionTitle('Symptom Checklist & Severity'));
  const hint=document.createElement('div'); hint.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:10px;line-height:1.5;'; hint.textContent='Choose None / Mild / Moderate / Severe for each symptom. You can leave everything as None if you are only exploring stages.';
  symCard.appendChild(hint);
  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.86rem;min-width:520px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Symptom','Group','Severity','Notes (optional)'].forEach(function(h){const th=document.createElement('th');th.style.cssText='text-align:left;padding:8px;border-bottom:1px solid var(--border-outer);color:var(--muted);';th.textContent=h;hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); symCard.appendChild(tableWrap);
  const symptomRows=[];
  SYMPTOMS.forEach(function(s){
    const tr=document.createElement('tr');
    function td(style){const c=document.createElement('td');c.style.cssText='padding:8px;border-bottom:1px solid var(--border);vertical-align:middle;'+(style||'');return c;}
    const c1=td('font-weight:600;color:var(--text);'); c1.textContent=s.name; tr.appendChild(c1);
    const c2=td('color:var(--muted);'); c2.textContent=s.group; tr.appendChild(c2);
    const c3=td();
    const sel=document.createElement('select'); sel.style.cssText=inputStyle+'margin-top:0;min-width:130px;';
    [{value:'0',label:'None',selected:true},{value:'1',label:'Mild'},{value:'2',label:'Moderate'},{value:'3',label:'Severe'}].forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});
    c3.appendChild(sel); tr.appendChild(c3);
    const c4=td(); const note=document.createElement('input'); note.type='text'; note.placeholder='e.g. worse at night'; note.style.cssText=inputStyle+'margin-top:0;min-width:160px;'; c4.appendChild(note); tr.appendChild(c4);
    tbody.appendChild(tr); symptomRows.push({meta:s,severity:sel,note});
  });
  root.appendChild(symCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Build Summary & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Build My Summary';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV for Doctor';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(calcBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Your Educational Summary'));
  const summaryGrid=makeGrid('190px'); resultCard.appendChild(summaryGrid);
  const guidance=document.createElement('div'); guidance.style.cssText='font-size:0.86rem;color:var(--text);line-height:1.7;margin-top:14px;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);'; resultCard.appendChild(guidance);
  const disclaimer=document.createElement('div'); disclaimer.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:12px;'; disclaimer.textContent='Educational information only. It cannot diagnose menopause, pregnancy, thyroid conditions, or any other health issue. If bleeding is heavy, unusual, or you have distressing symptoms, speak with a qualified healthcare professional.';
  resultCard.appendChild(disclaimer); root.appendChild(resultCard);

  let last=null;
  function render(){
    const a=clamp(safeNum(age.input.value),18,90);
    const cyc=cycle.select.value;
    const months=safeNum(duration.input.value);
    const lifeImpact=safeNum(impact.select.value);
    const entries=symptomRows.map(function(r){return {name:r.meta.name,group:r.meta.group,sev:safeNum(r.severity.value),note:(r.note.value||'').trim()};});
    const active=entries.filter(function(e){return e.sev>0;});
    const maxPossible=SYMPTOMS.length*3;
    const burden=maxPossible>0?(entries.reduce(function(s,e){return s+e.sev;},0)/maxPossible*100):0;
    const vaso=entries.filter(function(e){return e.group==='Vasomotor';}).reduce(function(s,e){return s+e.sev;},0);
    const sleepMood=entries.filter(function(e){return e.group==='Sleep & Mood';}).reduce(function(s,e){return s+e.sev;},0);
    const physical=entries.filter(function(e){return e.group==='Physical';}).reduce(function(s,e){return s+e.sev;},0);
    let stage,stageNote;
    if(cyc==='stopped'){ stage='Postmenopause (likely)'; stageNote='No bleeding for 12+ months is commonly described as menopause/postmenopause. Symptoms can continue for years.'; }
    else if(cyc==='unsure'){ stage='Needs context'; stageNote='Surgery, hormones, or medications can change bleeding patterns. A clinician can help interpret your situation.'; }
    else if(cyc==='sporadic'){ stage='Late perimenopause (likely)'; stageNote='Increasing gaps between periods are a common sign of the menopausal transition.'; }
    else if(cyc==='changing' || (a>=45 && active.length>=3)){ stage='Perimenopause (possible)'; stageNote='Cycle changes and symptoms in your 40s or 50s often point to perimenopause.'; }
    else if(a<40 && (cyc==='changing'||cyc==='sporadic')){ stage='Earlier change — check other causes'; stageNote='Cycle changes before 40 have many possible causes. Consider speaking with a healthcare professional.'; }
    else { stage='Pre-menopause / unclear'; stageNote='Regular cycles with few symptoms do not strongly suggest the menopause transition.'; }
    const top=active.slice().sort(function(x,y){return y.sev-x.sev;}).slice(0,3);
    const questions=[];
    if(vaso>=3) questions.push('Ask about hot flash and night sweat management options.');
    if(sleepMood>=3) questions.push('Mention sleep disruption, mood, or brain fog and how they affect your day.');
    if(physical>=3) questions.push('Discuss vaginal, joint, or energy symptoms and whether tests are useful.');
    if(lifeImpact>=2) questions.push('Tell your doctor how symptoms affect work, sleep, and daily life.');
    if(!questions.length) questions.push('Bring your symptom list if you want to discuss what is normal for your age.');
    summaryGrid.textContent='';
    const cards=[
      {label:'Likely stage (educational)',value:stage},
      {label:'Symptom burden score',value:burden.toFixed(0)+' / 100'},
      {label:'Symptoms reported',value:active.length+' of '+SYMPTOMS.length},
      {label:'Symptoms over',value:months.toFixed(0)+' months'},
      {label:'Vasomotor score (hot flashes/sweats)',value:String(vaso)+' / 6'},
      {label:'Sleep & mood score',value:String(sleepMood)+' / 12'},
      {label:'Physical score',value:String(physical)+' / 30'}
    ];
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;line-height:1.4;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.05rem;font-weight:800;color:var(--text);word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    guidance.textContent='';
    const h=document.createElement('div'); h.style.cssText='font-weight:700;font-size:0.92rem;margin-bottom:6px;'; h.textContent='What this means'; guidance.appendChild(h);
    const p1=document.createElement('div'); p1.style.cssText='margin-bottom:8px;'; p1.textContent=stageNote; guidance.appendChild(p1);
    if(top.length){const p2=document.createElement('div');p2.style.cssText='margin-bottom:8px;';p2.textContent='Your most prominent symptoms: '+top.map(function(x){return x.name+' ('+x.sev+'/3)';}).join(', ')+'.';guidance.appendChild(p2);}
    const p3=document.createElement('div'); p3.style.cssText='font-weight:700;margin-bottom:4px;'; p3.textContent='Questions to bring to your appointment'; guidance.appendChild(p3);
    const ul=document.createElement('ul'); ul.style.cssText='margin:0;padding-left:20px;'; questions.forEach(function(q){const li=document.createElement('li');li.style.cssText='margin-bottom:3px;';li.textContent=q;ul.appendChild(li);}); guidance.appendChild(ul);
    last={age:a,cycle:cyc,months,lifeImpact,entries,stage,stageNote,burden,vaso,sleepMood,physical,top,questions};
    msg.style.color='#16a34a'; msg.textContent='Summary built. Your entries stay only in this browser tab.';
  }

  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    msg.style.color='var(--muted)'; msg.textContent='Preparing doctor-visit summary...'; csvBtn.disabled=true;
    runProgress(function(){
      const r=last, lines=[];
      lines.push(['Menopause & Perimenopause Symptom Summary (Educational)'].map(escCsv).join(','));
      lines.push(['Age',r.age].map(escCsv).join(','));
      lines.push(['Cycle pattern',r.cycle].map(escCsv).join(','));
      lines.push(['Months with symptoms',r.months].map(escCsv).join(','));
      lines.push(['Likely stage (educational)',r.stage].map(escCsv).join(','));
      lines.push(['Symptom burden score',r.burden.toFixed(0)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Symptom','Group','Severity (0-3)','Notes'].map(escCsv).join(','));
      r.entries.forEach(function(e){lines.push([e.name,e.group,e.sev,e.note].map(escCsv).join(','));});
      lines.push('');
      lines.push(['Questions to discuss with your doctor'].map(escCsv).join(','));
      r.questions.forEach(function(q){lines.push([q].map(escCsv).join(','));});
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='menopause-symptom-summary.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      csvBtn.disabled=false; msg.style.color='#16a34a'; msg.textContent='Doctor-visit CSV downloaded (100%).';
    });
  }
  function reset(){
    age.input.value='47'; cycle.select.value='regular'; duration.input.value='12'; impact.select.value='2';
    symptomRows.forEach(function(r){r.severity.value='0';r.note.value='';});
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; render();
    msg.style.color='var(--muted)'; msg.textContent='Checklist reset.';
  }

  calcBtn.addEventListener('click', render);
  csvBtn.addEventListener('click', downloadCsv);
  resetBtn.addEventListener('click', reset);
  [age.input,cycle.select,duration.input,impact.select].forEach(function(el){el.addEventListener('input',render);el.addEventListener('change',render);});
  symptomRows.forEach(function(r){r.severity.addEventListener('change',render);r.note.addEventListener('input',render);});

  render();
  container.appendChild(root);
}
