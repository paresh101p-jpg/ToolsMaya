export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1000px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS='display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnP='padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG='padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnS='padding:6px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.78rem;cursor:pointer;';

  function mkLabel(t){const l=document.createElement('label');l.textContent=t;l.style.cssText=labelS;return l;}
  function mkField(t,el){const d=document.createElement('div');d.appendChild(mkLabel(t));d.appendChild(el);return d;}
  function fmtBytes(b){ if(b<1024) return b+' B'; const kb=b/1024; if(kb<1024) return Math.round(kb)+' KB'; return (kb/1024).toFixed(2)+' MB'; }

  const head=document.createElement('div'); head.style.cssText=card+'display:grid;gap:10px;';
  const title=document.createElement('div'); title.style.cssText='font-size:1.1rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='ZIP File Creator — Compress Files to ZIP';
  const sub=document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;'; sub.textContent='Select multiple files and create a ZIP archive right in your browser. No upload, no signup, no file size limit from us.';
  head.appendChild(title); head.appendChild(sub);

  const upCard=document.createElement('div'); upCard.style.cssText=card+'display:grid;gap:12px;';
  const row=document.createElement('div'); row.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const fileInp=document.createElement('input'); fileInp.type='file'; fileInp.multiple=true; fileInp.style.display='none';
  const chooseBtn=document.createElement('button'); chooseBtn.type='button'; chooseBtn.textContent='Choose Files'; chooseBtn.style.cssText=btnP;
  const addBtn=document.createElement('button'); addBtn.type='button'; addBtn.textContent='Add More Files'; addBtn.style.cssText=btnG;
  const clearBtn=document.createElement('button'); clearBtn.type='button'; clearBtn.textContent='✕ Clear All'; clearBtn.style.cssText=btnG;
  const countEl=document.createElement('span'); countEl.style.cssText='font-size:0.85rem;color:var(--text-muted,#9aa4b2);'; countEl.textContent='No files selected';
  row.appendChild(chooseBtn); row.appendChild(addBtn); row.appendChild(clearBtn); row.appendChild(countEl); row.appendChild(fileInp);
  upCard.appendChild(row);

  const listCard=document.createElement('div'); listCard.style.cssText=card+'display:grid;gap:10px;';
  const listTitle=document.createElement('div'); listTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; listTitle.textContent='Files to include';
  const list=document.createElement('div'); list.style.cssText='display:grid;gap:8px;';
  listCard.appendChild(listTitle); listCard.appendChild(list);

  const optCard=document.createElement('div'); optCard.style.cssText=card+'display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));';
  const nameInp=document.createElement('input'); nameInp.type='text'; nameInp.value='my-files'; nameInp.placeholder='archive name'; nameInp.style.cssText=inputS;
  const levelSel=document.createElement('select'); levelSel.style.cssText=inputS;
  [['6','Normal (recommended)'],['9','Best compression (slower)'],['1','Fast (less compression)'],['0','Store (no compression)']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n; if(v==='6') o.selected=true; levelSel.appendChild(o);});
  optCard.appendChild(mkField('ZIP file name', nameInp));
  optCard.appendChild(mkField('Compression level', levelSel));

  const actionCard=document.createElement('div'); actionCard.style.cssText=card+'display:grid;gap:12px;';
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;align-items:center;';
  const zipBtn=document.createElement('button'); zipBtn.type='button'; zipBtn.textContent='Create ZIP & Download'; zipBtn.style.cssText=btnP;
  actionRow.appendChild(zipBtn);
  const progWrap=document.createElement('div'); progWrap.style.cssText='display:none;gap:8px;';
  const barBg=document.createElement('div'); barBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const bar=document.createElement('div'); bar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .2s;'; barBg.appendChild(bar);
  const progText=document.createElement('div'); progText.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; progText.textContent='0%';
  progWrap.appendChild(barBg); progWrap.appendChild(progText);
  const result=document.createElement('div'); result.style.cssText='font-size:0.84rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  actionCard.appendChild(actionRow); actionCard.appendChild(progWrap); actionCard.appendChild(result);

  wrap.appendChild(head); wrap.appendChild(upCard); wrap.appendChild(listCard); wrap.appendChild(optCard); wrap.appendChild(actionCard);
  container.replaceChildren(wrap);

  let files = [];
  function setResult(msg,err){ result.textContent=msg; result.style.color=err?'#f87171':'var(--text-muted,#9aa4b2)'; }
  function showProg(p,label){ progWrap.style.display='grid'; const v=Math.max(0,Math.min(100,p)); bar.style.width=v+'%'; progText.textContent=Math.round(v)+'% '+(label||''); }
  function hideProg(){ progWrap.style.display='none'; bar.style.width='0%'; progText.textContent='0%'; }

  function renderList(){
    list.replaceChildren();
    const total = files.reduce((s,f)=>s+f.size,0);
    countEl.textContent = files.length ? (files.length + ' file(s) • ' + fmtBytes(total)) : 'No files selected';
    if(!files.length){ const e=document.createElement('div'); e.style.cssText='font-size:0.83rem;color:var(--text-muted,#9aa4b2);'; e.textContent='No files added yet.'; list.appendChild(e); return; }
    files.forEach((f,idx)=>{
      const item=document.createElement('div'); item.style.cssText='display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid var(--border,rgba(255,255,255,0.08));flex-wrap:wrap;';
      const left=document.createElement('div'); left.style.cssText='min-width:0;flex:1;';
      const name=document.createElement('div'); name.style.cssText='font-size:0.86rem;color:var(--text,#f3f4f6);word-break:break-word;'; name.textContent=(idx+1)+'. '+f.name;
      const meta=document.createElement('div'); meta.style.cssText='font-size:0.75rem;color:var(--text-muted,#9aa4b2);'; meta.textContent=fmtBytes(f.size)+' • '+(f.type||'file');
      left.appendChild(name); left.appendChild(meta);
      const rm=document.createElement('button'); rm.type='button'; rm.textContent='Remove'; rm.style.cssText=btnS; rm.addEventListener('click', ()=>{ files.splice(idx,1); renderList(); });
      item.appendChild(left); item.appendChild(rm); list.appendChild(item);
    });
  }

  function addFiles(fileList){ Array.from(fileList||[]).forEach(f=>files.push(f)); renderList(); }
  chooseBtn.addEventListener('click', ()=>{ fileInp.value=''; fileInp.click(); });
  addBtn.addEventListener('click', ()=>{ fileInp.value=''; fileInp.click(); });
  fileInp.addEventListener('change', ()=>{ if(fileInp.files && fileInp.files.length) addFiles(fileInp.files); });
  clearBtn.addEventListener('click', ()=>{ files=[]; fileInp.value=''; renderList(); setResult('Cleared.', false); hideProg(); });

  let jszipPromise=null;
  function loadJSZip(){
    if(window.JSZip) return Promise.resolve(window.JSZip);
    if(jszipPromise) return jszipPromise;
    jszipPromise = new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      s.onload=()=> window.JSZip ? resolve(window.JSZip) : reject(new Error('JSZip did not load'));
      s.onerror=()=>{ jszipPromise=null; reject(new Error('Could not load ZIP engine. Check connection and try again.')); };
      document.head.appendChild(s);
    });
    return jszipPromise;
  }

  async function createZip(){
    if(!files.length){ setResult('Please add at least one file.', true); return; }
    zipBtn.disabled=true; setResult('',false); showProg(2,'Loading ZIP engine...');
    try{
      const JSZip = await loadJSZip();
      const zip = new JSZip();
      for(let i=0;i<files.length;i++){
        const f=files[i];
        showProg(5 + (i/files.length)*45, 'Adding '+f.name+' ('+(i+1)+'/'+files.length+')...');
        const buf = await f.arrayBuffer();
        // handle duplicate names
        let name = f.name || ('file-'+(i+1));
        let final = name; let n=1;
        while(zip.file(final)){ const dot=name.lastIndexOf('.'); final = dot>0 ? name.slice(0,dot)+'-'+n+name.slice(dot) : name+'-'+n; n++; }
        zip.file(final, buf);
        await new Promise(r=>setTimeout(r,0));
      }
      const level = parseInt(levelSel.value,10);
      const opts = { type:'blob', streamFiles:true };
      if(level===0){ opts.compression='STORE'; }
      else { opts.compression='DEFLATE'; opts.compressionOptions={level: Math.min(9,Math.max(1,level))}; }
      showProg(55,'Compressing...');
      const blob = await zip.generateAsync(opts, (meta)=>{
        const p = 55 + (meta.percent||0)*0.43;
        showProg(p, 'Compressing... '+Math.round(meta.percent||0)+'%');
      });
      showProg(99,'Preparing download...');
      const base=(nameInp.value||'my-files').trim().replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,'-') || 'my-files';
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a'); a.href=url; a.download=base+'.zip'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      showProg(100,'Done');
      setResult('ZIP downloaded: '+base+'.zip ('+fmtBytes(blob.size)+') with '+files.length+' file(s).', false);
      setTimeout(hideProg,1200);
    } catch(e){ console.error(e); hideProg(); setResult(e.message||'Could not create ZIP.', true); }
    finally { zipBtn.disabled=false; }
  }

  zipBtn.addEventListener('click', createZip);
  renderList();
}
