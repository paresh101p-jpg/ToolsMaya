/*
 * Group Gift Contribution Split Calculator
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
function toNum(v,f){const n=Number(v);return Number.isFinite(n)?n:f;}
function fmtMoney(n,sym){if(!Number.isFinite(n))return sym+'0.00';const sign=n<0?'-':'';const v=Math.abs(n);return sign+sym+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function makeField(label,id,value,opts){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=opts&&opts.type?opts.type:'number';if(opts&&opts.min!=null)input.min=String(opts.min);if(opts&&opts.step!=null)input.step=String(opts.step);input.value=String(value);if(opts&&opts.placeholder)input.placeholder=opts.placeholder;wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function makeSelect(label,id,options,selected){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const opt=document.createElement('option');opt.value=o.value;opt.textContent=o.label;if(o.value===selected)opt.selected=true;sel.appendChild(opt);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function smallNote(text){const p=document.createElement('div');p.style.cssText='font-size:0.78rem;color:var(--muted);margin-top:8px;line-height:1.5;';p.textContent=text;return p;}
const CURRENCIES=[{code:'USD',sym:'$'},{code:'EUR',sym:'€'},{code:'GBP',sym:'£'},{code:'INR',sym:'₹'},{code:'CAD',sym:'C$'},{code:'AUD',sym:'A$'},{code:'JPY',sym:'¥'},{code:'AED',sym:'AED '},{code:'SGD',sym:'S$'},{code:'SAR',sym:'SAR '}];
export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Group Gift Contribution Split Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Split a group gift fairly. Enter the gift cost, add participants, and see how much each person should pay. You can also record what each person already paid to see who owes what. 100% client-side.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Gift Details'));
  const sg=makeGrid('200px');
  const giftName=makeField('Gift / occasion name','gg-name','Birthday gift',{type:'text'});
  giftName.input.type='text'; giftName.input.min=''; giftName.input.step='';
  const totalF=makeField('Total gift cost','gg-total',120,{min:0,step:0.01});
  const curF=makeSelect('Currency','gg-cur',CURRENCIES.map(function(c){return {value:c.code,label:c.code+' ('+c.sym.trim()+')'};}),'USD');
  const extraF=makeField('Extra costs (card, wrapping, delivery)','gg-extra',10,{min:0,step:0.01});
  sg.appendChild(giftName.wrap); sg.appendChild(totalF.wrap); sg.appendChild(curF.wrap); sg.appendChild(extraF.wrap);
  settings.appendChild(sg); root.appendChild(settings);

  const peopleCard=document.createElement('div'); peopleCard.style.cssText=cardStyle; peopleCard.appendChild(sectionTitle('Participants'));
  const peopleWrap=document.createElement('div'); peopleCard.appendChild(peopleWrap);
  const addBtn=document.createElement('button'); addBtn.type='button'; addBtn.style.cssText=btnSecondary; addBtn.textContent='+ Add Person';
  const addWrap=document.createElement('div'); addWrap.style.cssText='margin-top:10px;'; addWrap.appendChild(addBtn); peopleCard.appendChild(addWrap);
  peopleCard.appendChild(smallNote('Set “Paid already” if someone already paid part of the gift. The balance shows who still owes money.'));
  root.appendChild(peopleCard);

  function makePersonRow(name, paid){
    const row=document.createElement('div'); row.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;align-items:end;padding:10px 0;border-bottom:1px solid var(--border);';
    const nameF=makeField('Name','',name,{type:'text'}); nameF.input.type='text'; nameF.input.placeholder='Name';
    const paidF=makeField('Paid already','',paid,{min:0,step:0.01}); paidF.input.placeholder='0';
    const delWrap=document.createElement('div'); const delLab=document.createElement('label'); delLab.style.cssText=labelStyle; delLab.textContent='Action'; const del=document.createElement('button'); del.type='button'; del.style.cssText=btnSecondary; del.textContent='Remove'; delWrap.appendChild(delLab); delWrap.appendChild(del);
    row.appendChild(nameF.wrap); row.appendChild(paidF.wrap); row.appendChild(delWrap);
    del.addEventListener('click', function(){ if(peopleWrap.children.length<=1) return; row.remove(); calculateAndRender(); });
    nameF.input.addEventListener('input', calculateAndRender); paidF.input.addEventListener('input', calculateAndRender);
    peopleWrap.appendChild(row);
  }
  ['Aisha','Rahul','Maya'].forEach(function(n){ makePersonRow(n,0); });
  addBtn.addEventListener('click', function(){ makePersonRow('Person '+(peopleWrap.children.length+1),0); calculateAndRender(); });

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const btnRow=document.createElement('div'); btnRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Split';
  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.style.cssText=btnSecondary; copyBtn.textContent='Copy Summary';
  const dlBtn=document.createElement('button'); dlBtn.type='button'; dlBtn.style.cssText=btnSecondary; dlBtn.textContent='Download Report (.txt)';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  btnRow.appendChild(calcBtn); btnRow.appendChild(copyBtn); btnRow.appendChild(dlBtn); btnRow.appendChild(resetBtn); actionCard.appendChild(btnRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;'; const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%'; const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;'; const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;'; progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const actionMsg=document.createElement('div'); actionMsg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(actionMsg); root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Split Result'));
  const main=document.createElement('div'); main.style.cssText='padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);margin-bottom:12px;';
  const mainLab=document.createElement('div'); mainLab.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:4px;'; mainLab.textContent='Each person should pay';
  const mainVal=document.createElement('div'); mainVal.style.cssText='font-size:2rem;font-weight:800;color:var(--text);line-height:1.1;'; mainVal.textContent='$0.00';
  const mainSub=document.createElement('div'); mainSub.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:6px;'; mainSub.textContent='Total: $0.00';
  main.appendChild(mainLab); main.appendChild(mainVal); main.appendChild(mainSub); resultCard.appendChild(main);
  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;'; const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.85rem;min-width:420px;'; const thead=document.createElement('thead'); const hr=document.createElement('tr'); ['Name','Should pay','Paid already','Balance'].forEach(function(h){ const th=document.createElement('th'); th.style.cssText='text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-weight:700;'; th.textContent=h; hr.appendChild(th); }); thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); resultCard.appendChild(tableWrap); root.appendChild(resultCard);
  function getCur(){ return CURRENCIES.find(function(c){return c.code===curF.select.value;}) || CURRENCIES[0]; }
  function compute(){
    const cur=getCur(); const sym=cur.sym; const total=Math.max(0,toNum(totalF.input.value,0)); const extra=Math.max(0,toNum(extraF.input.value,0));
    const grand=total+extra;
    const rows=[]; Array.from(peopleWrap.children).forEach(function(rowEl){ const inputs=rowEl.querySelectorAll('input'); const name=(inputs[0].value||'').trim()||'Person'; const paid=Math.max(0,toNum(inputs[1].value,0)); rows.push({name,paid}); });
    const n=rows.length||1; const share=grand/n;
    rows.forEach(function(r){ r.share=share; r.balance = r.paid - share; });
    return {cur,sym,total,extra,grand,rows,share,n,gift:(giftName.input.value||'Gift').trim()||'Gift'};
  }
  function render(res){
    mainVal.textContent=fmtMoney(res.share,res.sym);
    mainSub.textContent='Gift: '+res.gift+' | Total: '+fmtMoney(res.grand,res.sym)+' ('+fmtMoney(res.total,res.sym)+' + '+fmtMoney(res.extra,res.sym)+' extra) | People: '+res.n;
    tbody.textContent='';
    res.rows.forEach(function(r){
      const tr=document.createElement('tr');
      const balText = r.balance>0 ? ('Gets back '+fmtMoney(r.balance,res.sym)) : (r.balance<0 ? ('Owes '+fmtMoney(Math.abs(r.balance),res.sym)) : 'Settled');
      [r.name, fmtMoney(r.share,res.sym), fmtMoney(r.paid,res.sym), balText].forEach(function(val,i){
        const td=document.createElement('td'); td.style.cssText='padding:9px 8px;border-bottom:1px solid var(--border);color:'+(i===3?(r.balance>0?'#16a34a':(r.balance<0?'#dc2626':'var(--muted)')):'var(--text)')+';'+(i===3?'font-weight:700;':''); td.textContent=val; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }
  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*18)+12; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },120);} },60); }
  function calculateAndRender(){ const res=compute(); render(res); return res; }
  function buildSummary(res){
    const lines=[]; lines.push('Group Gift Contribution Split Calculator - ToolsMaya');
    lines.push('Gift: '+res.gift); lines.push('Total: '+fmtMoney(res.grand,res.sym)+' (gift '+fmtMoney(res.total,res.sym)+' + extra '+fmtMoney(res.extra,res.sym)+')');
    lines.push('People: '+res.n+' | Each pays: '+fmtMoney(res.share,res.sym));
    lines.push('----------------------------------------');
    res.rows.forEach(function(r){ const bal=r.balance>0?('gets back '+fmtMoney(r.balance,res.sym)):(r.balance<0?('owes '+fmtMoney(Math.abs(r.balance),res.sym)):'settled'); lines.push(r.name+': should pay '+fmtMoney(r.share,res.sym)+', paid '+fmtMoney(r.paid,res.sym)+', '+bal); });
    lines.push(''); lines.push('Calculated on toolsmaya.com (100% client-side).'); return lines.join('\n');
  }
  calcBtn.addEventListener('click', function(){ actionMsg.textContent=''; calcBtn.disabled=true; runProgress(function(){ calculateAndRender(); calcBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Split calculated successfully (100%).'; }); });
  copyBtn.addEventListener('click', function(){ const res=calculateAndRender(); const text=buildSummary(res); if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied.'; }, function(){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.'; }); } else { const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied.';} catch(e){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.';} document.body.removeChild(ta);} });
  dlBtn.addEventListener('click', function(){ actionMsg.textContent=''; dlBtn.disabled=true; runProgress(function(){ const res=calculateAndRender(); const blob=new Blob([buildSummary(res)],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='group-gift-split-report.txt'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); dlBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Report downloaded (100%).'; }); });
  resetBtn.addEventListener('click', function(){ giftName.input.value='Birthday gift'; totalF.input.value='120'; extraF.input.value='10'; curF.select.value='USD'; peopleWrap.textContent=''; ['Aisha','Rahul','Maya'].forEach(function(n){ makePersonRow(n,0); }); progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; actionMsg.style.color='var(--muted)'; actionMsg.textContent='Reset done.'; calculateAndRender(); });
  [giftName.input,totalF.input,extraF.input,curF.select].forEach(function(el){ el.addEventListener('input', calculateAndRender); el.addEventListener('change', calculateAndRender); });
  calculateAndRender();
  container.appendChild(root);
}
