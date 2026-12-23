export function mount(container) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:1200px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';
  const card='background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;';
  const labelS='display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputS='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;';
  const btnP='padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
  const btnG='padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';

  function mkLabel(t){const l=document.createElement('label');l.textContent=t;l.style.cssText=labelS;return l;}
  function mkField(t,el){const d=document.createElement('div');d.appendChild(mkLabel(t));d.appendChild(el);return d;}

  const head=document.createElement('div'); head.style.cssText=card+'display:grid;gap:10px;';
  const title=document.createElement('div'); title.style.cssText='font-size:1.1rem;font-weight:800;color:var(--text,#f3f4f6);'; title.textContent='Markdown to PDF Converter — Clean Export';
  const sub=document.createElement('div'); sub.style.cssText='font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.6;'; sub.textContent='Write or paste Markdown, preview it instantly, and export a clean PDF or HTML file. Everything runs in your browser — no upload.';
  head.appendChild(title); head.appendChild(sub);

  const grid=document.createElement('div'); grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;';

  const left=document.createElement('div'); left.style.cssText=card+'display:grid;gap:12px;';
  const leftTitle=document.createElement('div'); leftTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; leftTitle.textContent='1. Markdown input';
  const ta=document.createElement('textarea'); ta.style.cssText=inputS+'min-height:420px;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;line-height:1.6;';
  ta.value = '# Project Proposal\n\n## Overview\nThis document was exported from **Markdown to PDF** on Tools Maya.\n\n## Key points\n- 100% client-side export\n- Clean, readable layout\n- No upload or signup\n\n## Checklist\n1. Write your Markdown\n2. Preview the result\n3. Download PDF or HTML\n\n> Tip: Use headings, lists, tables, and code blocks for a polished document.\n\n## Sample table\n| Item | Owner | Status |\n| --- | --- | --- |\n| Draft | Maya | Done |\n| Review | Team | In progress |\n| Export | You | Ready |\n\n## Code sample\n```js\nconsole.log("Hello from Tools Maya");\n```\n';
  const sampleRow=document.createElement('div'); sampleRow.style.cssText='display:flex;gap:8px;flex-wrap:wrap;';
  const sampleBtn=document.createElement('button'); sampleBtn.type='button'; sampleBtn.textContent='Load Sample'; sampleBtn.style.cssText=btnG;
  const clearBtn=document.createElement('button'); clearBtn.type='button'; clearBtn.textContent='Clear'; clearBtn.style.cssText=btnG;
  sampleRow.appendChild(sampleBtn); sampleRow.appendChild(clearBtn);
  left.appendChild(leftTitle); left.appendChild(ta); left.appendChild(sampleRow);

  const right=document.createElement('div'); right.style.cssText=card+'display:grid;gap:12px;';
  const rightTitle=document.createElement('div'); rightTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; rightTitle.textContent='2. Export settings';
  const nameInp=document.createElement('input'); nameInp.type='text'; nameInp.value='document'; nameInp.style.cssText=inputS;
  const sizeSel=document.createElement('select'); sizeSel.style.cssText=inputS;
  [['a4','A4'],['letter','Letter']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;sizeSel.appendChild(o);});
  const marginSel=document.createElement('select'); marginSel.style.cssText=inputS;
  [['12','Normal (12mm)'],['16','Wide (16mm)'],['8','Narrow (8mm)']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;marginSel.appendChild(o);});
  const fontSel=document.createElement('select'); fontSel.style.cssText=inputS;
  [['14','14px'],['15','15px'],['16','16px'],['12','12px']].forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;fontSel.appendChild(o);});
  right.appendChild(rightTitle);
  right.appendChild(mkField('File name (without extension)', nameInp));
  right.appendChild(mkField('Page size', sizeSel));
  right.appendChild(mkField('Margin', marginSel));
  right.appendChild(mkField('Font size', fontSel));

  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;';
  const pdfBtn=document.createElement('button'); pdfBtn.type='button'; pdfBtn.textContent='Download PDF'; pdfBtn.style.cssText=btnP;
  const htmlBtn=document.createElement('button'); htmlBtn.type='button'; htmlBtn.textContent='Download HTML'; htmlBtn.style.cssText=btnG;
  const printBtn=document.createElement('button'); printBtn.type='button'; printBtn.textContent='Print / Save as PDF'; printBtn.style.cssText=btnG;
  actionRow.appendChild(pdfBtn); actionRow.appendChild(htmlBtn); actionRow.appendChild(printBtn);
  right.appendChild(actionRow);

  const progWrap=document.createElement('div'); progWrap.style.cssText='display:none;gap:8px;';
  const barBg=document.createElement('div'); barBg.style.cssText='width:100%;height:10px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;';
  const bar=document.createElement('div'); bar.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#6366f1,#22c55e);border-radius:999px;transition:width .2s;'; barBg.appendChild(bar);
  const progText=document.createElement('div'); progText.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);'; progText.textContent='0%';
  progWrap.appendChild(barBg); progWrap.appendChild(progText); right.appendChild(progWrap);
  const status=document.createElement('div'); status.style.cssText='font-size:0.83rem;color:var(--text-muted,#9aa4b2);min-height:1.2em;'; status.textContent='Ready.'; right.appendChild(status);

  grid.appendChild(left); grid.appendChild(right);
  const prevCard=document.createElement('div'); prevCard.style.cssText=card+'display:grid;gap:10px;';
  const prevTitle=document.createElement('div'); prevTitle.style.cssText='font-weight:700;color:var(--text,#f3f4f6);'; prevTitle.textContent='3. Live preview';
  const previewWrap=document.createElement('div'); previewWrap.style.cssText='background:#ffffff;color:#111827;border-radius:10px;padding:24px;min-height:260px;overflow:auto;border:1px solid rgba(0,0,0,0.08);';
  const preview=document.createElement('div'); preview.style.cssText='line-height:1.7;font-size:15px;word-wrap:break-word;'; previewWrap.appendChild(preview);
  prevCard.appendChild(prevTitle); prevCard.appendChild(previewWrap);

  wrap.appendChild(head); wrap.appendChild(grid); wrap.appendChild(prevCard);
  container.replaceChildren(wrap);

  function setStatus(msg,err){ status.textContent=msg; status.style.color=err?'#f87171':'var(--text-muted,#9aa4b2)'; }
  function showProg(p,label){ progWrap.style.display='grid'; const v=Math.max(0,Math.min(100,p)); bar.style.width=v+'%'; progText.textContent=Math.round(v)+'% '+(label||''); }
  function hideProg(){ progWrap.style.display='none'; bar.style.width='0%'; progText.textContent='0%'; }

  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  // Inline parser -> DOM nodes
  function appendInline(parent, text){
    let i=0; const s=String(text||'');
    function emitText(t){ if(t) parent.appendChild(document.createTextNode(t)); }
    while(i<s.length){
      // code
      if(s[i]==='`'){
        const end=s.indexOf('`', i+1);
        if(end>i+1){ const code=document.createElement('code'); code.textContent=s.slice(i+1,end); code.style.cssText='background:#f3f4f6;padding:1px 5px;border-radius:4px;font-family:ui-monospace,monospace;font-size:0.92em;'; parent.appendChild(code); i=end+1; continue; }
      }
      // bold
      if(s.startsWith('**',i)){
        const end=s.indexOf('**',i+2);
        if(end>i+2){ const strong=document.createElement('strong'); appendInline(strong,s.slice(i+2,end)); parent.appendChild(strong); i=end+2; continue; }
      }
      // italic
      if(s[i]==='*' && !s.startsWith('**',i)){
        const end=s.indexOf('*',i+1);
        if(end>i+1){ const em=document.createElement('em'); appendInline(em,s.slice(i+1,end)); parent.appendChild(em); i=end+1; continue; }
      }
      // link [text](url)
      if(s[i]==='['){
        const close=s.indexOf(']',i+1); const open=s.indexOf('(',close); const end=s.indexOf(')',open);
        if(close>i && open===close+1 && end>open){ const a=document.createElement('a'); const href=s.slice(open+1,end).trim(); a.textContent=s.slice(i+1,close); a.href = /^https?:\/\//i.test(href)?href:'#'; a.style.color='#2563eb'; a.target='_blank'; a.rel='noopener noreferrer'; parent.appendChild(a); i=end+1; continue; }
      }
      // plain text until next special
      let j=i+1;
      while(j<s.length && !['`','*','['].includes(s[j])) j++;
      emitText(s.slice(i,j)); i=j;
    }
  }

  function renderMarkdown(md){
    preview.replaceChildren();
    const lines = String(md||'').replace(/\r\n/g,'\n').split('\n');
    let i=0;
    while(i<lines.length){
      const line=lines[i];
      if(line.trim()===''){ i++; continue; }
      // code block
      if(line.trim().startsWith('```')){
        const lang=line.trim().slice(3).trim();
        i++; let code=''; while(i<lines.length && !lines[i].trim().startsWith('```')){ code+=lines[i]+'\n'; i++; }
        if(i<lines.length) i++;
        const pre=document.createElement('pre'); pre.style.cssText='background:#f6f8fa;border:1px solid #e5e7eb;border-radius:8px;padding:12px;overflow:auto;font-size:0.9em;';
        const codeEl=document.createElement('code'); codeEl.textContent=code.replace(/\n$/,''); pre.appendChild(codeEl); preview.appendChild(pre); continue;
      }
      // heading
      const hm=line.match(/^(#{1,6})\s+(.*)$/);
      if(hm){
        const level=hm[1].length; const h=document.createElement('h'+level); h.style.cssText='margin:1em 0 0.5em;line-height:1.25;color:#111827;'; appendInline(h, hm[2]); preview.appendChild(h); i++; continue;
      }
      // hr
      if(/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim())){ const hr=document.createElement('hr'); hr.style.cssText='border:none;border-top:1px solid #d1d5db;margin:16px 0;'; preview.appendChild(hr); i++; continue; }
      // blockquote
      if(line.trim().startsWith('> ')){
        const bq=document.createElement('blockquote'); bq.style.cssText='border-left:4px solid #d1d5db;margin:10px 0;padding:6px 12px;color:#374151;background:#fafafa;'; let txt=[];
        while(i<lines.length && lines[i].trim().startsWith('> ')){ txt.push(lines[i].trim().replace(/^>\s?/,'')); i++; }
        const p=document.createElement('p'); p.style.margin='0'; appendInline(p, txt.join(' ')); bq.appendChild(p); preview.appendChild(bq); continue;
      }
      // table
      if(line.includes('|') && i+1<lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i+1])){
        const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;margin:12px 0;font-size:0.95em;';
        const parseRow=(l)=> l.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(c=>c.trim());
        const headers=parseRow(line);
        const thead=document.createElement('thead'); const trh=document.createElement('tr');
        headers.forEach(h=>{ const th=document.createElement('th'); th.style.cssText='border:1px solid #d1d5db;padding:8px 10px;background:#f9fafb;text-align:left;'; appendInline(th,h); trh.appendChild(th); });
        thead.appendChild(trh); table.appendChild(thead);
        i+=2; const tbody=document.createElement('tbody');
        while(i<lines.length && lines[i].includes('|') && lines[i].trim()!==''){
          const tr=document.createElement('tr'); const cells=parseRow(lines[i]);
          for(let c=0;c<headers.length;c++){ const td=document.createElement('td'); td.style.cssText='border:1px solid #d1d5db;padding:8px 10px;vertical-align:top;'; appendInline(td,cells[c]||''); tr.appendChild(td); }
          tbody.appendChild(tr); i++;
        }
        table.appendChild(tbody); preview.appendChild(table); continue;
      }
      // unordered list
      if(/^\s*[-*+]\s+/.test(line)){
        const ul=document.createElement('ul'); ul.style.cssText='margin:8px 0 8px 22px;';
        while(i<lines.length && /^\s*[-*+]\s+/.test(lines[i])){ const li=document.createElement('li'); li.style.margin='4px 0'; appendInline(li, lines[i].replace(/^\s*[-*+]\s+/,'')); ul.appendChild(li); i++; }
        preview.appendChild(ul); continue;
      }
      // ordered list
      if(/^\s*\d+\.\s+/.test(line)){
        const ol=document.createElement('ol'); ol.style.cssText='margin:8px 0 8px 22px;';
        while(i<lines.length && /^\s*\d+\.\s+/.test(lines[i])){ const li=document.createElement('li'); li.style.margin='4px 0'; appendInline(li, lines[i].replace(/^\s*\d+\.\s+/,'')); ol.appendChild(li); i++; }
        preview.appendChild(ol); continue;
      }
      // paragraph
      const p=document.createElement('p'); p.style.cssText='margin:8px 0;'; let buf=[];
      while(i<lines.length && lines[i].trim()!=='' && !/^(#{1,6})\s+/.test(lines[i]) && !/^\s*[-*+]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i]) && !lines[i].trim().startsWith('```') && !lines[i].trim().startsWith('> ') && !(lines[i].includes('|') && i+1<lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i+1])) && !/^(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i].trim())){ buf.push(lines[i]); i++; }
      // handle soft line breaks
      buf.forEach((b,idx)=>{ appendInline(p,b); if(idx<buf.length-1) p.appendChild(document.createElement('br')); });
      if(buf.length) preview.appendChild(p);
      else i++; // safety
    }
  }
  function buildHtmlDocument(){
    const body = preview.cloneNode(true);
    // serialize preview to HTML safely by walking nodes
    function serialize(node){
      if(node.nodeType===3) return esc(node.nodeValue||'');
      if(node.nodeType!==1) return '';
      const tag=node.tagName.toLowerCase();
      const allowed=['h1','h2','h3','h4','h5','h6','p','strong','em','code','pre','ul','ol','li','table','thead','tbody','tr','th','td','blockquote','hr','br','a','div','span'];
      const t = allowed.includes(tag)?tag:'span';
      let attrs='';
      if(t==='a'){
        const href=node.getAttribute('href')||'#';
        if(/^https?:\/\//i.test(href)) attrs += ' href="'+esc(href)+'" target="_blank" rel="noopener noreferrer"';
      }
      const style=node.getAttribute('style');
      if(style) attrs += ' style="'+esc(style)+'"';
      const children=Array.from(node.childNodes).map(serialize).join('');
      if(t==='hr' || t==='br') return '<'+t+attrs+' />';
      return '<'+t+attrs+'>'+children+'</'+t+'>';
    }
    const content = Array.from(preview.childNodes).map(serialize).join('\n');
    const fontSize = (parseInt(fontSel.value,10)||15)+'px';
    const margin = (parseInt(marginSel.value,10)||12)+'mm';
    const titleText = (nameInp.value||'document').trim() || 'document';
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titleText)}</title>
<style>
  @page { margin: ${margin}; }
  body{font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif; color:#111827; line-height:1.7; font-size:${fontSize}; margin:0; padding:0;}
  .doc{max-width:800px;margin:0 auto;padding:${margin};}
  h1,h2,h3,h4,h5,h6{line-height:1.25;margin:1em 0 .5em;}
  p{margin:.6em 0;} ul,ol{margin:.6em 0 .6em 22px;} li{margin:.25em 0;}
  pre{background:#f6f8fa;border:1px solid #e5e7eb;border-radius:8px;padding:12px;overflow:auto;}
  code{background:#f3f4f6;padding:1px 5px;border-radius:4px;font-family:ui-monospace,monospace;}
  pre code{background:transparent;padding:0;}
  table{width:100%;border-collapse:collapse;margin:12px 0;} th,td{border:1px solid #d1d5db;padding:8px 10px;vertical-align:top;} th{background:#f9fafb;text-align:left;}
  blockquote{border-left:4px solid #d1d5db;margin:10px 0;padding:6px 12px;color:#374151;background:#fafafa;}
  hr{border:none;border-top:1px solid #d1d5db;margin:16px 0;}
  a{color:#2563eb;}
</style></head><body><div class="doc">${content}</div></body></html>`;
  }

  function downloadBlob(blob, filename){
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  function getFileName(ext){
    const base=(nameInp.value||'document').trim().replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'') || 'document';
    return base + '.' + ext;
  }

  async function downloadHtml(){
    showProg(20,'Building HTML...'); await new Promise(r=>setTimeout(r,0));
    const html = buildHtmlDocument();
    showProg(80,'Preparing download...');
    downloadBlob(new Blob([html], {type:'text/html;charset=utf-8'}), getFileName('html'));
    showProg(100,'Done'); setStatus('HTML downloaded.', false); setTimeout(hideProg,800);
  }

  let html2pdfPromise=null;
  function loadHtml2Pdf(){
    if(window.html2pdf) return Promise.resolve(window.html2pdf);
    if(html2pdfPromise) return html2pdfPromise;
    html2pdfPromise = new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      s.onload=()=> window.html2pdf ? resolve(window.html2pdf) : reject(new Error('html2pdf did not load'));
      s.onerror=()=>{ html2pdfPromise=null; reject(new Error('Could not load PDF engine. Check connection or use Print/Save as PDF.')); };
      document.head.appendChild(s);
    });
    return html2pdfPromise;
  }

  async function downloadPdf(){
    const html2pdf = await loadHtml2Pdf();
    const margin = parseInt(marginSel.value,10)||12;
    const format = sizeSel.value === 'letter' ? 'letter' : 'a4';
    const filename = getFileName('pdf');
    // build a clean element for export
    const exportWrap=document.createElement('div');
    exportWrap.style.cssText='background:#ffffff;color:#111827;padding:0;margin:0;width:100%;';
    const inner=document.createElement('div');
    inner.style.cssText='font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;line-height:1.7;font-size:'+(parseInt(fontSel.value,10)||15)+'px;color:#111827;';
    // clone preview children
    Array.from(preview.childNodes).forEach(n=>inner.appendChild(n.cloneNode(true)));
    exportWrap.appendChild(inner);
    const opt = {
      margin: margin,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: format, orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };
    showProg(40,'Rendering PDF...');
    await html2pdf().set(opt).from(exportWrap).save();
  }

  async function handlePdf(){
    try{
      pdfBtn.disabled=true; setStatus('',false); showProg(5,'Preparing...');
      renderMarkdown(ta.value);
      await new Promise(r=>setTimeout(r,50));
      showProg(20,'Loading PDF engine...');
      await downloadPdf();
      showProg(100,'Done'); setStatus('PDF downloaded: '+getFileName('pdf'), false);
      setTimeout(hideProg,1000);
    } catch(e){
      console.error(e); hideProg(); setStatus((e&&e.message)?e.message:'PDF export failed. Try Print / Save as PDF.', true);
    } finally { pdfBtn.disabled=false; }
  }

  function handlePrint(){
    const html = buildHtmlDocument();
    const blob = new Blob([html], {type:'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const w = window.open(url, '_blank');
    if(!w){ URL.revokeObjectURL(url); setStatus('Popup blocked. Allow popups or use Download HTML/PDF.', true); return; }
    setTimeout(()=>{ try{ w.focus(); w.print(); }catch(e){} URL.revokeObjectURL(url); }, 800);
    setStatus('Print window opened. Choose “Save as PDF” in the print dialog.', false);
  }

  let tmr=null;
  ta.addEventListener('input', ()=>{ clearTimeout(tmr); tmr=setTimeout(()=>renderMarkdown(ta.value), 120); });
  sampleBtn.addEventListener('click', ()=>{ ta.value = '# Project Proposal\n\n## Overview\nThis document was exported from **Markdown to PDF** on Tools Maya.\n\n## Key points\n- 100% client-side export\n- Clean, readable layout\n- No upload or signup\n\n## Checklist\n1. Write your Markdown\n2. Preview the result\n3. Download PDF or HTML\n\n> Tip: Use headings, lists, tables, and code blocks for a polished document.\n\n## Sample table\n| Item | Owner | Status |\n| --- | --- | --- |\n| Draft | Maya | Done |\n| Review | Team | In progress |\n| Export | You | Ready |\n\n## Code sample\n```js\nconsole.log("Hello from Tools Maya");\n```\n'; renderMarkdown(ta.value); setStatus('Sample loaded.', false); });
  clearBtn.addEventListener('click', ()=>{ ta.value=''; renderMarkdown(''); setStatus('Cleared.', false); });
  htmlBtn.addEventListener('click', ()=>{ renderMarkdown(ta.value); downloadHtml().catch(e=>{ hideProg(); setStatus(e.message||'HTML export failed.', true); }); });
  pdfBtn.addEventListener('click', handlePdf);
  printBtn.addEventListener('click', ()=>{ renderMarkdown(ta.value); handlePrint(); });
  fontSel.addEventListener('change', ()=>{ preview.style.fontSize=(parseInt(fontSel.value,10)||15)+'px'; });

  renderMarkdown(ta.value);
}
