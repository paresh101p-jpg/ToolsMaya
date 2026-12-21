export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1060px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const input='width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';
  const btn='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri='padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const hint='font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function el(tag,css,text){const e=document.createElement(tag);if(css)e.style.cssText=css;if(text!==undefined)e.textContent=text;return e;}
  function field(text,control){const d=el('div');d.appendChild(el('label',label,text));d.appendChild(control);return d;}
  function inp(type,val,attrs={}){const i=el('input',input);i.type=type;i.value=String(val);Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,String(v)));return i;}
  function sel(opts,val){const s=el('select',input);opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;if(String(v)===String(val))o.selected=true;s.appendChild(o);});return s;}
  function grid(cols='repeat(auto-fit,minmax(190px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}

  const BUCKETS=[
    {max:4,name:'Newborn (0–4 weeks)',wMin:45,wMax:75,naps:5,dayMin:5,dayMax:7,nightMin:8,nightMax:10},
    {max:8,name:'Early infant (5–8 weeks)',wMin:60,wMax:90,naps:4,dayMin:5,dayMax:6,nightMin:9,nightMax:11},
    {max:17,name:'3–4 months',wMin:75,wMax:120,naps:4,dayMin:4,dayMax:5.5,nightMin:10,nightMax:12},
    {max:26,name:'5–6 months',wMin:120,wMax:150,naps:3,dayMin:3,dayMax:4,nightMin:11,nightMax:12},
    {max:39,name:'7–9 months',wMin:150,wMax:180,naps:3,dayMin:2.5,dayMax:3.5,nightMin:11,nightMax:12},
    {max:52,name:'10–12 months',wMin:180,wMax:210,naps:2,dayMin:2,dayMax:3,nightMin:11,nightMax:12},
    {max:78,name:'13–18 months',wMin:210,wMax:240,naps:2,dayMin:2,dayMax:3,nightMin:11,nightMax:12},
    {max:104,name:'19–24 months',wMin:240,wMax:300,naps:1,dayMin:1.5,dayMax:2.5,nightMin:11,nightMax:12}
  ];
  function bucketFor(weeks){return BUCKETS.find(b=>weeks<=b.max)||BUCKETS[BUCKETS.length-1];}
  function parseTime(s){const p=String(s||'07:00').split(':');return (Number(p[0])||0)*60+(Number(p[1])||0);}
  function timeText(min){min=((min%1440)+1440)%1440;const h=Math.floor(min/60),m=Math.round(min%60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');}
  function dur(min){return min>=60?`${Math.round(min/60*10)/10} h`:`${Math.round(min/5)*5} min`;}

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Baby Wake Window & Nap Schedule Calculator'));
  header.appendChild(el('p',hint,'See age-appropriate wake windows, nap counts, and a sample feed–play–sleep timeline for your baby. Enter age in weeks or months and a usual wake-up time. Every baby is different — use this as a starting point, not a strict rule, and ask your paediatrician about concerns.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const g=grid();
  const ageUnit=sel([['weeks','Weeks'],['months','Months']],'months');
  const age=inp('number','3',{min:'0',max:'104',step:'1'});
  const wakeTime=inp('time','07:00');
  const style=sel([['gentle','Gentle / slower paced'],['standard','Standard'],['active','Active / fuller days']],'standard');
  g.appendChild(field('Age unit',ageUnit));
  g.appendChild(field('Baby’s age',age));
  g.appendChild(field('Usual wake-up time',wakeTime));
  g.appendChild(field('Daily rhythm',style));
  inputCard.appendChild(g);
  inputCard.appendChild(el('p',hint,'Switching between weeks and months keeps the age value you entered; the tool converts months to weeks using 4.345 weeks per month.'));

  ageUnit.addEventListener('change',()=>{
    if(ageUnit.value==='weeks') age.value=String(Math.round(Number(age.value||0)*4.345));
    else age.value=String(Math.round(Number(age.value||0)/4.345));
    calculate().catch(()=>{});
  });

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Build Schedule');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#ec4899,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:16px;border-radius:14px;background:linear-gradient(135deg,rgba(236,72,153,0.18),rgba(34,197,94,0.12));border:1px solid rgba(236,72,153,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const winStat=stat('Wake window','#f3f4f6','1.5rem');
  const napStat=stat('Naps per day','#86efac','1.9rem');
  const sleepStat=stat('Total sleep','#fbcfe8','1.5rem');
  const bedStat=stat('Sample bedtime','#f3f4f6','1.6rem');
  hero.appendChild(winStat.box);hero.appendChild(napStat.box);hero.appendChild(sleepStat.box);hero.appendChild(bedStat.box);

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:540px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Time','left'],['Activity','left'],['Duration','right'],['Note','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Gentle Reminders'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Sample Schedule');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','General guidance only. Wake windows and sleep needs vary widely. Watch your baby’s sleep cues, keep nights safe, and speak to a qualified paediatrician before making changes if your baby is unwell or not gaining weight. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(tableWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  let last=null;
  function render(r){
    last=r;
    winStat.v.textContent=`${r.b.wMin}–${r.b.wMax} min`;
    napStat.v.textContent=String(r.b.naps);
    sleepStat.v.textContent=`${Math.round((r.b.dayMax+r.b.nightMax)*10)/10} h`;
    bedStat.v.textContent=r.bedtime;
    tbody.replaceChildren();
    r.timeline.forEach(row=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:#fbcfe8;font-weight:700;',row.time));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:600;',row.label));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;',row.dur));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',row.note));
      tbody.appendChild(tr);
    });
    tips.replaceChildren();
    [ `Age group: ${r.b.name}. Typical wake windows are ${r.b.wMin}–${r.b.wMax} minutes.`,
      `Most babies this age take ${r.b.naps} nap${r.b.naps===1?'':'s'} and sleep ${r.b.nightMin}–${r.b.nightMax} hours at night.`,
      'Watch for yawns, staring, or fussing — these often mean the wake window is ending sooner than the clock suggests.',
      'Keep the sleep space safe and on the back for every sleep. Do not add loose blankets or pillows.',
      'Adjust one thing at a time and give any change a few days before judging it.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='15%';progTxt.textContent='15%';
    const raw=Math.max(0,Number(age.value)||0);
    const weeks=ageUnit.value==='weeks'?raw:raw*4.345;
    const b=bucketFor(weeks);
    const wMid=(b.wMin+b.wMax)/2;
    const dayMid=(b.dayMin+b.dayMax)/2;
    const napLen=Math.max(25,Math.round(dayMid*60/b.naps/5)*5);
    const styleFactor=style.value==='gentle'?1.08:style.value==='active'?0.94:1;
    const w=Math.round(wMid*styleFactor/5)*5;
    let t=parseTime(wakeTime.value);
    const timeline=[];
    function add(label,mins,note){ timeline.push({time:timeText(t),label,dur:mins?dur(mins):'—',note}); t+=mins; }
    add('Wake, feed & cuddle',20,'Start the day with a calm feed');
    for(let i=1;i<=b.naps;i++){
      add('Wake window',w,'Feed, play, tummy time, fresh air');
      add(`Nap ${i}`,napLen,'Aim for a dark, quiet, safe sleep space');
      if(i<b.naps) add('Feed & quiet time',15,'Keep this short so the next window is not missed');
    }
    add('Final wake window',w,'Low-key play before bed');
    const bedtime=timeText(t);
    progFill.style.width='65%';progTxt.textContent='65%';await new Promise(r=>setTimeout(r,0));
    progFill.style.width='100%';progTxt.textContent='100%';
    render({b,timeline,bedtime});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{ageUnit.value='months';age.value='3';wakeTime.value='07:00';style.value='standard';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Baby Sample Schedule',`Age group: ${last.b.name}`,`Wake window: ${last.b.wMin}–${last.b.wMax} min`,`Naps: ${last.b.naps}`,`Night sleep: ${last.b.nightMin}–${last.b.nightMax} h`,`Sample bedtime: ${last.bedtime}`,''];
    last.timeline.forEach(r=>lines.push(`${r.time}  ${r.label} (${r.dur}) — ${r.note}`));
    lines.push('','General guidance only. Follow your baby’s cues and ask a paediatrician about concerns.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Sample Schedule';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Sample Schedule';},1200);}
  });

  calculate().catch(()=>{});
}
