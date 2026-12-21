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
  function fmt(n,d=0){return Math.round(n*10**d)/10**d;}
  function num(n,d=0){return Math.round(n).toLocaleString('en-US',{maximumFractionDigits:d});}

  const CURRENCY=[['$','USD ($)'],['₹','INR (₹)'],['€','EUR (€)'],['£','GBP (£)'],['','No symbol']];
  const CTR_TABLE={1:28,2:15,3:11,4:8,5:6,6:5,7:4,8:3.2,9:2.6,10:2.1,11:1.8,12:1.6,13:1.4,14:1.3,15:1.2,16:1.1,17:1,18:0.9,19:0.8,20:0.7};
  function ctr(position){
    const p=Math.max(1,Math.round(position||1));
    if(p<=20)return CTR_TABLE[p]||0.7;
    if(p<=50)return 0.5;
    if(p<=100)return 0.2;
    return 0.05;
  }

  const header=el('div',card);
  header.appendChild(el('h2','margin:0 0 6px;font-size:1.15rem;color:var(--text,#f3f4f6);','SEO Traffic & Revenue Forecast Calculator'));
  header.appendChild(el('p',hint,'Estimate what moving a keyword up the search results could be worth. Enter monthly volume, current position, and a realistic target position; the tool applies an average CTR curve, counts extra clicks, and turns them into revenue using your conversion rate and order value. Compare several keywords and prioritise the biggest opportunity. Free and private.'));

  const inputCard=el('div',card+'display:grid;gap:10px;');
  const currency=sel(CURRENCY,'$');
  const keyword=inp('text','',{placeholder:'Keyword'});
  const volume=inp('number','12000',{min:'0',step:'1'});
  const currentPos=inp('number','8',{min:'1',step:'1'});
  const targetPos=inp('number','3',{min:'1',step:'1'});
  const conversion=inp('number','2.5',{min:'0',max:'100',step:'0.1'});
  const orderValue=inp('number','80',{min:'0',step:'1'});
  const g=grid();
  g.appendChild(field('Currency',currency));
  g.appendChild(field('Keyword',keyword));
  g.appendChild(field('Monthly search volume',volume));
  g.appendChild(field('Current position',currentPos));
  g.appendChild(field('Target position',targetPos));
  g.appendChild(field('Conversion rate (%)',conversion));
  g.appendChild(field('Order / lead value',orderValue));
  inputCard.appendChild(g);
  inputCard.appendChild(el('p',hint,'CTR estimates are broad industry averages: position 1 is about 28%, position 3 about 11%, and position 10 about 2%. Real CTR depends on the SERP layout, title, and snippet.'));

  const actions=el('div','display:flex;gap:10px;flex-wrap:wrap;align-items:center;');
  const addBtn=el('button',btnPri,'Add Keyword');addBtn.type='button';
  const exampleBtn=el('button',btn,'Load Example');exampleBtn.type='button';
  const clearBtn=el('button',btn,'Clear All');clearBtn.type='button';
  const copyBtn=el('button',btn,'Copy Report');copyBtn.type='button';
  actions.appendChild(addBtn);actions.appendChild(exampleBtn);actions.appendChild(clearBtn);actions.appendChild(copyBtn);

  const resultCard=el('div',card+'display:grid;gap:14px;');
  const hero=el('div','padding:18px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(34,197,94,0.12));border:1px solid rgba(99,102,241,0.3);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;');
  function stat(t,color,size){const b=el('div');b.appendChild(el('div','font-size:0.78rem;color:var(--text-muted,#9aa4b2);',t));const v=el('div','font-size:'+size+';font-weight:900;line-height:1.2;color:'+color+';word-break:break-word;','—');b.appendChild(v);return {box:b,v};}
  const clicksStat=stat('Extra clicks / month','#7dd3fc','1.9rem');
  const revenueStat=stat('Revenue gain / month','#86efac','1.9rem');
  const bestStat=stat('Top opportunity','#fbbf24','1.5rem');
  const countStat=stat('Keywords','#a5b4fc','1.7rem');
  hero.appendChild(clicksStat.box);hero.appendChild(revenueStat.box);hero.appendChild(bestStat.box);hero.appendChild(countStat.box);

  const barCard=el('div','display:grid;gap:6px;');
  const barTop=el('div','display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted,#9aa4b2);');
  barTop.appendChild(el('span','','Average opportunity score (relative to your best keyword)'));
  const barLabel=el('span','','0%');barTop.appendChild(barLabel);
  const track=el('div','height:12px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;');
  const fill=el('div','height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#22c55e);transition:width .15s;');
  track.appendChild(fill);barCard.appendChild(barTop);barCard.appendChild(track);

  const tableWrap=el('div','overflow-x:auto;');
  const table=el('table','width:100%;border-collapse:collapse;font-size:0.83rem;min-width:940px;');
  const thead=document.createElement('thead');const hr=document.createElement('tr');
  [['Keyword','left'],['Volume','right'],['Pos now','right'],['Target','right'],['CTR now','right'],['CTR target','right'],['Extra clicks','right'],['Revenue gain','right'],['Score','right'],['','right']].forEach(([t,a])=>hr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.76rem;`,t)));
  thead.appendChild(hr);table.appendChild(thead);
  const tbody=document.createElement('tbody');table.appendChild(tbody);tableWrap.appendChild(table);

  const detailWrap=el('div','overflow-x:auto;');
  const dt=el('table','width:100%;border-collapse:collapse;font-size:0.85rem;min-width:480px;');
  const dthead=document.createElement('thead');const dhr=document.createElement('tr');
  [['Latest keyword check','left'],['Value','left']].forEach(([t,a])=>dhr.appendChild(el('th',`padding:8px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));text-align:${a};color:var(--text-muted,#9aa4b2);font-size:0.78rem;`,t)));
  dthead.appendChild(dhr);dt.appendChild(dthead);
  const dtbody=document.createElement('tbody');dt.appendChild(dtbody);detailWrap.appendChild(dt);

  const tipsCard=el('div','padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);display:grid;gap:8px;');
  tipsCard.appendChild(el('div','font-weight:700;color:var(--text,#f3f4f6);','Forecast Notes'));
  const tips=el('ul','margin:0;padding-left:20px;color:var(--text-muted,#9aa4b2);font-size:0.85rem;line-height:1.6;');
  tipsCard.appendChild(tips);
  const disclaimer=el('p','margin:0;font-size:0.78rem;color:var(--text-muted,#9aa4b2);line-height:1.5;','This is a planning model using average CTR assumptions, not a guarantee of rankings or revenue. Validate volumes and conversion rates with your own analytics. Nothing you enter is uploaded.');
  resultCard.appendChild(hero);resultCard.appendChild(barCard);resultCard.appendChild(tableWrap);resultCard.appendChild(detailWrap);resultCard.appendChild(tipsCard);resultCard.appendChild(disclaimer);
  wrap.appendChild(header);wrap.appendChild(inputCard);wrap.appendChild(actions);wrap.appendChild(resultCard);
  container.replaceChildren(wrap);

  const keywords=[];
  let latest=null;
  function addKeyword(name,vol,cur,target,conv,value){
    keywords.push({name,vol,cur,target,conv,value});render();
  }
  addKeyword('best running shoes',18000,7,2,3,95);
  addKeyword('lightweight trail shoes',6500,12,4,2.5,110);
  addKeyword('mens marathon shoes',3200,5,3,4,120);

  function computeRow(k){
    const now=ctr(k.cur),next=ctr(k.target);
    const clicksNow=k.vol*now/100,clicksNext=k.vol*next/100;
    const gain=Math.max(0,clicksNext-clicksNow);
    const rev=gain*k.conv/100*k.value;
    return {...k,now,next,clicksNow,clicksNext,gain,rev};
  }
  function money(sym,n){return sym+num(n);}

  function render(){
    const sym=currency.value;
    const rows=keywords.map(computeRow);
    const maxRev=Math.max(0,...rows.map(r=>r.rev));
    rows.forEach(r=>{r.score=maxRev?r.rev/maxRev*100:0;});
    const totalClicks=rows.reduce((s,r)=>s+r.gain,0);
    const totalRev=rows.reduce((s,r)=>s+r.rev,0);
    const best=rows.slice().sort((a,b)=>b.rev-a.rev)[0];
    const avg=rows.length?rows.reduce((s,r)=>s+r.score,0)/rows.length:0;
    clicksStat.v.textContent=num(totalClicks);
    revenueStat.v.textContent=money(sym,totalRev);
    bestStat.v.textContent=best&&best.rev>0?best.name:'—';
    countStat.v.textContent=String(rows.length);
    fill.style.width=avg+'%';
    barLabel.textContent=fmt(avg)+'%';
    tbody.replaceChildren();
    rows.forEach((r,i)=>{
      const tr=document.createElement('tr');
      const rm=el('button',btn+';padding:6px 9px;font-size:0.78rem;','Remove');rm.type='button';
      rm.addEventListener('click',()=>{keywords.splice(i,1);render();});
      [r.name,num(r.vol),String(r.cur),String(r.target),fmt(r.now,1)+'%',fmt(r.next,1)+'%',num(r.gain),money(sym,r.rev),fmt(r.score)+'%'].forEach((v,j)=>tr.appendChild(el('td',`padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);${j===0?'color:var(--text,#f3f4f6);font-weight:700;':j===6||j===7?'color:#86efac;font-weight:700;':j===8?'color:#fbbf24;font-weight:800;':'color:var(--text-muted,#9aa4b2);'}`,v)));
      const cell=el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;');cell.appendChild(rm);tr.appendChild(cell);
      tbody.appendChild(tr);
    });
    if(!rows.length){const tr=document.createElement('tr');const td=el('td','padding:18px;text-align:center;color:var(--text-muted,#9aa4b2);','No keywords yet. Add one above to build a forecast.');td.colSpan=10;tr.appendChild(td);tbody.appendChild(tr);}
    if(latest){
      dtbody.replaceChildren();
      const r=computeRow(latest);
      [
        ['Keyword',r.name],
        ['Monthly clicks now',`${num(r.clicksNow)} at ${fmt(r.now,1)}% CTR`],
        ['Monthly clicks at target',`${num(r.clicksNext)} at ${fmt(r.next,1)}% CTR`],
        ['Extra clicks per month',num(r.gain)],
        ['Conversion rate',fmt(r.conv,1)+'%'],
        ['Order / lead value',money(sym,r.value)],
        ['Estimated revenue gain',money(sym,r.rev)+' per month']
      ].forEach(d=>{
        const tr=document.createElement('tr');
        tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text-muted,#9aa4b2);font-weight:600;',d[0]));
        tr.appendChild(el('td','padding:8px;border-bottom:1px solid rgba(255,255,255,0.06);color:var(--text,#f3f4f6);',d[1]));
        dtbody.appendChild(tr);
      });
    }else{dtbody.replaceChildren();}
    tips.replaceChildren();
    [
      best&&best.rev>0?`Biggest opportunity: "${best.name}" with ${money(sym,best.rev)} per month at the target position.`:'Add a keyword to find your biggest opportunity.',
      `Across ${rows.length} keywords, reaching the targets could add about ${num(totalClicks)} clicks per month.`,
      'CTR estimates are averages from position 1 at 28% down to position 10 at 2%; featured snippets and ads change real results.',
      'Use a target position you can realistically reach in your timeframe, not always position 1.',
      'Prioritise keywords with high revenue scores, but also check ranking difficulty and content cost before you invest.'
    ].forEach(t=>tips.appendChild(el('li','',t)));
  }

  addBtn.addEventListener('click',()=>{
    const k={name:keyword.value.trim()||'Untitled keyword',vol:Math.max(0,Number(volume.value)||0),cur:Math.max(1,Number(currentPos.value)||1),target:Math.max(1,Number(targetPos.value)||1),conv:Math.min(100,Math.max(0,Number(conversion.value)||0)),value:Math.max(0,Number(orderValue.value)||0)};
    latest=k;keywords.push(k);keyword.value='';render();
  });
  exampleBtn.addEventListener('click',()=>{keyword.value='best running shoes';volume.value='18000';currentPos.value='7';targetPos.value='2';conversion.value='3';orderValue.value='95';render();});
  clearBtn.addEventListener('click',()=>{keywords.length=0;latest=null;render();});
  currency.addEventListener('change',render);
  copyBtn.addEventListener('click',async()=>{
    if(!keywords.length)return;
    const rows=keywords.map(computeRow);
    const maxRev=Math.max(0,...rows.map(r=>r.rev));
    const lines=['SEO Traffic & Revenue Forecast',`Keywords: ${rows.length}`,`Total extra clicks/month: ${num(rows.reduce((s,r)=>s+r.gain,0))}`,`Revenue gain/month: ${money(currency.value,rows.reduce((s,r)=>s+r.rev,0))}`,'','Keyword | Volume | Now | Target | CTR now | CTR target | Extra clicks | Revenue | Score'];
    rows.forEach(r=>lines.push(`${r.name} | ${num(r.vol)} | ${r.cur} | ${r.target} | ${fmt(r.now,1)}% | ${fmt(r.next,1)}% | ${num(r.gain)} | ${money(currency.value,r.rev)} | ${fmt(maxRev?r.rev/maxRev*100:0)}%`));
    lines.push('','Planning estimate. Validate with your own analytics.');
    try{await navigator.clipboard.writeText(lines.join('\n'));copyBtn.textContent='Copied!';setTimeout(()=>{copyBtn.textContent='Copy Report';},1200);}
    catch{copyBtn.textContent='Copy failed';setTimeout(()=>{copyBtn.textContent='Copy Report';},1200);}
  });

  render();
}
