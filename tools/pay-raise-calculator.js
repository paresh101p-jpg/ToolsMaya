/*
 * Pay Raise & Salary Increase Calculator — 100% client-side, private.
 * Calculates new pay after a raise (% / flat / new amount), with per-period
 * breakdown and an optional rough after-tax difference. No data leaves browser.
 */

const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD','AED','SGD','CHF','JPY','CNY','BRL','ZAR','NGN'];
const PERIODS = [
  { id:'hourly', label:'Hourly', toAnnual:(v,h,d)=>v*h*52 },
  { id:'daily', label:'Daily', toAnnual:(v,h,d)=>v*d*52 },
  { id:'weekly', label:'Weekly', toAnnual:(v,h,d)=>v*52 },
  { id:'biweekly', label:'Bi-weekly (every 2 weeks)', toAnnual:(v,h,d)=>v*26 },
  { id:'semimonthly', label:'Semi-monthly (twice a month)', toAnnual:(v,h,d)=>v*24 },
  { id:'monthly', label:'Monthly', toAnnual:(v,h,d)=>v*12 },
  { id:'yearly', label:'Yearly', toAnnual:(v,h,d)=>v }
];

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
  try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code,maximumFractionDigits:2}).format(v); }
  catch(e){ return code+' '+Number(v||0).toFixed(2); }
}
function money0(v, code){
  try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code,maximumFractionDigits:0}).format(v); }
  catch(e){ return code+' '+Math.round(v||0).toLocaleString('en-US'); }
}
function pct(v){ return (Math.round(v*100)/100).toFixed(2).replace(/\.00$/,'') + '%'; }

function annualToPeriod(annual, periodId, hoursPerWeek, daysPerWeek){
  switch(periodId){
    case 'hourly': return hoursPerWeek>0 ? annual/(hoursPerWeek*52) : 0;
    case 'daily': return daysPerWeek>0 ? annual/(daysPerWeek*52) : 0;
    case 'weekly': return annual/52;
    case 'biweekly': return annual/26;
    case 'semimonthly': return annual/24;
    case 'monthly': return annual/12;
    case 'yearly': return annual;
    default: return annual;
  }
}

