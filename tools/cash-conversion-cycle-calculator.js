/*
 * Cash Conversion Cycle (CCC) Calculator — 100% client-side, private.
 * CCC = DSO + DIO - DPO. Shows how many days cash is tied up in operations.
 */

const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD','AED','SGD','CHF','JPY','CNY','BRL','ZAR','NGN'];
const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const inputStyle = 'width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const labelStyle = 'display:block;font-size:0.8rem;font-weight:700;margin-top:10px;';
const btn = 'padding:10px 16px;border-radius:10px;border:none;background:var(--primary,#4f46e5);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;';
const ghost = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.86rem;font-weight:700;cursor:pointer;';

function h(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'style') node.style.cssText = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else if (k === 'htmlFor') node.htmlFor = v;
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return node;
}
function n(v){ const x=parseFloat(v); return Number.isFinite(x)?x:0; }
function clamp(v,min,max){ return Math.min(max, Math.max(min,v)); }
function money(v, code){
  try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code,maximumFractionDigits:0}).format(v); }
  catch(e){ return code+' '+Math.round(v).toLocaleString('en-US'); }
}
function daysText(v){ return (Math.round(v*10)/10).toFixed(1).replace(/\.0$/,'') + ' days'; }

export function mount(container){
  container.textContent='';
  const currency = h('select',{id:'ccc-currency',style:inputStyle}, ...CURRENCIES.map(c=>h('option',{value:c,text:c,selected:c==='USD'?'selected':null})));
  const mode = h('select',{id:'ccc-mode',style:inputStyle},
    h('option',{value:'amounts',text:'From amounts (revenue, COGS, balances)',selected:'selected'}),
    h('option',{value:'days',text:'I already know DSO / DIO / DPO days'})
  );
  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }
  const revenue = field('ccc-revenue','Annual revenue / credit sales','number','1000000',{min:'0',step:'any'});
  const cogs = field('ccc-cogs','Annual cost of goods sold (COGS)','number','600000',{min:'0',step:'any'});
  const ar = field('ccc-ar','Average accounts receivable','number','120000',{min:'0',step:'any'});
  const inv = field('ccc-inv','Average inventory','number','90000',{min:'0',step:'any'});
  const ap = field('ccc-ap','Average accounts payable','number','70000',{min:'0',step:'any'});
  const dsoIn = field('ccc-dso','DSO (days sales outstanding)','number','45',{min:'0',step:'any'});
  const dioIn = field('ccc-dio','DIO (inventory days)','number','55',{min:'0',step:'any'});
  const dpoIn = field('ccc-dpo','DPO (days payable outstanding)','number','35',{min:'0',step:'any'});
  const period = field('ccc-period','Days in period','number','365',{min:'1',step:'1'});

  const amountBlock = h('div',{id:'ccc-amount-block',class:'tm-ccc-grid',style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;'}, revenue.wrap,cogs.wrap,ar.wrap,inv.wrap,ap.wrap,period.wrap);
  const daysBlock = h('div',{id:'ccc-days-block',class:'tm-ccc-grid',style:'display:none;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;'}, dsoIn.wrap,dioIn.wrap,dpoIn.wrap);

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'ccc-results'});

  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function calc(){
    const code = currency.value;
    const days = Math.max(1, n(period.input.value) || 365);
    let dso, dio, dpo;
    if (mode.value === 'days') {
      dso = Math.max(0, n(dsoIn.input.value));
      dio = Math.max(0, n(dioIn.input.value));
      dpo = Math.max(0, n(dpoIn.input.value));
    } else {
      const rev = Math.max(0, n(revenue.input.value));
      const c = Math.max(0, n(cogs.input.value));
      dso = rev > 0 ? (Math.max(0,n(ar.input.value)) / rev) * days : 0;
      dio = c > 0 ? (Math.max(0,n(inv.input.value)) / c) * days : 0;
      dpo = c > 0 ? (Math.max(0,n(ap.input.value)) / c) * days : 0;
    }
    const ccc = dso + dio - dpo;
    const rev = Math.max(0, n(revenue.input.value));
    const c = Math.max(0, n(cogs.input.value));
    const cashTied = (ccc/365) * (mode.value==='days' ? (c || rev) : c);
    return {code,days,dso,dio,dpo,ccc,cashTied,rev,cogs:c};
  }

  function statusFor(ccc){
    if (ccc <= 30) return {label:'Strong', color:'#10b981', note:'Cash returns quickly. Keep watching receivables and inventory creep.'};
    if (ccc <= 60) return {label:'Typical', color:'#f59e0b', note:'Reasonable for many businesses. Small improvements in collections or inventory can free cash.'};
    return {label:'Cash is tied up', color:'#ef4444', note:'Money sits in stock or unpaid invoices for a long time. Focus on faster collections, leaner inventory, or better supplier terms.'};
  }

  function metric(label, value, sub, color){
    return h('div',{style:'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;'},
      h('div',{style:'font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;',text:label}),
      h('div',{style:`font-size:1.35rem;font-weight:800;margin-top:6px;color:${color||'var(--text)'};`,text:value}),
      sub ? h('div',{style:'font-size:0.76rem;color:var(--muted);margin-top:4px;line-height:1.45;',text:sub}) : null
    );
  }

  function render(t){
    results.textContent='';
    const st = statusFor(t.ccc);
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('Cash conversion cycle', daysText(t.ccc), 'DSO + DIO − DPO', st.color),
      metric('DSO', daysText(t.dso), 'How long customers take to pay'),
      metric('DIO', daysText(t.dio), 'How long inventory sits before sale'),
      metric('DPO', daysText(t.dpo), 'How long you take to pay suppliers')
    );
    const summary = h('div',{style:'margin-top:14px;display:grid;gap:8px;'},
      h('div',{style:`padding:12px 14px;border-radius:12px;background:${st.color}18;border:1px solid ${st.color}44;`},
        h('div',{style:`font-weight:800;color:${st.color};`,text:st.label}),
        h('div',{style:'font-size:0.84rem;color:var(--text);margin-top:4px;line-height:1.55;',text:st.note})
      )
    );
    if (t.cashTied > 0 && mode.value === 'amounts') {
      summary.appendChild(h('div',{style:'font-size:0.84rem;color:var(--muted);line-height:1.55;',text:`Approx. cash tied in the cycle: ${money(t.cashTied, t.code)} (based on COGS × CCC / 365). Lower CCC frees this working capital.`}));
    }
    const formula = h('p',{style:'font-size:0.8rem;color:var(--muted);margin-top:12px;line-height:1.55;',text:`Formula: CCC = DSO (${t.dso.toFixed(1)}) + DIO (${t.dio.toFixed(1)}) − DPO (${t.dpo.toFixed(1)}) = ${t.ccc.toFixed(1)} days.`});
    results.append(grid, summary, formula);
  }

  function reportText(t){
    const st = statusFor(t.ccc);
    return [
      'Cash Conversion Cycle (CCC) Report',
      `Currency: ${t.currency||t.code}`,
      `DSO: ${t.dso.toFixed(1)} days`,
      `DIO: ${t.dio.toFixed(1)} days`,
      `DPO: ${t.dpo.toFixed(1)} days`,
      `CCC: ${t.ccc.toFixed(1)} days`,
      `Status: ${st.label}`,
      t.cashTied>0 && mode.value==='amounts' ? `Approx. cash tied in cycle: ${money(t.cashTied,t.code)}` : '',
      `Note: ${st.note}`
    ].filter(Boolean).join('\n');
  }

  function downloadCsv(t){
    const rows = [
      ['Metric','Value'],
      ['DSO (days)',t.dso.toFixed(2)],
      ['DIO (days)',t.dio.toFixed(2)],
      ['DPO (days)',t.dpo.toFixed(2)],
      ['CCC (days)',t.ccc.toFixed(2)],
      ['Status',statusFor(t.ccc).label]
    ];
    if (mode.value==='amounts') rows.push(['Approx cash tied in cycle', t.cashTied.toFixed(2)]);
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='cash-conversion-cycle.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'ccc-calc',text:'Calculate CCC'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'ccc-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'ccc-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{
    const t=calc(); render(t);
    try { await navigator.clipboard.writeText(reportText(t)); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500); }
    catch(e){ copyBtn.textContent='Select + copy'; }
  });
  csvBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('CSV ready', ()=>downloadCsv(t)); });
  resetBtn.addEventListener('click', ()=>{
    mode.value='amounts'; currency.value='USD';
    revenue.input.value='1000000'; cogs.input.value='600000'; ar.input.value='120000'; inv.input.value='90000'; ap.input.value='70000'; period.input.value='365';
    dsoIn.input.value='45'; dioIn.input.value='55'; dpoIn.input.value='35';
    amountBlock.style.display='grid'; daysBlock.style.display='none';
    results.textContent=''; setProgress(0,'Ready');
  });

  mode.addEventListener('change', ()=>{
    const byDays = mode.value==='days';
    amountBlock.style.display = byDays ? 'none':'grid';
    daysBlock.style.display = byDays ? 'grid':'none';
  });
  [currency,mode,revenue.input,cogs.input,ar.input,inv.input,ap.input,period.input,dsoIn.input,dioIn.input,dpoIn.input]
    .forEach(el=>{ el.addEventListener('input', ()=>{}); el.addEventListener('change', ()=>{}); });

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Cash Conversion Cycle (CCC) Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'See how many days cash is tied up in your business. Enter balances or enter DSO/DIO/DPO directly — everything runs in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'ccc-currency',text:'Currency'}), currency),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'ccc-mode',text:'Input mode'}), mode)
      ),
      h('div',{style:'margin-top:10px;'}, amountBlock, daysBlock),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar)
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Your CCC result'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'A lower or negative CCC usually means cash comes back faster. Benchmarks vary a lot by industry, so compare against your own history.'})
    )
  ));
}
