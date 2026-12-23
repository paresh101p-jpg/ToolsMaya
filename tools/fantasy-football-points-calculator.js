/*
 * Fantasy Football Points Calculator (Goals, Assists, Clean Sheets)
 * 100% client-side. No uploads, no sign-up, no ads.
 * Calculates fantasy football points for a player match performance.
 * Defaults follow common fantasy scoring (editable).
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';

function toNum(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }
function fmt(n) { if (!Number.isFinite(n)) return '0'; const r = Math.round(n * 100) / 100; return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/\.?0+$/, ''); }

const DEFAULTS = {
  GK:  { min1:1, min60:2, goal:6, assist:3, cleanSheet:4, goalConcededPer2:-1, savePer3:1, penSave:5, penMiss:-2, yellow:-1, red:-3, ownGoal:-2 },
  DEF: { min1:1, min60:2, goal:6, assist:3, cleanSheet:4, goalConcededPer2:-1, savePer3:0, penSave:5, penMiss:-2, yellow:-1, red:-3, ownGoal:-2 },
  MID: { min1:1, min60:2, goal:5, assist:3, cleanSheet:1, goalConcededPer2:0,  savePer3:0, penSave:5, penMiss:-2, yellow:-1, red:-3, ownGoal:-2 },
  FWD: { min1:1, min60:2, goal:4, assist:3, cleanSheet:0, goalConcededPer2:0,  savePer3:0, penSave:5, penMiss:-2, yellow:-1, red:-3, ownGoal:-2 }
};

function makeField(label, id, value, opts) {
  const wrap = document.createElement('div');
  const lab = document.createElement('label');
  lab.style.cssText = labelStyle;
  lab.setAttribute('for', id);
  lab.textContent = label;
  const input = document.createElement('input');
  input.style.cssText = inputStyle;
  input.id = id;
  input.type = opts && opts.type ? opts.type : 'number';
  input.min = opts && opts.min != null ? String(opts.min) : '0';
  if (opts && opts.max != null) input.max = String(opts.max);
  if (opts && opts.step != null) input.step = String(opts.step);
  input.value = String(value);
  input.inputMode = opts && opts.inputMode ? opts.inputMode : 'decimal';
  wrap.appendChild(lab); wrap.appendChild(input);
  return { wrap, input };
}
function makeSelect(label, id, options, selected) {
  const wrap = document.createElement('div');
  const lab = document.createElement('label');
  lab.style.cssText = labelStyle;
  lab.setAttribute('for', id);
  lab.textContent = label;
  const sel = document.createElement('select');
  sel.style.cssText = inputStyle;
  sel.id = id;
  options.forEach(function (o) { const opt = document.createElement('option'); opt.value=o.value; opt.textContent=o.label; if(o.value===selected) opt.selected=true; sel.appendChild(opt); });
  wrap.appendChild(lab); wrap.appendChild(sel);
  return { wrap, select: sel };
}
function makeGrid(minPx) {
  const g = document.createElement('div');
  g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(' + minPx + ',1fr));gap:12px;';
  return g;
}
function sectionTitle(text) { const t=document.createElement('div'); t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;'; t.textContent=text; return t; }
function smallNote(text) { const p=document.createElement('div'); p.style.cssText='font-size:0.78rem;color:var(--muted);margin-top:8px;line-height:1.5;'; p.textContent=text; return p; }

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  const title = document.createElement('div');
  title.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  title.textContent = 'Fantasy Football Points Calculator';
  const desc = document.createElement('div');
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);line-height:1.6;';
  desc.textContent = 'Calculate fantasy football points for a player based on match performance: minutes, goals, assists, clean sheets, saves, cards, and more. Pick a position (GK/DEF/MID/FWD), edit the scoring rules if needed, and get an instant breakdown. 100% private, runs in your browser.';
  intro.appendChild(title); intro.appendChild(desc); root.appendChild(intro);

  const settings = document.createElement('div');
  settings.style.cssText = cardStyle;
  settings.appendChild(sectionTitle('Position & Scoring Rules'));
  const posRow = makeGrid('220px');
  const posF = makeSelect('Player position', 'ff-pos', [
    { value:'GK', label:'Goalkeeper (GK)' },
    { value:'DEF', label:'Defender (DEF)' },
    { value:'MID', label:'Midfielder (MID)' },
    { value:'FWD', label:'Forward (FWD)' }
  ], 'MID');
  posRow.appendChild(posF.wrap);
  settings.appendChild(posRow);
  settings.appendChild(smallNote('Defaults follow common fantasy football scoring. You can edit any value below to match your league.'));
  root.appendChild(settings);

  const pointsCard = document.createElement('div');
  pointsCard.style.cssText = cardStyle;
  pointsCard.appendChild(sectionTitle('Point Values (Editable)'));
  const pg = makeGrid('180px');
  const pointInputs = {};
  const defs = [
    ['min1','Played 1–59 min'],['min60','Played 60+ min'],['goal','Goal scored'],['assist','Assist'],
    ['cleanSheet','Clean sheet'],['goalConcededPer2','Goals conceded (per 2, usually negative)'],
    ['savePer3','Saves (per 3, GK)'],['penSave','Penalty save'],['penMiss','Penalty miss'],
    ['yellow','Yellow card'],['red','Red card'],['ownGoal','Own goal']
  ];
  defs.forEach(function(d){ const f=makeField(d[1],'ff-pt-'+d[0],0,{step:1}); pointInputs[d[0]]=f.input; pg.appendChild(f.wrap); });
  pointsCard.appendChild(pg);
  root.appendChild(pointsCard);

  function applyDefaults(pos){ const d=DEFAULTS[pos]||DEFAULTS.MID; Object.keys(pointInputs).forEach(function(k){ if(d[k]!==undefined) pointInputs[k].value=String(d[k]); }); }
  applyDefaults('MID');
  posF.select.addEventListener('change', function(){ applyDefaults(posF.select.value); calculateAndRender(); });

  const perf = document.createElement('div');
  perf.style.cssText = cardStyle;
  perf.appendChild(sectionTitle('Match Performance'));
  const g1 = makeGrid('180px');
  const minutesF = makeField('Minutes played', 'ff-min', 90, {min:0,max:130,step:1});
  const goalsF = makeField('Goals scored', 'ff-goals', 0, {min:0,step:1});
  const assistsF = makeField('Assists', 'ff-assists', 0, {min:0,step:1});
  const cleanF = makeSelect('Clean sheet (team)', 'ff-cs', [{value:'no',label:'No'},{value:'yes',label:'Yes'}], 'no');
  const concededF = makeField('Goals conceded (team, while on pitch)', 'ff-gc', 0, {min:0,step:1});
  const savesF = makeField('Saves (GK)', 'ff-saves', 0, {min:0,step:1});
  g1.appendChild(minutesF.wrap); g1.appendChild(goalsF.wrap); g1.appendChild(assistsF.wrap);
  g1.appendChild(cleanF.wrap); g1.appendChild(concededF.wrap); g1.appendChild(savesF.wrap);
  perf.appendChild(g1);
  root.appendChild(perf);

  const perf2 = document.createElement('div');
  perf2.style.cssText = cardStyle;
  perf2.appendChild(sectionTitle('Cards, Penalties & Bonus'));
  const g2 = makeGrid('180px');
  const penSaveF = makeField('Penalty saves', 'ff-ps', 0, {min:0,step:1});
  const penMissF = makeField('Penalties missed', 'ff-pm', 0, {min:0,step:1});
  const yellowF = makeField('Yellow cards', 'ff-yel', 0, {min:0,max:2,step:1});
  const redF = makeField('Red cards', 'ff-red', 0, {min:0,max:1,step:1});
  const ogF = makeField('Own goals', 'ff-og', 0, {min:0,step:1});
  const bonusF = makeField('Bonus points (manual)', 'ff-bonus', 0, {min:0,max:10,step:1});
  g2.appendChild(penSaveF.wrap); g2.appendChild(penMissF.wrap); g2.appendChild(yellowF.wrap);
  g2.appendChild(redF.wrap); g2.appendChild(ogF.wrap); g2.appendChild(bonusF.wrap);
  perf2.appendChild(g2);
  root.appendChild(perf2);

  const actionCard = document.createElement('div');
  actionCard.style.cssText = cardStyle;
  actionCard.appendChild(sectionTitle('Calculate & Export'));
  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.style.cssText=btnPrimary; calcBtn.textContent='Calculate Points';
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.style.cssText=btnSecondary; copyBtn.textContent='Copy Summary';
  const dlBtn = document.createElement('button'); dlBtn.type='button'; dlBtn.style.cssText=btnSecondary; dlBtn.textContent='Download Report (.txt)';
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  btnRow.appendChild(calcBtn); btnRow.appendChild(copyBtn); btnRow.appendChild(dlBtn); btnRow.appendChild(resetBtn);
  actionCard.appendChild(btnRow);

  const progressWrap = document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel = document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack = document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar = document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const actionMsg = document.createElement('div'); actionMsg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(actionMsg);
  root.appendChild(actionCard);

  const resultCard = document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Points Breakdown'));
  const totalBox = document.createElement('div'); totalBox.style.cssText='display:flex;flex-wrap:wrap;gap:12px;align-items:stretch;margin-bottom:12px;';
  const totalMain = document.createElement('div'); totalMain.style.cssText='flex:1;min-width:180px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);';
  const totalLabel = document.createElement('div'); totalLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:4px;'; totalLabel.textContent='Total Fantasy Points';
  const totalValue = document.createElement('div'); totalValue.style.cssText='font-size:2rem;font-weight:800;color:var(--text);line-height:1.1;'; totalValue.textContent='0';
  const totalSub = document.createElement('div'); totalSub.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:6px;'; totalSub.textContent='Position: MID';
  totalMain.appendChild(totalLabel); totalMain.appendChild(totalValue); totalMain.appendChild(totalSub);
  const mini = document.createElement('div'); mini.style.cssText='flex:2;min-width:220px;display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;';
  function miniStat(label){ const box=document.createElement('div'); box.style.cssText='padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);min-width:0;'; const l=document.createElement('div'); l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:4px;'; l.textContent=label; const v=document.createElement('div'); v.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);'; v.textContent='0'; box.appendChild(l); box.appendChild(v); return {box,v}; }
  const attStat=miniStat('Attack'); const defStat=miniStat('Defence/Clean Sheet'); const miscStat=miniStat('Cards/Bonus');
  mini.appendChild(attStat.box); mini.appendChild(defStat.box); mini.appendChild(miscStat.box);
  totalBox.appendChild(totalMain); totalBox.appendChild(mini); resultCard.appendChild(totalBox);

  const tableWrap=document.createElement('div'); tableWrap.style.cssText='overflow-x:auto;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.85rem;min-width:420px;';
  const thead=document.createElement('thead'); const hr=document.createElement('tr');
  ['Category','Action','Points'].forEach(function(h){ const th=document.createElement('th'); th.style.cssText='text-align:left;padding:10px 8px;border-bottom:1px solid var(--border-outer);color:var(--muted);font-weight:700;'; th.textContent=h; hr.appendChild(th); });
  thead.appendChild(hr); table.appendChild(thead); const tbody=document.createElement('tbody'); table.appendChild(tbody); tableWrap.appendChild(table); resultCard.appendChild(tableWrap);
  resultCard.appendChild(smallNote('Note: This is an independent fantasy football points calculator with editable defaults. Adjust values to match your league rules.'));
  root.appendChild(resultCard);

  function getPV(){ const v={}; Object.keys(pointInputs).forEach(function(k){ v[k]=toNum(pointInputs[k].value,0); }); return v; }

  function compute(){
    const pos=posF.select.value; const pv=getPV();
    const minutes=Math.max(0,toNum(minutesF.input.value,0));
    const goals=Math.max(0,toNum(goalsF.input.value,0));
    const assists=Math.max(0,toNum(assistsF.input.value,0));
    const cleanSheet = cleanF.select.value==='yes';
    const conceded=Math.max(0,toNum(concededF.input.value,0));
    const saves=Math.max(0,toNum(savesF.input.value,0));
    const penSaves=Math.max(0,toNum(penSaveF.input.value,0));
    const penMisses=Math.max(0,toNum(penMissF.input.value,0));
    const yellows=Math.max(0,toNum(yellowF.input.value,0));
    const reds=Math.max(0,toNum(redF.input.value,0));
    const ownGoals=Math.max(0,toNum(ogF.input.value,0));
    const bonus=Math.max(0,toNum(bonusF.input.value,0));

    const items=[]; let att=0, def=0, misc=0;

    if (minutes > 0) {
      const p = (minutes >= 60 ? pv.min60 : pv.min1);
      items.push(['Appearance', minutes >= 60 ? 'Played 60+ minutes' : 'Played 1–59 minutes', p]); att += p;
    }
    if (goals > 0) { const p=goals*pv.goal; items.push(['Attack','Goals ('+fmt(goals)+' × '+fmt(pv.goal)+')',p]); att+=p; }
    if (assists > 0) { const p=assists*pv.assist; items.push(['Attack','Assists ('+fmt(assists)+' × '+fmt(pv.assist)+')',p]); att+=p; }
    if (cleanSheet) { const p=pv.cleanSheet; if(p!==0){ items.push(['Defence','Clean sheet ('+pos+')',p]); def+=p; } }
    if (conceded > 0 && pv.goalConcededPer2 !== 0 && (pos==='GK' || pos==='DEF')) {
      const blocks = Math.floor(conceded / 2);
      if (blocks > 0) { const p = blocks * pv.goalConcededPer2; items.push(['Defence','Goals conceded ('+fmt(conceded)+', per 2)',p]); def+=p; }
    }
    if (saves > 0 && pv.savePer3 !== 0) {
      const blocks = Math.floor(saves / 3);
      if (blocks > 0) { const p = blocks * pv.savePer3; items.push(['Defence','Saves ('+fmt(saves)+', per 3)',p]); def+=p; }
      else { items.push(['Defence','Saves ('+fmt(saves)+') — below 3-saves block',0]); }
    }
    if (penSaves > 0) { const p=penSaves*pv.penSave; items.push(['Defence','Penalty saves ('+fmt(penSaves)+' × '+fmt(pv.penSave)+')',p]); def+=p; }
    if (penMisses > 0) { const p=penMisses*pv.penMiss; items.push(['Cards/Misc','Penalties missed ('+fmt(penMisses)+' × '+fmt(pv.penMiss)+')',p]); misc+=p; }
    if (yellows > 0) { const p=yellows*pv.yellow; items.push(['Cards/Misc','Yellow cards ('+fmt(yellows)+' × '+fmt(pv.yellow)+')',p]); misc+=p; }
    if (reds > 0) { const p=reds*pv.red; items.push(['Cards/Misc','Red cards ('+fmt(reds)+' × '+fmt(pv.red)+')',p]); misc+=p; }
    if (ownGoals > 0) { const p=ownGoals*pv.ownGoal; items.push(['Cards/Misc','Own goals ('+fmt(ownGoals)+' × '+fmt(pv.ownGoal)+')',p]); misc+=p; }
    if (bonus > 0) { items.push(['Cards/Misc','Bonus points',bonus]); misc+=bonus; }

    const total = att + def + misc;
    return {pos,minutes,goals,assists,cleanSheet,conceded,saves,penSaves,penMisses,yellows,reds,ownGoals,bonus,items,att,def,misc,total};
  }

  function render(res){
    totalValue.textContent = fmt(res.total);
    totalSub.textContent = 'Position: ' + res.pos + ' | Minutes: ' + fmt(res.minutes);
    attStat.v.textContent = fmt(res.att); defStat.v.textContent = fmt(res.def); miscStat.v.textContent = fmt(res.misc);
    if (res.total>0) totalValue.style.color='#16a34a'; else if(res.total<0) totalValue.style.color='#dc2626'; else totalValue.style.color='var(--text)';
    tbody.textContent='';
    if (res.items.length===0){
      const tr=document.createElement('tr'); const td=document.createElement('td'); td.colSpan=3; td.style.cssText='padding:12px 8px;color:var(--muted);border-bottom:1px solid var(--border);'; td.textContent='No points yet. Enter match performance above.'; tr.appendChild(td); tbody.appendChild(tr);
    } else {
      res.items.forEach(function(it){
        const tr=document.createElement('tr');
        const a=document.createElement('td'); a.style.cssText='padding:9px 8px;border-bottom:1px solid var(--border);color:var(--muted);'; a.textContent=it[0];
        const b=document.createElement('td'); b.style.cssText='padding:9px 8px;border-bottom:1px solid var(--border);color:var(--text);'; b.textContent=it[1];
        const c=document.createElement('td'); c.style.cssText='padding:9px 8px;border-bottom:1px solid var(--border);font-weight:700;'; c.textContent=(it[2]>0?'+':'')+fmt(it[2]); c.style.color=it[2]>0?'#16a34a':(it[2]<0?'#dc2626':'var(--text)');
        tr.appendChild(a); tr.appendChild(b); tr.appendChild(c); tbody.appendChild(tr);
      });
      const tr=document.createElement('tr');
      const a=document.createElement('td'); a.style.cssText='padding:10px 8px;border-top:1px solid var(--border-outer);font-weight:800;color:var(--text);'; a.textContent='Total';
      const b=document.createElement('td'); b.style.cssText='padding:10px 8px;border-top:1px solid var(--border-outer);color:var(--muted);'; b.textContent='Attack '+fmt(res.att)+' + Defence '+fmt(res.def)+' + Cards/Bonus '+fmt(res.misc);
      const c=document.createElement('td'); c.style.cssText='padding:10px 8px;border-top:1px solid var(--border-outer);font-weight:800;'; c.textContent=(res.total>0?'+':'')+fmt(res.total); c.style.color=res.total>0?'#16a34a':(res.total<0?'#dc2626':'var(--text)');
      tr.appendChild(a); tr.appendChild(b); tr.appendChild(c); tbody.appendChild(tr);
    }
  }

  function runProgress(done){ progressWrap.style.display='block'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; let p=0; const t=setInterval(function(){ p+=Math.floor(Math.random()*18)+12; if(p>=100)p=100; progressBar.style.width=p+'%'; progressLabel.textContent='Progress: '+p+'%'; if(p>=100){ clearInterval(t); setTimeout(function(){ if(done) done(); },120);} },60); }
  function calculateAndRender(){ const res=compute(); render(res); return res; }

  function buildSummary(res){
    const lines=[];
    lines.push('Fantasy Football Points Calculator - ToolsMaya');
    lines.push('Position: '+res.pos);
    lines.push('----------------------------------------');
    lines.push('Minutes: '+fmt(res.minutes)+', Goals: '+fmt(res.goals)+', Assists: '+fmt(res.assists)+', Clean sheet: '+(res.cleanSheet?'Yes':'No'));
    lines.push('Goals conceded: '+fmt(res.conceded)+', Saves: '+fmt(res.saves)+', Pen saves: '+fmt(res.penSaves)+', Pen missed: '+fmt(res.penMisses));
    lines.push('Yellow: '+fmt(res.yellows)+', Red: '+fmt(res.reds)+', Own goals: '+fmt(res.ownGoals)+', Bonus: '+fmt(res.bonus));
    lines.push('----------------------------------------');
    lines.push('Attack/Appearance: '+fmt(res.att));
    lines.push('Defence/Clean Sheet: '+fmt(res.def));
    lines.push('Cards/Bonus: '+fmt(res.misc));
    lines.push('TOTAL POINTS: '+fmt(res.total));
    lines.push('');
    lines.push('Breakdown:');
    res.items.forEach(function(it){ lines.push('- ['+it[0]+'] '+it[1]+': '+((it[2]>0?'+':'')+fmt(it[2]))); });
    if(res.items.length===0) lines.push('- No scoring actions entered.');
    lines.push('');
    lines.push('Calculated on toolsmaya.com (100% client-side).');
    return lines.join('\n');
  }

  calcBtn.addEventListener('click', function(){ actionMsg.textContent=''; calcBtn.disabled=true; runProgress(function(){ const res=calculateAndRender(); calcBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Points calculated successfully (100%).'; }); });
  copyBtn.addEventListener('click', function(){ const res=calculateAndRender(); const text=buildSummary(res); if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied to clipboard.'; }, function(){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.'; }); } else { const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); actionMsg.style.color='#16a34a'; actionMsg.textContent='Summary copied to clipboard.';} catch(e){ actionMsg.style.color='#dc2626'; actionMsg.textContent='Could not copy automatically.';} document.body.removeChild(ta);} });
  dlBtn.addEventListener('click', function(){ actionMsg.textContent=''; dlBtn.disabled=true; runProgress(function(){ const res=calculateAndRender(); const blob=new Blob([buildSummary(res)],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='fantasy-football-points-report.txt'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); dlBtn.disabled=false; actionMsg.style.color='#16a34a'; actionMsg.textContent='Report downloaded (100%).'; }); });
  resetBtn.addEventListener('click', function(){ posF.select.value='MID'; applyDefaults('MID'); minutesF.input.value='90'; goalsF.input.value='0'; assistsF.input.value='0'; cleanF.select.value='no'; concededF.input.value='0'; savesF.input.value='0'; penSaveF.input.value='0'; penMissF.input.value='0'; yellowF.input.value='0'; redF.input.value='0'; ogF.input.value='0'; bonusF.input.value='0'; progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%'; actionMsg.style.color='var(--muted)'; actionMsg.textContent='Reset done.'; calculateAndRender(); });

  const all=[posF.select, minutesF.input, goalsF.input, assistsF.input, cleanF.select, concededF.input, savesF.input, penSaveF.input, penMissF.input, yellowF.input, redF.input, ogF.input, bonusF.input].concat(Object.keys(pointInputs).map(function(k){return pointInputs[k];}));
  all.forEach(function(el){ el.addEventListener('input', calculateAndRender); el.addEventListener('change', calculateAndRender); });

  calculateAndRender();
  container.appendChild(root);
}
