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
  function grid(cols='repeat(auto-fit,minmax(190px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}
  function fmt(n,d=1){return String(Math.round(n*10**d)/10**d);}

  function needed(att,total,req){
    if(total<=0)return 0;
    const r=req/100;
    if(r>=1)return att/total>=1?0:Infinity;
    return Math.max(0,Math.ceil((r*total-att)/(1-r)-1e-9));
  }
  function canBunk(att,total,req){
    if(req<=0)return Infinity;
    const r=req/100;
    return Math.max(0,Math.floor(att/r-total+1e-9));
  }
  function status(pct,req){return pct>=req+5?'Safe':pct>=req?'Just safe':pct>=req-5?'At risk':'Below';}
  function statusColor(s){return s==='Safe'?'#86efac':s==='Just safe'?'#fcd34d':s==='At risk'?'#fb923c':'#f87171';}

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Attendance Percentage & Bunk Calculator'));
  header.appendChild(el('p',hint,'See your real attendance percentage, how many classes you must attend to reach the required cutoff, and how many you can safely miss. Track several subjects at once and see how future attendance changes the numbers. All calculations stay in your browser.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const attended=inp('number','42',{min:'0',step:'1'});
  const total=inp('number','56',{min:'0',step:'1'});
  const required=inp('number','75',{min:'0',max:'100',step:'1'});
  const target=inp('number','80',{min:'0',max:'100',step:'1'});
  const nextN=inp('number','6',{min:'0',step:'1'});
  const g=grid();
  g.appendChild(field('Classes attended',attended));
  g.appendChild(field('Total classes held',total));
  g.appendChild(field('Required attendance (%)',required));
  g.appendChild(field('Target attendance (%)',target));
  g.appendChild(field('Next N classes to project',nextN));
  inputCard.appendChild(g);
  inputCard.appendChild(el('p',hint,'Classic 75% rule: if attendance drops below the cutoff, you may become ineligible for exams. This tool is a planning aid — always confirm your institution’s exact rule.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Calculate Attendance');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(245,158,11,0.18),rgba(34,197,94,0.12));border:1px solid rgba(245,158,11,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.15;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const pctStat=stat('Current attendance','#f3f4f6','2rem');
  const needStat=stat('Classes to attend','#86efac','1.7rem');
  const bunkStat=stat('Classes you can miss','#fb923c','1.7rem');
  const statusStat=stat('Status','#fcd34d','1.6rem');
  hero.appendChild(pctStat.box);hero.appendChild(needStat.box);hero.appendChild(bunkStat.box);hero.appendChild(statusStat.box);

  const barCard=el('div','display:grid;gap:6px;');
  const barTop=el('div','display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted,#9aa4b2);');
  barTop.appendChild(el('span','','Attendance progress'));
  const barLabel=el('span','','0%');barTop.appendChild(barLabel);
  const track=el('div','position:relative;height:12px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const fill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#22c55e);transition:width .15s;');
  track.appendChild(fill);
  const reqLine=el('div','position:absolute;top:-3px;bottom:-3px;width:2px;background:#f87171;left:75%;');
  track.appendChild(reqLine);
  barCard.appendChild(barTop);barCard.appendChild(track);

  const detailWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:560px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Detail','left'],['Value','right'],['Meaning','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);detailWrap.appendChild(table);

  const subjCard=el('div',card+'display:grid;gap:10px;');
  const subjHead=el('div','display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;');
  subjHead.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Subject Tracker'));
  const addBtn=el('button',btn,'+ Add Subject');addBtn.type='button';
  subjHead.appendChild(addBtn);
  subjCard.appendChild(subjHead);
  const rowsBox=el('div','display:grid;gap:8px;');
  subjCard.appendChild(rowsBox);
  const subjTableWrap=el('div','overflow-x:auto;');
  const subjTable=el('table','width:100%;border-collapse:collapse;font-size:0.84rem;min-width:660px;');
  const shead=document.createElement('thead');const shr=document.createElement('tr');
  [['Subject','left'],['Attended','right'],['Total','right'],['Current %','right'],['Need','right'],['Can bunk','right'],['Status','left']].forEach(([t,a])=>shr.appendChild(el('th',`padding:7px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.76rem;`,t)));
  shead.appendChild(shr);subjTable.appendChild(shead);
  const sbody=document.createElement('tbody');subjTable.appendChild(sbody);subjTableWrap.appendChild(subjTable);
  subjCard.appendChild(subjTableWrap);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Smart Planning'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Attendance Report');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Planning estimate only. Institutions may count a subject differently, include labs or tutorials separately, or apply a grace margin. Confirm the exact rule with your college. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(barCard);resultCard.appendChild(detailWrap);resultCard.appendChild(subjCard);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const subjects=[];
  function addSubject(name,att,tot){
    const row=el('div','display:grid;grid-template-columns:minmax(120px,1.4fr) minmax(80px,1fr) minmax(80px,1fr) auto;gap:8px;align-items:end;');
    const nameI=inp('text',name,{placeholder:'Subject name'});
    const attI=inp('number',att,{min:'0',step:'1',placeholder:'Attended'});
    const totI=inp('number',tot,{min:'0',step:'1',placeholder:'Total'});
    const del=el('button',btn+';padding:9px 12px;','Remove');del.type='button';
    const obj={nameI,attI,totI,row};
    del.addEventListener('click',()=>{const i=subjects.indexOf(obj);if(i>=0)subjects.splice(i,1);row.remove();calculate().catch(()=>{});});
    [nameI,attI,totI].forEach(i=>i.addEventListener('input',()=>calculate().catch(()=>{})));
    row.appendChild(field('Subject',nameI));row.appendChild(field('Attended',attI));row.appendChild(field('Total',totI));row.appendChild(del);
    rowsBox.appendChild(row);subjects.push(obj);
  }
  addSubject('Mathematics',38,48);
  addSubject('Physics',31,44);
  addBtn.addEventListener('click',()=>{addSubject('New Subject',0,0);calculate().catch(()=>{});});

  let last=null;
  function render(r){
    last=r;
    pctStat.v.textContent=fmt(r.pct,1)+'%';
    needStat.v.textContent=r.need===Infinity?'—':String(r.need);
    bunkStat.v.textContent=r.bunk===Infinity?'Unlimited':String(r.bunk);
    statusStat.v.textContent=r.status;
    statusStat.v.style.color=statusColor(r.status);
    fill.style.width=Math.min(100,r.pct)+'%';
    barLabel.textContent=fmt(r.pct,1)+'% · required '+r.req+'%';
    reqLine.style.left=Math.min(100,r.req)+'%';
    tbody.replaceChildren();
    r.details.forEach(d=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);font-weight:600;',d[0]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:700;',d[1]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',d[2]));
      tbody.appendChild(tr);
    });
    sbody.replaceChildren();
    r.subjectRows.forEach(s=>{
      const tr=document.createElement('tr');
      [s.name,s.att,String(s.tot),fmt(s.pct,1)+'%',s.need===Infinity?'—':String(s.need),s.bunk===Infinity?'∞':String(s.bunk)].forEach((v,i)=>tr.appendChild(el('td',`padding:7px;border-bottom:1px solid rgba(255,255,255,0.06);${i===0?'color:var(--text,#f3f4f6);font-weight:600;':i===3?'color:#7dd3fc;font-weight:700;':'color:var(--text-muted,#9aa4b2);'}`,v)));
      const st=el('td','padding:7px;border-bottom:1px solid rgba(255,255,255,0.06);font-weight:700;color:'+statusColor(s.status)+';',s.status);
      tr.appendChild(st);sbody.appendChild(tr);
    });
    tips.replaceChildren();
    [
      r.need?`Attend the next ${r.need} class${r.need===1?'':'es'} to reach ${r.req}% from today.`:'You are already at or above the required cutoff.',
      r.bunk===Infinity?`At ${r.req}% required, there is no automatic limit from this calculation.`:`You can miss up to ${r.bunk} more class${r.bunk===1?'':'es'} and still stay at ${r.req}%.`,
      `Attending all ${r.n} projected classes would bring you to ${fmt(r.projAttend,1)}%; missing them would drop you to ${fmt(r.projBunk,1)}%.`,
      `Overall across ${r.subjectRows.length} tracked subject${r.subjectRows.length===1?'':'s'}: ${fmt(r.overall,1)}%.`,
      'Fix attendance early in the semester — the fewer classes held so far, the easier it is to recover.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='14%';progTxt.textContent='14%';
    const a=Math.max(0,Number(attended.value)||0);
    const t=Math.max(0,Number(total.value)||0);
    const req=Math.min(100,Math.max(0,Number(required.value)||0));
    const targetPct=Math.min(100,Math.max(0,Number(target.value)||0));
    const n=Math.max(0,Number(nextN.value)||0);
    const pct=t>0?a/t*100:0;
    progFill.style.width='52%';progTxt.textContent='52%';await new Promise(r=>setTimeout(r,0));
    const need=needed(a,t,req),bunk=canBunk(a,t,req);
    const projAttend=t+n>0?(a+n)/(t+n)*100:pct;
    const projBunk=t+n>0?a/(t+n)*100:pct;
    const targetNeed=needed(a,t,targetPct);
    const subjectRows=subjects.map(s=>{
      const sa=Math.max(0,Number(s.attI.value)||0),st=Math.max(0,Number(s.totI.value)||0);
      const sp=st>0?sa/st*100:0;
      return {name:s.nameI.value.trim()||'Untitled',att:sa,tot:st,pct:sp,need:needed(sa,st,req),bunk:canBunk(sa,st,req),status:status(sp,req)};
    });
    const sumA=subjectRows.reduce((x,s)=>x+s.att,0),sumT=subjectRows.reduce((x,s)=>x+s.tot,0);
    const overall=sumT>0?sumA/sumT*100:0;
    const details=[
      ['Classes attended',String(a),'Confirmed present'],
      ['Total classes held',String(t),'Attended plus missed'],
      ['Current attendance',fmt(pct,1)+'%',t>0?'Attended ÷ total':'Enter total classes'],
      ['Required cutoff',req+'%','Institution minimum'],
      ['Classes needed to reach cutoff',need===Infinity?'—':String(need),'Attend in a row from now'],
      ['Classes you can still miss',bunk===Infinity?'Unlimited':String(bunk),'While staying at or above cutoff'],
      [`Classes needed for ${targetPct}% target`,targetNeed===Infinity?'—':String(targetNeed),'Optional personal goal'],
      [`After attending ${n} classes`,fmt(projAttend,1)+'%','Projection'],
      [`After missing ${n} classes`,fmt(projBunk,1)+'%','Projection']
    ];
    progFill.style.width='100%';progTxt.textContent='100%';
    render({pct,need,bunk,status:status(pct,req),req,n,projAttend,projBunk,details,subjectRows,overall});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{attended.value='42';total.value='56';required.value='75';target.value='80';nextN.value='6';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Attendance Report',`Current: ${fmt(last.pct,1)}% (${last.req}% required)`,`Status: ${last.status}`,`Classes still needed: ${last.need===Infinity?'—':last.need}`,`Classes you can miss: ${last.bunk===Infinity?'Unlimited':last.bunk}`,`After attending ${last.n}: ${fmt(last.projAttend,1)}%`,`After missing ${last.n}: ${fmt(last.projBunk,1)}%`,'','Subjects:'];
    last.subjectRows.forEach(s=>lines.push(`${s.name}: ${fmt(s.pct,1)}% (${s.att}/${s.tot}) — ${s.status}`));
    lines.push('','Planning estimate only. Confirm your institution’s exact attendance rule.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Attendance Report';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Attendance Report';},1200);}
  });

  calculate().catch(()=>{});
}
