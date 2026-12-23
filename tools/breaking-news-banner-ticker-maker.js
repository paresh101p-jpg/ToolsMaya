export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.92rem;';
  const btnP = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const mkLabel = (t) => { const l = document.createElement('label'); l.textContent = t; l.style.cssText = labelS; return l; };
  const mkField = (t, el) => { const d = document.createElement('div'); d.appendChild(mkLabel(t)); d.appendChild(el); return d; };

  const head = document.createElement('div'); head.style.cssText = card + 'display:grid;gap:8px;';
  const title = document.createElement('div'); title.style.cssText='font-size:1.15rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='Breaking News Banner & Live Ticker Maker';
  const sub = document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  sub.textContent='Create a broadcast-style breaking news lower-third and scrolling ticker in your browser. Customize headline, source, colors, and speed, then export PNG, SVG, or embed code. 100% client-side — no signup, no upload.';
  head.appendChild(title); head.appendChild(sub);

  const form = document.createElement('div'); form.style.cssText = card + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;';
  const badgeInp = document.createElement('input'); badgeInp.type='text'; badgeInp.value='BREAKING NEWS'; badgeInp.maxLength=24; badgeInp.style.cssText=inputS;
  const headlineInp = document.createElement('input'); headlineInp.type='text'; headlineInp.value='Local council approves new green transit corridor'; headlineInp.maxLength=120; headlineInp.style.cssText=inputS;
  const sourceInp = document.createElement('input'); sourceInp.type='text'; sourceInp.value='CITY NEWS DESK'; sourceInp.maxLength=32; sourceInp.style.cssText=inputS;
  const tickerInp = document.createElement('input'); tickerInp.type='text'; tickerInp.value='Markets steady • Weather advisory in effect • Public transit updates on the hour •'; tickerInp.maxLength=300; tickerInp.style.cssText=inputS;
  const accentSel = document.createElement('select'); accentSel.style.cssText=inputS;
  [{v:'#ef4444',l:'Breaking Red'},{v:'#f59e0b',l:'Alert Amber'},{v:'#2563eb',l:'Live Blue'},{v:'#16a34a',l:'Update Green'},{v:'#7c3aed',l:'Special Purple'}].forEach(o=>{const op=document.createElement('option'); op.value=o.v; op.textContent=o.l; accentSel.appendChild(op);});
  const bgSel = document.createElement('select'); bgSel.style.cssText=inputS;
  [{v:'#0b1220',l:'Midnight Navy'},{v:'#111827',l:'Charcoal'},{v:'#0f172a',l:'Slate Dark'},{v:'#ffffff',l:'Clean White'}].forEach(o=>{const op=document.createElement('option'); op.value=o.v; op.textContent=o.l; bgSel.appendChild(op);});
  const speedInp = document.createElement('input'); speedInp.type='range'; speedInp.min='5'; speedInp.max='60'; speedInp.value='22'; speedInp.style.cssText='width:100%;';
  const speedLbl = document.createElement('div'); speedLbl.style.cssText='font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin-top:2px;'; speedLbl.textContent='22 seconds per loop';
  const animateChkWrap = document.createElement('label'); animateChkWrap.style.cssText='display:flex;align-items:center;gap:8px;font-size:0.86rem;color:var(--text,#e5e7eb);cursor:pointer;margin-top:6px;';
  const animateChk = document.createElement('input'); animateChk.type='checkbox'; animateChk.checked=true; animateChkWrap.appendChild(animateChk); animateChkWrap.appendChild(document.createTextNode('Animate ticker'));

  form.appendChild(mkField('Badge label', badgeInp));
  form.appendChild(mkField('Main headline', headlineInp));
  form.appendChild(mkField('Source / Desk', sourceInp));
  form.appendChild(mkField('Ticker headline(s)', tickerInp));
  form.appendChild(mkField('Accent color', accentSel));
  form.appendChild(mkField('Banner background', bgSel));
  const speedField = mkField('Ticker speed', speedInp); speedField.appendChild(speedLbl);
  form.appendChild(speedField);
  form.appendChild(mkField('Animation', animateChkWrap));

  const actions = document.createElement('div'); actions.style.cssText = card + 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const updateBtn = document.createElement('button'); updateBtn.type='button'; updateBtn.textContent='Update Preview'; updateBtn.style.cssText=btnP;
  const pngBtn = document.createElement('button'); pngBtn.type='button'; pngBtn.textContent='Download PNG (1200×400)'; pngBtn.style.cssText=btnG;
  const svgBtn = document.createElement('button'); svgBtn.type='button'; svgBtn.textContent='Download SVG'; svgBtn.style.cssText=btnG;
  const embedBtn = document.createElement('button'); embedBtn.type='button'; embedBtn.textContent='Copy Embed Code'; embedBtn.style.cssText=btnG;
  const resetBtn = document.createElement('button'); resetBtn.type='button'; resetBtn.textContent='Reset'; resetBtn.style.cssText=btnG;
  const status = document.createElement('div'); status.style.cssText='font-size:0.82rem;color:var(--text-muted,#9aa4b2);flex-basis:100%;min-height:1.2em;';
  actions.appendChild(updateBtn); actions.appendChild(pngBtn); actions.appendChild(svgBtn); actions.appendChild(embedBtn); actions.appendChild(resetBtn); actions.appendChild(status);

  const progCard = document.createElement('div'); progCard.style.cssText=card+'display:none;gap:8px;';
  const progTop = document.createElement('div'); progTop.style.cssText='display:flex;justify-content:space-between;font-size:0.82rem;color:var(--text-muted,#9aa4b2);';
  const progLabel = document.createElement('span'); progLabel.textContent='Exporting...'; const progPct = document.createElement('span'); progPct.textContent='0%';
  progTop.appendChild(progLabel); progTop.appendChild(progPct);
  const progBg = document.createElement('div'); progBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const progBar = document.createElement('div'); progBar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .15s;';
  progBg.appendChild(progBar); progCard.appendChild(progTop); progCard.appendChild(progBg);

  const previewCard = document.createElement('div'); previewCard.style.cssText=card+'display:grid;gap:10px;overflow:hidden;';
  const pvTitle = document.createElement('div'); pvTitle.style.cssText='font-weight:800;color:var(--text,#f3f4f6);'; pvTitle.textContent='Live Preview';
  const preview = document.createElement('div'); preview.style.cssText='position:relative;width:100%;aspect-ratio:3/1;min-height:200px;border-radius:12px;overflow:hidden;border:1px solid var(--border,rgba(255,255,255,0.14));';
  const pvHead = document.createElement('div'); pvHead.style.cssText='position:absolute;top:8%;left:3%;right:3%;height:52%;display:flex;align-items:center;gap:14px;padding:0 18px;box-sizing:border-box;';
  const pvBadge = document.createElement('div'); pvBadge.style.cssText='font-weight:900;letter-spacing:.05em;font-size:clamp(11px,1.8vw,22px);color:#fff;padding:8px 14px;border-radius:6px;white-space:nowrap;flex-shrink:0;';
  const pvHeadlineBox = document.createElement('div'); pvHeadlineBox.style.cssText='display:grid;gap:4px;min-width:0;flex:1;';
  const pvHeadline = document.createElement('div'); pvHeadline.style.cssText='font-weight:800;font-size:clamp(13px,2.3vw,28px);line-height:1.2;';
  const pvSource = document.createElement('div'); pvSource.style.cssText='font-size:clamp(9px,1.1vw,13px);opacity:.8;letter-spacing:.06em;font-weight:700;';
  pvHeadlineBox.appendChild(pvHeadline); pvHeadlineBox.appendChild(pvSource);
  pvHead.appendChild(pvBadge); pvHead.appendChild(pvHeadlineBox);
  const pvTicker = document.createElement('div'); pvTicker.style.cssText='position:absolute;bottom:0;left:0;right:0;height:30%;display:flex;align-items:center;overflow:hidden;';
  const pvTickerTrack = document.createElement('div'); pvTickerTrack.style.cssText='display:flex;white-space:nowrap;will-change:transform;font-weight:700;font-size:clamp(11px,1.5vw,18px);';
  pvTicker.appendChild(pvTickerTrack);
  preview.appendChild(pvHead); preview.appendChild(pvTicker);
  previewCard.appendChild(pvTitle); previewCard.appendChild(preview);

  const note = document.createElement('div'); note.style.cssText=card+'font-size:0.8rem;color:var(--text-muted,#9aa4b2);line-height:1.6;';
  note.textContent='Note: Use your own headlines and respect copyright and publication guidelines. This tool generates static PNG/SVG graphics and a self-contained HTML embed snippet; it does not publish or broadcast content.';

  wrap.appendChild(head); wrap.appendChild(form); wrap.appendChild(actions); wrap.appendChild(progCard); wrap.appendChild(previewCard); wrap.appendChild(note);
  container.replaceChildren(wrap);

  function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function isLight(hex){ const h=String(hex||'#0b1220').replace('#',''); if(h.length!==6) return false; const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); return (0.299*r+0.587*g+0.114*b)>160; }
  function state(){
    return {
      badge: badgeInp.value.trim() || 'BREAKING NEWS',
      headline: headlineInp.value.trim() || 'Your headline here',
      source: sourceInp.value.trim() || 'NEWS DESK',
      ticker: tickerInp.value.trim() || 'Latest updates',
      accent: accentSel.value,
      bg: bgSel.value,
      speed: Number(speedInp.value) || 22,
      animate: animateChk.checked
    };
  }
  function wrapText(ctx, text, maxW){
    const words=String(text).split(/\s+/); const lines=[]; let line='';
    for(const w of words){ const test=line?line+' '+w:w; if(ctx.measureText(test).width>maxW && line){ lines.push(line); line=w; } else { line=test; } }
    if(line) lines.push(line);
    return lines.slice(0,3);
  }
  let animTimer = null;

  function updatePreview(){
    const s = state();
    const light = isLight(s.bg);
    const fg = light ? '#0b1220' : '#f8fafc';
    const sub = light ? '#475569' : '#cbd5e1';
    speedLbl.textContent = `${s.speed} seconds per loop`;
    preview.style.background = s.bg;
    pvBadge.textContent = s.badge;
    pvBadge.style.background = s.accent;
    pvBadge.style.color = '#fff';
    pvHeadline.textContent = s.headline;
    pvHeadline.style.color = fg;
    pvSource.textContent = s.source;
    pvSource.style.color = sub;
    pvTicker.style.background = s.accent;
    pvTickerTrack.style.color = '#fff';
    pvTickerTrack.replaceChildren();
    const span1 = document.createElement('span'); span1.textContent = '   ' + s.ticker + '   •   ';
    const span2 = document.createElement('span'); span2.textContent = '   ' + s.ticker + '   •   ';
    pvTickerTrack.appendChild(span1); pvTickerTrack.appendChild(span2);
    if (animTimer) clearInterval(animTimer);
    if (s.animate) {
      let pos = 0;
      animTimer = setInterval(() => {
        const half = span1.getBoundingClientRect().width || 600;
        pos -= 2;
        if (Math.abs(pos) >= half) pos = 0;
        pvTickerTrack.style.transform = `translateX(${pos}px)`;
      }, 30);
    } else {
      pvTickerTrack.style.transform = 'translateX(0px)';
    }
    return s;
  }
  function showProg(p,label){ progCard.style.display='grid'; const v=Math.max(0,Math.min(100,p)); progBar.style.width=v+'%'; progPct.textContent=Math.round(v)+'%'; if(label) progLabel.textContent=label; }
  function hideProg(){ progCard.style.display='none'; progBar.style.width='0%'; progPct.textContent='0%'; }
  function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
  function roundRect(ctx,x,y,w,h,r,fill,stroke){ const rr=Math.min(r,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr); ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath(); if(fill) ctx.fill(); if(stroke) ctx.stroke(); }

  function buildSvg(s){
    const W=1200,H=400;
    const light=isLight(s.bg); const fg=light?'#0b1220':'#f8fafc'; const sub=light?'#475569':'#cbd5e1';
    // approximate headline wrapping by character length (upper bound ~42 chars per line at 44px)
    const words=s.headline.split(/\s+/); const lines=[]; let line='';
    for(const w of words){ const t=line?line+' '+w:w; if(t.length>42 && line){ lines.push(line); line=w; } else line=t; }
    if(line) lines.push(line); const hlLines=lines.slice(0,2);
    const fontSize=hlLines.length>1?38:46;
    const badgeW=Math.max(230, Math.min(420, s.badge.length*18+56));
    const startX=40+badgeW+28;
    let hlSvg='';
    hlLines.forEach((ln,i)=>{ hlSvg += `<text x="${startX}" y="${112+i*52}" fill="${fg}" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="800">${esc(ln)}</text>`; });
    const srcY=112+hlLines.length*52+8;
    const tickerText=esc(s.ticker);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${s.bg}"/>
  <rect x="0" y="${H-120}" width="${W}" height="120" fill="${s.accent}"/>
  <rect x="40" y="48" width="${badgeW}" height="76" rx="8" fill="${s.accent}"/>
  <text x="${40+badgeW/2}" y="96" text-anchor="middle" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="${s.badge.length>15?24:30}" font-weight="900" letter-spacing="1">${esc(s.badge)}</text>
  ${hlSvg}
  <text x="${startX}" y="${Math.min(srcY,218)}" fill="${sub}" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="2">${esc(s.source)}</text>
  <text x="40" y="${H-48}" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700">${tickerText}</text>
</svg>`;
  }

  async function downloadPng(){
    const s=updatePreview();
    try {
      showProg(0,'Preparing canvas...'); await wait(20);
      const W=1200,H=400; const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H; const ctx=canvas.getContext('2d');
      const light=isLight(s.bg); const fg=light?'#0b1220':'#f8fafc'; const sub=light?'#475569':'#cbd5e1';
      ctx.fillStyle=s.bg; ctx.fillRect(0,0,W,H);
      showProg(20,'Drawing banner...'); await wait(20);
      // top subtle accent bar
      ctx.fillStyle=s.accent; ctx.fillRect(0,0,W,8);
      // badge
      ctx.font='900 28px Arial, Helvetica, sans-serif';
      const badgeW=Math.max(230, Math.min(420, Math.ceil(ctx.measureText(s.badge).width)+56));
      ctx.fillStyle=s.accent; roundRect(ctx,40,48,badgeW,76,8,true,false);
      ctx.fillStyle='#ffffff'; ctx.textBaseline='middle';
      ctx.fillText(s.badge, 40+28, 48+38);
      showProg(45,'Drawing headline...'); await wait(20);
      const startX=40+badgeW+28;
      ctx.fillStyle=fg; ctx.font='800 44px Arial, Helvetica, sans-serif';
      const lines=wrapText(ctx, s.headline, W-startX-40);
      lines.forEach((ln,i)=>{ ctx.fillText(ln, startX, 90+i*54); });
      ctx.fillStyle=sub; ctx.font='700 20px Arial, Helvetica, sans-serif';
      ctx.fillText(s.source.toUpperCase(), startX, 90+lines.length*54+4);
      showProg(70,'Drawing ticker...'); await wait(20);
      ctx.fillStyle=s.accent; ctx.fillRect(0,H-120,W,120);
      ctx.fillStyle='#ffffff'; ctx.font='700 30px Arial, Helvetica, sans-serif';
      ctx.fillText(s.ticker, 40, H-60);
      showProg(92,'Exporting PNG...'); await wait(20);
      const a=document.createElement('a'); a.download='breaking-news-banner.png'; a.href=canvas.toDataURL('image/png'); a.click();
      showProg(100,'Done!'); status.textContent='PNG downloaded (1200×400).'; status.style.color='#22c55e';
      await wait(600); hideProg();
    } catch(e) {
      hideProg(); status.textContent='Could not export PNG. Please try again.'; status.style.color='#f87171';
    }
  }

  function downloadSvg(){
    try {
      showProg(10,'Building SVG...');
      const svg=buildSvg(state());
      showProg(70,'Exporting SVG...');
      const blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a'); a.download='breaking-news-banner.svg'; a.href=url; a.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
      showProg(100,'Done!'); status.textContent='SVG downloaded.'; status.style.color='#22c55e';
      setTimeout(hideProg,600);
    } catch(e) {
      hideProg(); status.textContent='Could not export SVG.'; status.style.color='#f87171';
    }
  }

  async function copyEmbed(){
    const s=state();
    const sec=Math.max(5,Math.min(60,s.speed));
    const html=`<div style="max-width:900px;margin:0 auto;background:${s.bg};border-radius:12px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:${isLight(s.bg)?'#0b1220':'#f8fafc'};">`+
      `<div style="display:flex;align-items:center;gap:14px;padding:18px 20px 10px;">`+
      `<span style="background:${s.accent};color:#fff;font-weight:900;padding:8px 14px;border-radius:6px;white-space:nowrap;">${esc(s.badge)}</span>`+
      `<span style="font-size:20px;font-weight:800;line-height:1.25;">${esc(s.headline)}</span></div>`+
      `<div style="font-size:12px;font-weight:700;opacity:.8;padding:0 20px 14px;letter-spacing:1px;">${esc(s.source)}</div>`+
      `<div style="background:${s.accent};color:#fff;font-weight:700;font-size:15px;overflow:hidden;white-space:nowrap;padding:10px 0;">`+
      `<div style="display:inline-block;padding-left:100%;animation:tm-ticker ${sec}s linear infinite;">${esc(s.ticker)} &nbsp;•&nbsp; ${esc(s.ticker)}</div></div></div>`+
      `<style>@keyframes tm-ticker{from{transform:translateX(0)}to{transform:translateX(-100%)}}</style>`;
    try { await navigator.clipboard.writeText(html); status.textContent='Self-contained HTML embed code copied.'; status.style.color='#22c55e'; }
    catch { const ta=document.createElement('textarea'); ta.value=html; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); status.textContent='Self-contained HTML embed code copied.'; status.style.color='#22c55e'; } catch { status.textContent='Could not copy embed code.'; status.style.color='#f87171'; } document.body.removeChild(ta); }
  }

  function resetAll(){
    badgeInp.value='BREAKING NEWS';
    headlineInp.value='Local council approves new green transit corridor';
    sourceInp.value='CITY NEWS DESK';
    tickerInp.value='Markets steady • Weather advisory in effect • Public transit updates on the hour •';
    accentSel.value='#ef4444'; bgSel.value='#0b1220'; speedInp.value='22'; animateChk.checked=true;
    updatePreview(); status.textContent='Reset done.'; status.style.color='#9aa4b2';
  }

  [badgeInp,headlineInp,sourceInp,tickerInp,accentSel,bgSel,speedInp,animateChk].forEach(el=>{
    el.addEventListener(el.type==='checkbox'||el.tagName==='SELECT'||el.type==='range'?'change':'input', updatePreview);
  });
  updateBtn.addEventListener('click', ()=>{ updatePreview(); status.textContent='Preview updated.'; status.style.color='#22c55e'; });
  pngBtn.addEventListener('click', downloadPng);
  svgBtn.addEventListener('click', downloadSvg);
  embedBtn.addEventListener('click', copyEmbed);
  resetBtn.addEventListener('click', resetAll);
  updatePreview();
}
