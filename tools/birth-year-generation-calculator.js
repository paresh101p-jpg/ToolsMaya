export function mount(container){
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1120px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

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
  function fmt(n,d=0){return Math.round(n).toLocaleString('en-US',{maximumFractionDigits:d});}

  const CURRENT_YEAR=new Date().getFullYear();

  const GENERATIONS=[
    {name:'Greatest Generation',start:1901,end:1927,era:'past',color:'#94a3b8',desc:'Voja aur swatantrata sangram ka daur.'},
    {name:'Silent Generation',start:1928,end:1945,era:'past',color:'#cbd5e1',desc:'Post-war punarnirman aur sthirta ka daur.'},
    {name:'Baby Boomers',start:1946,end:1964,era:'past',color:'#fbbf24',desc:'Yuddha ke baad janm sankhya mein tezi se vriddhi.'},
    {name:'Generation X',start:1965,end:1980,era:'past',color:'#a5b4fc',desc:'Computer aur MTV ka daur, swatantra soch.'},
    {name:'Millennials (Gen Y)',start:1981,end:1996,era:'past',color:'#7dd3fc',desc:'Internet aur digital kranti ka daur.'},
    {name:'Generation Z',start:1997,end:2012,era:'present',color:'#86efac',desc:'Smartphone aur social media ka pehla daur.'},
    {name:'Generation Alpha',start:2013,end:2024,era:'present',color:'#22c55e',desc:'AI aur smart technology ke saath bada hua daur.'},
    {name:'Generation Beta',start:2025,end:2039,era:'future',color:'#f59e0b',desc:'Aane wala daur, abhi janm lene wali peedhi.'}
  ];

  function findGen(year){
    return GENERATIONS.find(g=>year>=g.start&&year<=g.end)||null;
  }

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','Birth Year \u2192 Generation Calculator'));
  header.appendChild(el('p',hint,'Janam ke saal se pata lagayein ki aap kis peedhi (generation) se hain. Greatest Generation se lekar Generation Beta tak, sabhi peedhiyon ke saal-range aur aapki umra dekhein. Poora data isi browser tab mein rehta hai, kuch upload nahi hota.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  inputCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Aapka Janam Saal Dhalien'));
  const birthYear=inp('number',String(CURRENT_YEAR-25),{min:'1900',max:'2039',step:'1'});
  inputCard.appendChild(field('Janam saal (YYYY)',birthYear));
  const calcBtn=el('button',btnPri,'Peedhi Jaanein');calcBtn.type='button';
  const copyBtn=el('button',btn,'Report Copy Karein');copyBtn.type='button';
  inputCard.appendChild(calcBtn);
  inputCard.appendChild(copyBtn);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';word-break:break-word;','—');b.appendChild(v);return {box:b,v};}
  const genStat=stat('Aapki Peedhi','#a5b4fc','1.9rem');
  const ageStat=stat('Umra (2026 mein)','#7dd3fc','1.9rem');
  const eraStat=stat('Status','#86efac','1.7rem');
  const spanStat=stat('Peedhi ka Saal-Range','#fbbf24','1.6rem');
  hero.appendChild(genStat.box);hero.appendChild(ageStat.box);hero.appendChild(eraStat.box);hero.appendChild(spanStat.box);

  const descCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);');
  const descText=el('p','margin:0;color:var(--text,#f3f4f6);font-size:0.88rem;line-height:1.6;','—');
  descCard.appendChild(descText);

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.83rem;min-width:700px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Peedhi','left'],['Saal Range','right'],['Status','left'],['Note','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.76rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Peedhi Jankari'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Peedhiyon ke saal-range samajhik anuman par aadharit hain; inki koi ek sarkari paribhasha nahi hai. Jankari ke liye hai, kisi nirnay ka aadhar nahi. Aapka data server par nahi jaata.');
  resultCard.appendChild(hero);resultCard.appendChild(descCard);resultCard.appendChild(tableWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  let last=null;
  function render(r){
    last=r;
    genStat.v.textContent=r.name;
    ageStat.v.textContent=fmt(r.age)+' varsh';
    eraStat.v.textContent=r.era==='past'?'Beeta hua daur':r.era==='present'?'Vartaman daur':'Aane wala daur';
    spanStat.v.textContent=r.start+' \u2013 '+r.end;
    descText.textContent=r.desc;
    eraStat.v.style.color=r.era==='past'?'#94a3b8':r.era==='present'?'#22c55e':'#f59e0b';
    tbody.replaceChildren();
    GENERATIONS.forEach(g=>{
      const tr=document.createElement('tr');
      const isMine=g.name===r.name;
      tr.appendChild(el('td',`padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);${isMine?'font-weight:800;':'font-weight:600;'}`,g.name));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:var(--text-muted,#9aa4b2);',g.start+' \u2013 '+g.end));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:'+(g.era==='past'?'#94a3b8':g.era==='present'?'#22c55e':'#f59e0b')+';font-weight:700;',g.era==='past'?'Beeta':g.era==='present'?'Vartaman':'Aane wala'));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);font-size:0.78rem;',g.desc));
      tbody.appendChild(tr);
    });
    tips.replaceChildren();
    [
      `Aap ${r.name} peedhi se hain (${r.start} \u2013 ${r.end}).`,
      `2026 mein aapki umra lagbhag ${r.age} varsh hogi.`,
      r.era==='past'?`Aapki peedhi ka daur chuka hai.`:`Aapki peedhi ab bhi sakriya hai.`,
      `Peedhiyon ki ye rangeein samajhik hain aur alag-alag srot mein thodi alag ho sakti hain.`,
      'Koi bhi data upload nahi hota; sab kuch isi tab mein rehta hai.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  function calculate(){
    const y=Math.max(1900,Math.min(2039,Number(birthYear.value)||CURRENT_YEAR));
    birthYear.value=String(y);
    const age=CURRENT_YEAR-y;
    const g=findGen(y);
    if(!g){
      genStat.v.textContent='Koi peedhi nahi mili';
      ageStat.v.textContent=fmt(age)+' varsh';
      eraStat.v.textContent='—';
      spanStat.v.textContent='—';
      descText.textContent='Is saal ke liye koi manak peedhi range define nahi ki gayi.';
      eraStat.v.style.color='var(--text-muted,#9aa4b2)';
      last={name:'—',age,era:'none',start:y,end:y,desc:''};
      tbody.replaceChildren();
      tips.replaceChildren();
      return;
    }
    render({name:g.name,age,era:g.era,start:g.start,end:g.end,desc:g.desc});
  }

  calcBtn.addEventListener('click',calculate);
  birthYear.addEventListener('change',calculate);
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Generation Report',`Birth Year: ${birthYear.value}`,`Generation: ${last.name}`,`Age in 2026: ${last.age} years`,`Status: ${last.era}`,`Generation Range: ${last.start} \u2013 ${last.end}`,'','All Generations:'];
    GENERATIONS.forEach(g=>lines.push(`${g.name}: ${g.start} \u2013 ${g.end} (${g.era})`));
    lines.push('','Estimate only. Nothing is uploaded.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Report Copy Karein';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Report Copy Karein';},1200);}
  });

  calculate();
}
