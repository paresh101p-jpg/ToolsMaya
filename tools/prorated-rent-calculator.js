/*
 * Prorated Rent Calculator — 100% client-side, private.
 * Calculates prorated rent for a partial month (move-in / move-out) using
 * actual days in month, 30-day, or 365-day yearly proration.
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
  try { return new Intl.NumberFormat('en-US',{style:'currency',currency:code,maximumFractionDigits:2}).format(v); }
  catch(e){ return code+' '+Number(v||0).toFixed(2); }
}
function pad2(x){ return String(x).padStart(2,'0'); }
function todayIso(){
  const d=new Date(); return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
}
function monthIso(d=new Date()){ return `${d.getFullYear()}-${pad2(d.getMonth()+1)}`; }
function parseIso(iso){
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y,m,day] = iso.split('-').map(Number);
  const dt = new Date(y, m-1, day);
  if (dt.getFullYear()!==y || dt.getMonth()!==m-1 || dt.getDate()!==day) return null;
  return {y,m,day,date:dt};
}
function parseMonth(ym){
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return null;
  const [y,m]=ym.split('-').map(Number);
  if (m<1||m>12) return null;
  return {y,m};
}
function daysInMonth(y,m){ return new Date(y, m, 0).getDate(); } // m is 1-12
function isoFromParts(y,m,d){ return `${y}-${pad2(m)}-${pad2(d)}`; }
function fmtDate(iso){
  const p=parseIso(iso); if(!p) return iso || '—';
  return p.date.toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
}
function sameMonth(a,b){ return a && b && a.y===b.y && a.m===b.m; }

function calcProration({monthlyRent, extraMonthly, billingMonth, moveIn, moveOut, method}){
  const bm = parseMonth(billingMonth);
  if (!bm) return {error:'Choose a valid billing month.'};
  const dim = daysInMonth(bm.y,bm.m);
  const monthStart = isoFromParts(bm.y,bm.m,1);
  const monthEnd = isoFromParts(bm.y,bm.m,dim);

  const mi = moveIn ? parseIso(moveIn) : null;
  const mo = moveOut ? parseIso(moveOut) : null;

  let startDay = 1;
  let endDay = dim;
  let note = 'Full month charged (no move-in/move-out date inside this billing month).';

  if (mi && sameMonth(mi,bm) && mo && sameMonth(mo,bm)) {
    startDay = Math.min(mi.day, mo.day);
    endDay = Math.max(mi.day, mo.day);
    note = 'Charged from move-in to move-out (inclusive) within the same billing month.';
  } else if (mi && sameMonth(mi,bm)) {
    startDay = mi.day;
    endDay = dim;
    note = 'Move-in month: charged from move-in date through the end of the month (inclusive).';
  } else if (mo && sameMonth(mo,bm)) {
    startDay = 1;
    endDay = mo.day;
    note = 'Move-out month: charged from the first day through move-out date (inclusive).';
  } else if (mi && !sameMonth(mi,bm)) {
    const miBefore = (mi.y < bm.y) || (mi.y===bm.y && mi.m < bm.m);
    const moAfter = !mo || (mo.y > bm.y) || (mo.y===bm.y && mo.m > bm.m);
    const moIsBefore = mo && ((mo.y < bm.y) || (mo.y===bm.y && mo.m < bm.m));
    if (moIsBefore) {
      return {error:'Move-out is before this billing month. Pick the month that contains the move-out date.'};
    }
    if (miBefore && moAfter) {
      // full month, tenant already in
      startDay=1; endDay=dim;
      note = 'Move-in was before this month and move-out is after (or not set) — full month charged.';
    } else {
      return {error:'Move-in is after this billing month. Pick the month that contains the move-in date.'};
    }
  } else if (mo && !sameMonth(mo,bm)) {
    const moBefore = (mo.y < bm.y) || (mo.y===bm.y && mo.m < bm.m);
    if (moBefore) return {error:'Move-out is before this billing month. Pick the month that contains the move-out date.'};
    // move-out after billing month, no move-in in month => full month
    startDay=1; endDay=dim; note='Move-out is after this billing month — full month charged.';
  }

  const daysCharged = Math.max(0, endDay - startDay + 1);
  const rent = Math.max(0, n(monthlyRent));
  const extra = Math.max(0, n(extraMonthly));
  const base = rent + extra;

  let dailyRateRent = 0;
  let methodLabel = '';
  let denominator = dim;
  if (method === '30day') {
    denominator = 30;
    dailyRateRent = rent / 30;
    methodLabel = '30-day month (monthly ÷ 30)';
  } else if (method === '365') {
    denominator = 365;
    dailyRateRent = (rent * 12) / 365;
    methodLabel = 'Yearly (monthly × 12 ÷ 365)';
  } else {
    denominator = dim;
    dailyRateRent = rent / dim;
    methodLabel = 'Actual days in billing month (monthly ÷ days in month)';
  }

  const dailyRateExtra = (method==='30day') ? (extra/30) : (method==='365' ? (extra*12/365) : (extra/dim));
  const proratedRent = dailyRateRent * daysCharged;
  const proratedExtra = dailyRateExtra * daysCharged;
  const total = proratedRent + proratedExtra;

  return {
    billingMonth, bm, dim, monthStart, monthEnd,
    startDay, endDay, daysCharged,
    rent, extra, base,
    dailyRateRent, dailyRateExtra, dailyRateTotal: dailyRateRent + dailyRateExtra,
    proratedRent, proratedExtra, total,
    method, methodLabel, denominator, note,
    chargeStart: isoFromParts(bm.y,bm.m,startDay),
    chargeEnd: isoFromParts(bm.y,bm.m,endDay)
  };
}

export function mount(container){
  container.textContent='';

  const currency = h('select',{id:'prr-currency',style:inputStyle}, ...CURRENCIES.map(c=>h('option',{value:c,text:c,selected:c==='USD'?'selected':null})));
  const method = h('select',{id:'prr-method',style:inputStyle},
    h('option',{value:'actual',text:'Actual days in month (recommended)',selected:'selected'}),
    h('option',{value:'30day',text:'30-day month (banker’s month)'}),
    h('option',{value:'365',text:'Yearly average (monthly × 12 ÷ 365)'})
  );
  function field(id,label,type,value,attrs={}){
    const input = h('input',{id,type,value,style:inputStyle,...attrs});
    return {wrap:h('div',{}, h('label',{style:labelStyle,htmlFor:id,text:label}), input), input};
  }

  const now = new Date();
  const thisMonth = monthIso(now);
  const defaultMoveIn = isoFromParts(now.getFullYear(), now.getMonth()+1, Math.min(15, daysInMonth(now.getFullYear(), now.getMonth()+1)));

  const monthlyRent = field('prr-rent','Monthly rent','number','1500',{min:'0',step:'any'});
  const extra = field('prr-extra','Monthly utilities/parking (optional)','number','0',{min:'0',step:'any'});
  const billingMonth = field('prr-month','Billing month','month',thisMonth);
  const moveIn = field('prr-move-in','Move-in date (optional)','date',defaultMoveIn);
  const moveOut = field('prr-move-out','Move-out date (optional)','date','');
  const secondMonth = field('prr-second-month','Second partial month (optional, e.g. move-out month)','month','');

  const progressBar = h('div',{style:'height:100%;width:0%;background:var(--primary,#4f46e5);transition:width .12s linear;'});
  const progressLabel = h('span',{style:'font-size:0.82rem;color:var(--muted);font-weight:700;',text:'Ready'});
  const results = h('div',{id:'prr-results'});

  function setProgress(p,label){ progressBar.style.width=clamp(p,0,100)+'%'; progressLabel.textContent=label; }

  function renderBlock(r, code, title){
    if (r.error) {
      return h('div',{style:'padding:12px 14px;border-radius:12px;background:#ef444418;border:1px solid #ef444444;color:#ef4444;font-size:0.84rem;',text:r.error});
    }
    const rows = [
      ['Billing month', `${r.bm.y}-${pad2(r.bm.m)} (${r.dim} days)`],
      ['Charge period', `${fmtDate(r.chargeStart)} to ${fmtDate(r.chargeEnd)}`],
      ['Days charged', `${r.daysCharged} of ${r.dim} day(s)`],
      ['Proration method', r.methodLabel],
      ['Daily rent rate', money(r.dailyRateRent, code)],
      ['Daily extras rate', money(r.dailyRateExtra, code)],
      ['Prorated rent', money(r.proratedRent, code)],
      ['Prorated extras', money(r.proratedExtra, code)],
      ['Total prorated amount', money(r.total, code)]
    ];
    const box = h('div',{style:'background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;'});
    box.appendChild(h('div',{style:'font-weight:800;margin-bottom:8px;',text:title}));
    box.appendChild(h('div',{style:`font-size:1.5rem;font-weight:800;color:var(--primary,#4f46e5);`,text:money(r.total, code)}));
    box.appendChild(h('div',{style:'font-size:0.8rem;color:var(--muted);margin-top:4px;margin-bottom:10px;',text:`${r.daysCharged} day(s) × ${money(r.dailyRateTotal, code)}/day`}));
    rows.forEach(([k,v])=>{
      box.appendChild(h('div',{style:'display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px dashed var(--border-outer);font-size:0.84rem;'},
        h('span',{style:'color:var(--muted);',text:k}), h('span',{style:'font-weight:700;text-align:right;',text:v})
      ));
    });
    box.appendChild(h('p',{style:'font-size:0.77rem;color:var(--muted);margin:10px 0 0;line-height:1.5;',text:r.note}));
    return box;
  }

  function computeAll(){
    const code = currency.value;
    const first = calcProration({
      monthlyRent: monthlyRent.input.value,
      extraMonthly: extra.input.value,
      billingMonth: billingMonth.input.value,
      moveIn: moveIn.input.value,
      moveOut: moveOut.input.value,
      method: method.value
    });
    let second = null;
    const sm = secondMonth.input.value;
    if (sm) {
      second = calcProration({
        monthlyRent: monthlyRent.input.value,
        extraMonthly: extra.input.value,
        billingMonth: sm,
        moveIn: moveIn.input.value,
        moveOut: moveOut.input.value,
        method: method.value
      });
    }
    return {code, first, second};
  }

  function render(){
    const {code, first, second} = computeAll();
    results.textContent='';
    const wrap = h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;'});
    wrap.appendChild(renderBlock(first, code, 'Primary billing month'));
    if (second) wrap.appendChild(renderBlock(second, code, 'Second partial month'));
    results.appendChild(wrap);
    if (!first.error) {
      const combined = first.total + (second && !second.error ? second.total : 0);
      const summary = h('div',{id:'prr-summary',style:'margin-top:12px;padding:12px 14px;border-radius:12px;background:#10b98118;border:1px solid #10b98144;font-size:0.86rem;line-height:1.55;'},
        h('strong',{text:'Total prorated: '+money(combined, code)}),
        h('div',{style:'color:var(--muted);margin-top:4px;',text: second && !second.error ? 'Includes both partial months shown above.' : 'For one partial month. Add a second partial month if your move-in and move-out fall in different months.'})
      );
      results.appendChild(summary);
    }
  }

  function reportText(){
    const {code, first, second} = computeAll();
    const lines = ['Prorated Rent Report','Currency: '+code,''];
    function block(r,label){
      if (!r) return;
      lines.push(label);
      if (r.error) { lines.push('Error: '+r.error,''); return; }
      lines.push(`Billing month: ${r.bm.y}-${pad2(r.bm.m)} (${r.dim} days)`);
      lines.push(`Charge period: ${fmtDate(r.chargeStart)} to ${fmtDate(r.chargeEnd)}`);
      lines.push(`Days charged: ${r.daysCharged}`);
      lines.push(`Method: ${r.methodLabel}`);
      lines.push(`Monthly rent: ${money(r.rent,code)}`);
      lines.push(`Monthly extras: ${money(r.extra,code)}`);
      lines.push(`Daily rent rate: ${money(r.dailyRateRent,code)}`);
      lines.push(`Daily extras rate: ${money(r.dailyRateExtra,code)}`);
      lines.push(`Prorated rent: ${money(r.proratedRent,code)}`);
      lines.push(`Prorated extras: ${money(r.proratedExtra,code)}`);
      lines.push(`Total prorated: ${money(r.total,code)}`);
      lines.push(`Note: ${r.note}`,'');
    }
    block(first,'Primary billing month');
    if (second) block(second,'Second partial month');
    if (!first.error) {
      const combined = first.total + (second && !second.error ? second.total : 0);
      lines.push('Combined total: '+money(combined,code));
    }
    lines.push('', 'Estimate only. Confirm proration method in your lease.');
    return lines.join('\n');
  }

  function downloadCsv(){
    const {code, first, second} = computeAll();
    const rows = [['Section','Billing month','Charge start','Charge end','Days charged','Days in month','Method','Monthly rent','Monthly extras','Daily rent rate','Daily extras rate','Prorated rent','Prorated extras','Total prorated','Note']];
    function add(r,label){
      if (!r) return;
      if (r.error) { rows.push([label,'','','','','','','','','','','','','',r.error]); return; }
      rows.push([label, `${r.bm.y}-${pad2(r.bm.m)}`, r.chargeStart, r.chargeEnd, r.daysCharged, r.dim, r.methodLabel, r.rent.toFixed(2), r.extra.toFixed(2), r.dailyRateRent.toFixed(4), r.dailyRateExtra.toFixed(4), r.proratedRent.toFixed(2), r.proratedExtra.toFixed(2), r.total.toFixed(2), r.note]);
    }
    add(first,'Primary billing month');
    if (second) add(second,'Second partial month');
    const csv = rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download='prorated-rent.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }

  function animate(label, fn){
    let p=0; setProgress(0,'0%');
    const timer=setInterval(()=>{ p+=20; setProgress(p,p+'%'); if(p>=100){ clearInterval(timer); fn(); setProgress(100,label);} },45);
  }

  const calcBtn = h('button',{type:'button',style:btn,id:'prr-calc',text:'Calculate prorated rent'});
  const copyBtn = h('button',{type:'button',style:ghost,id:'prr-copy',text:'Copy report'});
  const csvBtn = h('button',{type:'button',style:ghost,id:'prr-csv',text:'Download CSV'});
  const resetBtn = h('button',{type:'button',style:ghost,text:'Reset'});

  calcBtn.addEventListener('click', ()=>{ render(); animate('100% — done', ()=>{}); });
  copyBtn.addEventListener('click', async ()=>{
    render();
    try { await navigator.clipboard.writeText(reportText()); copyBtn.textContent='Copied!'; setTimeout(()=>copyBtn.textContent='Copy report',1500); }
    catch(e){ copyBtn.textContent='Select + copy'; }
  });
  csvBtn.addEventListener('click', ()=>{ render(); animate('CSV ready', ()=>downloadCsv()); });
  resetBtn.addEventListener('click', ()=>{
    currency.value='USD'; method.value='actual';
    monthlyRent.input.value='1500'; extra.input.value='0';
    billingMonth.input.value=monthIso(new Date());
    moveIn.input.value=defaultMoveIn; moveOut.input.value=''; secondMonth.input.value='';
    results.textContent=''; setProgress(0,'Ready');
  });

  // when move-in changes, auto-set billing month to move-in month (helpful default)
  moveIn.input.addEventListener('change', ()=>{
    const p=parseIso(moveIn.input.value); if(p) billingMonth.input.value = `${p.y}-${pad2(p.m)}`;
  });

  container.appendChild(h('div',{style:'display:grid;gap:14px;width:100%;min-width:0;'},
    h('section',{style:card},
      h('h3',{style:'margin:0 0 8px;font-size:1.05rem;',text:'Prorated Rent Calculator'}),
      h('p',{style:'margin:0;font-size:0.85rem;color:var(--muted);line-height:1.55;',text:'Calculate prorated rent for a move-in or move-out. Pick a billing month, dates, and a proration method — all in your browser, no sign-up.'}),
      h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;'},
        h('div',{}, h('label',{style:labelStyle,htmlFor:'prr-currency',text:'Currency'}), currency),
        monthlyRent.wrap, extra.wrap,
        h('div',{}, h('label',{style:labelStyle,htmlFor:'prr-method',text:'Proration method'}), method),
        billingMonth.wrap, moveIn.wrap, moveOut.wrap, secondMonth.wrap
      ),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;'}, calcBtn, copyBtn, csvBtn, resetBtn, progressLabel),
      h('div',{style:'height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;overflow:hidden;margin-top:10px;'}, progressBar),
      h('p',{style:'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;',text:'Tip: For a move-in and a different-month move-out, calculate the first month, then set “Second partial month” to the move-out month.'})
    ),
    h('section',{style:card},
      h('h3',{style:'margin:0 0 10px;font-size:1rem;',text:'Prorated amount'}),
      results,
      h('p',{style:'font-size:0.78rem;color:var(--muted);margin-top:14px;line-height:1.55;',text:'Days are counted inclusive of the start and end date. Actual lease terms vary — confirm the proration method with your landlord or property manager.'})
    )
  ));
}
