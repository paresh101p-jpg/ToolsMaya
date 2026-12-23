export function mount(container) {
  const CURRENCIES = [
    { code:'USD', symbol:'$', name:'US Dollar' },{ code:'EUR', symbol:'€', name:'Euro' },{ code:'GBP', symbol:'£', name:'British Pound' },
    { code:'INR', symbol:'₹', name:'Indian Rupee' },{ code:'PKR', symbol:'Rs ', name:'Pakistani Rupee' },{ code:'BDT', symbol:'৳', name:'Bangladeshi Taka' },
    { code:'IDR', symbol:'Rp ', name:'Indonesian Rupiah' },{ code:'MYR', symbol:'RM ', name:'Malaysian Ringgit' },{ code:'SAR', symbol:'SAR ', name:'Saudi Riyal' },
    { code:'AED', symbol:'AED ', name:'UAE Dirham' },{ code:'QAR', symbol:'QAR ', name:'Qatari Riyal' },{ code:'TRY', symbol:'₺', name:'Turkish Lira' },
    { code:'EGP', symbol:'E£ ', name:'Egyptian Pound' },{ code:'NGN', symbol:'₦', name:'Nigerian Naira' },{ code:'CAD', symbol:'CA$', name:'Canadian Dollar' },
    { code:'AUD', symbol:'A$', name:'Australian Dollar' },{ code:'SGD', symbol:'S$', name:'Singapore Dollar' },{ code:'ZAR', symbol:'R ', name:'South African Rand' }
  ];
  const COUNTRIES = [
    {name:'United States',currency:'USD'},{name:'United Kingdom',currency:'GBP'},{name:'India',currency:'INR'},{name:'Pakistan',currency:'PKR'},
    {name:'Bangladesh',currency:'BDT'},{name:'Indonesia',currency:'IDR'},{name:'Malaysia',currency:'MYR'},{name:'Saudi Arabia',currency:'SAR'},
    {name:'United Arab Emirates',currency:'AED'},{name:'Qatar',currency:'QAR'},{name:'Turkey',currency:'TRY'},{name:'Egypt',currency:'EGP'},
    {name:'Nigeria',currency:'NGN'},{name:'Canada',currency:'CAD'},{name:'Australia',currency:'AUD'},{name:'Singapore',currency:'SGD'},
    {name:'South Africa',currency:'ZAR'},{name:'Germany',currency:'EUR'},{name:'France',currency:'EUR'},{name:'Other / Custom',currency:''}
  ];

  const wrap=document.createElement('div'); wrap.style.cssText='max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS='display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnP='padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG='padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const mkLabel=t=>{const l=document.createElement('label');l.textContent=t;l.style.cssText=labelS;return l;};
  const mkField=(t,el)=>{const d=document.createElement('div');d.appendChild(mkLabel(t));d.appendChild(el);return d;};
  const mkInput=(v,attrs={})=>{const i=document.createElement('input');i.type='number';i.value=v;i.style.cssText=inputS;i.min='0';i.step='0.01';Object.entries(attrs).forEach(([k,val])=>i.setAttribute(k,String(val)));return i;};
  const mkSelect=(items,gl,gv)=>{const s=document.createElement('select');s.style.cssText=inputS;items.forEach(it=>{const o=document.createElement('option');o.textContent=gl(it);o.value=gv(it);s.appendChild(o);});return s;};

  const head=document.createElement('div'); head.style.cssText=card+'display:grid;gap:8px;';
  const title=document.createElement('div'); title.style.cssText='font-size:1.15rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='Zakat Calculator (Gold, Silver, Cash & Assets)';
  const sub=document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  sub.textContent='Estimate your Zakat (2.5%) based on your assets and liabilities. Choose your country/currency, set the Nisab (gold or silver), and get a clear breakdown. 100% client-side — no data is uploaded. This is a calculation aid, not a religious ruling.';
  head.appendChild(title); head.appendChild(sub);

  const settings=document.createElement('div'); settings.style.cssText=card+'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;';
  const countrySel=mkSelect(COUNTRIES,c=>c.name,c=>c.name); countrySel.value='United States';
  const currencySel=mkSelect(CURRENCIES,c=>`${c.code} — ${c.name}`,c=>c.code); currencySel.value='USD';
  const nisabBasis=mkSelect([{v:'gold',l:'Gold Nisab (87.48g)'},{v:'silver',l:'Silver Nisab (612.36g)'},{v:'manual',l:'Manual Nisab amount'}],x=>x.l,x=>x.v);
  const goldPrice=mkInput('75',{step:'0.01'}); // per gram
  const silverPrice=mkInput('1',{step:'0.01'});
  const manualNisab=mkInput('0',{step:'0.01'});
  const manualWrap=document.createElement('div'); manualWrap.style.display='none';
  manualWrap.appendChild(mkLabel('Manual Nisab amount')); manualWrap.appendChild(manualNisab);
  settings.appendChild(mkField('Country',countrySel));
  settings.appendChild(mkField('Currency',currencySel));
  settings.appendChild(mkField('Nisab basis',nisabBasis));
  settings.appendChild(mkField('Gold price (per gram)',goldPrice));
  settings.appendChild(mkField('Silver price (per gram)',silverPrice));
  settings.appendChild(manualWrap);
  const assetsCard=document.createElement('div'); assetsCard.style.cssText=card+'display:grid;gap:12px;';
  const assetsTitle=document.createElement('div'); assetsTitle.style.cssText='font-weight:800;color:var(--text,#f3f4f6);'; assetsTitle.textContent='Assets (What you own)';
  const assetsGrid=document.createElement('div'); assetsGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;';
  const cashInp=mkInput('0'); const goldInp=mkInput('0'); const silverInp=mkInput('0');
  const investmentsInp=mkInput('0'); const businessInp=mkInput('0'); const receivablesInp=mkInput('0'); const otherAssetsInp=mkInput('0');
  assetsGrid.appendChild(mkField('Cash (bank, wallet, savings)',cashInp));
  assetsGrid.appendChild(mkField('Gold value',goldInp));
  assetsGrid.appendChild(mkField('Silver value',silverInp));
  assetsGrid.appendChild(mkField('Investments / stocks / crypto',investmentsInp));
  assetsGrid.appendChild(mkField('Business inventory / assets',businessInp));
  assetsGrid.appendChild(mkField('Money owed to you',receivablesInp));
  assetsGrid.appendChild(mkField('Other zakatable assets',otherAssetsInp));
  assetsCard.appendChild(assetsTitle); assetsCard.appendChild(assetsGrid);

  const liabCard=document.createElement('div'); liabCard.style.cssText=card+'display:grid;gap:12px;';
  const liabTitle=document.createElement('div'); liabTitle.style.cssText='font-weight:800;color:var(--text,#f3f4f6);'; liabTitle.textContent='Liabilities (What you owe)';
  const liabGrid=document.createElement('div'); liabGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;';
  const debtsInp=mkInput('0'); const billsInp=mkInput('0'); const otherLiabInp=mkInput('0');
  liabGrid.appendChild(mkField('Short-term debts / loans due',debtsInp));
  liabGrid.appendChild(mkField('Bills / taxes due now',billsInp));
  liabGrid.appendChild(mkField('Other immediate liabilities',otherLiabInp));
  liabCard.appendChild(liabTitle); liabCard.appendChild(liabGrid);

  const progCard=document.createElement('div'); progCard.style.cssText=card+'display:none;gap:8px;';
  const progTop=document.createElement('div'); progTop.style.cssText='display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  const progLabel=document.createElement('span'); progLabel.textContent='Generating receipt...'; const progPct=document.createElement('span'); progPct.textContent='0%';
  progTop.appendChild(progLabel); progTop.appendChild(progPct);
  const progBg=document.createElement('div'); progBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar=document.createElement('div'); progBar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s;';
  progBg.appendChild(progBar); progCard.appendChild(progTop); progCard.appendChild(progBg);

  const results=document.createElement('div'); results.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;';
  function mkStat(label,color){ const b=document.createElement('div'); b.style.cssText=card+'text-align:center;padding:14px;'; const l=document.createElement('div'); l.style.cssText='font-size:0.72rem;text-transform:uppercase;letter-spacing:.04em;color:var(--text-muted,#9aa4b2);font-weight:700;'; l.textContent=label; const v=document.createElement('div'); v.style.cssText='font-size:1.35rem;font-weight:800;margin-top:6px;color:'+color+';'; v.textContent='—'; b.appendChild(l); b.appendChild(v); return {b,v}; }
  const sAssets=mkStat('Total Assets','#60a5fa'); const sLiab=mkStat('Total Liabilities','#f97316'); const sNet=mkStat('Net Zakatable Wealth','#a78bfa');
  const sNisab=mkStat('Nisab Threshold','#f59e0b'); const sZakat=mkStat('Zakat Due (2.5%)','#22c55e'); const sEligible=mkStat('Zakat Status','#e5e7eb');
  [sAssets,sLiab,sNet,sNisab,sZakat,sEligible].forEach(s=>results.appendChild(s.b));

  const actions=document.createElement('div'); actions.style.cssText=card+'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const calcBtn=document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate Zakat'; calcBtn.style.cssText=btnP;
  const receiptBtn=document.createElement('button'); receiptBtn.type='button'; receiptBtn.textContent='Download Receipt (PNG)'; receiptBtn.style.cssText=btnG;
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText=btnG;
  const status=document.createElement('div'); status.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);flex-basis:100%;min-height:1.2em;';
  actions.appendChild(calcBtn); actions.appendChild(receiptBtn); actions.appendChild(resetBtn); actions.appendChild(status);

  const note=document.createElement('div'); note.style.cssText=card+'font-size:0.8rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  note.textContent='Note: This calculator is for informational purposes only and is not a fatwa or financial advice. Nisab values (87.48g gold / 612.36g silver) and zakatable assets can vary by school of thought and personal situation. Please consult a qualified local scholar for your final ruling.';

  wrap.appendChild(head); wrap.appendChild(settings); wrap.appendChild(assetsCard); wrap.appendChild(liabCard); wrap.appendChild(progCard); wrap.appendChild(results); wrap.appendChild(actions); wrap.appendChild(note);
  container.replaceChildren(wrap);
  const $ = (el)=>el;
  function cur(){ return CURRENCIES.find(c=>c.code===currencySel.value) || CURRENCIES[0]; }
  function fmt(n){ const c=cur(); const v=Number(n); if(!Number.isFinite(v)) return c.symbol+'0.00'; const a=Math.abs(v); const d=a>=1?2:4; return c.symbol+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:d}); }
  function num(el){ return Math.max(0, parseFloat(el.value)||0); }
  function showProg(p,label){ progCard.style.display='grid'; const v=Math.max(0,Math.min(100,p)); progBar.style.width=v+'%'; progPct.textContent=Math.round(v)+'%'; if(label) progLabel.textContent=label; }
  function hideProg(){ progCard.style.display='none'; progBar.style.width='0%'; progPct.textContent='0%'; }
  function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }

  function getNisab(){
    const basis=nisabBasis.value;
    const gp=num(goldPrice); const sp=num(silverPrice);
    if (basis==='gold') return { amount: 87.48 * gp, label: 'Gold Nisab (87.48g)' };
    if (basis==='silver') return { amount: 612.36 * sp, label: 'Silver Nisab (612.36g)' };
    return { amount: num(manualNisab), label: 'Manual Nisab' };
  }

  function compute(){
    const assets = num(cashInp)+num(goldInp)+num(silverInp)+num(investmentsInp)+num(businessInp)+num(receivablesInp)+num(otherAssetsInp);
    const liab = num(debtsInp)+num(billsInp)+num(otherLiabInp);
    const net = Math.max(0, assets - liab);
    const nisab = getNisab();
    const eligible = nisab.amount > 0 ? net >= nisab.amount : false;
    const zakat = eligible ? net * 0.025 : 0;
    return {assets,liab,net,nisab,eligible,zakat};
  }

  function render(){
    const r=compute();
    sAssets.v.textContent=fmt(r.assets);
    sLiab.v.textContent=fmt(r.liab);
    sNet.v.textContent=fmt(r.net);
    sNisab.v.textContent=fmt(r.nisab.amount);
    sZakat.v.textContent=fmt(r.zakat);
    sEligible.v.textContent = r.nisab.amount<=0 ? 'Set Nisab' : (r.eligible ? 'Zakat is due' : 'Below Nisab');
    sEligible.v.style.color = r.nisab.amount<=0 ? '#f59e0b' : (r.eligible ? '#22c55e' : '#94a3b8');
    status.textContent = `Nisab basis: ${r.nisab.label}. Net wealth: ${fmt(r.net)}. ${r.eligible ? 'Your net wealth is at/above Nisab — Zakat due is 2.5%.' : 'Your net wealth is below Nisab (or Nisab not set).'} This is an estimate, not a fatwa.`;
  }
  function drawReceipt(r){
    const W=900,H=900; const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#0f172a'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#111827'; ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=1;
    roundRect(ctx,30,30,W-60,H-60,18); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#f3f4f6'; ctx.font='bold 34px Arial,sans-serif'; ctx.fillText('Zakat Calculation Receipt',60,90);
    ctx.fillStyle='#9aa4b2'; ctx.font='16px Arial,sans-serif'; ctx.fillText('ToolsMaya.com — 100% client-side calculator',60,120);
    ctx.fillText('Generated: '+new Date().toLocaleString(),60,145);
    const c=cur();
    const lines=[
      ['Country / Currency', `${countrySel.value} / ${c.code}`],
      ['Nisab basis', r.nisab.label],
      ['Nisab threshold', fmt(r.nisab.amount)],
      ['Total assets', fmt(r.assets)],
      ['Total liabilities', fmt(r.liab)],
      ['Net zakatable wealth', fmt(r.net)],
      ['Zakat rate', '2.5%'],
      ['Zakat due', fmt(r.zakat)],
      ['Status', r.eligible ? 'Zakat is due' : 'Below Nisab / not due']
    ];
    let y=210;
    lines.forEach(([k,v],idx)=>{
      const isTotal=k==='Zakat due';
      ctx.fillStyle=isTotal?'#22c55e':'#9aa4b2'; ctx.font=isTotal?'bold 20px Arial,sans-serif':'16px Arial,sans-serif'; ctx.fillText(k,60,y);
      ctx.fillStyle=isTotal?'#22c55e':'#f3f4f6'; ctx.font=isTotal?'bold 22px Arial,sans-serif':'16px Arial,sans-serif';
      const tw=ctx.measureText(String(v)).width; ctx.fillText(String(v), W-60-tw, y);
      y+=58;
      if(k==='Net zakatable wealth'){ ctx.strokeStyle='rgba(34,197,94,0.35)'; ctx.beginPath(); ctx.moveTo(60,y-28); ctx.lineTo(W-60,y-28); ctx.stroke(); }
    });
    ctx.fillStyle='#9aa4b2'; ctx.font='14px Arial,sans-serif';
    ctx.fillText('Informational estimate only — not a fatwa or financial advice. Consult a qualified scholar.',60,H-80);
    ctx.fillText('No data uploaded. Generated locally in your browser.',60,H-58);
    return canvas;
  }
  function roundRect(ctx,x,y,w,h,r){ const rr=Math.min(r,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr); ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath(); }

  async function downloadReceipt(){
    try{
      receiptBtn.disabled=true; showProg(5,'Preparing receipt...'); await wait(60);
      const r=compute(); showProg(25,'Calculating zakat...'); await wait(60);
      showProg(55,'Rendering receipt...'); const canvas=drawReceipt(r); await wait(60);
      showProg(85,'Encoding PNG...'); const blob=await new Promise(res=>canvas.toBlob(res,'image/png',0.95));
      if(!blob) throw new Error('Could not create image');
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`zakat-receipt-${new Date().toISOString().slice(0,10)}.png`;
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      showProg(100,'Download ready.'); status.textContent='Receipt PNG downloaded. 100% local — no upload.'; setTimeout(hideProg,1200);
    } catch(e){ hideProg(); status.textContent='Could not generate receipt: '+((e&&e.message)||String(e)); }
    finally{ receiptBtn.disabled=false; }
  }

  function resetAll(){
    countrySel.value='United States'; currencySel.value='USD'; nisabBasis.value='gold'; goldPrice.value='75'; silverPrice.value='1'; manualNisab.value='0';
    [cashInp,goldInp,silverInp,investmentsInp,businessInp,receivablesInp,otherAssetsInp,debtsInp,billsInp,otherLiabInp].forEach(i=>i.value='0');
    hideProg(); syncNisab(); render(); status.textContent='Reset to defaults.';
  }
  function syncNisab(){ manualWrap.style.display = nisabBasis.value==='manual' ? 'block' : 'none'; }

  countrySel.addEventListener('change', ()=>{ const c=COUNTRIES.find(x=>x.name===countrySel.value); if(c&&c.currency) currencySel.value=c.currency; render(); });
  [currencySel,nisabBasis,goldPrice,silverPrice,manualNisab,cashInp,goldInp,silverInp,investmentsInp,businessInp,receivablesInp,otherAssetsInp,debtsInp,billsInp,otherLiabInp].forEach(el=>{ el.addEventListener('input', ()=>{ syncNisab(); render(); }); el.addEventListener('change', ()=>{ syncNisab(); render(); }); });
  calcBtn.addEventListener('click', render);
  receiptBtn.addEventListener('click', downloadReceipt);
  resetBtn.addEventListener('click', resetAll);
  syncNisab(); render();
}
