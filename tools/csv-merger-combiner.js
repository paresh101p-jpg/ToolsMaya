export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1100px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS='display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnP='padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG='padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnS='padding:6px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-size:0.78rem;cursor:pointer;';

  function mkLabel(t){const l=document.createElement('label');l.textContent=t;l.style.cssText=labelS;return l;}
  function mkField(t,el){const d=document.createElement('div');d.appendChild(mkLabel(t));d.appendChild(el);return d;}

  const head=document.createElement('div'); head.style.cssText=card+'display:grid;gap:10px;';
  const title=document.createElement('div'); title.style.cssText='font-size:1.1rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='CSV Merger & Combiner — Merge Multiple CSV Files';
  const sub=document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;'; sub.textContent='Combine multiple CSV files into one clean file in your browser. Align columns by header, remove duplicates, and download the merged CSV — no upload, no signup.';
  head.appendChild(title); head.appendChild(sub);

  const upCard=document.createElement('div'); upCard.style.cssText=card+'display:grid;gap:12px;';
  const row=document.createElement('div'); row.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const fileInp=document.createElement('input'); fileInp.type='file'; fileInp.accept='.csv,text/csv,.tsv,text/tab-separated-values,.txt'; fileInp.multiple=true; fileInp.style.display='none';
  const chooseBtn=document.createElement('button'); chooseBtn.type='button'; chooseBtn.textContent='Choose CSV Files'; chooseBtn.style.cssText=btnP;
  const addMoreBtn=document.createElement('button'); addMoreBtn.type='button'; addMoreBtn.textContent='Add More Files'; addMoreBtn.style.cssText=btnG;
  const clearBtn=document.createElement('button'); clearBtn.type='button'; clearBtn.textContent='✕ Clear All'; clearBtn.style.cssText=btnG;
  const fileCount=document.createElement('span'); fileCount.style.cssText='font-size:0.85rem;color:var(--text-muted,#9aa4b2);'; fileCount.textContent='No files selected';
  row.appendChild(chooseBtn); row.appendChild(addMoreBtn); row.appendChild(clearBtn); row.appendChild(fileCount); row.appendChild(fileInp);
  const drop=document.createElement('div'); drop.style.cssText='border:1px dashed var(--border,rgba(255,255,255,0.25));border-radius:10px;padding:16px;text-align:center;font-size:0.84rem;color:var(--text-muted,#9aa4b2);background:rgba(255,255,255,0.02);'; drop.textContent='Tip: You can select multiple CSV files at once. Files stay on your device.';
  upCard.appendChild(row); upCard.appendChild(drop);

  const listCard=document.createElement('div'); listCard.style.cssText=card+'display:grid;gap:10px;';
  const listTitle=document.createElement('div'); listTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; listTitle.textContent='Selected files';
  const fileList=document.createElement('div'); fileList.style.cssText='display:grid;gap:8px;';
  listCard.appendChild(listTitle); listCard.appendChild(fileList);

  const optCard=document.createElement('div'); optCard.style.cssText=card+'display:grid;gap:12px;';
  const optTitle=document.createElement('div'); optTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; optTitle.textContent='Merge options';
  const optGrid=document.createElement('div'); optGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;';
  const modeSel=document.createElement('select'); modeSel.style.cssText=inputS;
  [['header','Match columns by header name (recommended)'],['position','Stack by column position'],['union','Keep all columns (union by header)']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;modeSel.appendChild(o);});
  const headerRowSel=document.createElement('select'); headerRowSel.style.cssText=inputS;
  [['first','First row of each file is a header'],['none','Files have no header row']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;headerRowSel.appendChild(o);});
  const delimSel=document.createElement('select'); delimSel.style.cssText=inputS;
  [['auto','Auto-detect'],[',','Comma (,)'],[';','Semicolon (;)'],['\t','Tab'],['|','Pipe (|)']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;delimSel.appendChild(o);});
  function mkCheck(label, checked){ const w=document.createElement('label'); w.style.cssText='display:flex;gap:8px;align-items:center;font-size:0.85rem;color:var(--text-muted,#9aa4b2);'; const i=document.createElement('input'); i.type='checkbox'; i.checked=!!checked; i.style.cssText='width:16px;height:16px;accent-color:var(--accent,#6366f1);'; w.appendChild(i); w.appendChild(document.createTextNode(label)); return {wrap:w,input:i}; }
  const dedupe=mkCheck('Remove duplicate rows', false);
  const trim=mkCheck('Trim extra spaces', true);
  const skipEmpty=mkCheck('Skip empty rows', true);
  const addSource=mkCheck('Add “Source File” column', false);
  optGrid.appendChild(mkField('Column matching', modeSel));
  optGrid.appendChild(mkField('Header row', headerRowSel));
  optGrid.appendChild(mkField('Delimiter', delimSel));
  const checks=document.createElement('div'); checks.style.cssText='display:grid;gap:8px;align-content:start;padding-top:22px;';
  checks.appendChild(dedupe.wrap); checks.appendChild(trim.wrap); checks.appendChild(skipEmpty.wrap); checks.appendChild(addSource.wrap);
  optGrid.appendChild(checks);
  optCard.appendChild(optTitle); optCard.appendChild(optGrid);
  const actionCard=document.createElement('div'); actionCard.style.cssText=card+'display:grid;gap:12px;';
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const mergeBtn=document.createElement('button'); mergeBtn.type='button'; mergeBtn.textContent='Merge & Download CSV'; mergeBtn.style.cssText=btnP;
  const previewBtn=document.createElement('button'); previewBtn.type='button'; previewBtn.textContent='Preview Merge'; previewBtn.style.cssText=btnG;
  actionRow.appendChild(mergeBtn); actionRow.appendChild(previewBtn);
  const progWrap=document.createElement('div'); progWrap.style.cssText='display:none;gap:8px;';
  const barBg=document.createElement('div'); barBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const bar=document.createElement('div'); bar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .2s;'; barBg.appendChild(bar);
  const progText=document.createElement('div'); progText.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; progText.textContent='0%';
  progWrap.appendChild(barBg); progWrap.appendChild(progText);
  const result=document.createElement('div'); result.style.cssText='font-size:0.84rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;';
  actionCard.appendChild(actionRow); actionCard.appendChild(progWrap); actionCard.appendChild(result);

  const prevCard=document.createElement('div'); prevCard.style.cssText=card+'display:grid;gap:10px;';
  const prevTitle=document.createElement('div'); prevTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; prevTitle.textContent='Preview (first 50 merged rows)';
  const stats=document.createElement('div'); stats.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; stats.textContent='No merge yet.';
  const tableWrap=document.createElement('div'); tableWrap.style.cssText='width:100%;overflow:auto;border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;max-height:420px;';
  const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;font-size:0.8rem;min-width:420px;';
  tableWrap.appendChild(table);
  prevCard.appendChild(prevTitle); prevCard.appendChild(stats); prevCard.appendChild(tableWrap);

  wrap.appendChild(head); wrap.appendChild(upCard); wrap.appendChild(listCard); wrap.appendChild(optCard); wrap.appendChild(actionCard); wrap.appendChild(prevCard);
  container.replaceChildren(wrap);

  let files = [];

  function fmtBytes(b){ if(b<1024) return b+' B'; const kb=b/1024; if(kb<1024) return Math.round(kb)+' KB'; return (kb/1024).toFixed(2)+' MB'; }
  function setResult(msg,err){ result.textContent=msg; result.style.color=err?'#f87171':'var(--text-muted,#9aa4b2)'; }
  function showProg(p,label){ progWrap.style.display='grid'; const v=Math.max(0,Math.min(100,p)); bar.style.width=v+'%'; progText.textContent=Math.round(v)+'% '+(label||''); }
  function hideProg(){ progWrap.style.display='none'; bar.style.width='0%'; progText.textContent='0%'; }

  function renderList(){
    fileList.replaceChildren();
    fileCount.textContent = files.length ? (files.length + ' file(s) selected') : 'No files selected';
    if (!files.length){ const e=document.createElement('div'); e.style.cssText='font-size:0.83rem;color:var(--text-muted,#9aa4b2);'; e.textContent='No CSV files added yet.'; fileList.appendChild(e); return; }
    files.forEach((f, idx) => {
      const item=document.createElement('div');
      item.style.cssText='display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid var(--border,rgba(255,255,255,0.08));flex-wrap:wrap;';
      const left=document.createElement('div'); left.style.cssText='min-width:0;flex:1;';
      const name=document.createElement('div'); name.style.cssText='font-size:0.86rem;color:var(--text,#f3f4f6);word-break:break-word;'; name.textContent=(idx+1)+'. '+f.name;
      const meta=document.createElement('div'); meta.style.cssText='font-size:0.75rem;color:var(--text-muted,#9aa4b2);'; meta.textContent=fmtBytes(f.size) + (f._rows!=null ? ' • '+f._rows+' row(s)' : '');
      left.appendChild(name); left.appendChild(meta);
      const actions=document.createElement('div'); actions.style.cssText='display:flex;gap:6px;flex-wrap:wrap;';
      const up=document.createElement('button'); up.type='button'; up.textContent='↑'; up.style.cssText=btnS;
      const down=document.createElement('button'); down.type='button'; down.textContent='↓'; down.style.cssText=btnS;
      const rm=document.createElement('button'); rm.type='button'; rm.textContent='Remove'; rm.style.cssText=btnS;
      up.addEventListener('click', ()=>{ if(idx===0) return; [files[idx-1],files[idx]]=[files[idx],files[idx-1]]; renderList(); });
      down.addEventListener('click', ()=>{ if(idx===files.length-1) return; [files[idx+1],files[idx]]=[files[idx],files[idx+1]]; renderList(); });
      rm.addEventListener('click', ()=>{ files.splice(idx,1); renderList(); });
      actions.appendChild(up); actions.appendChild(down); actions.appendChild(rm);
      item.appendChild(left); item.appendChild(actions);
      fileList.appendChild(item);
    });
  }

  function addFiles(list){
    const arr = Array.from(list||[]);
    arr.forEach(f=>{ files.push(f); });
    renderList();
  }
  chooseBtn.addEventListener('click', ()=>{ fileInp.value=''; fileInp.click(); });
  addMoreBtn.addEventListener('click', ()=>{ fileInp.value=''; fileInp.click(); });
  fileInp.addEventListener('change', ()=>{ if(fileInp.files && fileInp.files.length) addFiles(fileInp.files); });
  clearBtn.addEventListener('click', ()=>{ files=[]; fileInp.value=''; renderList(); setResult('Cleared.', false); hideProg(); renderPreview([],[]); stats.textContent='No merge yet.'; });

  // CSV parser
  function detectDelimiter(text){
    const first = (text || '').split(/\r?\n/).find(l=>l.trim().length>0) || '';
    const cands = [',',';','\t','|'];
    let best=',', bestScore=-1;
    cands.forEach(c=>{ const n = first.split(c).length; if(n>bestScore){ bestScore=n; best=c; }});
    return bestScore>1?best:',';
  }
  function parseCSV(text, delim){
    const rows=[]; let row=[]; let cur=''; let inQ=false;
    for(let i=0;i<text.length;i++){
      const ch=text[i]; const next=text[i+1];
      if(inQ){
        if(ch==='"' && next==='"'){ cur+='"'; i++; }
        else if(ch==='"'){ inQ=false; }
        else { cur+=ch; }
      } else {
        if(ch==='"'){ inQ=true; }
        else if(ch===delim){ row.push(cur); cur=''; }
        else if(ch==='\n'){ row.push(cur); rows.push(row); row=[]; cur=''; }
        else if(ch==='\r'){ /* ignore */ }
        else { cur+=ch; }
      }
    }
    if(cur.length>0 || row.length>0){ row.push(cur); rows.push(row); }
    return rows;
  }
  function normalizeCell(v){ return trim.input.checked ? String(v==null?'':v).trim() : String(v==null?'':v); }
  function rowIsEmpty(row){ return row.every(c => String(c||'').trim()===''); }

  function toCSV(rows){
    return rows.map(row => row.map(cell=>{
      const s=String(cell==null?'':cell);
      if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g,'""') + '"';
      return s;
    }).join(',')).join('\n');
  }
  async function readFileText(file){
    return new Promise((resolve,reject)=>{
      const r=new FileReader();
      r.onload=()=>resolve(String(r.result||''));
      r.onerror=()=>reject(new Error('Could not read file: '+file.name));
      r.readAsText(file);
    });
  }

  async function buildMerged(previewOnly){
    if (!files.length) throw new Error('Please add at least 2 CSV files to merge.');
    if (files.length < 2 && !previewOnly) { /* allow 1 for preview */ }
    if (files.length < 2) throw new Error('Please add at least 2 CSV files to merge.');

    const mode = modeSel.value;
    const hasHeader = headerRowSel.value === 'first';
    const delimChoice = delimSel.value;
    const doDedupe = dedupe.input.checked;
    const doSkipEmpty = skipEmpty.input.checked;
    const doAddSource = addSource.input.checked;

    const parsed = [];
    for (let i=0;i<files.length;i++){
      const f = files[i];
      showProg((i/files.length)*35, 'Reading '+f.name+'...');
      const text = await readFileText(f);
      const delim = delimChoice === 'auto' ? detectDelimiter(text) : delimChoice;
      let rows = parseCSV(text, delim).map(r => r.map(normalizeCell));
      if (doSkipEmpty) rows = rows.filter(r => !rowIsEmpty(r));
      let headers = [];
      let dataRows = rows;
      if (hasHeader) {
        headers = (rows[0] || []).map(h => String(h||'').trim());
        dataRows = rows.slice(1);
      } else {
        // generate col names based on max width
        const width = rows.reduce((m,r)=>Math.max(m,r.length),0);
        headers = Array.from({length:width}, (_,k)=>'Column '+(k+1));
        dataRows = rows;
      }
      f._rows = dataRows.length;
      parsed.push({ file:f, headers, dataRows });
      await new Promise(r=>setTimeout(r,0));
    }
    renderList();

    // Build final header
    let finalHeaders = [];
    if (hasHeader) {
      if (mode === 'position') {
        // use widest header set
        const maxW = parsed.reduce((m,p)=>Math.max(m,p.headers.length, p.dataRows.reduce((mm,r)=>Math.max(mm,r.length),0)),0);
        finalHeaders = (parsed[0].headers.length ? parsed[0].headers.slice() : Array.from({length:maxW},(_,k)=>'Column '+(k+1)));
        while (finalHeaders.length < maxW) finalHeaders.push('Column '+(finalHeaders.length+1));
      } else if (mode === 'union') {
        const seen = new Set();
        parsed.forEach(p=>p.headers.forEach(h=>{ const key=h||''; if(!seen.has(key)){ seen.add(key); finalHeaders.push(key); }}));
        if (finalHeaders.length===0) finalHeaders=['Column 1'];
      } else { // header match
        finalHeaders = parsed[0].headers.slice();
        // also include any headers from others that are missing? keep strict to first file by default for "match"
        // but better: union-like but ordered by first file then new ones
        const seen = new Set(finalHeaders.map(h=>h));
        parsed.slice(1).forEach(p=>p.headers.forEach(h=>{ if(!seen.has(h)){ seen.add(h); finalHeaders.push(h); }}));
        if (finalHeaders.length===0) finalHeaders=['Column 1'];
      }
    } else {
      const maxW = parsed.reduce((m,p)=>Math.max(m, p.dataRows.reduce((mm,r)=>Math.max(mm,r.length),0), p.headers.length),0);
      finalHeaders = Array.from({length:maxW}, (_,k)=>'Column '+(k+1));
    }

    if (doAddSource) finalHeaders = ['Source File'].concat(finalHeaders);

    const out = [];
    out.push(finalHeaders);
    const seenRows = new Set();
    let totalRows = 0;
    for (let pi=0; pi<parsed.length; pi++){
      const p = parsed[pi];
      const headerIndex = new Map();
      p.headers.forEach((h,i)=>{ if(!headerIndex.has(h)) headerIndex.set(h,i); });
      for (let ri=0; ri<p.dataRows.length; ri++){
        const srcRow = p.dataRows[ri];
        let rowOut;
        if (!hasHeader || mode === 'position') {
          const width = finalHeaders.length - (doAddSource?1:0);
          rowOut = Array.from({length:width}, (_,k)=> srcRow[k] != null ? srcRow[k] : '');
        } else {
          // header / union
          rowOut = finalHeaders.filter(h => !(doAddSource && h==='Source File')).map(h => {
            const idx = headerIndex.has(h) ? headerIndex.get(h) : -1;
            return idx >= 0 && srcRow[idx] != null ? srcRow[idx] : '';
          });
        }
        if (doAddSource) rowOut = [p.file.name].concat(rowOut);
        if (doSkipEmpty && rowOut.every(c=>String(c||'').trim()==='')) continue;
        if (doDedupe) {
          const key = JSON.stringify(rowOut);
          if (seenRows.has(key)) continue;
          seenRows.add(key);
        }
        out.push(rowOut);
        totalRows++;
        if (totalRows % 500 === 0) { showProg(35 + (pi/parsed.length)*55, 'Merging rows... ('+totalRows+')'); await new Promise(r=>setTimeout(r,0)); }
      }
      showProg(35 + ((pi+1)/parsed.length)*55, 'Merged '+(pi+1)+'/'+parsed.length+' files...');
      await new Promise(r=>setTimeout(r,0));
    }
    return { rows: out, totalRows, fileCount: parsed.length, headers: finalHeaders };
  }

  function renderPreview(headers, rows){
    table.replaceChildren();
    if (!rows.length){ return; }
    const thead=document.createElement('thead');
    const hr=document.createElement('tr');
    (headers||rows[0]||[]).forEach(h=>{ const th=document.createElement('th'); th.textContent=h; th.style.cssText='text-align:left;padding:8px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.12));color:var(--text,#f3f4f6);position:sticky;top:0;background:var(--surface,#141824);white-space:nowrap;'; hr.appendChild(th); });
    thead.appendChild(hr); table.appendChild(thead);
    const tbody=document.createElement('tbody');
    rows.slice(0,50).forEach((r,i)=>{ const tr=document.createElement('tr'); tr.style.cssText=i%2?'background:rgba(255,255,255,0.02);':''; (headers||rows[0]||[]).forEach((_,ci)=>{ const td=document.createElement('td'); td.textContent=r[ci]!=null?r[ci]:''; td.style.cssText='padding:7px 10px;border-bottom:1px solid var(--border,rgba(255,255,255,0.06));color:var(--text-muted,#9aa4b2);white-space:nowrap;max-width:260px;overflow:hidden;text-overflow:ellipsis;'; tr.appendChild(td); }); tbody.appendChild(tr); });
    table.appendChild(tbody);
  }

  async function doMerge(download){
    try{
      mergeBtn.disabled=true; previewBtn.disabled=true;
      setResult('',false); showProg(1,'Starting...');
      const merged = await buildMerged(false);
      const dataRows = merged.rows.slice(1);
      renderPreview(merged.headers, dataRows);
      stats.textContent = 'Merged '+merged.fileCount+' file(s) → '+merged.totalRows+' data row(s), '+merged.headers.length+' column(s). Showing first 50 rows.';
      if (download) {
        showProg(96,'Preparing download...');
        const csv = toCSV(merged.rows);
        const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
        const url = URL.createObjectURL(blob);
        const a=document.createElement('a'); a.href=url; a.download='merged.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
        showProg(100,'Done');
        setResult('Merged CSV downloaded ('+fmtBytes(blob.size)+'). '+merged.totalRows+' data row(s) from '+merged.fileCount+' file(s).', false);
      } else {
        showProg(100,'Preview ready');
        setResult('Preview ready. '+merged.totalRows+' data row(s) from '+merged.fileCount+' file(s).', false);
      }
      setTimeout(hideProg, 1000);
    } catch(e){
      console.error(e); hideProg(); setResult(e.message || 'Could not merge files.', true);
    } finally {
      mergeBtn.disabled=false; previewBtn.disabled=false;
    }
  }

  mergeBtn.addEventListener('click', ()=>doMerge(true));
  previewBtn.addEventListener('click', ()=>doMerge(false));
  renderList();
}
