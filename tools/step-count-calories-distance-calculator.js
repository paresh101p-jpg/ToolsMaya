export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1020px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label='display:block;font-size:0.8rem;font-weight:600;margin-bottom:5px;color:var(--text-muted,#9aa4b2);';
  const input='width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.88rem;';
  const btn='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri='padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const hint='font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function el(tag,css,text){const e=document.createElement(tag);if(css)e.style.cssText=css;if(text!==undefined)e.textContent=text;return e;}
  function field(text,control){const d=el('div');const l=el('label',label,text);d.appendChild(l);d.appendChild(control);return d;}
  function inp(type,val,attrs={}){const i=el('input',input);i.type=type;i.value=String(val);Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,String(v)));return i;}
  function sel(opts,val){const s=el('select',input);opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;if(String(v)===String(val))o.selected=true;s.appendChild(o);});return s;}
  function grid(cols='repeat(auto-fit,minmax(200px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}
  function fieldWithText(text,control){const d=el('div');const l=el('label',label,'');d.appendChild(l);d.appendChild(control);return {wrap:d,label:l,text};}

  const ACT={slow:{name:'Slow walk (~2 mph)',kmh:3.2,mph:2,met:2.0,stride:0.38},moderate:{name:'Moderate walk (~3 mph)',kmh:4.8,mph:3,met:3.5,stride:0.415},brisk:{name:'Brisk walk (~4 mph)',kmh:6.4,mph:4,met:4.3,stride:0.45},jog:{name:'Jog (~5 mph)',kmh:8,mph:5,met:7.0,stride:0.55},run:{name:'Run (~6 mph)',kmh:9.7,mph:6,met:9.8,stride:0.65}};

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Step Count to Calories & Distance Calculator'));
  header.appendChild(el('p',hint,'Turn your daily step count into distance, active time, and an estimated calorie burn. Choose metric or imperial units, set your height and weight, and pick a walking or running pace. Estimates use common stride and MET formulas; nothing leaves your browser.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const g=grid();
  const unit=sel([['metric','Metric (kg, cm)'],['imperial','Imperial (lb, inches)']],'metric');
  const steps=inp('number','8000',{min:'0',step:'500'});
  const activity=sel(Object.entries(ACT).map(([k,v])=>[k,v.name]),'moderate');
  const days=sel([[1,'1 day'],[2,'2 days'],[3,'3 days'],[4,'4 days'],[5,'5 days'],[6,'6 days'],[7,'7 days']],5);
  g.appendChild(field('Units',unit));
  g.appendChild(field('Steps',steps));
  g.appendChild(field('Activity intensity',activity));
  g.appendChild(field('Days per week',days));
  inputCard.appendChild(g);

  const g2=grid();
  const heightWrap=fieldWithText('Height (cm)',inp('number','170',{min:'80',max:'250',step:'1'}));
  const weightWrap=fieldWithText('Weight (kg)',inp('number','70',{min:'20',max:'300',step:'1'}));
  const strideWrap=fieldWithText('Stride length — optional (cm)',inp('number','0',{min:'0',step:'1'}));
  g2.appendChild(heightWrap.wrap);g2.appendChild(weightWrap.wrap);g2.appendChild(strideWrap.wrap);
  inputCard.appendChild(g2);
  inputCard.appendChild(el('p',hint,'Leave stride length at 0 to estimate it from height and activity. If your pedometer records a different stride, enter it for a closer distance result.'));

  function updateLabels(){
    const metric=unit.value==='metric';
    heightWrap.label.textContent=metric?'Height (cm)':'Height (inches, e.g. 67)';
    weightWrap.label.textContent=metric?'Weight (kg)':'Weight (lb)';
    strideWrap.label.textContent=metric?'Stride length — optional (cm)':'Stride length — optional (inches)';
    if(metric){ heightWrap.wrap.querySelector('input').value='170'; weightWrap.wrap.querySelector('input').value='70'; }
    else { heightWrap.wrap.querySelector('input').value='67'; weightWrap.wrap.querySelector('input').value='154'; }
    strideWrap.wrap.querySelector('input').value='0';
  }
  unit.addEventListener('change',()=>{updateLabels();calculate().catch(()=>{});});

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Calculate Steps');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#6366f1,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.1;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const distStat=stat('Distance','#f3f4f6','2rem');
  const timeStat=stat('Active time','#86efac','1.8rem');
  const calStat=stat('Calories burned','#fcd34d','2rem');
  const paceStat=stat('Weekly total','#f3f4f6','1.4rem');
  hero.appendChild(distStat.box);hero.appendChild(timeStat.box);hero.appendChild(calStat.box);hero.appendChild(paceStat.box);

  const detailWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:520px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Metric','left'],['Value','right'],['Note','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);detailWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Make Your Estimate Better'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Step Summary');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Estimates only. Stride length, terrain, fitness level, and pedometer accuracy all affect real results. Calories use a standard MET formula and are not medical advice. Everything runs locally in your browser.');
  resultCard.appendChild(hero);resultCard.appendChild(detailWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  function fmt(n,d=1){return String(Math.round(n*10**d)/10**d);}
  function timeText(min){
    const h=Math.floor(min/60),m=Math.round(min%60);
    return h?`${h} h ${m} min`:`${m} min`;
  }
  let last=null;

  function render(r){
    last=r;
    distStat.v.textContent=`${fmt(r.km,2)} km`;
    timeStat.v.textContent=timeText(r.timeMin);
    calStat.v.textContent=fmt(r.kcal,0)+' kcal';
    paceStat.v.textContent=`${fmt(r.weekKm,1)} km / wk`;
    tbody.replaceChildren();
    r.details.forEach(d=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:600;',d[0]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:700;',d[1]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',d[2]));
      tbody.appendChild(tr);
    });
    tips.replaceChildren();
    [ `At ${ACT[activity.value].name.toLowerCase()}, ${r.steps.toLocaleString()} steps is about ${fmt(r.km,2)} km.`,
      `Your estimated stride is ${fmt(r.stride,1)} ${r.unit==='metric'?'cm':'inches'}. Measure 20 steps for a more accurate value.`,
      `If you repeat this ${r.days} days a week, that is roughly ${fmt(r.weekKcal,0)} kcal and ${fmt(r.weekKm,1)} km.`,
      'Walking on hills or uneven ground burns more than flat pavement; the MET estimate assumes steady terrain.',
      'Use consistent shoes and a calibrated pedometer so your week-to-week numbers stay comparable.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='14%';progTxt.textContent='14%';
    const metric=unit.value==='metric';
    const height=Math.max(0,Number(heightWrap.wrap.querySelector('input').value)||0);
    const weight=Math.max(0,Number(weightWrap.wrap.querySelector('input').value)||0);
    const override=Math.max(0,Number(strideWrap.wrap.querySelector('input').value)||0);
    const n=Math.max(0,Number(steps.value)||0);
    const d=Number(days.value)||1;
    const a=ACT[activity.value];
    let weightKg,stride,km,miles;
    if(metric){
      weightKg=weight;
      stride=override||height*a.stride;
      km=n*stride/100000;
      miles=km/1.609344;
    }else{
      weightKg=weight*0.453592;
      stride=override||height*a.stride;
      miles=n*stride/63360;
      km=miles*1.609344;
    }
    const speed=metric?a.kmh:a.mph;
    const timeMin=speed>0?(metric?km/a.kmh*60:miles/a.mph*60):0;
    const kcalPerMin=a.met*weightKg*0.0175;
    const kcal=kcalPerMin*timeMin;
    progFill.style.width='62%';progTxt.textContent='62%';await new Promise(r=>setTimeout(r,0));
    const weekKm=km*d, weekKcal=kcal*d;
    progFill.style.width='100%';progTxt.textContent='100%';
    render({
      unit:unit.value,steps:n,days:d,km,miles,timeMin,kcal,stride,weekKm,weekKcal,
      details:[
        ['Distance (km)',fmt(km,2)+' km','From steps × stride length'],
        ['Distance (miles)',fmt(miles,2)+' mi','1 mile = 1.609344 km'],
        ['Active time',timeText(timeMin),`Based on ${a.name.toLowerCase()}`],
        ['Calories per day',fmt(kcal,0)+' kcal',`MET ${a.met} × body weight × time`],
        ['Weekly distance',fmt(weekKm,1)+' km',`${d} days per week`],
        ['Weekly calories',fmt(weekKcal,0)+' kcal',`${d} days per week`]
      ]
    });
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{unit.value='metric';updateLabels();steps.value='8000';activity.value='moderate';days.value='5';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Step Count Estimate',`Steps: ${last.steps.toLocaleString()}`,`Distance: ${fmt(last.km,2)} km / ${fmt(last.miles,2)} mi`,`Active time: ${timeText(last.timeMin)}`,`Calories: ${fmt(last.kcal,0)} kcal`,`Stride: ${fmt(last.stride,1)} ${last.unit==='metric'?'cm':'inches'}`,`Weekly: ${fmt(last.weekKm,1)} km and ${fmt(last.weekKcal,0)} kcal (${last.days} days)`,'','Estimate only — stride, terrain, and device accuracy vary.'];
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Step Summary';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Step Summary';},1200);}
  });

  calculate().catch(()=>{});
}
