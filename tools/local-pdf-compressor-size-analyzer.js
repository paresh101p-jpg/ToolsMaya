/*
 * Local PDF Compressor & Size Analyzer — 100% client-side.
 * Uses vendored pdf-lib and pdf.js. No uploads, no sign-up, no ads.
 */
const PDFLIB_SRC='/tools/vendor/pdf-lib.min.js';
const PDFJS_SRC='/tools/vendor/pdfjs/pdf.min.js';
const PDFJS_WORKER='/tools/vendor/pdfjs/pdf.worker.min.js';
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
let pdfLibPromise=null, pdfJsPromise=null;
function loadPdfLib(){
  if(window.PDFLib) return Promise.resolve(window.PDFLib);
  if(pdfLibPromise) return pdfLibPromise;
  pdfLibPromise=new Promise(function(resolve,reject){
    const s=document.createElement('script'); s.src=PDFLIB_SRC;
    s.onload=function(){ if(window.PDFLib) resolve(window.PDFLib); else {pdfLibPromise=null;reject(new Error('PDF writer could not load.'));} };
    s.onerror=function(){pdfLibPromise=null;reject(new Error('PDF writer could not load.'));};
    document.head.appendChild(s);
  });
  return pdfLibPromise;
}
function loadPdfJs(){
  if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if(pdfJsPromise) return pdfJsPromise;
  pdfJsPromise=new Promise(function(resolve,reject){
    const s=document.createElement('script'); s.src=PDFJS_SRC;
    s.onload=function(){
      if(!window.pdfjsLib){pdfJsPromise=null;reject(new Error('PDF reader could not load.'));return;}
      if(window.pdfjsLib.GlobalWorkerOptions) window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_WORKER;
      resolve(window.pdfjsLib);
    };
    s.onerror=function(){pdfJsPromise=null;reject(new Error('PDF reader could not load.'));};
    document.head.appendChild(s);
  });
  return pdfJsPromise;
}
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function fmtBytes(b){if(!isFinite(b))return '0 B';if(b<1024)return Math.round(b)+' B';const kb=b/1024;if(kb<1024)return kb.toFixed(1)+' KB';return (kb/1024).toFixed(2)+' MB';}
function canvasToJpeg(canvas,quality){return new Promise(function(resolve,reject){canvas.toBlob(function(b){if(!b)reject(new Error('Could not encode page image.'));else resolve(b);},'image/jpeg',quality);});}
function setProgress(bar,label,wrap,pct,text){wrap.style.display='block';bar.style.width=pct+'%';label.textContent='Progress: '+pct+'%'+(text?' — '+text:'');}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(url);},15000);}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Local PDF Compressor & Size Analyzer';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Analyze what makes a PDF large and shrink it right in your browser. Choose lossless structural optimization (object streams + metadata cleanup) or raster compression with adjustable DPI and JPEG quality. Your document never leaves your device.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const uploadCard=document.createElement('div'); uploadCard.style.cssText=cardStyle; uploadCard.appendChild(sectionTitle('1. Choose a Local PDF'));
  const fileInput=document.createElement('input'); fileInput.type='file'; fileInput.accept='application/pdf,.pdf'; fileInput.style.cssText=inputStyle;
  const fileNote=document.createElement('div'); fileNote.style.cssText='font-size:0.82rem;color:var(--muted);margin-top:8px;'; fileNote.textContent='No file is uploaded. Everything is read locally with the browser File API.';
  uploadCard.appendChild(fileInput); uploadCard.appendChild(fileNote); root.appendChild(uploadCard);

  const analysisCard=document.createElement('div'); analysisCard.style.cssText=cardStyle; analysisCard.appendChild(sectionTitle('2. File Analysis'));
  const analysisGrid=makeGrid('175px'); analysisCard.appendChild(analysisGrid); root.appendChild(analysisCard);

  const optionsCard=document.createElement('div'); optionsCard.style.cssText=cardStyle; optionsCard.appendChild(sectionTitle('3. Compression Options'));
  const og=makeGrid('210px');
  const mode=makeSelect('Compression mode','lpc-mode',[
    {value:'lossless',label:'Lossless optimize (keeps selectable text)',selected:true},
    {value:'raster',label:'Raster compress (biggest savings, flattens pages)'}
  ]);
  const dpi=makeSelect('Render DPI (raster mode)','lpc-dpi',[
    {value:'72',label:'72 DPI - smallest'},{value:'96',label:'96 DPI - web'},{value:'120',label:'120 DPI - balanced',selected:true},{value:'150',label:'150 DPI - print'},{value:'200',label:'200 DPI - high quality'}
  ]);
  const quality=makeSelect('JPEG quality (raster mode)','lpc-quality',[
    {value:'0.9',label:'90% - crisp'},{value:'0.75',label:'75% - balanced',selected:true},{value:'0.6',label:'60% - small'},{value:'0.45',label:'45% - smallest'}
  ]);
  const strip=makeSelect('Strip document metadata','lpc-strip',[
    {value:'yes',label:'Yes - remove title, author, producer',selected:true},
    {value:'no',label:'No - keep metadata'}
  ]);
  [mode,dpi,quality,strip].forEach(function(f){og.appendChild(f.wrap);}); optionsCard.appendChild(og);
  const modeHint=document.createElement('div'); modeHint.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:10px;line-height:1.5;'; modeHint.textContent='Lossless mode rewrites object streams and cleans metadata without changing visible text or image quality. Raster mode re-renders each page to JPEG at the chosen DPI, which can dramatically shrink scans and image-heavy PDFs but makes text non-selectable.';
  optionsCard.appendChild(modeHint); root.appendChild(optionsCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('4. Compress & Download'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const runBtn=document.createElement('button'); runBtn.type='button'; runBtn.style.cssText=btnPrimary; runBtn.textContent='Compress PDF';
  const dlBtn=document.createElement('button'); dlBtn.type='button'; dlBtn.style.cssText=btnPrimary; dlBtn.textContent='Download Compressed PDF'; dlBtn.style.display='none';
  const clearBtn=document.createElement('button'); clearBtn.type='button'; clearBtn.style.cssText=btnSecondary; clearBtn.textContent='Clear';
  actionRow.appendChild(runBtn); actionRow.appendChild(dlBtn); actionRow.appendChild(clearBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Compression Result'));
  const resultGrid=makeGrid('175px'); resultCard.appendChild(resultGrid); root.appendChild(resultCard);

  let sourceBytes=null, sourceName='', outBytes=null, busy=false;
  function fillAnalysis(cards){analysisGrid.textContent='';cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1rem;font-weight:800;color:var(--text);word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);analysisGrid.appendChild(box);});}
  function fillResult(cards){resultGrid.textContent='';cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1.05rem;font-weight:800;color:'+(c.color||'var(--text)')+';word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);resultGrid.appendChild(box);});}

  async function analyze(file){
    outBytes=null; dlBtn.style.display='none'; resultGrid.textContent='';
    sourceName=file.name||'document.pdf'; sourceBytes=null;
    msg.style.color='var(--muted)'; msg.textContent='Reading '+sourceName+' locally…';
    try{
      const bytes=new Uint8Array(await file.arrayBuffer());
      const raw=Array.from(bytes.slice(0,Math.min(bytes.length,3000000))).map(function(b){return String.fromCharCode(b);}).join('');
      const imageCount=(raw.match(/\/Subtype\s*\/Image/g)||[]).length;
      const metadataHits=(raw.match(/\/(Author|Title|Subject|Keywords|Creator|Producer|CreationDate|ModDate|Metadata)\b/g)||[]).length;
      const PDFLib=await loadPdfLib();
      const doc=await PDFLib.PDFDocument.load(bytes.slice(),{ignoreEncryption:true,updateMetadata:false});
      const pages=doc.getPageCount();
      sourceBytes=bytes;
      fillAnalysis([
        {label:'File',value:sourceName},
        {label:'Original size',value:fmtBytes(bytes.length)},
        {label:'Pages',value:String(pages)},
        {label:'Embedded images',value:String(imageCount)},
        {label:'Metadata entries',value:String(metadataHits)},
        {label:'Encryption',value:doc.isEncrypted?'Yes (limited)':'No'}
      ]);
      msg.style.color='#16a34a'; msg.textContent='Analyzed locally. Choose a mode and click Compress PDF.';
    }catch(e){
      console.error(e);
      sourceBytes=null;
      fillAnalysis([{label:'File',value:sourceName},{label:'Status',value:'Could not read PDF'}]);
      msg.style.color='#dc2626'; msg.textContent='Could not read this PDF. It may be corrupted or password-protected.';
    }
  }

  async function losslessCompress(bytes){
    const PDFLib=await loadPdfLib();
    const doc=await PDFLib.PDFDocument.load(bytes.slice(),{ignoreEncryption:true,updateMetadata:false});
    if(strip.select.value==='yes'){
      try{doc.setTitle('');doc.setAuthor('');doc.setSubject('');doc.setKeywords([]);doc.setProducer('');doc.setCreator('');}catch(e){}
    }
    return await doc.save({useObjectStreams:true});
  }

  async function rasterCompress(bytes,onProgress){
    const pdfjsLib=await loadPdfJs();
    const PDFLib=await loadPdfLib();
    const loadingTask=pdfjsLib.getDocument({data:bytes.slice(0)});
    const srcDoc=await loadingTask.promise;
    const total=srcDoc.numPages||0;
    if(total>40) throw new Error('Raster mode supports up to 40 pages per file. Try lossless mode or split the PDF first.');
    const dpi=Math.min(200,Math.max(72,parseFloat(dpi.select.value)||120));
    const scale=dpi/72;
    const q=Math.min(0.95,Math.max(0.35,parseFloat(quality.select.value)||0.75));
    const outDoc=await PDFLib.PDFDocument.create();
    for(let i=1;i<=total;i++){
      const page=await srcDoc.getPage(i);
      const viewport=page.getViewport({scale});
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.floor(viewport.width));
      canvas.height=Math.max(1,Math.floor(viewport.height));
      const ctx=canvas.getContext('2d');
      if(!ctx) throw new Error('Canvas is not available in this browser.');
      ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height);
      await page.render({canvasContext:ctx,viewport}).promise;
      const jpegBlob=await canvasToJpeg(canvas,q);
      const jpegBytes=new Uint8Array(await jpegBlob.arrayBuffer());
      const img=await outDoc.embedJpg(jpegBytes);
      const ptW=viewport.width/scale, ptH=viewport.height/scale;
      const outPage=outDoc.addPage([ptW,ptH]);
      outPage.drawImage(img,{x:0,y:0,width:ptW,height:ptH});
      onProgress(i,total);
      await new Promise(function(r){setTimeout(r,0);});
    }
    if(strip.select.value==='yes'){
      try{outDoc.setTitle('');outDoc.setAuthor('');outDoc.setProducer('');outDoc.setCreator('');}catch(e){}
    }
    return await outDoc.save({useObjectStreams:true});
  }

  async function run(){
    if(busy) return;
    if(!sourceBytes){msg.style.color='#dc2626';msg.textContent='Please choose a PDF file first.';return;}
    busy=true; runBtn.disabled=true; dlBtn.style.display='none';
    const original=sourceBytes.length;
    const m=mode.select.value;
    msg.style.color='var(--muted)'; msg.textContent=m==='raster'?'Rendering pages locally…':'Optimizing PDF structure locally…';
    setProgress(progressBar,progressLabel,progressWrap,5,'starting');
    try{
      let result;
      if(m==='raster'){
        result=await rasterCompress(sourceBytes,function(done,total){setProgress(progressBar,progressLabel,progressWrap,Math.round(10+85*(done/total)),'page '+done+' of '+total);});
      }else{
        result=await losslessCompress(sourceBytes);
        setProgress(progressBar,progressLabel,progressWrap,90,'finalizing');
      }
      const saved=original-result.length;
      const pct=original>0?(saved/original*100):0;
      outBytes=result;
      const base=(sourceName||'document').replace(/\.pdf$/i,'').replace(/[^a-zA-Z0-9._-]+/g,'-').slice(0,60)||'document';
      const outName=base+'-compressed.pdf';
      setProgress(progressBar,progressLabel,progressWrap,100,'done');
      fillResult([
        {label:'Original size',value:fmtBytes(original)},
        {label:'Compressed size',value:fmtBytes(result.length)},
        {label:'Space saved',value:fmtBytes(Math.max(0,saved)),color:saved>0?'#16a34a':'#d97706'},
        {label:'Reduction',value:pct.toFixed(1)+'%',color:saved>0?'#16a34a':'#d97706'},
        {label:'Mode',value:m==='raster'?'Raster JPEG ('+dpi.select.value+' DPI)':'Lossless optimize'}
      ]);
      if(saved>0){
        dlBtn.style.display='inline-block'; dlBtn.dataset.name=outName;
        msg.style.color='#16a34a'; msg.textContent='Done! '+fmtBytes(Math.max(0,saved))+' saved ('+pct.toFixed(1)+'%).';
      }else{
        msg.style.color='#d97706'; msg.textContent='This PDF is already well optimized — no size reduction in lossless mode. Try Raster compress for image-heavy files.';
      }
    }catch(e){
      console.error(e);
      msg.style.color='#dc2626'; msg.textContent=e&&e.message?e.message:'Compression failed. Try the other mode or a smaller PDF.';
    }finally{
      busy=false; runBtn.disabled=false;
    }
  }

  fileInput.addEventListener('change',function(){if(fileInput.files&&fileInput.files[0]) analyze(fileInput.files[0]);});
  runBtn.addEventListener('click',run);
  dlBtn.addEventListener('click',function(){if(outBytes) downloadBlob(new Blob([outBytes],{type:'application/pdf'}),dlBtn.dataset.name||'compressed.pdf');});
  clearBtn.addEventListener('click',function(){
    fileInput.value=''; sourceBytes=null; outBytes=null; dlBtn.style.display='none';
    analysisGrid.textContent=''; resultGrid.textContent='';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%';
    msg.style.color='var(--muted)'; msg.textContent='Ready for a new PDF.';
  });
  fillAnalysis([{label:'Status',value:'No file selected'}]);
  container.appendChild(root);
}
