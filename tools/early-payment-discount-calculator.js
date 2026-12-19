/*
 * Early Payment Discount Calculator — 100% client-side, private.
 * Calculates discount savings, deadlines, and the annualized cost of
 * forgoing a supplier early-payment discount (e.g. 2/10 Net 30).
 */

const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD','AED','SGD','CHF','JPY','CNY','BRL','ZAR','NGN'];
const PRESETS = [
  { label: '2/10 Net 30', discount: 2, discountDays: 10, netDays: 30 },
  { label: '1/10 Net 30', discount: 1, discountDays: 10, netDays: 30 },
  { label: '2/15 Net 45', discount: 2, discountDays: 15, netDays: 45 },
  { label: '2/10 Net 60', discount: 2, discountDays: 10, netDays: 60 },
  { label: '1/15 Net 45', discount: 1, discountDays: 15, netDays: 45 },
  { label: 'Custom', discount: 2, discountDays: 10, netDays: 30 }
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
function fmtDate(iso){
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });
}
function addDays(iso, days){
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + Math.round(days));
  const pad = (x)=>String(x).padStart(2,'0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
function today(){
  const d = new Date();
  const pad = (x)=>String(x).padStart(2,'0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}

export function mount(container){
  container.textContent='';

  const currency = h('select',{id:'epd-currency',style:inputStyle}, ...CURRENCIES.map(c=>h('option',{value:c,text:c,selected:c==='USD'?'selected':null})));
  const preset = h('select',{id:'epd-preset',style:inputStyle}, ...PRESETS.map(p=>h('option',{value:p.label,text:p.label,selected:p.label==='2/10 Net 30'?'selected':null})));

  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }
  const amount = field('epd-amount','Invoice amount','number','5000',{min:'0',step:'any'});
  const invDate = field('epd-date','Invoice date','date',today());
  const discPct = field('epd-discount','Discount (%)','number','2',{min:'0',max:'100',step:'any'});
  const discDays = field('epd-discount-days','Discount within (days)','number','10',{min:'0',step:'1'});
  const netDays = field('epd-net-days','Net due (days)','number','30',{min:'0',step:'1'});

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'epd-results'});

  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function applyPreset(){
    const p = PRESETS.find(x=>x.label===preset.value);
    if (!p || p.label==='Custom') return;
    discPct.input.value = String(p.discount);
    discDays.input.value = String(p.discountDays);
    netDays.input.value = String(p.netDays);
  }

  function calc(){
    const code = currency.value;
    const invoiceAmount = Math.max(0, n(amount.input.value));
    const discountPercent = clamp(n(discPct.input.value), 0, 100);
    const dDays = Math.max(0, Math.round(n(discDays.input.value)));
    const nDays = Math.max(0, Math.round(n(netDays.input.value)));
    const date = invDate.input.value;
    const discountAmount = invoiceAmount * (discountPercent/100);
    const discountedPayment = invoiceAmount - discountAmount;
    const discountDeadline = addDays(date, dDays);
    const netDueDate = addDays(date, nDays);
    const daysEarly = Math.max(0, nDays - dDays);
    let apr = null;
    if (discountPercent > 0 && discountPercent < 100 && daysEarly > 0) {
      apr = (discountPercent / (100 - discountPercent)) * (365 / daysEarly) * 100;
    }
    return {code,invoiceAmount,discountPercent,dDays,nDays,date,discountAmount,discountedPayment,discountDeadline,netDueDate,daysEarly,apr};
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
    const aprText = t.apr === null ? 'N/A' : t.apr.toFixed(2) + '% APR';
    const aprColor = t.apr !== null && t.apr >= 20 ? '#ef4444' : (t.apr !== null ? '#f59e0b' : 'var(--text)');
    const grid = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;'},
      metric('Pay by discount date', money(t.discountedPayment,t.code), `Save ${money(t.discountAmount,t.code)}`, '#10b981'),
      metric('Discount deadline', fmtDate(t.discountDeadline), t.dDays + ' days from invoice date'),
      metric('Net due date', fmtDate(t.netDueDate), t.nDays + ' days from invoice date'),
      metric('Cost of missing discount', aprText, t.apr===null ? 'Need a valid discount and day gap' : 'Annualized cost of paying late instead of taking discount', aprColor)
    );
    const noteText = t.apr === null
      ? 'Enter a discount above 0% and make sure net days are greater than discount days to calculate the annualized cost.'
      : `If you skip the ${t.discountPercent}% discount, you effectively keep ${money(t.discountAmount,t.code)} for ${t.daysEarly} extra days — but that convenience costs about ${t.apr.toFixed(2)}% per year.`;
    const note = h('div',{style:`margin-top:14px;padding:12px 14px;border-radius:12px;background:${t.apr!==null && t.apr>=20 ? '#ef444418':'#f59e0b18'};border:1px solid ${t.apr!==null && t.apr>=20 ? '#ef444444':'#f59e0b44'};font-size:0.84rem;line-height:1.55;`,text:noteText});
    const formula = h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:12px;line-height:1.55;',text:'Formula: Annualized cost = (Discount% / (100 − Discount%)) × (365 / (Net days − Discount days)). This is a planning estimate, not financial advice.'});
    results.append(grid, note, formula);
  }

  function reportText(t){
    return [
      'Early Payment Discount Report',
      `Currency: ${t.code}`,
      `Invoice amount: ${money(t.invoiceAmount,t.code)}`,
      `Invoice date: ${fmtDate(t.date)} (${t.date || '—'})`,
      `Terms: ${t.discountPercent}% / ${t.dDays} Net ${t.nDays}`,
      `Discount amount: ${money(t.discountAmount,t.code)}`,
      `Pay by discount date: ${money(t.discountedPayment,t.code)}`,
      `Discount deadline: ${fmtDate(t.discountDeadline)} (${t.discountDeadline || '—'})`,
      `Net due date: ${fmtDate(t.netDueDate)} (${t.netDueDate || '—'})`,
      `Cost of missing discount: ${t.apr===null?'N/A':t.apr.toFixed(2)+'% APR'}`
    ].join('\n');
  }

  function downloadCsv(t){
    const rows = [
      ['Field','Value'],
      ['Currency',t.code],
      ['Invoice amount',t.invoiceAmount.toFixed(2)],
      ['Invoice date',t.date||''],
      ['Discount percent',t.discountPercent],
      ['Discount days',t.dDays],
      ['Net days',t.nDays],
      ['Discount amount',t.discountAmount.toFixed(2)],
      ['Discounted payment',t.discountedPayment.toFixed(2)],
      ['Discount deadline',t.discountDeadline||''],
      ['Net due date',t.netDueDate||''],
      ['Annualized cost of missing discount (%)', t.apr===null?'':t.apr.toFixed(4)]
    ];
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='early-payment-discount.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'epd-calc',text:'Calculate discount'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'epd-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'epd-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{
    const t=calc(); render(t);
    try { await navigator.clipboard.writeText(reportText(t)); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500); }
    catch(e){ copyBtn.textContent='Select + copy'; }
  });
  csvBtn.addEventListener('click', ()=>{ const t=calc(); render(t); animate('CSV ready', ()=>downloadCsv(t)); });
  resetBtn.addEventListener('click', ()=>{
    currency.value='USD'; preset.value='2/10 Net 30'; amount.input.value='5000'; invDate.input.value=today();
    discPct.input.value='2'; discDays.input.value='10'; netDays.input.value='30';
    results.textContent=''; setProgress(0,'Ready');
  });

  preset.addEventListener('change', ()=>{ applyPreset(); });
  [currency,amount.input,invDate.input,discPct.input,discDays.input,netDays.input].forEach(el=>{
    el.addEventListener('change', ()=>{});
  });

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Early Payment Discount Calculator (2/10 Net 30)'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'See how much you save by paying early, the exact discount deadline, and the real annualized cost of skipping a supplier discount. Everything runs in your browser.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'epd-currency',text:'Currency'}), currency),
        h('div',{}, h('label',{style:labelStyle,htmlFor:'epd-preset',text:'Payment terms preset'}), preset),
        amount.wrap, invDate.wrap, discPct.wrap, discDays.wrap, netDays.wrap
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar)
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Your discount result'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'Example: 2/10 Net 30 means a 2% discount if you pay within 10 days, otherwise the full amount is due in 30 days. Missing that discount can be more expensive than a short-term loan.'})
    )
  ));
}
