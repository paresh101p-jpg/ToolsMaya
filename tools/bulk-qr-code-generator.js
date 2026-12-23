export function mount(container) {
  const wrap=document.createElement('div');
  wrap.style.cssText='max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS='display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnP='padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG='padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  function mkLabel(t){const l=document.createElement('label');l.textContent=t;l.style.cssText=labelS;return l;}
  function mkField(t,el){const d=document.createElement('div');d.appendChild(mkLabel(t));d.appendChild(el);return d;}

  const head=document.createElement('div'); head.style.cssText=card+'display:grid;gap:10px;';
  const title=document.createElement('div'); title.style.cssText='font-size:1.1rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='Bulk QR Code Generator — From CSV or List';
  const sub=document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;'; sub.textContent='Paste a list or CSV of links/text, generate QR codes in bulk, preview them, and download all as a ZIP. 100% client-side.';
  head.appendChild(title); head.appendChild(sub);

  const grid=document.createElement('div'); grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;';
  const left=document.createElement('div'); left.style.cssText=card+'display:grid;gap:12px;';
  const ta=document.createElement('textarea'); ta.style.cssText=inputS+'min-height:260px;resize:vertical;font-family:ui-monospace,monospace;line-height:1.5;';
  ta.placeholder='One value per line, or CSV with columns like name,url\nhttps://toolsmaya.com\nhttps://example.com/product-1';
  ta.value='name,url\nTools Maya,https://toolsmaya.com\nSign PDF,https://toolsmaya.com/?tool=sign-pdf-online-free\nCSV Merger,https://toolsmaya.com/?tool=csv-merger-combiner';
  const fileInp=document.createElement('input'); fileInp.type='file'; fileInp.accept='.csv,.txt'; fileInp.style.display='none';
  const upBtn=document.createElement('button'); upBtn.type='button'; upBtn.textContent='Upload CSV/TXT'; upBtn.style.cssText=btnG;
  const sampleBtn=document.createElement('button'); sampleBtn.type='button'; sampleBtn.textContent='Load Sample'; sampleBtn.style.cssText=btnG;
  const clearBtn=document.createElement('button'); clearBtn.type='button'; clearBtn.textContent='Clear'; clearBtn.style.cssText=btnG;
  const leftRow=document.createElement('div'); leftRow.style.cssText='display:flex;gap:8px;flex-wrap:wrap;'; leftRow.appendChild(upBtn); leftRow.appendChild(sampleBtn); leftRow.appendChild(clearBtn); leftRow.appendChild(fileInp);
  left.appendChild(mkLabel('Input (one per line, or CSV with header)'));
  left.appendChild(ta); left.appendChild(leftRow);

  const right=document.createElement('div'); right.style.cssText=card+'display:grid;gap:12px;';
  const sizeInp=document.createElement('input'); sizeInp.type='number'; sizeInp.value='256'; sizeInp.min='128'; sizeInp.max='1024'; sizeInp.style.cssText=inputS;
  const marginInp=document.createElement('input'); marginInp.type='number'; marginInp.value='2'; marginInp.min='0'; marginInp.max='20'; marginInp.style.cssText=inputS;
  const fg=document.createElement('input'); fg.type='color'; fg.value='#111827'; fg.style.cssText='width:50px;height:40px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;';
  const bg=document.createElement('input'); bg.type='color'; bg.value='#ffffff'; bg.style.cssText='width:50px;height:40px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;';
  const nameCol=document.createElement('input'); nameCol.type='text'; nameCol.value='name'; nameCol.placeholder='name column (optional)'; nameCol.style.cssText=inputS;
  const valueCol=document.createElement('input'); valueCol.type='text'; valueCol.value='url'; valueCol.placeholder='value/url column'; valueCol.style.cssText=inputS;
  const colorRow=document.createElement('div'); colorRow.style.cssText='display:flex;gap:16px;flex-wrap:wrap;'; 
  const fgF=mkField('QR color', fg); const bgF=mkField('Background', bg); colorRow.appendChild(fgF); colorRow.appendChild(bgF);
  right.appendChild(mkField('QR size (px)', sizeInp));
  right.appendChild(mkField('Margin (modules)', marginInp));
  right.appendChild(colorRow);
  right.appendChild(mkField('Name column (for filenames)', nameCol));
  right.appendChild(mkField('Value/URL column (CSV mode)', valueCol));
  grid.appendChild(left); grid.appendChild(right);

  const actionCard=document.createElement('div'); actionCard.style.cssText=card+'display:grid;gap:12px;';
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const genBtn=document.createElement('button'); genBtn.type='button'; genBtn.textContent='Generate QR Codes'; genBtn.style.cssText=btnP;
  const zipBtn=document.createElement('button'); zipBtn.type='button'; zipBtn.textContent='Download ZIP (PNG)'; zipBtn.style.cssText=btnG; zipBtn.disabled=true;
  actionRow.appendChild(genBtn); actionRow.appendChild(zipBtn);
  const progWrap=document.createElement('div'); progWrap.style.cssText='display:none;gap:8px;';
  const barBg=document.createElement('div'); barBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const bar=document.createElement('div'); bar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .2s;'; barBg.appendChild(bar);
  const progText=document.createElement('div'); progText.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; progText.textContent='0%';
  progWrap.appendChild(barBg); progWrap.appendChild(progText);
  const result=document.createElement('div'); result.style.cssText='font-size:0.84rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  actionCard.appendChild(actionRow); actionCard.appendChild(progWrap); actionCard.appendChild(result);

  const prevCard=document.createElement('div'); prevCard.style.cssText=card+'display:grid;gap:10px;';
  const prevTitle=document.createElement('div'); prevTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; prevTitle.textContent='Preview';
  const prevGrid=document.createElement('div'); prevGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;';
  prevCard.appendChild(prevTitle); prevCard.appendChild(prevGrid);

  wrap.appendChild(head); wrap.appendChild(grid); wrap.appendChild(actionCard); wrap.appendChild(prevCard);
  container.replaceChildren(wrap);
  let generated = []; // {name, value, dataUrl}
  function setResult(msg,err){ result.textContent=msg; result.style.color=err?'#f87171':'var(--text-muted,#9aa4b2);'; }
  function showProg(p,label){ progWrap.style.display='grid'; const v=Math.max(0,Math.min(100,p)); bar.style.width=v+'%'; progText.textContent=Math.round(v)+'% '+(label||''); }
  function hideProg(){ progWrap.style.display='none'; bar.style.width='0%'; progText.textContent='0%'; }

  function parseInput(text){
    const lines = String(text||'').replace(/\r\n/g,'\n').split('\n').map(l=>l.trim()).filter(Boolean);
    if(!lines.length) return [];
    // detect CSV header
    const first = lines[0];
    const looksCSV = first.includes(',') || first.includes('\t');
    if(looksCSV){
      const delim = first.includes('\t') ? '\t' : ',';
      const headers = first.split(delim).map(s=>s.trim().toLowerCase());
      const nameKey = (nameCol.value||'name').trim().toLowerCase();
      const valKey = (valueCol.value||'url').trim().toLowerCase();
      const nameIdx = headers.indexOf(nameKey);
      const valIdx = headers.indexOf(valKey) >= 0 ? headers.indexOf(valKey) : (headers.indexOf('value')>=0?headers.indexOf('value'): (headers.indexOf('text')>=0?headers.indexOf('text'): (headers.indexOf('link')>=0?headers.indexOf('link'):-1)));
      if(valIdx >= 0 || headers.length>1){
        const out=[];
        for(let i=1;i<lines.length;i++){
          const cols = parseCsvLine(lines[i], delim);
          const value = (valIdx>=0 ? cols[valIdx] : cols[1] || cols[0] || '').trim();
          const name = (nameIdx>=0 ? cols[nameIdx] : cols[0] || '').trim();
          if(value) out.push({name: name || ('qr-'+i), value});
        }
        if(out.length) return out;
      }
    }
    // plain list
    return lines.map((v,i)=>({name:'qr-'+(i+1), value:v}));
  }
  function parseCsvLine(line, delim){
    const out=[]; let cur=''; let inQ=false;
    for(let i=0;i<line.length;i++){
      const ch=line[i], next=line[i+1];
      if(inQ){ if(ch==='"' && next==='"'){cur+='"'; i++;} else if(ch==='"'){inQ=false;} else cur+=ch; }
      else { if(ch==='"') inQ=true; else if(ch===delim){ out.push(cur); cur=''; } else cur+=ch; }
    }
    out.push(cur); return out;
  }

  let qrLibPromise=null;
  function loadQrLib(){
    if(window.QRCode && window.QRCode.toCanvas) return Promise.resolve(window.QRCode);
    if(qrLibPromise) return qrLibPromise;
    qrLibPromise = new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js';
      s.onload=()=> window.QRCode ? resolve(window.QRCode) : reject(new Error('QR library did not load'));
      s.onerror=()=>{ qrLibPromise=null; reject(new Error('Could not load QR engine. Check connection.')); };
      document.head.appendChild(s);
    });
    return qrLibPromise;
  }
  let jszipPromise=null;
  function loadJSZip(){
    if(window.JSZip) return Promise.resolve(window.JSZip);
    if(jszipPromise) return jszipPromise;
    jszipPromise=new Promise((resolve,reject)=>{ const s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; s.onload=()=>window.JSZip?resolve(window.JSZip):reject(new Error('JSZip did not load')); s.onerror=()=>{jszipPromise=null; reject(new Error('Could not load ZIP engine.'));}; document.head.appendChild(s); });
    return jszipPromise;
  }

  function safeName(name, i){
    const base=String(name||('qr-'+(i+1))).trim().replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,60) || ('qr-'+(i+1));
    return base;
  }

  async function generate(){
    const items=parseInput(ta.value);
    if(!items.length){ setResult('Please add at least one line or CSV row.', true); return; }
    genBtn.disabled=true; zipBtn.disabled=true; setResult('',false); showProg(2,'Loading QR engine...');
    prevGrid.replaceChildren(); generated=[];
    try{
      const QRCode = await loadQrLib();
      const size=Math.max(128, Math.min(1024, parseInt(sizeInp.value,10)||256));
      const margin=Math.max(0, Math.min(20, parseInt(marginInp.value,10)||2));
      const dark=fg.value||'#111827'; const light=bg.value||'#ffffff';
      const limit = Math.min(items.length, 500);
      for(let i=0;i<limit;i++){
        const it=items[i];
        const canvas=document.createElement('canvas');
        await QRCode.toCanvas(canvas, it.value, { width:size, margin:margin, color:{dark:dark, light:light}, errorCorrectionLevel:'M' });
        const dataUrl=canvas.toDataURL('image/png');
        const rec={name:safeName(it.name,i), value:it.value, dataUrl};
        generated.push(rec);
        if(i < 40){ // preview first 40
          const cell=document.createElement('div'); cell.style.cssText='background:rgba(255,255,255,0.03);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:10px;display:grid;gap:8px;justify-items:center;';
          const img=document.createElement('img'); img.src=dataUrl; img.alt=rec.name; img.style.cssText='width:100%;max-width:160px;height:auto;border-radius:6px;background:#fff;';
          const cap=document.createElement('div'); cap.style.cssText='font-size:0.72rem;color:var(--text-muted,#9aa4b2);text-align:center;word-break:break-word;'; cap.textContent=rec.name;
          const dl=document.createElement('button'); dl.type='button'; dl.textContent='Download PNG'; dl.style.cssText='padding:6px 8px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.72rem;cursor:pointer;';
          dl.addEventListener('click', ()=>{ const a=document.createElement('a'); a.href=dataUrl; a.download=rec.name+'.png'; a.click(); });
          cell.appendChild(img); cell.appendChild(cap); cell.appendChild(dl); prevGrid.appendChild(cell);
        }
        const p = 5 + ((i+1)/limit)*90;
        if(i%10===0 || i===limit-1){ showProg(p, 'Generating '+(i+1)+'/'+limit+'...'); await new Promise(r=>setTimeout(r,0)); }
      }
      if(items.length>500) setResult('Generated first 500 QR codes (limit for browser safety). '+(items.length-500)+' rows skipped.', false);
      else setResult('Generated '+generated.length+' QR code(s). You can download individually or as ZIP.', false);
      zipBtn.disabled = generated.length===0;
      showProg(100,'Done'); setTimeout(hideProg,1000);
    } catch(e){ console.error(e); hideProg(); setResult(e.message||'Could not generate QR codes.', true); }
    finally { genBtn.disabled=false; }
  }

  async function downloadZip(){
    if(!generated.length){ setResult('Generate QR codes first.', true); return; }
    zipBtn.disabled=true; showProg(2,'Loading ZIP engine...');
    try{
      const JSZip=await loadJSZip(); const zip=new JSZip();
      for(let i=0;i<generated.length;i++){
        const rec=generated[i];
        const base64 = rec.dataUrl.split(',')[1];
        zip.file(rec.name+'.png', base64, {base64:true});
        if(i%25===0){ showProg(5+(i/generated.length)*70, 'Packing '+(i+1)+'/'+generated.length+'...'); await new Promise(r=>setTimeout(r,0)); }
      }
      showProg(80,'Creating ZIP...');
      const blob=await zip.generateAsync({type:'blob', compression:'DEFLATE', compressionOptions:{level:6}}, (m)=>{ showProg(80+(m.percent||0)*0.18,'Compressing ZIP...'); });
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='qr-codes.zip'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      showProg(100,'Done'); setResult('ZIP downloaded with '+generated.length+' QR code(s).', false); setTimeout(hideProg,1000);
    } catch(e){ console.error(e); hideProg(); setResult(e.message||'ZIP download failed.', true); }
    finally { zipBtn.disabled=false; }
  }

  upBtn.addEventListener('click', ()=>fileInp.click());
  fileInp.addEventListener('change', async ()=>{ const f=fileInp.files&&fileInp.files[0]; if(!f) return; ta.value = await f.text(); setResult('Loaded '+f.name, false); });
  sampleBtn.addEventListener('click', ()=>{ ta.value='name,url\nTools Maya,https://toolsmaya.com\nSign PDF,https://toolsmaya.com/?tool=sign-pdf-online-free\nCSV Merger,https://toolsmaya.com/?tool=csv-merger-combiner'; setResult('Sample loaded.', false); });
  clearBtn.addEventListener('click', ()=>{ ta.value=''; prevGrid.replaceChildren(); generated=[]; zipBtn.disabled=true; setResult('Cleared.', false); hideProg(); });
  genBtn.addEventListener('click', generate);
  zipBtn.addEventListener('click', downloadZip);
}
