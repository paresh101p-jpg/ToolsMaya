/*
 * Chess ELO Rating Calculator (Win/Loss/Draw)
 * 100% client-side. No uploads, no sign-up, no ads.
 * Calculates expected score, rating change, and new ELO rating.
 */

const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
function toNum(v,f){const n=Number(v);return Number.isFinite(n)?n:f;}
function fmt(n,d){if(!Number.isFinite(n))return '0'; return (Math.round(n*Math.pow(10,d||2))/Math.pow(10,d||2)).toFixed(d==null?2:d).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1');}
function makeField(label,id,value,opts){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const input=document.createElement('input');input.style.cssText=inputStyle;input.id=id;input.type=opts&&opts.type?opts.type:'number';input.min=opts&&opts.min!=null?String(opts.min):'0';if(opts&&opts.max!=null)input.max=String(opts.max);if(opts&&opts.step!=null)input.step=String(opts.step);input.value=String(value);wrap.appendChild(lab);wrap.appendChild(input);return {wrap,input};}
function makeSelect(label,id,options,selected){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const opt=document.createElement('option');opt.value=o.value;opt.textContent=o.label;if(o.value===selected)opt.selected=true;sel.appendChild(opt);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function smallNote(text){const p=document.createElement('div');p.style.cssText='font-size:0.78rem;color:var(--muted);margin-top:8px;line-height:1.5;';p.textContent=text;return p;}

function expectedScore(rA,rB){ return 1/(1+Math.pow(10,(rB-rA)/400)); }

export function mount(container){
  container.textContent='';
  const root=document.createElement('div');

  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Chess ELO Rating Calculator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Calculate your new chess ELO rating after one game or a series of games. Enter your rating, opponent rating(s), result, and K-factor to see expected score, rating change, and new rating. 100% private, runs in your browser.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Your Rating & K-Factor'));
  const sg=makeGrid('200px');
  const myRatingF=makeField('Your current rating','elo-my',1500,{min:100,max:4000,step:1});
  const kF=makeSelect('K-factor','elo-k',[
    {value:'40',label:'40 (new player / provisional)'},
    {value:'20',label:'20 (standard)'},
    {value:'10',label:'10 (established / high rating)'},
    {value:'custom',label:'Custom K-factor'}
  ],'20');
  const kCustomF=makeField('Custom K-factor (if selected)','elo-kc',20,{min:1,max:100,step:1});
  sg.appendChild(myRatingF.wrap); sg.appendChild(kF.wrap); sg.appendChild(kCustomF.wrap); settings.appendChild(sg);
  settings.appendChild(smallNote('K-factor controls how much one game changes your rating. Common values: 40 for new players, 20 for most players, 10 for high-rated players.'));
  root.appendChild(settings);

  const gamesCard=document.createElement('div'); gamesCard.style.cssText=cardStyle; gamesCard.appendChild(sectionTitle('Games (Opponent & Result)'));
  const gamesWrap=document.createElement('div'); gamesCard.appendChild(gamesWrap);
  const addRowBtn=document.createElement('button'); addRowBtn.type='button'; addRowBtn.style.cssText=btnSecondary; addRowBtn.textContent='+ Add Game';
  const addRowWrap=document.createElement('div'); addRowWrap.style.cssText='margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;'; addRowWrap.appendChild(addRowBtn); gamesCard.appendChild(addRowWrap);
  gamesCard.appendChild(smallNote('Add multiple games to calculate a rating change for a tournament/series.'));
  root.appendChild(gamesCard);

  function makeGameRow(opp, result){
    const row=document.createElement('div');
    row.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;align-items:end;padding:10px 0;border-bottom:1px solid var(--border);';
    const oppF=makeField('Opponent rating','',opp,{min:100,max:4000,step:1});
    const resF=makeSelect('Result','',[
      {value:'1',label:'Win (1.0)'},
      {value:'0.5',label:'Draw (0.5)'},
      {value:'0',label:'Loss (0.0)'}
    ], result);
    const del=document.createElement('button'); del.type='button'; del.style.cssText=btnSecondary+'padding:10px 12px;'; del.textContent='Remove';
    const delWrap=document.createElement('div'); const delLab=document.createElement('label'); delLab.style.cssText=labelStyle; delLab.textContent='Action'; delWrap.appendChild(delLab); delWrap.appendChild(del);
    row.appendChild(oppF.wrap); row.appendChild(resF.wrap); row.appendChild(delWrap);
    del.addEventListener('click', function(){ if(gamesWrap.children.length<=1) return; row.remove(); calculateAndRender(); });
    oppF.input.addEventListener('input', calculateAndRender);
    resF.select.addEventListener('change', calculateAndRender);
    gamesWrap.appendChild(row);
    return {oppF,resF,row};
  }
  makeGameRow(1400,'1');

  addRowBtn.addEventListener('click', function(){ makeGameRow(1500,'0.5'); calculateAndRender(); });

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Calculate & Export'));
  const btnRow=document.createElement('div'); btnRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Rating';
  const copyBtn=document.createElement('button'); copyBtn.type='button'; copyBtn.style.cssText=btnSecondary; copyBtn.textContent='Copy Summary';
  const dlBtn=document.createElement('button'); dlBtn.type='button'; dlBtn.style.cssText=btnSecondary; dlBtn.textContent='Download Report (.txt)';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  btnRow.appendChild(calcBtn); btnRow.appendChild(copyBtn); btnRow.appendChild(dlBtn); btnRow.appendChild(resetBtn); actionCard.appendChild(btnRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const actionMsg=document.createElement('div'); actionMsg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(actionMsg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Result'));
  const totalBox=document.createElement('div'); totalBox.style.cssText='display:flex;flex-wrap:wrap;gap:12px;align-items:stretch;margin-bottom:12px;';
  const main=document.createElement('div'); main.style.cssText='flex:1;min-width:180px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);';
  const mainLab=document.createElement('div'); mainLab.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:4px;'; mainLab.textContent='New Rating';
  const mainVal=document.createElement('div'); mainVal.style.cssText='font-size:2rem;font-weight:800;color:var(--text);line-height:1.1;'; mainVal.textContent='1500';
  const mainSub=document.createElement('div'); mainSub.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:6px;'; mainSub.textContent='Change: 0';
  main.appendChild(mainLab); main.appendChild(mainVal); main.appendChild(mainSub);
  const mini=document.createElement('div'); mini.style.cssText='flex:2;min-width:220px;display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;';
  function miniStat(label){const box=document.createElement('div'); box.style.cssText='padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);min-width:0;'; const l=document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent=label; const v=document.createElement('div'); v.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);'; v.textContent='0'; box.appendChild(l); box.appendChild(v); return {box,v};}
  const expStat=miniStat('Expected Score'); const actStat=miniStat('Actual Score'); const gamesStat=miniStat('Games');
  mini.appendChild(expStat.box); mini.appendChild(actStat.box); mini.appendChild(gamesStat.box);
  totalBox.appendChild(main); totalBox.appendChild(mini); resultCard.appendChild(totalBox);
  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.85rem;min-width:420px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['#','Opponent','Result','Expected','Change'].forEach(function(h){const th=document.createElement('th'); th.style.cssText='text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-weight:700;'; th.textContent=h; hr.appendChild(th);});
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); resultCard.appendChild(tableWrap);
  resultCard.appendChild(smallNote('Formula: New Rating = Old Rating + K × (Actual Score − Expected Score). Expected score uses the standard ELO formula.'));
  root.appendChild(resultCard);

  function getK(){ const v=kF.select.value; if(v==='custom') return Math.max(1,toNum(kCustomF.input.value,20)); return toNum(v,20); }

  function compute(){
    const myR=Math.max(100,toNum(myRatingF.input.value,1500));
    const K=getK();
    const rows=[];
    let totalExpected=0, totalActual=0, totalChange=0;
    Array.from(gamesWrap.children).forEach(function(rowEl, idx){
      const inputs=rowEl.querySelectorAll('input,select');
      // order: opponent input, result select
      const opp=Math.max(100,toNum(inputs[0].value,1500));
      const actual=toNum(inputs[1].value,0);
      const exp=expectedScore(myR, opp);
      const change=K*(actual-exp);
      totalExpected+=exp; totalActual+=actual; totalChange+=change;
      rows.push({i:idx+1,opp,actual,exp,change});
    });
    const newR=myR+totalChange;
    return {myR,K,rows,totalExpected,totalActual,totalChange,newR};
  }

  function render(res){
    mainVal.textContent = fmt(res.newR,2);
    const ch=res.totalChange;
    mainSub.textContent = 'Change: ' + (ch>0?'+':'') + fmt(ch,2) + ' (from ' + fmt(res.myR,0) + ')';
    mainVal.style.color = ch>0?'#16a34a':(ch<0?'#dc2626':'var(--text)');
    expStat.v.textContent = fmt(res.totalExpected,2);
    actStat.v.textContent = fmt(res.totalActual,2);
    gamesStat.v.textContent = String(res.rows.length);
    tbody.textContent='';
    res.rows.forEach(function(r){
      const tr=document.createElement('tr');
      const vals=[String(r.i), fmt(r.opp,0), (r.actual===1?'Win (1)':r.actual===0.5?'Draw (0.5)':'Loss (0)'), fmt(r.exp,3), (r.change>0?'+':'')+fmt(r.change,2)];
      vals.forEach(function(val,i){
        const td=document.createElement('td'); td.style.cssText='padding:9px 8px;border-bottom:1px solid var(--border);color:'+(i===4?(r.change>0?'#16a34a':(r.change<0?'#dc2626':'var(--text)')):'var(--text)')+';'+(i===4?'font-weight:700;':''); td.textContent=val; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*18)+12; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },120);} },60); }
  function calculateAndRender(){ const res=compute(); render(res); return res; }

  function buildSummary(res){
    const lines=[];
    lines.push('Chess ELO Rating Calculator - ToolsMaya');
    lines.push('Current rating: '+fmt(res.myR,0)+' | K-factor: '+fmt(res.K,2));
    lines.push('----------------------------------------');
    res.rows.forEach(function(r){ lines.push('Game '+r.i+': Opponent '+fmt(r.opp,0)+' | Result '+r.actual+' | Expected '+fmt(r.exp,3)+' | Change '+(r.change>0?'+':'')+fmt(r.change,2)); });
    lines.push('----------------------------------------');
    lines.push('Expected score: '+fmt(res.totalExpected,2));
    lines.push('Actual score: '+fmt(res.totalActual,2));
    lines.push('Total change: '+(res.totalChange>0?'+':'')+fmt(res.totalChange,2));
    lines.push('New rating: '+fmt(res.newR,2));
    lines.push('');
    lines.push('Calculated on toolsmaya.com (100% client-side).');
    return lines.join('\n');
  }

  calcBtn.addEventListener('click', function(){ actionMsg.textContent=''; calcBtn.disabled=true; runProgress(function(){ calculateAndRender(); calcBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Rating calculated successfully (100%).'; }); });
  copyBtn.addEventListener('click', function(){ const res=calculateAndRender(); const text=buildSummary(res); if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied to clipboard.'; }, function(){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.'; }); } else { const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied to clipboard.';} catch(e){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.';} document.body.removeChild(ta);} });
  dlBtn.addEventListener('click', function(){ actionMsg.textContent=''; dlBtn.disabled=true; runProgress(function(){ const res=calculateAndRender(); const blob=new Blob([buildSummary(res)],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='chess-elo-rating-report.txt'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); dlBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Report downloaded (100%).'; }); });
  resetBtn.addEventListener('click', function(){ myRatingF.input.value='1500'; kF.select.value='20'; kCustomF.input.value='20'; gamesWrap.textContent=''; makeGameRow(1400,'1'); progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; actionMsg.style.color='var(--muted)'; actionMsg.textContent='Reset done.'; calculateAndRender(); });

  [myRatingF.input,kF.select,kCustomF.input].forEach(function(el){ el.addEventListener('input', calculateAndRender); el.addEventListener('change', calculateAndRender); });

  calculateAndRender();
  container.appendChild(root);
}
