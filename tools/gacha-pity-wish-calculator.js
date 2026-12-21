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

  const PRESETS={
    genshin:{name:'Genshin Impact',base5:0.6,soft5:74,hard5:90,gems:160,featured:50},
    hsr:{name:'Honkai: Star Rail',base5:0.6,soft5:74,hard5:90,gems:160,featured:50},
    wuwa:{name:'Wuthering Waves',base5:0.8,soft5:66,hard5:80,gems:160,featured:50},
    zzz:{name:'Zenless Zone Zero',base5:0.6,soft5:74,hard5:90,gems:160,featured:50},
    custom:{name:'Custom rules',base5:0.6,soft5:74,hard5:90,gems:160,featured:50}
  };

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Gacha Pity & Wish Calculator'));
  header.appendChild(el('p',hint,'Plan your next banner pulls with a clear pity model. Enter your current pity and wish budget to see expected 5-star pulls, featured-character odds, soft and hard pity, and how many gems until your next guarantee. Unofficial fan tool — nothing is uploaded.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');

  const preset=sel(Object.entries(PRESETS).map(([k,v])=>[k,v.name]),'genshin');
  const cur5=inp('number','0',{min:'0',step:'1'});
  const cur4=inp('number','0',{min:'0',step:'1'});
  const guaranteed=sel([[0,'No — 50/50 still active'],[1,'Yes — next 5-star is featured']],0);
  const gems=inp('number','16000',{min:'0',step:'160'});
  const tickets=inp('number','0',{min:'0',step:'1'});

  const g1=grid();
  g1.appendChild(field('Game preset',preset));
  g1.appendChild(field('Current 5-star pity (pulls since last)',cur5));
  g1.appendChild(field('Current 4-star pity',cur4));
  g1.appendChild(field('Featured guarantee',guaranteed));
  g1.appendChild(field('Gems available',gems));
  g1.appendChild(field('Wish tickets / vouchers',tickets));
  inputCard.appendChild(g1);

  const rulesTitle=el('div','font-weight:700;color:var(--text,#f3f4f6);margin-top:4px;','Banner Rules (editable)');
  inputCard.appendChild(rulesTitle);
  const g2=grid();
  const base5=inp('number','0.6',{min:'0.01',max:'100',step:'0.1'});
  const soft5=inp('number','74',{min:'1',step:'1'});
  const hard5=inp('number','90',{min:'2',step:'1'});
  const featuredPct=inp('number','50',{min:'0',max:'100',step:'1'});
  const gemsPer=inp('number','160',{min:'1',step:'1'});
  g2.appendChild(field('Base 5-star rate (%)',base5));
  g2.appendChild(field('Soft pity starts at pull',soft5));
  g2.appendChild(field('Hard pity at pull',hard5));
  g2.appendChild(field('Featured win chance (%)',featuredPct));
  g2.appendChild(field('Gems per wish',gemsPer));
  inputCard.appendChild(g2);
  inputCard.appendChild(el('p',hint,'Pity resets after every 5-star. Soft pity gradually raises the rate until hard pity guarantees a 5-star. Rates are community estimates and may differ from official game data.'));

  function applyPreset(){
    const p=PRESETS[preset.value];
    base5.value=String(p.base5);soft5.value=String(p.soft5);hard5.value=String(p.hard5);
    featuredPct.value=String(p.featured);gemsPer.value=String(p.gems);
  }
  preset.addEventListener('change',()=>{applyPreset();calculate().catch(()=>{});});

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Calculate Wishes');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#a855f7,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(168,85,247,0.18),rgba(34,197,94,0.12));border:1px solid rgba(168,85,247,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.1;color:'+color+';','—');b.appendChild(v);return {box:b,v};}
  const wishStat=stat('Total wishes','#f3f4f6','2rem');
  const fiveStat=stat('Expected 5-stars','#fcd34d','2rem');
  const featStat=stat('Expected featured','#c4b5fd','1.8rem');
  const chanceStat=stat('Chance of ≥1 5-star','#86efac','1.8rem');
  hero.appendChild(wishStat.box);hero.appendChild(fiveStat.box);hero.appendChild(featStat.box);hero.appendChild(chanceStat.box);

  const detailWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:560px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Metric','left'],['Value','right'],['How it is worked out','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);detailWrap.appendChild(table);

  const projectCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  projectCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Wish Budget Projections'));
  const projWrap=el('div','overflow-x:auto;');
  const projTable=el('table','width:100%;border-collapse:collapse;font-size:0.82rem;min-width:520px;');
  const pthead=document.createElement('thead');const phr=document.createElement('tr');
  [['Wishes','right'],['Expected 5-stars','right'],['Chance of ≥1','right'],['Gems needed','right']].forEach(([t,a])=>phr.appendChild(el('th',`padding:7px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.76rem;`,t)));
  pthead.appendChild(phr);projTable.appendChild(pthead);
  const ptbody=document.createElement('tbody');projTable.appendChild(ptbody);projWrap.appendChild(projTable);
  projectCard.appendChild(projWrap);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Plan Your Pulls'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const copyBtn=el('button',btn+';justify-self:start;','Copy Wish Plan');copyBtn.type='button';
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Unofficial fan-made estimate. This tool is not affiliated with any game publisher, does not access your account, and gives no guarantee of in-game results. Rates vary by game and banner. Set a budget you are comfortable with and never spend beyond it. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(detailWrap);resultCard.appendChild(projectCard);resultCard.appendChild(tipsCard);resultCard.appendChild(copyBtn);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  function rng(seed){let s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
  function prob5(pityBefore,base,s,h){
    if(pityBefore>=h-1) return 1;
    if(pityBefore>=s-1){const sIdx=s-1;const ramp=(1-base)/(h-sIdx);return Math.min(1,base+ramp*(pityBefore-sIdx+1));}
    return base;
  }
  function prob4(pityBefore,base,s,h){
    if(pityBefore>=h-1) return 1;
    if(pityBefore>=s-1){const sIdx=s-1;const ramp=(1-base)/(h-sIdx);return Math.min(1,base+ramp*(pityBefore-sIdx+1));}
    return base;
  }
  function expectedToNext(base,s,h,start){
    let e=0,surv=1;
    for(let k=1;k<=h;k++){ e+=surv; surv*=1-prob5(start+k-1,base,s,h); if(surv<1e-12)break; }
    return e;
  }

  function simulate(N,cur5v,cur4v,base,s,h,feat,guar,seed){
    const rand=rng(seed);
    let sum5=0,sumF=0,sum4=0,first=0,hit=0;
    const RUNS=N>4000?200:400;
    for(let r=0;r<RUNS;r++){
      let p5=cur5v,p4=cur4v,g=guar,c5=0,cF=0,c4=0,f=0;
      for(let i=1;i<=N;i++){
        p5++;p4++;
        if(rand()<prob5(p5-1,base,s,h)||p5>=h){
          c5++;if(!f)f=i;
          if(g||rand()<feat){cF++;g=false;}else g=true;
          p5=0;p4=0;
        }else if(rand()<prob4(p4-1,0.051,8,10)||p4>=10){c4++;p4=0;}
      }
      sum5+=c5;sumF+=cF;sum4+=c4;first+=f||N;if(c5>0)hit++;
    }
    return {e5:sum5/RUNS,eF:sumF/RUNS,e4:sum4/RUNS,chance:hit/RUNS,avgFirst:first/RUNS,runs:RUNS};
  }

  let last=null;
  function fmt(n,d=2){return String(Math.round(n*10**d)/10**d);}
  function intFmt(n){return Math.round(n).toLocaleString();}

  function render(r){
    last=r;
    wishStat.v.textContent=fmt(r.wishes,0);
    fiveStat.v.textContent=fmt(r.sim.e5,2);
    featStat.v.textContent=fmt(r.sim.eF,2);
    chanceStat.v.textContent=fmt(r.sim.chance*100,1)+'%';
    tbody.replaceChildren();
    r.details.forEach(d=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);font-weight:600;',d[0]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#86efac;font-weight:700;',d[1]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);',d[2]));
      tbody.appendChild(tr);
    });
    ptbody.replaceChildren();
    r.projections.forEach(p=>{
      const tr=document.createElement('tr');
      [intFmt(p.w),fmt(p.e5,2),fmt(p.c*100,1)+'%',intFmt(p.gems)].forEach((v,i)=>tr.appendChild(el('td',`padding:7px;border-bottom:1px solid rgba(255,255,255,0.06);${i===0?'color:var(--text,#f3f4f6);font-weight:600;':i===1?'color:#fcd34d;font-weight:700;':i===2?'color:#86efac;':'color:var(--text-muted,#9aa4b2);'}`,v)));
      ptbody.appendChild(tr);
    });
    tips.replaceChildren();
    [ `Your ${fmt(r.wishes,0)} wishes are about ${fmt(r.sim.e5,2)} five-stars on average, around ${fmt(r.sim.eF,2)} of them featured.`,
      `On average the next 5-star arrives in ${fmt(r.expNext,1)} more pulls from your current pity.`,
      `Hard pity guarantees a 5-star within ${r.hard-1-r.cur5>=0?r.hard-1-r.cur5:0} more pulls — about ${intFmt((r.hard-1-r.cur5>=0?r.hard-1-r.cur5:0)*r.gemsPer)} gems.`,
      'Pity carries between banners of the same type in most games, so you can wait for a banner you actually want.',
      'Losing the 50/50 guarantees the featured character on your next 5-star. Plan around that guarantee instead of chasing every banner.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='12%';progTxt.textContent='12%';
    const base=Math.max(0.01,Number(base5.value)||0.6)/100;
    const s=Math.max(1,Number(soft5.value)||74);
    let h=Math.max(2,Number(hard5.value)||90);
    if(h<=s)h=s+1;
    const feat=Math.min(1,Math.max(0,Number(featuredPct.value)||50)/100);
    const gp=Math.max(1,Number(gemsPer.value)||160);
    const cur5v=Math.min(h-1,Math.max(0,Number(cur5.value)||0));
    const cur4v=Math.min(9,Math.max(0,Number(cur4.value)||0));
    const gAvailable=Math.max(0,Number(gems.value)||0);
    const tAvailable=Math.max(0,Number(tickets.value)||0);
    const wishes=Math.min(50000,Math.floor(gAvailable/gp)+tAvailable);
    const guar=guaranteed.value==='1';
    progFill.style.width='45%';progTxt.textContent='45%';await new Promise(r=>setTimeout(r,0));
    const expNext=expectedToNext(base,s,h,cur5v);
    const sim=wishes>0?simulate(wishes,cur5v,cur4v,base,s,h,feat,guar,12345):{e5:0,eF:0,e4:0,chance:0,avgFirst:0,runs:0};
    progFill.style.width='72%';progTxt.textContent='72%';await new Promise(r=>setTimeout(r,0));
    const toHard=Math.max(0,h-1-cur5v);
    const projTargets=[10,50,90,180,360].filter(n=>n!==wishes).slice(0,4);
    const projections=projTargets.map(w=>({w,e5:simulate(w,cur5v,cur4v,base,s,h,feat,guar,777).e5,c:simulate(w,cur5v,cur4v,base,s,h,feat,guar,777).chance,gems:w*gp}));
    const rows=[
      ['Wishes available',fmt(wishes,0),`${intFmt(gAvailable)} gems ÷ ${intFmt(gp)} + ${intFmt(tAvailable)} tickets`],
      ['Base 5-star rate',fmt(base*100,2)+'%','Per wish before soft pity'],
      ['Soft pity / hard pity',`pull ${s} / ${h}`,'Rate ramps up from soft pity, 5-star guaranteed at hard pity'],
      ['Expected pulls to next 5-star',fmt(expNext,1),'From your current 5-star pity'],
      ['Pulls until hard pity',fmt(toHard,0),'Guaranteed 5-star within this many pulls'],
      ['Gems to hard pity',intFmt(toHard*gp),'Assuming no tickets used'],
      ['Expected 4-stars',fmt(sim.e4,2),'Independent 4-star pity with 10-pull hard pity'],
      ['Featured win chance (next 5-star)',fmt(guar?100:feat*100,1)+'%',guar?'Guaranteed by lost 50/50':'Standard 50/50-style rate'],
      ['Average first 5-star pull',wishes?fmt(sim.avgFirst,1):'—','Across simulated wishes from current pity'],
      ['Simulation runs',fmt(sim.runs,0),'Seeded estimate, rounded results']
    ];
    progFill.style.width='100%';progTxt.textContent='100%';
    render({wishes,sim,expNext,hard:h,cur5:cur5v,gemsPer:gp,details:rows,projections});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{preset.value='genshin';applyPreset();cur5.value='0';cur4.value='0';guaranteed.value='0';gems.value='16000';tickets.value='0';calculate().catch(()=>{});});
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Gacha Wish Plan','Preset: '+PRESETS[preset.value].name,`Wishes: ${fmt(last.wishes,0)}`,`Expected 5-stars: ${fmt(last.sim.e5,2)}`,`Expected featured: ${fmt(last.sim.eF,2)}`,`Chance of at least one 5-star: ${fmt(last.sim.chance*100,1)}%`,`Next 5-star in about ${fmt(last.expNext,1)} pulls`,`Gems to hard pity: ${intFmt(Math.max(0,last.hard-1-last.cur5)*last.gemsPer)}`,'','Unofficial estimate. Set a comfortable budget and stick to it.'];
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Wish Plan';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Wish Plan';},1200);}
  });

  applyPreset();
  calculate().catch(()=>{});
}
