export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1180px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const label='display:block;font-size:0.76rem;font-weight:600;margin-bottom:4px;color:var(--text-muted,#9aa4b2);';
  const input='width:100%;box-sizing:border-box;padding:8px 9px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.84rem;';
  const btn='padding:10px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;';
  const btnPri='padding:11px 18px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;';
  const hint='font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;margin:0 0 12px;';

  function el(tag,css,text){const e=document.createElement(tag);if(css)e.style.cssText=css;if(text!==undefined)e.textContent=text;return e;}
  function field(text,control){const d=el('div');d.appendChild(el('label',label,text));d.appendChild(control);return d;}
  function inp(type,val,attrs={}){const i=el('input',input);i.type=type;i.value=String(val);Object.entries(attrs).forEach(([k,v])=>i.setAttribute(k,String(v)));return i;}
  function grid(cols='repeat(auto-fit,minmax(180px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}
  function fmt(n,d=1){return String(Math.round(n*10**d)/10**d);}

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Assessment Rubric Generator & Grade Matrix'));
  header.appendChild(el('p',hint,'Build a clean, classroom-ready grading rubric without a spreadsheet. Name your achievement levels, add criteria with points and descriptors, and the tool calculates the point value of every cell plus the full grade matrix. Print it, copy it, or share it with students. Everything stays in your browser.'));

  const setup=el('div',card+'display:grid;gap:10px;');
  const title=inp('text','Essay Assignment Rubric',{placeholder:'Assignment or task name'});
  setup.appendChild(field('Assignment title',title));
  setup.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);margin-top:4px;','Achievement Levels'));
  const levelsGrid=grid('repeat(auto-fit,minmax(170px,1fr))');
  const levelInputs=[];
  const levelDefaults=[['Excellent',100],['Good',80],['Fair',60],['Poor',40]];
  levelDefaults.forEach(([name,pct],i)=>{
    const box=el('div','display:grid;gap:6px;padding:10px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);');
    const nameI=inp('text',name,{placeholder:'Level name'});
    const pctI=inp('number',pct,{min:'0',max:'100',step:'5'});
    box.appendChild(field(`Level ${i+1} name`,nameI));
    box.appendChild(field(`Points (%)`,pctI));
    nameI.addEventListener('input',()=>calculate().catch(()=>{}));
    pctI.addEventListener('input',()=>calculate().catch(()=>{}));
    levelInputs.push({nameI,pctI});levelsGrid.appendChild(box);
  });
  setup.appendChild(levelsGrid);
  setup.appendChild(el('p',hint,'Each level is a percentage of a criterion’s maximum points. For example, Excellent at 100% and Good at 80% means a 20-point criterion is worth 20 and 16 points at those levels.'));

  const criteriaCard=el('div',card+'display:grid;gap:10px;');
  const cHead=el('div','display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;');
  cHead.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Criteria & Descriptors'));
  const addBtn=el('button',btn,'+ Add Criterion');addBtn.type='button';
  cHead.appendChild(addBtn);
  criteriaCard.appendChild(cHead);
  const criteriaBox=el('div','display:grid;gap:10px;');
  criteriaCard.appendChild(criteriaBox);
  criteriaCard.appendChild(el('p',hint,'Write a short descriptor for each level. Descriptors tell students exactly what earns each score, which makes marking faster and fairer.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Generate Rubric');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const printBtn=el('button',btn,'Print Rubric');printBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#818cf8,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(printBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(129,140,248,0.18),rgba(34,197,94,0.12));border:1px solid rgba(129,140,248,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const titleStat=stat('Rubric','#f3f4f6','1.15rem');
  const totalStat=stat('Total points','#86efac','2rem');
  const critStat=stat('Criteria','#a5b4fc','1.7rem');
  const levelStat=stat('Levels','#fbbf24','1.7rem');
  hero.appendChild(titleStat.box);hero.appendChild(totalStat.box);hero.appendChild(critStat.box);hero.appendChild(levelStat.box);

  const barCard=el('div','display:grid;gap:6px;');
  const barTop=el('div','display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted,#9aa4b2);');
  barTop.appendChild(el('span','','Points scale (100% = 100 points)'));
  const barLabel=el('span','','0%');barTop.appendChild(barLabel);
  const track=el('div','height:12px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const fill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#818cf8,#22c55e);transition:width .15s;');
  track.appendChild(fill);barCard.appendChild(barTop);barCard.appendChild(track);

  const matrixWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.82rem;min-width:820px;');
  const thead=document.createElement('thead');table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);matrixWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Marking Tips'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Rubric as Text');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','A rubric supports consistent marking, but you should still review out-of-the-box work and apply your institution’s rules. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(barCard);resultCard.appendChild(matrixWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(setup);wrap.appendChild(criteriaCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const criteria=[];
  function addCriterion(name,max,descs){
    const row=el('div','display:grid;grid-template-columns:minmax(140px,1.2fr) 90px repeat(4,minmax(120px,1fr)) auto;gap:7px;align-items:end;padding:10px;border-radius:10px;background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.06);');
    const nameI=inp('text',name,{placeholder:'Criterion'});
    const maxI=inp('number',max,{min:'0',max:'1000',step:'1'});
    const descIs=descs.map(d=>inp('text',d,{placeholder:'Descriptor'}));
    const del=el('button',btn+';padding:8px 10px;','Remove');del.type='button';
    const obj={nameI,maxI,descIs,row};
    [nameI,maxI,...descIs].forEach(i=>i.addEventListener('input',()=>calculate().catch(()=>{})));
    del.addEventListener('click',()=>{const i=criteria.indexOf(obj);if(i>=0)criteria.splice(i,1);row.remove();calculate().catch(()=>{});});
    row.appendChild(field('Criterion',nameI));
    row.appendChild(field('Max pts',maxI));
    descIs.forEach((d,i)=>row.appendChild(field(`Descriptor ${i+1}`,d)));
    row.appendChild(del);
    criteriaBox.appendChild(row);criteria.push(obj);
  }
  addCriterion('Content & Accuracy',40,['Thorough, accurate, well evidenced','Mostly accurate, minor gaps','Partly accurate, several gaps','Major errors or little evidence']);
  addCriterion('Structure & Clarity',30,['Clear, logical, easy to follow','Mostly clear, small lapses','Understandable but disorganised','Hard to follow']);
  addCriterion('Presentation & Style',30,['Polished, correct formatting','Neat, minor issues','Inconsistent formatting','Sloppy or incomplete']);
  addBtn.addEventListener('click',()=>{addCriterion('New Criterion',10,['','','','']);calculate().catch(()=>{});});

  let last=null;
  function render(r){
    last=r;
    titleStat.v.textContent=r.title;
    totalStat.v.textContent=fmt(r.total,0);
    critStat.v.textContent=String(r.items.length);
    levelStat.v.textContent=String(r.levels.length);
    fill.style.width=Math.min(100,r.total)+'%';
    barLabel.textContent=fmt(r.total,0)+' points  •  '+fmt(r.total,1)+'% of 100';
    thead.replaceChildren();const hr=document.createElement('tr');
    ['Criterion','Max pts'].forEach(t=>hr.appendChild(el('th','padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:left;color:var(--text-muted,#9aa4b2);font-size:0.76rem;',t)));
    r.levels.forEach((l,i)=>hr.appendChild(el('th','padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:left;color:'+['#86efac','#a5b4fc','#fbbf24','#f87171'][i%4]+';font-size:0.76rem;',`${l.name} (${fmt(l.pct,0)}%)`)));
    thead.appendChild(hr);
    tbody.replaceChildren();
    r.items.forEach(item=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:700;',item.name));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:800;',fmt(item.max,0)));
      r.levels.forEach((l,i)=>tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);line-height:1.45;',`${fmt(item.max*l.pct/100,1)} pts — ${item.descs[i]||'—'}`)));
      tbody.appendChild(tr);
    });
    const foot=document.createElement('tr');
    foot.appendChild(el('td','padding:8px;border-top:2px solid var(--border,rgba(255,255,255,0.14));color:var(--text,#f3f4f6);font-weight:800;','Maximum score'));
    foot.appendChild(el('td','padding:8px;border-top:2px solid var(--border,rgba(255,255,255,0.14));text-align:right;color:#86efac;font-weight:800;',fmt(r.total,0)));
    r.levels.forEach(l=>foot.appendChild(el('td','padding:8px;border-top:2px solid var(--border,rgba(255,255,255,0.14));color:#a5b4fc;font-weight:700;',fmt(r.total*l.pct/100,1)+' pts')));
    tbody.appendChild(foot);
    tips.replaceChildren();
    [
      r.total===100?'Your criteria already add up to 100 points.':`Your criteria add up to ${fmt(r.total,0)} points. Adjust the maximum points to reach a 100-point scale if needed.`,
      `The ${r.levels[0].name} level is worth ${fmt(r.levels[0].pct,0)}% of each criterion, and ${r.levels[r.levels.length-1].name} is worth ${fmt(r.levels[r.levels.length-1].pct,0)}%.`,
      'Write descriptors that describe visible work, not effort or attitude, so students know exactly what to improve.',
      'Share the rubric before the task begins, and use the same descriptors while marking every submission.',
      'Print the matrix or copy it as text to include it in your lesson plan or learning management system.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='18%';progTxt.textContent='18%';
    const levels=levelInputs.map((l,i)=>({name:l.nameI.value.trim()||`Level ${i+1}`,pct:Math.min(100,Math.max(0,Number(l.pctI.value)||0))}));
    const items=criteria.map(c=>({name:c.nameI.value.trim()||'Untitled criterion',max:Math.max(0,Number(c.maxI.value)||0),descs:c.descIs.map(d=>d.value.trim()||'—')}));
    progFill.style.width='60%';progTxt.textContent='60%';await new Promise(r=>setTimeout(r,0));
    const total=items.reduce((s,i)=>s+i.max,0);
    progFill.style.width='100%';progTxt.textContent='100%';
    render({title:title.value.trim()||'Untitled Rubric',levels,items,total});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{
    title.value='Essay Assignment Rubric';
    levelDefaults.forEach(([name,pct],i)=>{levelInputs[i].nameI.value=name;levelInputs[i].pctI.value=String(pct);});
    while(criteria.length>1){const obj=criteria.pop();obj.row.remove();}
    criteriaBox.replaceChildren();criteria.length=0;
    addCriterion('Content & Accuracy',40,['Thorough, accurate, well evidenced','Mostly accurate, minor gaps','Partly accurate, several gaps','Major errors or little evidence']);
    addCriterion('Structure & Clarity',30,['Clear, logical, easy to follow','Mostly clear, small lapses','Understandable but disorganised','Hard to follow']);
    addCriterion('Presentation & Style',30,['Polished, correct formatting','Neat, minor issues','Inconsistent formatting','Sloppy or incomplete']);
    calculate().catch(()=>{});
  });
  printBtn.addEventListener('click',()=>{window.print();});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=[last.title,'',`Total: ${fmt(last.total,0)} points | ${last.items.length} criteria | ${last.levels.length} levels`,''];
    last.items.forEach(item=>{
      lines.push(`${item.name} — ${fmt(item.max,0)} pts`);
      last.levels.forEach((l,i)=>lines.push(`  ${l.name} (${fmt(l.pct,0)}%): ${fmt(item.max*l.pct/100,1)} pts — ${item.descs[i]}`));
      lines.push('');
    });
    lines.push('Maximum score by level:');
    last.levels.forEach(l=>lines.push(`  ${l.name}: ${fmt(last.total*l.pct/100,1)} pts`));
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Rubric as Text';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Rubric as Text';},1200);}
  });

  calculate().catch(()=>{});
}
