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
  function sel(opts,val){const s=el('select',input);opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;if(String(v)===String(val))o.selected=true;s.appendChild(o);});return s;}
  function grid(cols='repeat(auto-fit,minmax(190px,1fr))'){return el('div',`display:grid;grid-template-columns:${cols};gap:10px;`);}
  function fmt(n,d=0){return Math.round(n).toLocaleString('en-US',{maximumFractionDigits:d});}
  function money(sym,n){return sym+n.replace('$',fmt(n));}

  const CURRENCY=[['$','USD ($)'],['₹','INR (₹)'],['€','EUR (€)'],['£','GBP (£)'],['','No symbol']];

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','TAM SAM SOM Market Size Calculator'));
  header.appendChild(el('p',hint,'Size a market the way investors expect: TAM is every possible customer, SAM is the slice you can actually serve, and SOM is the share you can realistically win. Compare a top-down estimate with a bottom-up customer count, then project growth by CAGR. Free, private, and entirely client-side.'));

  const inputCard=el('div',card+'display:grid;gap:12px;');
  inputCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Top-Down Market Sizing'));
  const currency=sel(CURRENCY,'$');
  const population=inp('number','1000000',{min:'0',step:'1'});
  const serviceable=inp('number','20',{min:'0',max:'100',step:'1'});
  const obtainable=inp('number','5',{min:'0',max:'100',step:'1'});
  const price=inp('number','120',{min:'0',step:'1'});
  const cagr=inp('number','10',{min:'0',step:'1'});
  const years=inp('number','3',{min:'0',max:'20',step:'1'});
  const g1=grid();
  g1.appendChild(field('Currency',currency));
  g1.appendChild(field('Total potential customers',population));
  g1.appendChild(field('Serviceable share (%)',serviceable));
  g1.appendChild(field('Obtainable share of SAM (%)',obtainable));
  g1.appendChild(field('Annual price per customer',price));
  g1.appendChild(field('Expected CAGR (%)',cagr));
  g1.appendChild(field('Projection years',years));
  inputCard.appendChild(g1);
  inputCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);margin-top:4px;','Bottom-Up Check'));
  const customers=inp('number','2000',{min:'0',step:'1'});
  const arpu=inp('number','120',{min:'0',step:'1'});
  const g2=grid('repeat(auto-fit,minmax(190px,1fr))');
  g2.appendChild(field('Realistic customers in year 1',customers));
  g2.appendChild(field('Average revenue per customer',arpu));
  inputCard.appendChild(g2);
  inputCard.appendChild(el('p',hint,'Top-down sizing starts from the whole market and narrows it. Bottom-up sizing starts from the customers you believe you can win. A credible plan usually shows both.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const calcBtn=el('button',btnPri,'Calculate Market Size');calcBtn.type='button';
  const resetBtn=el('button',btn,'Reset Example');resetBtn.type='button';
  const copyBtn=el('button',btn,'Copy Summary');copyBtn.type='button';
  const progWrap=el('div','flex:1;min-width:170px;display:none;gap:8px;align-items:center;');
  const progBar=el('div','flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;');
  const progFill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#818cf8,#22c55e);transition:width .12s;');
  progBar.appendChild(progFill);
  const progTxt=el('span','font-size:0.8rem;color:var(--text-muted,#9aa4b2);min-width:38px;','0%');
  progWrap.appendChild(progBar);progWrap.appendChild(progTxt);
  actions.appendChild(calcBtn);actions.appendChild(resetBtn);actions.appendChild(copyBtn);actions.appendChild(progWrap);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(129,140,248,0.18),rgba(34,197,94,0.12));border:1px solid rgba(129,140,248,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';word-break:break-word;','—');b.appendChild(v);return {box:b,v};}
  const tamStat=stat('TAM','#a5b4fc','1.8rem');
  const samStat=stat('SAM','#7dd3fc','1.8rem');
  const somStat=stat('SOM','#86efac','1.8rem');
  const bottomStat=stat('Bottom-up SOM','#fbbf24','1.8rem');
  hero.appendChild(tamStat.box);hero.appendChild(samStat.box);hero.appendChild(somStat.box);hero.appendChild(bottomStat.box);

  const barCard=el('div','display:grid;gap:6px;');
  const barTop=el('div','display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted,#9aa4b2);');
  barTop.appendChild(el('span','','Share of total market you can obtain'));
  const barLabel=el('span','','0%');barTop.appendChild(barLabel);
  const track=el('div','height:12px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const fill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#818cf8,#22c55e);transition:width .15s;');
  track.appendChild(fill);barCard.appendChild(barTop);barCard.appendChild(track);

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:680px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Layer','left'],['Value today','right'],['Share of TAM','right'],[`Projected in ${years} years`,'right'],['Meaning','left']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);

  const detailWrap=el('div','overflow-x:auto;');
  const dt=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:480px;');
  const dthead=document.createElement('thead');const dhr=document.createElement('tr');
  [['Check','left'],['Value','left']].forEach(([t,a])=>dhr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  dthead.appendChild(dhr);dt.appendChild(dthead);
  const dtbody=document.createElement('tbody');dt.appendChild(dtbody);detailWrap.appendChild(dt);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Investor-Ready Notes'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','Market sizing is an estimate built on your assumptions. Back every number with research before using it in a pitch deck. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(barCard);resultCard.appendChild(tableWrap);resultCard.appendChild(detailWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  let last=null;
  function render(r){
    last=r;
    tamStat.v.textContent=r.money(r.tam);
    samStat.v.textContent=r.money(r.sam);
    somStat.v.textContent=r.money(r.som);
    bottomStat.v.textContent=r.money(r.bottom);
    fill.style.width=Math.min(100,r.obtainable)+'%';
    barLabel.textContent=fmt(r.obtainable,1)+'%';
    thead.rows[0].cells[3].textContent=`Projected in ${r.years} years`;
    tbody.replaceChildren();
    r.rows.forEach(row=>{
      const tr=document.createElement('tr');
      [row.name,r.money(row.value),fmt(row.share,1)+'%',r.money(row.future),row.meaning].forEach((v,i)=>tr.appendChild(el('td',`padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);${i===0?'color:var(--text,#f3f4f6);font-weight:800;':i===1||i===3?'color:#86efac;font-weight:700;':'color:var(--text-muted,#9aa4b2);'}`,v)));
      tbody.appendChild(tr);
    });
    dtbody.replaceChildren();
    r.details.forEach(d=>{
      const tr=document.createElement('tr');
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);font-weight:600;',d[0]));
      tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);',d[1]));
      dtbody.appendChild(tr);
    });
    tips.replaceChildren();
    [
      `TAM assumes ${fmt(r.population)} potential customers at ${r.moneyUnit} per year.`,
      `SAM narrows that to ${fmt(r.serviceable,1)}% of the market you can actually serve.`,
      `SOM is ${fmt(r.obtainable,1)}% of SAM — the share you aim to win first.`,
      `Bottom-up sizing gives ${r.money(r.bottom)} from ${fmt(r.customers)} customers at ${r.moneyUnit} each.`,
      r.gapPct<=10?`Top-down and bottom-up SOM are within ${fmt(r.gapPct,1)}% — a well-aligned estimate.`:`Top-down and bottom-up SOM differ by ${fmt(r.gapPct,1)}%. Explain the gap in your plan.`
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  async function calculate(){
    progWrap.style.display='flex';calcBtn.disabled=true;
    progFill.style.width='18%';progTxt.textContent='18%';
    const sym=currency.value;
    const money=n=>sym+fmt(n);
    const populationN=Math.max(0,Number(population.value)||0);
    const service=Math.min(100,Math.max(0,Number(serviceable.value)||0));
    const obtain=Math.min(100,Math.max(0,Number(obtainable.value)||0));
    const priceN=Math.max(0,Number(price.value)||0);
    const growth=Math.max(0,Number(cagr.value)||0)/100;
    const yrs=Math.min(20,Math.max(0,Number(years.value)||0));
    const customerN=Math.max(0,Number(customers.value)||0);
    const arpuN=Math.max(0,Number(arpu.value)||0);
    progFill.style.width='58%';progTxt.textContent='58%';await new Promise(r=>setTimeout(r,0));
    const tam=populationN*priceN;
    const sam=tam*service/100;
    const som=sam*obtain/100;
    const bottom=customerN*arpuN;
    const factor=Math.pow(1+growth,yrs);
    const rows=[
      {name:'TAM',value:tam,share:100,future:tam*factor,meaning:'Entire market demand'},
      {name:'SAM',value:sam,share:tam?sam/tam*100:0,future:sam*factor,meaning:'Market you can serve'},
      {name:'SOM',value:som,share:tam?som/tam*100:0,future:som*factor,meaning:'Share you can win'}
    ];
    const gap=tam?Math.abs(som-bottom)/tam*100:0;
    const implied=tam?Math.round(som/priceN):0;
    const details=[
      ['Potential customers',fmt(populationN)],
      ['Annual price per customer',money(priceN)],
      ['Serviceable share',fmt(service,1)+'%'],
      ['Obtainable share of SAM',fmt(obtain,1)+'%'],
      ['Projected annual growth',fmt(growth*100,1)+'% for '+yrs+' years'],
      ['Bottom-up customers × ARPU',`${fmt(customerN)} × ${money(arpuN)} = ${money(bottom)}`],
      ['Implied top-down customers',fmt(implied)],
      ['Gap between the two SOM estimates',fmt(gap,1)+'% of TAM']
    ];
    progFill.style.width='100%';progTxt.textContent='100%';
    render({money,moneyUnit:money(priceN),population:populationN,service,obtain,tam,sam,som,bottom,rows,details,gapPct:gap,years:yrs,priceN});
    calcBtn.disabled=false;
  }

  calcBtn.addEventListener('click',()=>{calculate().catch(e=>{calcBtn.disabled=false;console.error(e);});});
  resetBtn.addEventListener('click',()=>{
    currency.value='$';population.value='1000000';serviceable.value='20';obtainable.value='5';price.value='120';cagr.value='10';years.value='3';customers.value='2000';arpu.value='120';calculate().catch(()=>{});
  });
  copyBtn.addEventListener('click',async()=>{
    if(!last)return;
    const lines=['Market Size Estimate',`TAM: ${last.money(last.tam)}`,`SAM: ${last.money(last.sam)}`,`SOM: ${last.money(last.som)}`,`Bottom-up SOM: ${last.money(last.bottom)}`,`Obtainable share of TAM: ${fmt(last.obtain,1)}%`,`Gap between estimates: ${fmt(last.gapPct,1)}% of TAM`,'',`Layer | Value | Share of TAM | Projected in ${last.years} years`];
    last.rows.forEach(r=>lines.push(`${r.name} | ${last.money(r.value)} | ${fmt(r.share,1)}% | ${last.money(r.future)}`));
    lines.push('','Estimate only. Back every assumption with research.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Summary';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Summary';},1200);}
  });

  calculate().catch(()=>{});
}
