/*
 * Color Blindness Simulator & Palette Accessibility Checker
 * 100% client-side. No uploads, no sign-up, no ads.
 * Simulation uses Machado et al. (2009) linear matrices applied as an educational approximation.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const MATRICES={
  protanopia:[[0.152286,1.052583,-0.204868],[0.114503,0.786281,0.099216],[-0.003882,-0.048116,1.051998]],
  deuteranopia:[[0.367322,0.860646,-0.227968],[0.280085,0.672501,0.047413],[-0.011820,0.042940,0.968881]],
  tritanopia:[[1.255528,-0.076749,-0.178779],[-0.078411,0.930809,0.147602],[0.004733,0.691367,0.303900]],
  achromatopsia:[[0.2126,0.7152,0.0722],[0.2126,0.7152,0.0722],[0.2126,0.7152,0.0722]]
};
const CONDITIONS=[
  {value:'protanopia',label:'Protanopia (red-blind)'},
  {value:'deuteranopia',label:'Deuteranopia (green-blind)',selected:true},
  {value:'tritanopia',label:'Tritanopia (blue-blind)'},
  {value:'achromatopsia',label:'Achromatopsia (monochrome)'}
];
function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function clampByte(n){return Math.max(0,Math.min(255,Math.round(n)));}
function hexToRgb(h){const s=String(h||'').trim().replace(/^#/,'');if(!/^[0-9a-fA-F]{6}$/.test(s))return null;return [parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16)];}
function rgbToHex(r,g,b){return '#'+[r,g,b].map(function(v){return clampByte(v).toString(16).padStart(2,'0');}).join('').toUpperCase();}
function transformRgb(rgb,m,severity){const base=MATRICES[m]||MATRICES.deuteranopia;const sev=Math.max(0,Math.min(1,severity));const out=[0,0,0];for(let i=0;i<3;i++){let v=rgb[i];let sim=base[i][0]*rgb[0]+base[i][1]*rgb[1]+base[i][2]*rgb[2];out[i]=clampByte(v+(sim-v)*sev);}return out;}
function dist(a,b){const dr=a[0]-b[0],dg=a[1]-b[1],db=a[2]-b[2];return Math.sqrt(dr*dr+dg*dg+db*db);}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(url);},15000);}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Color Blindness Simulator & Palette Accessibility Checker';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Check whether your colors stay distinguishable for people with red-green or blue-yellow color vision deficiency. Test a hex palette or a local image, adjust simulation severity, and spot confusing color pairs before you publish. 100% client-side — no uploads.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const settings=document.createElement('div'); settings.style.cssText=cardStyle; settings.appendChild(sectionTitle('Simulation Settings'));
  const sg=makeGrid('220px');
  const condition=makeSelect('Condition','cvd-condition',CONDITIONS);
  const severity=document.createElement('div');
  const sLab=document.createElement('label'); sLab.style.cssText=labelStyle; sLab.setAttribute('for','cvd-severity'); sLab.textContent='Severity: 100%';
  const sevInput=document.createElement('input'); sevInput.type='range'; sevInput.id='cvd-severity'; sevInput.min='0'; sevInput.max='100'; sevInput.value='100'; sevInput.style.cssText='width:100%;margin-top:10px;';
  severity.appendChild(sLab); severity.appendChild(sevInput);
  sg.appendChild(condition.wrap); sg.appendChild(severity); settings.appendChild(sg); root.appendChild(settings);

  const paletteCard=document.createElement('div'); paletteCard.style.cssText=cardStyle; paletteCard.appendChild(sectionTitle('Palette Input (Hex Colors)'));
  const paletteInput=document.createElement('input'); paletteInput.type='text'; paletteInput.style.cssText=inputStyle; paletteInput.value='#E63946, #457B9D, #2A9D8F, #F4A261, #8338EC, #1D3557'; paletteInput.placeholder='#E63946, #457B9D, #2A9D8F';
  const pHint=document.createElement('div'); pHint.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:8px;'; pHint.textContent='Separate hex colors with commas or spaces. Up to 16 colors are checked for confusing pairs.';
  paletteCard.appendChild(paletteInput); paletteCard.appendChild(pHint);
  const swatchGrid=makeGrid('175px'); swatchGrid.style.marginTop='12px'; paletteCard.appendChild(swatchGrid); root.appendChild(paletteCard);

  const imageCard=document.createElement('div'); imageCard.style.cssText=cardStyle; imageCard.appendChild(sectionTitle('Or Test a Local Image'));
  const fileInput=document.createElement('input'); fileInput.type='file'; fileInput.accept='image/*'; fileInput.style.cssText=inputStyle;
  const imgNote=document.createElement('div'); imgNote.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:8px;'; imgNote.textContent='Images are processed locally on a canvas and are never uploaded.';
  imageCard.appendChild(fileInput); imageCard.appendChild(imgNote);
  const previewGrid=makeGrid('260px'); previewGrid.style.marginTop='12px'; imageCard.appendChild(previewGrid); root.appendChild(imageCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('Report & Export'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const runBtn=document.createElement('button'); runBtn.type='button'; runBtn.style.cssText=btnPrimary; runBtn.textContent='Run Accessibility Check';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download CSV Report';
  const pngBtn=document.createElement('button'); pngBtn.type='button'; pngBtn.style.cssText=btnSecondary; pngBtn.textContent='Download Simulated PNG'; pngBtn.style.display='none';
  const resetBtn=document.createElement('button'); resetBtn.type='button'; resetBtn.style.cssText=btnSecondary; resetBtn.textContent='Reset';
  actionRow.appendChild(runBtn); actionRow.appendChild(csvBtn); actionRow.appendChild(pngBtn); actionRow.appendChild(resetBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  root.appendChild(actionCard);

  const resultCard=document.createElement('div'); resultCard.style.cssText=cardStyle; resultCard.appendChild(sectionTitle('Accessibility Summary'));
  const summaryGrid=makeGrid('180px'); resultCard.appendChild(summaryGrid);
  const advice=document.createElement('div'); advice.style.cssText='font-size:0.86rem;color:var(--text);line-height:1.7;margin-top:12px;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);'; resultCard.appendChild(advice);
  const disclaimer=document.createElement('div'); disclaimer.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:12px;'; disclaimer.textContent='Simulation is an educational approximation based on Machado et al. (2009) matrices. It does not replace testing with real users or formal WCAG conformance evaluation. Always pair color with labels, icons, or patterns.';
  resultCard.appendChild(disclaimer); root.appendChild(resultCard);

  let last=null, simCanvasEl=null, sourceImage=null;
  function severityValue(){return Math.max(0,Math.min(100,parseFloat(sevInput.value)||0))/100;}
  function render(){
    const cond=condition.select.value, sev=severityValue();
    sLab.textContent='Severity: '+Math.round(sev*100)+'%';
    const raw=paletteInput.value.match(/#[0-9a-fA-F]{6}\b/g)||[];
    const colors=raw.slice(0,16).map(function(h){const rgb=hexToRgb(h);return {hex:h.toUpperCase(),rgb,sim:transformRgb(rgb,cond,sev)};});
    swatchGrid.textContent='';
    colors.forEach(function(c){
      const box=document.createElement('div'); box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:8px;min-width:0;';
      const row=document.createElement('div'); row.style.cssText='display:flex;gap:6px;';
      const o=document.createElement('div'); o.style.cssText='flex:1;height:48px;border-radius:8px;background:'+c.hex+';border:1px solid rgba(0,0,0,0.15);';
      const s=document.createElement('div'); s.style.cssText='flex:1;height:48px;border-radius:8px;background:'+rgbToHex(c.sim[0],c.sim[1],c.sim[2])+';border:1px solid rgba(0,0,0,0.15);';
      row.appendChild(o); row.appendChild(s); box.appendChild(row);
      const lab=document.createElement('div'); lab.style.cssText='font-size:0.75rem;color:var(--text);margin-top:6px;font-weight:700;'; lab.textContent=c.hex+' → '+rgbToHex(c.sim[0],c.sim[1],c.sim[2]);
      box.appendChild(lab); swatchGrid.appendChild(box);
    });
    const pairs=[];
    for(let i=0;i<colors.length;i++) for(let j=i+1;j<colors.length;j++){
      const a=colors[i], b=colors[j];
      const orig=dist(a.rgb,b.rgb), sim=dist(a.sim,b.sim);
      if(sim<70 && orig>sim*1.8) pairs.push({a:a.hex,b:b.hex,orig:Math.round(orig),sim:Math.round(sim)});
    }
    summaryGrid.textContent='';
    const cards=[
      {label:'Condition',value:condition.select.options[condition.select.selectedIndex].text},
      {label:'Simulation severity',value:Math.round(sev*100)+'%'},
      {label:'Palette colors checked',value:String(colors.length)},
      {label:'Potentially confusing pairs',value:String(pairs.length),color:pairs.length?'#dc2626':'#16a34a'},
      {label:'Image preview',value:simCanvasEl?'Ready':'Not loaded'}
    ];
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1rem;font-weight:800;color:'+(c.color||'var(--text)')+';word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);summaryGrid.appendChild(box);});
    advice.textContent='';
    const h=document.createElement('div'); h.style.cssText='font-weight:700;margin-bottom:6px;'; h.textContent='What to do next'; advice.appendChild(h);
    const p=document.createElement('div');
    if(pairs.length) p.textContent='These pairs may collapse toward similar shades under this condition: '+pairs.slice(0,8).map(function(x){return x.a+' / '+x.b;}).join(', ')+'. Add a text label, icon, dash pattern, or increase lightness contrast between them.';
    else p.textContent=colors.length?'No high-risk pairs detected in this palette under the selected setting. Still check real-world contrast and avoid relying on hue alone.':'Enter hex colors above or load a local image to check accessibility.';
    advice.appendChild(p);
    if(sev<1){const p2=document.createElement('div');p2.style.cssText='margin-top:6px;color:var(--muted);';p2.textContent='Severity is set below 100%, so differences will appear milder than a full simulation.';advice.appendChild(p2);}
    msg.style.color=pairs.length?'#d97706':'#16a34a';
    msg.textContent='Checked '+colors.length+' color(s); '+pairs.length+' potentially confusing pair(s).';
    last={cond,sev,colors,pairs};
  }

  function renderImage(){
    if(!sourceImage) return;
    const maxW=700;
    const scale=Math.min(1,maxW/sourceImage.width);
    const w=Math.max(1,Math.round(sourceImage.width*scale));
    const h=Math.max(1,Math.round(sourceImage.height*scale));
    previewGrid.textContent='';
    const origWrap=document.createElement('div'); const origTitle=document.createElement('div'); origTitle.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;font-weight:600;'; origTitle.textContent='Original';
    const origCanvas=document.createElement('canvas'); origCanvas.width=w; origCanvas.height=h; origCanvas.style.cssText='width:100%;height:auto;border-radius:10px;border:1px solid var(--border-outer);display:block;';
    origCanvas.getContext('2d').drawImage(sourceImage,0,0,w,h);
    origWrap.appendChild(origTitle); origWrap.appendChild(origCanvas); previewGrid.appendChild(origWrap);
    const simWrap=document.createElement('div'); const simTitle=document.createElement('div'); simTitle.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;font-weight:600;'; simTitle.textContent='Simulated ('+condition.select.options[condition.select.selectedIndex].text+')';
    const simCanvas=document.createElement('canvas'); simCanvas.width=w; simCanvas.height=h; simCanvas.style.cssText='width:100%;height:auto;border-radius:10px;border:1px solid var(--border-outer);display:block;';
    const ctx=simCanvas.getContext('2d');
    ctx.drawImage(sourceImage,0,0,w,h);
    const imgData=ctx.getImageData(0,0,w,h);
    const data=imgData.data, cond=condition.select.value, sev=severityValue();
    for(let i=0;i<data.length;i+=4){
      const r=data[i],g=data[i+1],b=data[i+2];
      const out=transformRgb([r,g,b],cond,sev);
      data[i]=out[0]; data[i+1]=out[1]; data[i+2]=out[2];
    }
    ctx.putImageData(imgData,0,0);
    simWrap.appendChild(simTitle); simWrap.appendChild(simCanvas); previewGrid.appendChild(simWrap);
    simCanvasEl=simCanvas; pngBtn.style.display='inline-block';
  }

  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    if(!last) render();
    runProgress(function(){
      const r=last, lines=[];
      lines.push(['Color Blindness Accessibility Report'].map(escCsv).join(','));
      lines.push(['Condition',r.cond].map(escCsv).join(','));
      lines.push(['Severity (%)',Math.round(r.sev*100)].map(escCsv).join(','));
      lines.push('');
      lines.push(['Original hex','Simulated hex'].map(escCsv).join(','));
      r.colors.forEach(function(c){lines.push([c.hex,rgbToHex(c.sim[0],c.sim[1],c.sim[2])].map(escCsv).join(','));});
      lines.push('');
      lines.push(['Potentially confusing pairs','Original distance','Simulated distance'].map(escCsv).join(','));
      r.pairs.forEach(function(p){lines.push([p.a+' / '+p.b,p.orig,p.sim].map(escCsv).join(','));});
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      downloadBlob(blob,'color-blindness-report.csv');
      msg.style.color='#16a34a'; msg.textContent='CSV report downloaded (100%).';
    });
  }
  function handleFile(file){
    if(!file) return;
    const reader=new FileReader();
    reader.onload=function(){
      const img=new Image();
      img.onload=function(){sourceImage=img;renderImage();msg.style.color='#16a34a';msg.textContent='Image loaded locally ('+img.width+'×'+img.height+').';};
      img.onerror=function(){msg.style.color='#dc2626';msg.textContent='Could not open that image.';};
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  }

  condition.select.addEventListener('change',function(){render();renderImage();});
  sevInput.addEventListener('input',function(){render();renderImage();});
  paletteInput.addEventListener('input',render);
  fileInput.addEventListener('change',function(){if(fileInput.files&&fileInput.files[0])handleFile(fileInput.files[0]);});
  runBtn.addEventListener('click',function(){render();runProgress(function(){msg.style.color='#16a34a';msg.textContent='Check complete (100%).';});});
  csvBtn.addEventListener('click',downloadCsv);
  pngBtn.addEventListener('click',function(){if(simCanvasEl) simCanvasEl.toBlob(function(b){if(b)downloadBlob(b,'simulated-'+condition.select.value+'.png');},'image/png');});
  resetBtn.addEventListener('click',function(){
    condition.select.value='deuteranopia'; sevInput.value='100'; paletteInput.value='#E63946, #457B9D, #2A9D8F, #F4A261, #8338EC, #1D3557';
    fileInput.value=''; sourceImage=null; simCanvasEl=null; previewGrid.textContent=''; pngBtn.style.display='none';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%';
    render(); msg.style.color='var(--muted)'; msg.textContent='Sample palette restored.';
  });
  render();
  container.appendChild(root);
}
