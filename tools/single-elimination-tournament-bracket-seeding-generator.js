/*
 * Single-Elimination Tournament Bracket & Seeding Generator
 * 100% client-side. No uploads, no sign-up, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const SAMPLES='Team Aurora\nTeam Borealis\nCrimson Foxes\nDelta Squad\nEmerald Owls\nFalcon Nine\nGlacier Gamers\nHelios United\nIron Wolves\nJade Dragons\nKestrel Club\nLunar Lancers\nMeteor Riders\nNova Strikers\nOrbit Elite\nPhoenix Five';
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}
function shuffle(arr){
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){
    let j;
    if(window.crypto&&typeof window.crypto.getRandomValues==='function'){
      const limit=Math.floor(4294967296/(i+1))*(i+1); const buf=new Uint32Array(1);
      do{window.crypto.getRandomValues(buf);}while(buf[0]>=limit); j=buf[0]%(i+1);
    } else j=Math.floor(Math.random()*(i+1));
    const t=a[i];a[i]=a[j];a[j]=t;
  }
  return a;
}
function seededOrder(n){
  if(n<=2) return [1,2].slice(0,n);
  const half=seededOrder(n/2), out=[];
  for(let i=0;i<half.length;i++){out.push(half[i]);out.push(n+1-half[i]);}
  return out;
}
function roundName(roundIdx,totalRounds){
  const left=totalRounds-roundIdx;
  if(left===1) return 'Grand Final';
  if(left===2) return 'Semifinals';
  if(left===3) return 'Quarterfinals';
  if(left===4) return 'Round of 16';
  return 'Round of '+Math.pow(2,left);
}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Single-Elimination Tournament Bracket & Seeding Generator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Build a clean single-elimination bracket for 4, 8, 16, or 32 teams. Use standard seeding (1 vs last, 4 vs 4th-last) or a cryptographically shuffled random draw, fill byes automatically, click winners round by round, and export the full bracket as CSV. 100% client-side.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const setup=document.createElement('div'); setup.style.cssText=cardStyle; setup.appendChild(sectionTitle('1. Tournament Setup'));
  const sg=makeGrid('200px');
  const size=makeSelect('Bracket size','tb-size',[
    {value:'4',label:'4 teams (2 rounds)'},{value:'8',label:'8 teams (3 rounds)',selected:true},
    {value:'16',label:'16 teams (4 rounds)'},{value:'32',label:'32 teams (5 rounds)'}
  ]);
  const mode=makeSelect('Draw method','tb-mode',[
    {value:'seeded',label:'Standard seeding (1 vs last)',selected:true},
    {value:'random',label:'Random draw (CSPRNG shuffle)'}
  ]);
  sg.appendChild(size.wrap); sg.appendChild(mode.wrap); setup.appendChild(sg);
  const taLabel=document.createElement('label'); taLabel.style.cssText=labelStyle+'margin-top:12px;'; taLabel.setAttribute('for','tb-teams'); taLabel.textContent='Teams / players (one per line, in seed order 1 → N)';
  const teamsInput=document.createElement('textarea'); teamsInput.id='tb-teams'; teamsInput.rows=8; teamsInput.style.cssText=inputStyle+'min-height:150px;resize:vertical;font-family:ui-monospace,monospace;'; teamsInput.value=SAMPLES;
  setup.appendChild(taLabel); setup.appendChild(teamsInput);
  const setupRow=document.createElement('div'); setupRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center;';
  const genBtn=document.createElement('button'); genBtn.type='button'; genBtn.style.cssText=btnPrimary; genBtn.textContent='Generate Bracket';
  const sampleBtn=document.createElement('button'); sampleBtn.type='button'; sampleBtn.style.cssText=btnSecondary; sampleBtn.textContent='Load 16 Sample Teams';
  const shuffleBtn=document.createElement('button'); shuffleBtn.type='button'; shuffleBtn.style.cssText=btnSecondary; shuffleBtn.textContent='Shuffle Names';
  setupRow.appendChild(genBtn); setupRow.appendChild(sampleBtn); setupRow.appendChild(shuffleBtn); setup.appendChild(setupRow);
  root.appendChild(setup);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('2. Bracket Status & Export'));
  const summaryGrid=makeGrid('180px'); actionCard.appendChild(summaryGrid);
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center;';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download Bracket CSV';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Clear Winners';
  actionRow.appendChild(csvBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const bracketCard=document.createElement('div'); bracketCard.style.cssText=cardStyle; bracketCard.appendChild(sectionTitle('3. Bracket — Click a Team to Pick the Winner'));
  const roundsWrap=makeGrid('240px'); bracketCard.appendChild(roundsWrap); root.appendChild(bracketCard);

  let N=8, slots=[], winners={}, rounds=[], pickedCount=0;
  function autoWinner(a,b){if(a==='BYE'&&b!=='BYE')return b;if(b==='BYE'&&a!=='BYE')return a;if(a==='BYE'&&b==='BYE')return 'BYE';return 'TBD';}
  function winnerOf(r,m,match){
    const key=r+','+m;
    if(winners[key]&&(winners[key]===match.a||winners[key]===match.b)) return winners[key];
    return autoWinner(match.a,match.b);
  }
  function recompute(){
    rounds=[];
    let cur=[];
    for(let i=0;i<N;i+=2) cur.push({a:slots[i],b:slots[i+1]});
    rounds.push(cur);
    const total=Math.log2(N);
    for(let r=1;r<total;r++){
      const prev=rounds[r-1], next=[];
      for(let m=0;m<prev.length;m+=2){
        next.push({a:winnerOf(r-1,m,prev[m]),b:winnerOf(r-1,m+1,prev[m+1])});
      }
      rounds.push(next);
    }
    pickedCount=Object.keys(winners).length;
  }
  function champion(){
    const last=rounds.length-1, m=rounds[last][0];
    return winnerOf(last,0,m);
  }
  function render(){
    recompute();
    const champ=champion();
    const byes=slots.filter(function(s){return s==='BYE';}).length;
    const cards=[
      {label:'Bracket size',value:N+' teams'},
      {label:'Draw method',value:mode.select.options[mode.select.selectedIndex].text},
      {label:'Byes',value:String(byes)},
      {label:'Winners picked',value:pickedCount+' / '+(N-1)},
      {label:'Champion',value:champ,color:champ!=='TBD'&&champ!=='BYE'?'#16a34a':'var(--text)'}
    ];
    summaryGrid.textContent='';
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1rem;font-weight:800;color:'+(c.color||'var(--text)')+';word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    roundsWrap.textContent='';
    rounds.forEach(function(rnd,r){
      const col=document.createElement('div'); col.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';
      const h=document.createElement('div'); h.style.cssText='font-size:0.9rem;font-weight:700;color:var(--text);margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border);'; h.textContent=roundName(r,rounds.length); col.appendChild(h);
      rnd.forEach(function(match,m){
        const key=r+','+m, chosen=winnerOf(r,m,match);
        const box=document.createElement('div'); box.style.cssText='margin-bottom:10px;padding:8px;border:1px solid var(--border);border-radius:10px;background:var(--surface);';
        const meta=document.createElement('div'); meta.style.cssText='font-size:0.7rem;color:var(--muted);margin-bottom:6px;'; meta.textContent='Match '+(m+1); box.appendChild(meta);
        [match.a,match.b].forEach(function(name){
          const isWin=name!=='TBD'&&name!=='BYE'&&chosen===name;
          const b=document.createElement('button'); b.type='button';
          b.style.cssText='display:block;width:100%;text-align:left;padding:7px 9px;margin-bottom:4px;border-radius:7px;font-size:0.84rem;cursor:'+(name==='TBD'||name==='BYE'?'default':'pointer')+';font-weight:'+(isWin?'800':'600')+';border:1px solid '+(isWin?'#16a34a':'var(--border-outer)')+';background:'+(isWin?'rgba(22,163,74,0.14)':'transparent')+';color:'+(name==='TBD'||name==='BYE'?'var(--muted)':'var(--text)')+';';
          b.textContent=name+(isWin?'  ✓':'');
          if(name!=='TBD'&&name!=='BYE') b.addEventListener('click',function(){
            const was=winners[key];
            winners[key]=(was===name)?undefined:name;
            Object.keys(winners).forEach(function(k){
              const kr=parseInt(k.split(',')[0],10);
              if(kr>r) delete winners[k];
            });
            render();
          });
          box.appendChild(b);
        });
        col.appendChild(box);
      });
      roundsWrap.appendChild(col);
    });
  }
  function generateBracket(){
    N=parseInt(size.select.value,10)||8;
    const raw=teamsInput.value.split(/\r?\n/).map(function(s){return s.trim();}).filter(Boolean);
    let names=raw.slice(0,64);
    const extra=names.length>N?' Extra names beyond '+N+' were ignored.':(names.length<N?' '+(N-names.length)+' BYE slot(s) were added and will auto-advance.':'');
    while(names.length<N) names.push('BYE');
    if(mode.select.value==='random') slots=shuffle(names);
    else {
      const order=seededOrder(N);
      slots=new Array(N);
      for(let i=0;i<N;i++) slots[i]=names[order[i]-1];
    }
    winners={}; render();
    msg.style.color=extra?'#d97706':'#16a34a';
    msg.textContent='Bracket generated for '+N+' teams ('+mode.select.options[mode.select.selectedIndex].text+').'+extra;
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    runProgress(function(){
      recompute();
      const lines=[];
      lines.push(['Single-Elimination Tournament Bracket'].map(escCsv).join(','));
      lines.push(['Bracket size',N,'Draw method',mode.select.options[mode.select.selectedIndex].text,'Champion',champion()].map(escCsv).join(','));
      lines.push('');
      rounds.forEach(function(rnd,r){
        lines.push([roundName(r,rounds.length)].map(escCsv).join(','));
        lines.push(['Match','Team A','Team B','Winner'].map(escCsv).join(','));
        rnd.forEach(function(m,mIdx){lines.push([mIdx+1,m.a,m.b,winnerOf(r,mIdx,m)].map(escCsv).join(','));});
        lines.push('');
      });
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='tournament-bracket.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      msg.style.color='#16a34a'; msg.textContent='Bracket CSV downloaded (100%).';
    });
  }
  size.select.addEventListener('change',generateBracket);
  mode.select.addEventListener('change',generateBracket);
  genBtn.addEventListener('click',generateBracket);
  sampleBtn.addEventListener('click',function(){teamsInput.value=SAMPLES;generateBracket();msg.style.color='#16a34a';msg.textContent='16 sample teams loaded.';});
  shuffleBtn.addEventListener('click',function(){
    const lines=teamsInput.value.split(/\r?\n/).map(function(s){return s.trim();}).filter(Boolean);
    teamsInput.value=shuffle(lines).join('\n'); generateBracket();
    msg.style.color='#16a34a'; msg.textContent='Team names shuffled with Web Crypto.';
  });
  csvBtn.addEventListener('click',downloadCsv);
  resetBtn.addEventListener('click',function(){winners={};render();msg.style.color='var(--muted)';msg.textContent='All winner picks cleared.';});
  generateBracket();
  container.appendChild(root);
}
