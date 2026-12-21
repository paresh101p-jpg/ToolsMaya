export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1080px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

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
  function fmt(n,d=2){return String(Math.round(n*10**d)/10**d);}

  const FORMULAS={
    cbse:{name:'CBSE (× 9.5)',m:9.5,b:0,note:'CBSE Class X and XII commonly use CGPA × 9.5.'},
    anna:{name:'Anna University (× 10)',m:10,b:0,note:'Anna University uses percentage = CGPA × 10 for many programmes.'},
    mumbai:{name:'Mumbai University (× 7.1 + 11)',m:7.1,b:11,note:'Mumbai University uses percentage = 7.1 × CGPA + 11.'},
    uptech:{name:'UPTU / UP Tech (× 7.5)',m:7.5,b:0,note:'UPTU and several engineering colleges use CGPA × 7.5.'},
    vtu:{name:'VTU (× 10 − 7.5)',m:10,b:-7.5,note:'VTU uses percentage = 10 × CGPA − 7.5.'},
    generic:{name:'Simple 10-point (× 10)',m:10,b:0,note:'A plain 10-point scale: 10 CGPA equals 100 percent.'},
    custom:{name:'Custom formula',m:9.5,b:0,note:'Use your own multiplier and offset from your institution.'}
  };
  const GRADES=[
    [9.5,'A+','Outstanding'],[9.0,'A','Excellent'],[8.5,'B+','Very good'],[8.0,'B','Good'],
    [7.5,'C+','Above average'],[7.0,'C','Average'],[6.5,'D+','Pass'],[6.0,'D','Minimum pass'],[0,'F','Fail / below pass']
  ];
  function gradeFor(cgpa){return GRADES.find(g=>cgpa>=g[0])||GRADES[GRADES.length-1];}

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','CGPA to Percentage & GPA Converter'));
  header.appendChild(el('p',hint,'Convert CGPA to percentage using the formula your board or university actually uses, or reverse a percentage back into CGPA. See the equivalent 4.0 GPA, grade label, and a clear breakdown of the calculation. Free and private — everything runs in your browser.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const direction=sel([['cgpa','CGPA → Percentage'],['percent','Percentage → CGPA']],'cgpa');
  const value=inp('number','8.5',{min:'0',max:'100',step:'0.01'});
  const formula=sel(Object.entries(FORMULAS).map(([k,v])=>[k,v.name]),'cbse');
  const customM=inp('number','9.5',{min:'0',step:'0.01'});
  const customB=inp('number','0',{step:'0.01'});
  const customWrap=grid();
  customWrap.appendChild(field('Custom multiplier',customM));
  customWrap.appendChild(field('Custom offset',customB));
  customWrap.style.display='none';
  const g=grid();
  g.appendChild(field('Direction',direction));
  g.appendChild(field('Value (CGPA 0–10 or percentage 0–100)',value));
  g.appendChild(field('University formula',formula));
  inputCard.appendChild(g);
  inputCard.appendChild(customWrap);
  inputCard.appendChild(el('p',hint,'Formulas differ by institution. The result here is a quick estimate — check your university’s official conversion rule before filling an application form.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Convert Now');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#a78bfa,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:20px;border-radius:14px;background:linear-gradient(135deg,rgba(167,139,250,0.18),rgba(34,197,94,0.12));border:1px solid rgba(167,139,250,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';word-break:break-word;','—');b.appendChild(v);return {box:b,v};}
  const mainStat=stat('Result','#86efac','2rem');
  const gpaStat=stat('4.0 GPA equivalent','#c4b5fd','1.6rem');
  const gradeStat=stat('Grade','#fbbf24','1.6rem');
  hero.appendChild(mainStat.box);hero.appendChild(gpaStat.box);hero.appendChild(gradeStat.box);

  const barCard=el('div','display:grid;gap:6px;');
  const barTop=el('div','display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted,#9aa4b2);');
  barTop.appendChild(el('span','','Percentage scale'));
  const barLabel=el('span','','0%');barTop.appendChild(barLabel);
  const track=el('div','height:12px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const fill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#a78bfa,#22c55e);transition:width .15s;');
  track.appendChild(fill);barCard.appendChild(barTop);barCard.appendChild(track);

  const detailWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:520px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Detail','left'],['Value','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);detailWrap.appendChild(table);

  const gradeCard=el('div','display:grid;gap:8px;');
  gradeCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','10-Point Grade Reference'));
  const gradeWrap=el('div','overflow-x:auto;');
  const gt=el('table','width:100%;border-collapse:collapse;font-size:0.83rem;min-width:520px;');
  const gthead=document.createElement('thead');const ghr=document.createElement('tr');
  [['CGPA range','left'],['Grade','left'],['Meaning','left']].forEach(t=>ghr.appendChild(el('th','padding:7px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:left;color:var(--text-muted,#9aa4b2);font-size:0.76rem;',t)));
  gthead.appendChild(ghr);gt.appendChild(gthead);
  const gtbody=document.createElement('tbody');gt.appendChild(gtbody);gradeWrap.appendChild(gt);
  gradeCard.appendChild(gradeWrap);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Good to Know'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Result');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Conversion rules vary by board, university, and programme. This tool gives a mathematical estimate only — always use the formula published by your institution for official documents. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(barCard);resultCard.appendChild(detailWrap);resultCard.appendChild(gradeCard);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  formula.addEventListener('change',()=>{customWrap.style.display=formula.value==='custom'?'grid':'none';});
  let last=null;
  function render(r){
    last=r;
    mainStat.v.textContent=r.main;
    gpaStat.v.textContent=r.gpa4;
    gradeStat.v.textContent=r.grade[1];
    gradeStat.v.style.color=r.cgpa>=6?'#fbbf24':'#f87171';
    fill.style.width=Math.min(100,Math.max(0,r.pct))+'%';
    barLabel.textContent=fmt(r.pct,1)+'%  •  CGPA '+fmt(r.cgpa,2);
    tbody.replaceChildren();
    r.details.forEach(d=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);font-weight:600;',d[0]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);',d[1]));
      tbody.appendChild(tr);
    });
    gtbody.replaceChildren();
    GRADES.forEach(g=>{
      const tr=document.createElement('tr');
      if(g===r.grade)tr.style.background='rgba(167,139,250,0.12)';
      const range=g[0]===0?'Below 6.0':g[0].toFixed(1)+' and above';
      [range,g[1],g[2]].forEach((v,i)=>tr.appendChild(el('td',`padding:7px;border-bottom:1px solid rgba(255,255,255,0.06);${i===1?'color:#c4b5fd;font-weight:800;':'color:var(--text-muted,#9aa4b2);'}`,v)));
      gtbody.appendChild(tr);
    });
    tips.replaceChildren();
    [
      r.formula.note,
      `On this scale, ${fmt(r.cgpa,2)} CGPA is about ${fmt(r.pct,1)} percent.`,
      `The proportional 4.0 GPA equivalent is ${r.gpa4}; some institutions use a different grade-point mapping.`,
      'For scholarship or admission cutoffs, use the exact formula printed in the official notification.',
      'Switch direction to reverse-check a percentage back into CGPA.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='18%';progTxt.textContent='18%';
    const key=formula.value;
    const f={...FORMULAS[key]};
    if(key==='custom'){f.m=Math.max(0,Number(customM.value)||0);f.b=Number(customB.value)||0;}
    const raw=Math.max(0,Number(value.value)||0);
    progFill.style.width='60%';progTxt.textContent='60%';await new Promise(r=>setTimeout(r,0));
    let cgpa,pct,main;
    if(direction.value==='cgpa'){
      cgpa=Math.min(10,raw);
      pct=Math.max(0,Math.min(100,f.m*cgpa+f.b));
      main=fmt(pct,2)+'%';
    }else{
      pct=Math.min(100,raw);
      cgpa=Math.max(0,Math.min(10,f.m>0?(pct-f.b)/f.m:0));
      main=fmt(cgpa,2)+' CGPA';
    }
    const gpa4=fmt(Math.min(4,cgpa/10*4),2);
    const gr=gradeFor(cgpa);
    const details=[
      ['Direction',direction.value==='cgpa'?'CGPA to percentage':'Percentage to CGPA'],
      ['Formula used',f.name],
      ['Rule',`percentage = ${f.m} × CGPA ${f.b>=0?'+':'−'} ${Math.abs(f.b)}`],
      ['CGPA',fmt(cgpa,2)],
      ['Percentage',fmt(pct,2)+'%'],
      ['4.0 GPA equivalent',gpa4],
      ['Grade label',`${gr[1]} — ${gr[2]}`]
    ];
    progFill.style.width='100%';progTxt.textContent='100%';
    render({main,gpa4,grade:gr,cgpa,pct,details,formula:f});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{direction.value='cgpa';value.value='8.5';formula.value='cbse';customM.value='9.5';customB.value='0';customWrap.style.display='none';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['CGPA Conversion Result',`Result: ${last.main}`,`CGPA: ${fmt(last.cgpa,2)}`,`Percentage: ${fmt(last.pct,2)}%`,`4.0 GPA equivalent: ${last.gpa4}`,`Grade: ${last.grade[1]} (${last.grade[2]})`,`Formula: ${last.formula.name}`,'','Estimate only. Use your institution’s official formula for documents.'];
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Result';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Result';},1200);}
  });

  calculate().catch(()=>{});
}
