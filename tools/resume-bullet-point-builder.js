export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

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
  function fmt(n,d=0){return String(Math.round(n*10**d)/10**d);}
  function scoreColor(s){return s>=80?'#86efac':s>=60?'#fcd34d':s>=40?'#fb923c':'#f87171';}

  const GROUPS={
    Leadership:['Led','Managed','Directed','Supervised','Owned'],
    Growth:['Grew','Increased','Drove','Expanded','Boosted'],
    Efficiency:['Automated','Streamlined','Reduced','Optimized','Simplified'],
    Delivery:['Delivered','Launched','Shipped','Implemented','Completed'],
    Analysis:['Analyzed','Evaluated','Identified','Researched','Measured'],
    Collaboration:['Partnered','Coordinated','Facilitated','Mentored','Aligned'],
    Creative:['Designed','Created','Developed','Built','Produced'],
    Finance:['Saved','Generated','Cut','Negotiated','Secured']
  };
  const WEAK=['helped','worked on','responsible for','assisted with','participated in','involved in'];
  const OUTCOME=/\b(increas|reduc|improv|sav|generat|grew|growth|cut|boost|expand|launch|deliver|optimi|automat|streamlin|secur|won|drov|accelerat|eliminat)/i;

  function verbOptions(){
    const out=[];
    Object.entries(GROUPS).forEach(([g,verbs])=>verbs.forEach(v=>out.push([v,`${g}: ${v}`])));
    out.push(['Helped','Weak: Helped'],['Worked on','Weak: Worked on']);
    return out;
  }

  function scoreBullet(b){
    const text=b.text.toLowerCase();
    const weak=WEAK.some(w=>text.startsWith(w));
    const hasVerb=!weak&&Object.values(GROUPS).flat().some(v=>text.startsWith(v.toLowerCase()));
    const hasMetric=/\d|%|\$|\bthousand\b|\bmillion\b/i.test(b.metric);
    const hasOutcome=OUTCOME.test(b.result)||OUTCOME.test(b.task);
    const words=text.split(/\s+/).filter(Boolean).length;
    const parts=[
      ['Strong action verb',hasVerb?25:0],
      ['Quantified metric',hasMetric?25:0],
      ['Clear outcome',hasOutcome?20:0],
      ['Specific detail',b.task.trim().length>=12?15:0],
      ['Concise wording',words<=30?15:words<=40?8:0]
    ];
    return {total:parts.reduce((s,p)=>s+p[1],0),parts,weak,words};
  }
  function makeText(b){
    let s=`${b.verb} ${b.task.trim()||'an initiative'}`;
    if(b.metric.trim())s+=` for ${b.metric.trim()}`;
    if(b.result.trim())s+=`, ${b.result.trim()}`;
    if(b.period.trim())s+=` in ${b.period.trim()}`;
    return s.replace(/\s+/g,' ').trim()+'.';
  }
  function tipsFor(s){
    const t=[];
    if(s.weak)t.push('Start with a strong action verb instead of "Helped" or "Worked on".');
    if(!s.parts[1][1])t.push('Add a number: a percentage, amount, team size, or time saved.');
    if(!s.parts[2][1])t.push('Name the outcome, such as increased, reduced, saved, or launched.');
    if(!s.parts[3][1])t.push('Be more specific about what you actually did.');
    if(!s.parts[4][1])t.push('Shorten the bullet to 30 words or fewer.');
    if(!t.length)t.push('Strong bullet: clear verb, number, and outcome are all present.');
    return t;
  }

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Resume Bullet Point Builder & Impact Scorer'));
  header.appendChild(el('p',hint,'Turn vague duties into achievement bullets that recruiters actually read. Pick a strong action verb, add the task, a number, and the result. Each bullet gets an instant impact score with clear rewrite hints. Free, private, and entirely client-side.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const role=inp('text','Marketing Manager',{placeholder:'Target role (optional)'});
  const verb=sel(verbOptions(),'Led');
  const task=inp('text','launch of a new onboarding email series',{placeholder:'What you did'});
  const metric=inp('text','12,000 new users',{placeholder:'Number, scale, or amount'});
  const result=inp('text','increasing activation by 18%',{placeholder:'Result or outcome'});
  const period=inp('text','Q3',{placeholder:'Timeframe (optional)'});
  const g=grid();
  g.appendChild(field('Target role',role));
  g.appendChild(field('Action verb',verb));
  g.appendChild(field('What you did',task));
  g.appendChild(field('Metric / scale',metric));
  g.appendChild(field('Result / outcome',result));
  g.appendChild(field('Timeframe',period));
  inputCard.appendChild(g);
  inputCard.appendChild(el('p',hint,'Use present tense for work you still do and past tense for previous roles. A useful pattern is: verb + what you did + for a number + comma + result.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const addBtn=el('button',btnPri,'Add Bullet');addBtn.type='button';
  const exampleBtn=el('button',btn,'Load Example');exampleBtn.type='button';
  const clearBtn=el('button',btn,'Clear All');clearBtn.type='button';
  const copyBtn=el('button',btn,'Copy All Bullets');copyBtn.type='button';
  actions.appendChild(addBtn);actions.appendChild(exampleBtn);actions.appendChild(clearBtn);actions.appendChild(copyBtn);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const avgStat=stat('Average impact','#86efac','2rem');
  const countStat=stat('Bullets','#a5b4fc','1.7rem');
  const strongStat=stat('Strong bullets (80+)','#fbbf24','1.7rem');
  hero.appendChild(avgStat.box);hero.appendChild(countStat.box);hero.appendChild(strongStat.box);

  const barCard=el('div','display:grid;gap:6px;');
  const barTop=el('div','display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted,#9aa4b2);');
  barTop.appendChild(el('span','','Overall resume impact'));
  const barLabel=el('span','','0%');barTop.appendChild(barLabel);
  const track=el('div','height:12px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const fill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#f87171,#fbbf24,#22c55e);transition:width .15s;');
  track.appendChild(fill);barCard.appendChild(barTop);barCard.appendChild(track);

  const listCard=el('div','display:grid;gap:10px;');
  listCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Your Bullets'));
  const listBox=el('div','display:grid;gap:10px;');
  listCard.appendChild(listBox);

  const detailWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:480px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Latest bullet check','left'],['Points','right'],['Status','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);detailWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Rewrite Hints'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Scores are writing guidance, not a guarantee of interview calls. Keep every bullet truthful and make sure you can discuss the numbers in an interview. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(barCard);resultCard.appendChild(listCard);resultCard.appendChild(detailWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const bullets=[];
  let lastScore=null;
  function render(){
    const scores=bullets.map(b=>b.score.total);
    const avg=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:0;
    avgStat.v.textContent=fmt(avg)+'/100';
    avgStat.v.style.color=scoreColor(avg);
    countStat.v.textContent=String(bullets.length);
    strongStat.v.textContent=String(scores.filter(s=>s>=80).length);
    fill.style.width=avg+'%';
    barLabel.textContent=fmt(avg)+'% average';
    listBox.replaceChildren();
    bullets.forEach((b,i)=>{
      const row=el('div','padding:12px;border-radius:11px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;grid-template-columns:1fr auto;gap:10px;align-items:start;');
      const left=el('div','display:grid;gap:6px;');
      left.appendChild(el('div','font-size:0.76rem;color:var(--text-muted,#9aa4b2);font-weight:700;',`BULLET ${i+1}${role.value.trim()?'  •  '+role.value.trim():''}`));
      left.appendChild(el('div','color:var(--text,#f3f4f6);font-size:0.92rem;line-height:1.55;',b.text));
      const hints=tipsFor(b.score).slice(0,2).join(' ');
      if(hints)left.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;',hints));
      const right=el('div','display:grid;gap:8px;justify-items:end;');
      right.appendChild(el('div','font-size:1.5rem;font-weight:900;color:'+scoreColor(b.score.total)+';',fmt(b.score.total)+'%'));
      const rm=el('button',btn+';padding:7px 10px;font-size:0.8rem;','Remove');rm.type='button';
      rm.addEventListener('click',()=>{bullets.splice(i,1);render();});
      right.appendChild(rm);
      row.appendChild(left);row.appendChild(right);
      listBox.appendChild(row);
    });
    if(!bullets.length)listBox.appendChild(el('p',hint,'No bullets yet. Fill in the fields above and click Add Bullet.'));
    if(lastScore){
      tbody.replaceChildren();
      lastScore.parts.forEach(p=>{
        const tr=document.createElement('tr');
        tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);',p[0]));
        tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:#a5b4fc;font-weight:700;',p[1]+' / '+(p[0]==='Strong action verb'?25:p[0]==='Quantified metric'?25:p[0]==='Clear outcome'?20:p[0]==='Specific detail'?15:15)));
        tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);font-weight:700;color:'+(p[1]>0?'#86efac':'#f87171')+';',p[1]>0?'Included':'Missing'));
        tbody.appendChild(tr);
      });
      tips.replaceChildren();tipsFor(lastScore).forEach(t=>tips.appendChild(el('li','',t)));
    }else{
      tbody.replaceChildren();tips.replaceChildren();
      tips.appendChild(el('li','','Add a bullet to see its detailed score breakdown.'));
    }
  }

  function addBullet(){
    const b={verb:verb.value,task:task.value,metric:metric.value,result:result.value,period:period.value};
    b.text=makeText(b);
    b.score=scoreBullet(b);
    bullets.push(b);lastScore=b.score;render();
  }
  addBtn.addEventListener('click',addBullet);
  exampleBtn.addEventListener('click',()=>{
    verb.value='Led';task.value='launch of a new onboarding email series';metric.value='12,000 new users';result.value='increasing activation by 18%';period.value='Q3';render();
  });
  clearBtn.addEventListener('click',()=>{bullets.length=0;lastScore=null;render();});
  copyBtn.addEventListener('click',async()=>{
    if(!bullets.length)return;
    const text=bullets.map(b=>'- '+b.text).join('\n');
    try{await navigator.clipboard.writeText(text);copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy All Bullets';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy All Bullets';},1200);}
  });

  render();
}
