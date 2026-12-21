export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1200px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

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
  function grid(cols='repeat(auto-fit,minmax(180px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}
  function fmt(n,d=0){return String(Math.round(n*10**d)/10**d);}

  const STATUSES=[['applied','Applied'],['screening','Screening'],['interview','Interview'],['offer','Offer'],['rejected','Rejected']];
  const statusColor=s=>({applied:'#a5b4fc',screening:'#7dd3fc',interview:'#fbbf24',offer:'#86efac',rejected:'#f87171'}[s]||'#a5b4fc');
  function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function iso(offset){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+offset);return ymd(d);}
  function parseDate(v){if(!v)return null;const d=new Date(v+'T00:00:00');return Number.isNaN(d.getTime())?null:d;}
  function daysBetween(a,b){if(!a||!b)return null;return Math.round((b-a)/86400000);}

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Job Application Tracker & Interview Timeline'));
  header.appendChild(el('p',hint,'Keep every application in one place without a spreadsheet or a sign-up. Track stages, see how long a role has been silent, get a follow-up due date and interview countdown, and watch your pipeline move from applied to offer. All data stays in this browser tab.'));

  const setup=el('div',card+'display:grid;gap:10px;');
  const followDays=inp('number','7',{min:'0',max:'60',step:'1'});
  const today=el('div','font-size:0.8rem;color:var(--text-muted,#9aa4b2);','Today: —');
  const sg=grid('minmax(180px,1fr) 1fr');
  sg.appendChild(field('Follow up after (days)',followDays));
  const todayBox=el('div','display:grid;align-content:end;');todayBox.appendChild(today);sg.appendChild(todayBox);
  setup.appendChild(sg);

  const addCard=el('div',card+'display:grid;gap:10px;');
  addCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Add an Application'));
  const company=inp('text','',{placeholder:'Company'});
  const role=inp('text','',{placeholder:'Role'});
  const applied=inp('date',iso(0));
  const status=sel(STATUSES,'applied');
  const interview=inp('date','');
  const g=grid();
  g.appendChild(field('Company',company));
  g.appendChild(field('Role',role));
  g.appendChild(field('Applied on',applied));
  g.appendChild(field('Status',status));
  g.appendChild(field('Interview date (optional)',interview));
  addCard.appendChild(g);
  const addBtn=el('button',btnPri,'Add Application');addBtn.type='button';
  addCard.appendChild(addBtn);

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const copyBtn=el('button',btn,'Copy Report');copyBtn.type='button';
  const clearBtn=el('button',btn,'Clear All');clearBtn.type='button';
  actions.appendChild(copyBtn);actions.appendChild(clearBtn);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const totalStat=stat('Applications','#f3f4f6','2rem');
  const activeStat=stat('Active','#a5b4fc','1.7rem');
  const interviewStat=stat('Interviews','#fbbf24','1.7rem');
  const offerStat=stat('Offers','#86efac','1.7rem');
  hero.appendChild(totalStat.box);hero.appendChild(activeStat.box);hero.appendChild(interviewStat.box);hero.appendChild(offerStat.box);

  const barCard=el('div','display:grid;gap:6px;');
  const barTop=el('div','display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted,#9aa4b2);');
  barTop.appendChild(el('span','','Moved beyond Applied'));
  const barLabel=el('span','','0%');barTop.appendChild(barLabel);
  const track=el('div','height:12px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const fill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#a5b4fc,#22c55e);transition:width .15s;');
  track.appendChild(fill);barCard.appendChild(barTop);barCard.appendChild(track);

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.83rem;min-width:980px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Company','left'],['Role','left'],['Applied','left'],['Days ago','right'],['Status','left'],['Follow-up','left'],['Interview','left'],['Countdown','right'],['','right']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.76rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Pipeline Notes'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Dates and counts are planning estimates. This tracker lives only in the current tab — refresh the page to start fresh. Nothing you enter is uploaded or stored on a server.');
  resultCard.appendChild(hero);resultCard.appendChild(barCard);resultCard.appendChild(tableWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(setup);wrap.appendChild(addCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const apps=[];
  let last=null;
  function addApp(companyName,roleName,appliedDate,st,intDate){
    const obj={company:companyName,role:roleName,applied:appliedDate,status:st,interview:intDate};
    apps.push(obj);render();
  }
  addApp('Northstar Labs','Product Analyst',iso(-12),'applied','');
  addApp('Brightpath','Growth Manager',iso(-5),'interview',iso(3));
  addApp('Cedar Systems','Data Lead',iso(-2),'offer','');

  addBtn.addEventListener('click',()=>{
    const c=company.value.trim()||'Untitled company';
    const r=role.value.trim()||'Untitled role';
    addApp(c,r,applied.value||iso(0),status.value,interview.value);
    company.value='';role.value='';interview.value='';
  });
  clearBtn.addEventListener('click',()=>{apps.length=0;render();});

  function render(){
    const todayDate=new Date();todayDate.setHours(0,0,0,0);
    const n=Math.max(0,Number(followDays.value)||0);
    today.textContent='Today: '+ymd(todayDate);
    const rows=apps.map(a=>{
      const appliedDate=parseDate(a.applied);
      const due=appliedDate?new Date(appliedDate.getTime()+n*86400000):null;
      const intDate=parseDate(a.interview);
      return {app:a,ago:daysBetween(appliedDate,todayDate),due,dueIn:daysBetween(todayDate,due),intDate,intIn:daysBetween(todayDate,intDate)};
    });
    const total=apps.length;
    const active=apps.filter(a=>a.status!=='offer'&&a.status!=='rejected').length;
    const interviews=apps.filter(a=>a.status==='interview'||a.interview).length;
    const offers=apps.filter(a=>a.status==='offer').length;
    const beyond=apps.filter(a=>a.status!=='applied').length;
    const pct=total?beyond/total*100:0;
    totalStat.v.textContent=String(total);
    activeStat.v.textContent=String(active);
    interviewStat.v.textContent=String(interviews);
    offerStat.v.textContent=String(offers);
    fill.style.width=pct+'%';
    barLabel.textContent=fmt(pct)+'%';
    tbody.replaceChildren();
    rows.forEach((r,i)=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:700;',r.app.company));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',r.app.role));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',r.app.applied));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#7dd3fc;',r.ago===null?'—':String(r.ago)));
      const sc=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);');
      const ss=sel(STATUSES,r.app.status);ss.style.cssText=input+';padding:5px 7px;font-size:0.78rem;color:'+statusColor(r.app.status)+';';
      ss.addEventListener('change',()=>{r.app.status=ss.value;render();});
      sc.appendChild(ss);tr.appendChild(sc);
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:'+(r.dueIn!==null&&r.dueIn<=0?'#fb923c':'var(--text-muted,#9aa4b2)')+';',r.due?`${ymd(r.due)}${r.dueIn!==null?` (${r.dueIn>=0?'in '+r.dueIn+'d':Math.abs(r.dueIn)+'d late'})`:''}`:'—'));
      const ic=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);');
      const id=inp('date',r.app.interview||'');id.style.cssText=input+';padding:5px 7px;font-size:0.78rem;';
      id.addEventListener('change',()=>{r.app.interview=id.value;render();});
      ic.appendChild(id);tr.appendChild(ic);
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;font-weight:800;color:'+(r.intIn!==null&&r.intIn>=0?'#fbbf24':'var(--text-muted,#9aa4b2)')+';',r.intIn===null?'—':r.intIn>=0?`${r.intIn} days`:'passed'));
      const rm=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;');
      const rb=el('button',btn+';padding:6px 9px;font-size:0.78rem;','Remove');rb.type='button';
      rb.addEventListener('click',()=>{apps.splice(i,1);render();});
      rm.appendChild(rb);tr.appendChild(rm);
      tbody.appendChild(tr);
    });
    if(!apps.length){const tr=document.createElement('tr');const td=el('td','padding:18px;text-align:center;color:var(--text-muted,#9aa4b2);','No applications yet. Add one above to start your pipeline.');td.colSpan=9;tr.appendChild(td);tbody.appendChild(tr);}
    const overdue=rows.filter(r=>r.app.status!=='offer'&&r.app.status!=='rejected'&&r.dueIn!==null&&r.dueIn<0).length;
    const upcoming=rows.filter(r=>r.intIn!==null&&r.intIn>=0).length;
    tips.replaceChildren();
    [
      total?`${total} application${total===1?'':'s'} tracked, ${active} still active, ${offers} offer${offers===1?'':'s'} received.`:'Add your first application to see the pipeline summary.',
      overdue?`${overdue} application${overdue===1?'':'s'} are past the follow-up date — send a polite check-in.`:'No active application is past its follow-up date.',
      upcoming?`${upcoming} upcoming interview${upcoming===1?'':'s'} on the calendar.`:'No upcoming interview date is set.',
      `Follow-ups are due ${n} day${n===1?'':'s'} after the applied date. Change the number above to adjust the whole list.`,
      'Update the status column as you progress so your percentages stay accurate.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
    last={rows,total,active,interviews,offers,pct,n};
  }
  followDays.addEventListener('input',render);
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Job Application Report',`Applications: ${last.total} | Active: ${last.active} | Interviews: ${last.interviews} | Offers: ${last.offers}`,`Moved beyond Applied: ${fmt(last.pct)}%`,'',`Company | Role | Applied | Days ago | Status | Follow-up (${last.n}d) | Interview | Countdown`];
    last.rows.forEach(r=>lines.push([r.app.company,r.app.role,r.app.applied,r.ago===null?'—':String(r.ago),r.app.status,r.due?ymd(r.due):'—',r.app.interview||'—',r.intIn===null?'—':r.intIn>=0?r.intIn+'d':'passed'].join(' | ')));
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Report';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Report';},1200);}
  });

  render();
}