export function mount(container){
  container.textContent='';

  const currency = h('select',{id:'pr-currency',style:inputStyle}, ...CURRENCIES.map(c=>h('option',{value:c,text:c,selected:c==='USD'?'selected':null})));
  const period = h('select',{id:'pr-period',style:inputStyle}, ...PERIODS.map(p=>h('option',{value:p.id,text:p.label,selected:p.id==='yearly'?'selected':null})));
  const raiseType = h('select',{id:'pr-raise-type',style:inputStyle},
    h('option',{value:'percent',text:'Percent increase (%)',selected:'selected'}),
    h('option',{value:'flat',text:'Flat increase amount'}),
    h('option',{value:'newpay',text:'New pay amount'})
  );

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }
  const currentPay = field('pr-current','Current pay','number','60000',{min:'0',step:'any'});
  const raiseValue = field('pr-raise-value','Raise value','number','10',{step:'any'});
  const hoursWeek = field('pr-hours','Hours per week (for hourly conversion)','number','40',{min:'1',step:'any'});
  const daysWeek = field('pr-days','Days per week (for daily conversion)','number','5',{min:'1',max:'7',step:'any'});
  const taxRate = field('pr-tax','Estimated tax rate % (optional, rough)','number','0',{min:'0',max:'100',step:'any'});

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'pr-results'});

  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function calc(){
    const code = currency.value;
    const periodId = period.value;
    const periodObj = PERIODS.find(p=>p.id===periodId) || PERIODS[6];
    const hpw = clamp(n(hoursWeek.input.value)||40,1,168);
    const dpw = clamp(n(daysWeek.input.value)||5,1,7);
    const cur = Math.max(0, n(currentPay.input.value));
    const rv = n(raiseValue.input.value);
    const type = raiseType.value;
    const annualCurrent = periodObj.toAnnual(cur, hpw, dpw);

    let annualNew = annualCurrent;
    let increaseAnnual = 0;
    if (type === 'percent') {
      increaseAnnual = annualCurrent * (rv/100);
      annualNew = annualCurrent + increaseAnnual;
    } else if (type === 'flat') {
      const flatAnnual = periodObj.toAnnual(rv, hpw, dpw);
      increaseAnnual = flatAnnual;
      annualNew = annualCurrent + flatAnnual;
    } else { // newpay
      annualNew = periodObj.toAnnual(Math.max(0, rv), hpw, dpw);
      increaseAnnual = annualNew - annualCurrent;
    }
    if (annualNew < 0) annualNew = 0;
    increaseAnnual = annualNew - annualCurrent;
    const pctIncrease = annualCurrent > 0 ? (increaseAnnual/annualCurrent)*100 : (annualNew>0 ? 100 : 0);

    const tax = clamp(n(taxRate.input.value), 0, 100);
    const afterTaxAnnualCurrent = annualCurrent * (1 - tax/100);
    const afterTaxAnnualNew = annualNew * (1 - tax/100);
    const afterTaxIncreaseAnnual = afterTaxAnnualNew - afterTaxAnnualCurrent;

    return {code, periodId, periodLabel: periodObj.label, hpw, dpw, cur, rv, type, annualCurrent, annualNew, increaseAnnual, pctIncrease, tax, afterTaxAnnualCurrent, afterTaxAnnualNew, afterTaxIncreaseAnnual};
  }

  function metric(label,value,sub,color){
    return h('div',{style:'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;'},
      h('div',{style:'font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;',text:label}),
      h('div',{style:`font-size:1.28rem;font-weight:800;margin-top:6px;color:${color||'var(--text)'};`,text:value}),
      sub ? h('div',{style:'font-size:0.76rem;color:var(--muted);margin-top:4px;line-height:1.45;',text:sub}) : null
    );
  }

  function render(t){
    results.textContent='';
    const newInPeriod = annualToPeriod(t.annualNew, t.periodId, t.hpw, t.dpw);
    const incInPeriod = annualToPeriod(t.increaseAnnual, t.periodId, t.hpw, t.dpw);
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('New pay ('+t.periodLabel.toLowerCase()+')', money(newInPeriod,t.code), `Was ${money(t.cur,t.code)}`, '#10b981'),
      metric('Pay increase', money(incInPeriod,t.code), `Per ${t.periodLabel.toLowerCase()}`, t.increaseAnnual>=0?'#10b981':'#ef4444'),
      metric('Percent change', pct(t.pctIncrease), 'Based on annualized pay', t.increaseAnnual>=0?'#10b981':'#ef4444'),
      metric('New yearly pay', money0(t.annualNew,t.code), `Increase ${money0(t.increaseAnnual,t.code)}/year`)
    );

    // breakdown table
    const rows = PERIODS.map(p=>{
      const curV = annualToPeriod(t.annualCurrent, p.id, t.hpw, t.dpw);
      const newV = annualToPeriod(t.annualNew, p.id, t.hpw, t.dpw);
      const diff = newV - curV;
      return {label:p.label, curV, newV, diff};
    });
    const tableWrap = h('div',{style:'overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:14px;'});
    const tbl = h('table',{style:'width:100%;border-collapse:collapse;min-width:520px;font-size:0.84rem;'},
      h('thead',{}, h('tr',{},
        h('th',{style:'text-align:left;padding:8px 6px;border-bottom:1px solid var(--border-outer);',text:'Pay period'}),
        h('th',{style:'text-align:right;padding:8px 6px;border-bottom:1px solid var(--border-outer);',text:'Current'}),
        h('th',{style:'text-align:right;padding:8px 6px;border-bottom:1px solid var(--border-outer);',text:'New pay'}),
        h('th',{style:'text-align:right;padding:8px 6px;border-bottom:1px solid var(--border-outer);',text:'Increase'})
      )),
      h('tbody',{}, ...rows.map(r=>h('tr',{},
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);font-weight:'+(r.label===t.periodLabel?'700':'400'),text:r.label}),
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);text-align:right;',text:money(r.curV,t.code)}),
        h('td',{style:'padding:7px 6px;border-bottom:1px solid var(--border-outer);text-align:right;font-weight:700;',text:money(r.newV,t.code)}),
        h('td',{style:`padding:7px 6px;border-bottom:1px solid var(--border-outer);text-align:right;color:${r.diff>=0?'#10b981':'#ef4444'};`,text:(r.diff>=0?'+':'')+money(r.diff,t.code)})
      )))
    );
    tableWrap.appendChild(tbl);

    const after = h('div',{style:'margin-top:14px;display:grid;gap:8px;'});
    if (t.tax > 0) {
      after.appendChild(h('div',{style:'padding:12px 14px;border-radius:12px;background:#6366f118;border:1px solid #6366f144;font-size:0.84rem;line-height:1.55;'},
        h('div',{style:'font-weight:800;color:#6366f1;',text:'Rough after-tax estimate ('+pct(t.tax)+' tax rate)'}),
        h('div',{style:'margin-top:4px;color:var(--text);',text:`New yearly after tax: ${money0(t.afterTaxAnnualNew,t.code)} (was ${money0(t.afterTaxAnnualCurrent,t.code)}). Extra take-home: about ${money0(t.afterTaxIncreaseAnnual,t.code)}/year or ${money(t.afterTaxIncreaseAnnual/12,t.code)}/month.`}),
        h('div',{style:'margin-top:4px;color:var(--muted);font-size:0.76rem;',text:'Estimate only. Real take-home depends on your country, tax brackets, deductions, and benefits.'})
      ));
    } else {
      after.appendChild(h('p',{style:'font-size:0.78rem;color:var(--muted);margin:0;line-height:1.55;',text:'Tip: add an estimated tax rate to see a rough after-tax difference. Actual take-home varies by location and deductions.'}));
    }

    results.append(grid, tableWrap, after);
  }

  function reportText(t){
    const newInPeriod = annualToPeriod(t.annualNew, t.periodId, t.hpw, t.dpw);
    const incInPeriod = annualToPeriod(t.increaseAnnual, t.periodId, t.hpw, t.dpw);
    const lines = [
      'Pay Raise / Salary Increase Report',
      `Currency: ${t.code}`,
      `Current pay: ${money(t.cur,t.code)} (${t.periodLabel})`,
      `Raise input: ${t.type==='percent'?pct(t.rv): (t.type==='newpay'?'New pay ':'Flat ')+money(t.rv,t.code)}`,
      `New pay: ${money(newInPeriod,t.code)} (${t.periodLabel})`,
      `Increase: ${money(incInPeriod,t.code)} (${pct(t.pctIncrease)})`,
      `New yearly pay: ${money(t.annualNew,t.code)}`,
      `Yearly increase: ${money(t.increaseAnnual,t.code)}`,
      '',
      'Breakdown:'
    ];
    PERIODS.forEach(p=>{
      const c = annualToPeriod(t.annualCurrent,p.id,t.hpw,t.dpw);
      const nv = annualToPeriod(t.annualNew,p.id,t.hpw,t.dpw);
      lines.push(`${p.label}: ${money(c,t.code)} -> ${money(nv,t.code)} (+${money(nv-c,t.code)})`);
    });
    if (t.tax>0) {
      lines.push('', `Rough after-tax (${pct(t.tax)}): ${money(t.afterTaxAnnualNew,t.code)}/year (extra ${money(t.afterTaxIncreaseAnnual,t.code)}/year)`);
    }
    lines.push('', 'Note: Gross pay estimate. Taxes and deductions vary by location.');
    return lines.join('\n');
  }

  function downloadCsv(t){
    const rows = [['Period','Current','New pay','Increase']];
    PERIODS.forEach(p=>{
      const c = annualToPeriod(t.annualCurrent,p.id,t.hpw,t.dpw);
      const nv = annualToPeriod(t.annualNew,p.id,t.hpw,t.dpw);
      rows.push([p.label,c.toFixed(2),nv.toFixed(2),(nv-c).toFixed(2)]);
    });
    rows.push([]);
    rows.push(['New yearly pay','',t.annualNew.toFixed(2),'']);
    rows.push(['Yearly increase','',t.increaseAnnual.toFixed(2),'']);
    rows.push(['Percent change','','',t.pctIncrease.toFixed(4)+'%']);
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='pay-raise-calculator.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'pr-calc',text:'Calculate raise'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'pr-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'pr-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{
    const t=calc(); render(t);
    try { await navigator.clipboard.writeText(reportText(t)); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500); }
    catch(e){ copyBtn.textContent='Select + copy'; }
  });
  csvBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('CSV ready', ()=>downloadCsv(t)); });
  resetBtn.addEventListener('click', ()=>{
    currency.value='USD'; period.value='yearly'; raiseType.value='percent';
    currentPay.input.value='60000'; raiseValue.input.value='10';
    hoursWeek.input.value='40'; daysWeek.input.value='5'; taxRate.input.value='0';
    results.textContent=''; setProgress(0,'Ready');
  });

  raiseType.addEventListener('change', ()=>{
    const t = raiseType.value;
    const lbl = t==='percent' ? 'Raise value (%)' : (t==='flat' ? 'Raise amount (same period as current pay)' : 'New pay amount (same period as current pay)');
    raiseValue.wrap.querySelector('label').textContent = lbl;
    if (t==='percent' && (raiseValue.input.value==='' || raiseValue.input.value==='0')) raiseValue.input.value='10';
    if (t==='newpay' && n(raiseValue.input.value)===0) raiseValue.input.value = currentPay.input.value;
  });

  // init label
  raiseValue.wrap.querySelector('label').textContent = 'Raise value (%)';

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Pay Raise & Salary Increase Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'See your new pay after a raise — by percent, flat amount, or new salary. Get a full per-period breakdown, all in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'pr-currency',text:'Currency'}), currency),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'pr-period',text:'Current pay period'}), period),
        currentPay.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'pr-raise-type',text:'Raise type'}), raiseType),
        raiseValue.wrap,
        hoursWeek.wrap, daysWeek.wrap, taxRate.wrap
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar)
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Your raise breakdown'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'Gross pay estimates only. Taxes, deductions, bonuses, overtime and benefits vary by person and location. The after-tax figure is a rough estimate using the rate you enter.'})
    )
  ));
}
