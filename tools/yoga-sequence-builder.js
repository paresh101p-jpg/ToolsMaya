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
  function sel(opts,val){const s=el('select',input);opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;if(String(v)===String(val))o.selected=true;s.appendChild(o);});return s;}
  function grid(cols='repeat(auto-fit,minmax(190px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}

  const ALL='all';
  const POSES=[
    {name:'Cat–Cow Flow',phase:'warmup',styles:['hatha','vinyasa','yin'],levels:['beginner','intermediate','advanced'],focus:['stress','flexibility','sleep'],sides:1,why:'Warms the spine and links breath with movement.'},
    {name:'Child’s Pose',phase:'warmup',styles:['all'],levels:['all'],focus:['stress','sleep','flexibility'],sides:1,why:'Softens the hips and signals the nervous system to settle.'},
    {name:'Seated Neck Release',phase:'warmup',styles:['all'],levels:['all'],focus:['stress','energy'],sides:2,why:'Releases common desk tension before standing work.'},
    {name:'Shoulder Rolls',phase:'warmup',styles:['hatha','vinyasa'],levels:['all'],focus:['stress','energy'],sides:2,why:'Opens the shoulders and prepares the upper back.'},
    {name:'Easy Pose Breathing',phase:'warmup',styles:['all'],levels:['all'],focus:['stress','sleep','energy'],sides:1,why:'Establishes a steady breath before the sequence begins.'},
    {name:'Thread the Needle',phase:'warmup',styles:['hatha','vinyasa','yin'],levels:['beginner','intermediate','advanced'],focus:['stress','flexibility'],sides:2,why:'Gently rotates the upper back and shoulders.'},
    {name:'Mountain Pose',phase:'standing',styles:['all'],levels:['all'],focus:['balance','stress','energy'],sides:1,why:'Builds posture awareness and a steady foundation.'},
    {name:'Standing Forward Fold',phase:'standing',styles:['all'],levels:['all'],focus:['flexibility','stress'],sides:1,why:'Lengthens the back body and invites a calmer breath.'},
    {name:'Plank Pose',phase:'standing',styles:['hatha','vinyasa'],levels:['intermediate','advanced'],focus:['strength','energy'],sides:1,why:'Engages the core, shoulders, and legs together.'},
    {name:'Warrior I',phase:'standing',styles:['hatha','vinyasa'],levels:['beginner','intermediate','advanced'],focus:['strength','balance','energy'],sides:2,why:'Builds leg strength and focused attention.'},
    {name:'Warrior II',phase:'standing',styles:['hatha','vinyasa'],levels:['beginner','intermediate','advanced'],focus:['strength','balance','energy'],sides:2,why:'Opens the hips and chest while training stamina.'},
    {name:'Tree Pose',phase:'standing',styles:['all'],levels:['beginner','intermediate','advanced'],focus:['balance','stress'],sides:2,why:'Trains balance and a quiet, steady gaze.'},
    {name:'Chair Pose',phase:'standing',styles:['hatha','vinyasa'],levels:['beginner','intermediate','advanced'],focus:['strength','energy'],sides:1,why:'Strengthens the legs and heats the body.'},
    {name:'Downward-Facing Dog',phase:'standing',styles:['hatha','vinyasa'],levels:['beginner','intermediate','advanced'],focus:['flexibility','strength','energy'],sides:1,why:'Lengthens the back body and awakens the shoulders.'},
    {name:'High Lunge',phase:'standing',styles:['hatha','vinyasa'],levels:['intermediate','advanced'],focus:['strength','balance'],sides:2,why:'Combines hip flexibility with active leg strength.'},
    {name:'Cobra Pose',phase:'standing',styles:['hatha','vinyasa','yin'],levels:['beginner','intermediate','advanced'],focus:['flexibility','strength','energy'],sides:1,why:'Gently extends the spine and opens the chest.'},
    {name:'Seated Forward Fold',phase:'seated',styles:['all'],levels:['all'],focus:['flexibility','stress','sleep'],sides:1,why:'Calms the mind through slow forward folding.'},
    {name:'Butterfly Pose',phase:'seated',styles:['hatha','yin','restorative'],levels:['all'],focus:['flexibility','sleep','stress'],sides:1,why:'Opens the hips in a supported, restful position.'},
    {name:'Pigeon Pose',phase:'seated',styles:['hatha','vinyasa','yin'],levels:['intermediate','advanced'],focus:['flexibility','stress'],sides:2,why:'Targets deep hip patterns; use props if needed.'},
    {name:'Seated Spinal Twist',phase:'seated',styles:['all'],levels:['all'],focus:['flexibility','stress'],sides:2,why:'Wrings out the spine and aids digestion.'},
    {name:'Boat Pose',phase:'seated',styles:['hatha','vinyasa'],levels:['intermediate','advanced'],focus:['strength','energy'],sides:1,why:'Builds core strength and mental focus.'},
    {name:'Bridge Pose',phase:'seated',styles:['hatha','vinyasa','yin'],levels:['beginner','intermediate','advanced'],focus:['strength','stress','sleep'],sides:1,why:'Opens the chest and gently strengthens the back body.'},
    {name:'Head-to-Knee Pose',phase:'seated',styles:['hatha','yin'],levels:['intermediate','advanced'],focus:['flexibility','stress'],sides:2,why:'Lengthens the hamstrings and invites introspection.'},
    {name:'Legs Up the Wall',phase:'winddown',styles:['all'],levels:['all'],focus:['stress','sleep','energy'],sides:1,why:'A gentle inversion that supports deep rest.'},
    {name:'Savasana',phase:'winddown',styles:['all'],levels:['all'],focus:['stress','sleep'],sides:1,why:'Integrates the practice and releases effort.'},
    {name:'Supine Twist',phase:'winddown',styles:['all'],levels:['all'],focus:['flexibility','stress','sleep'],sides:2,why:'Softens the lower back before final relaxation.'},
    {name:'Happy Baby',phase:'winddown',styles:['all'],levels:['all'],focus:['sleep','stress','flexibility'],sides:1,why:'Calms the belly and hips with an easy, playful shape.'},
    {name:'Alternate Nostril Breathing',phase:'winddown',styles:['all'],levels:['all'],focus:['stress','sleep','energy','balance'],sides:1,why:'A steady pranayama practice to close the session.'},
    {name:'Supported Bound Angle',phase:'winddown',styles:['yin','restorative'],levels:['all'],focus:['sleep','stress','flexibility'],sides:1,why:'Uses props for passive hip opening and rest.'}
  ];

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Yoga Sequence Builder'));
  header.appendChild(el('p',hint,'Build a simple, balanced home practice in seconds. Choose your time, level, style, and intention; the tool assembles a warm-up, standing sequence, seated work, and a wind-down with suggested hold times. General wellness only — skip anything that hurts.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const g=grid();
  const duration=sel([[10,'10 minutes'],[15,'15 minutes'],[20,'20 minutes'],[30,'30 minutes'],[45,'45 minutes'],[60,'60 minutes']],20);
  const level=sel([['beginner','Beginner'],['intermediate','Intermediate'],['advanced','Advanced']],'beginner');
  const style=sel([['hatha','Hatha (steady)'],['vinyasa','Vinyasa (flow)'],['yin','Yin (long holds)'],['restorative','Restorative (deep rest)']],'hatha');
  const focus=sel([['stress','Stress relief'],['flexibility','Flexibility'],['strength','Strength'],['balance','Balance'],['sleep','Better sleep'],['energy','Energy']],'stress');
  g.appendChild(field('Practice length',duration));
  g.appendChild(field('Experience level',level));
  g.appendChild(field('Style',style));
  g.appendChild(field('Main focus',focus));
  inputCard.appendChild(g);

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const genBtn=el('button',btnPri,'Build My Sequence');genBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#8b5cf6,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(genBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:16px;border-radius:14px;background:linear-gradient(135deg,rgba(139,92,246,0.18),rgba(34,197,94,0.12));border:1px solid rgba(139,92,246,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const timeStat=stat('Practice time','#f3f4f6','1.9rem');
  const poseStat=stat('Poses','#86efac','1.9rem');
  const styleStat=stat('Style / focus','#c4b5fd','1.1rem');
  hero.appendChild(timeStat.box);hero.appendChild(poseStat.box);hero.appendChild(styleStat.box);

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:640px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['#','right'],['Phase','left'],['Pose','left'],['Hold','right'],['Why','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Practice Notes'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Practice Card');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','This is a general wellness sequence, not medical advice. Skip poses that cause pain, use props, and consult a qualified teacher or clinician if you have injuries, are pregnant, or have a medical condition. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(tableWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const PHASES=[
    {key:'warmup',label:'Warm-up',pct:0.20,min:15,max:60},
    {key:'standing',label:'Standing',pct:0.40,min:25,max:90},
    {key:'seated',label:'Seated',pct:0.25,min:30,max:150},
    {key:'winddown',label:'Wind-down',pct:0.15,min:60,max:240}
  ];
  function counts(m){
    if(m<=10) return [2,3,2,2];
    if(m<=20) return [3,4,3,2];
    if(m<=30) return [3,5,4,3];
    if(m<=45) return [4,6,5,3];
    return [4,7,6,4];
  }
  function matches(pose,phase,sty,lvl,foc){
    if(pose.phase!==phase.key) return false;
    if(!pose.styles.includes(ALL)&&!pose.styles.includes(sty)) return false;
    if(!pose.levels.includes(ALL)&&!pose.levels.includes(lvl)) return false;
    return pose.focus.includes(foc);
  }
  function hash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
  function pick(phase,sty,lvl,foc,n,seed){
    let pool=POSES.filter(p=>matches(p,phase,sty,lvl,foc));
    if(pool.length<n) pool=POSES.filter(p=>p.phase===phase.key&&(p.styles.includes(ALL)||p.styles.includes(sty))&&(p.levels.includes(ALL)||p.levels.includes(lvl)));
    if(pool.length<n) pool=POSES.filter(p=>p.phase===phase.key);
    const off=pool.length?seed%pool.length:0;
    const out=[];
    for(let i=0;i<n;i++) out.push(pool[(off+i)%pool.length]);
    return out;
  }
  function fmtTime(sec){return sec>=60?`${Math.round(sec/60*10)/10} min`:`${Math.round(sec/5)*5} sec`;}

  let last=null;
  function render(r){
    last=r;
    timeStat.v.textContent=r.actualMin+' min';
    poseStat.v.textContent=String(r.rows.length);
    styleStat.v.textContent=r.styleName+' / '+r.focusName;
    tbody.replaceChildren();
    r.rows.forEach((row,i)=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:var(--text-muted,#9aa4b2);',String(i+1)));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:#c4b5fd;font-weight:600;',row.phase));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:700;',row.name+(row.sides===2?' (each side)':'')));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:700;',fmtTime(row.hold)));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',row.why));
      tbody.appendChild(tr);
    });
    tips.replaceChildren();
    [ `Built for ${r.targetMin} minutes at ${r.level} level with a ${r.focusName.toLowerCase()} focus.`,
      'Move slowly between poses and let the breath set the pace, especially in Hatha or Restorative style.',
      'For Yin or Restorative poses, use bolsters or pillows so the body can fully relax.',
      'Hold times are suggestions. Shorten or extend any pose to match how you feel today.',
      'Finish with a few slow breaths and notice how your body feels before returning to activity.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function build(){
    progWrap.style.display='flex';genBtn.disabled=true;
    progFill.style.width='12%';progTxt.textContent='12%';
    const mins=Number(duration.value)||20;
    const sty=style.value,lvl=level.value,foc=focus.value;
    const target=mins*60;
    const cnt=counts(mins);
    const seed=hash(mins+sty+lvl+foc);
    const stretch=Math.max(1,mins/20);
    const rows=[];
    for(let i=0;i<PHASES.length;i++){
      const ph=PHASES[i];
      const chosen=pick(ph,sty,lvl,foc,cnt[i],seed+i*17);
      const phaseSec=target*ph.pct;
      chosen.forEach((p,j)=>{
        const sides=p.sides||1;
        let hold=phaseSec/cnt[i]/sides;
        hold=Math.max(ph.min,Math.min(ph.max*stretch,Math.round(hold/5)*5));
        rows.push({phase:ph.label,name:p.name,sides,hold,why:p.why});
      });
      progFill.style.width=String(20+i*20);progTxt.textContent=String(20+i*20);await new Promise(r=>setTimeout(r,0));
    }
    const totalSec=rows.reduce((s,r)=>s+r.hold*(r.sides||1),0);
    progFill.style.width='100%';progTxt.textContent='100%';
    render({rows,actualMin:Math.round(totalSec/60*10)/10,targetMin:mins,styleName:style.options[style.selectedIndex].text,focusName:focus.options[focus.selectedIndex].text,level});
    genBtn.disabled=false;
  }

  genBtn.addEventListener('click',()=>{build().catch(e=>{genBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{duration.value='20';level.value='beginner';style.value='hatha';focus.value='stress';build().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['My Yoga Practice',`Time: ${last.actualMin} min (target ${last.targetMin})`,`Style: ${last.styleName} | Focus: ${last.focusName} | Level: ${last.level}`,''];
    last.rows.forEach((r,i)=>lines.push(`${i+1}. [${r.phase}] ${r.name}${r.sides===2?' (each side)':''} — ${fmtTime(r.hold)}. ${r.why}`));
    lines.push('','General wellness only. Skip poses that hurt and use props as needed.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Practice Card';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Practice Card';},1200);}
  });

  build().catch(()=>{});
}
