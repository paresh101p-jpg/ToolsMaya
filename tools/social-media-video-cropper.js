// Tools Maya — Social Media Video Cropper & Resizer
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Crops/resizes a video for Instagram Reels, TikTok, Shorts and YouTube.
// Aspect ratios: 9:16, 1:1, 4:5, 16:9, 21:9. Modes: Fit, Fill (blur bg), Crop.

const STORAGE_KEY = 'toolsmaya-social-video-cropper';

const RATIOS = [
  { label: '9:16 — Reels / TikTok / Shorts', w: 9, h: 16 },
  { label: '1:1 — Square', w: 1, h: 1 },
  { label: '4:5 — Portrait', w: 4, h: 5 },
  { label: '16:9 — YouTube / Desktop', w: 16, h: 9 },
  { label: '21:9 — Cinema', w: 21, h: 9 }
];

const MODES = [
  { key: 'fit', label: 'Fit (letterbox)', desc: 'Whole video visible, black bars' },
  { key: 'fill', label: 'Fill (blur bg)', desc: 'Blur background fills the frame' },
  { key: 'crop', label: 'Crop (center)', desc: 'Center crop, no bars' }
];

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { ratio: 0, mode: 'fit', width: 1080, height: 1920, quality: 'medium' };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function clamp(v,a,b){ return Math.min(b, Math.max(a, v)); }
function fmt(n){ return isFinite(n)?Math.round(n):'—'; }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='svc-tool';

  const style=document.createElement('style');
  style.textContent=
    '.svc-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:900px;margin:0 auto;padding:16px;color:#111827;}'+
    '.svc-tool *{box-sizing:border-box;}'+
    '.svc-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.svc-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.svc-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.svc-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.svc-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.svc-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}'+
    '.svc-select,.svc-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}'+
    '.svc-input[type=number]{width:95px;}'+
    '.svc-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 12px;font-size:.9rem;cursor:pointer;}'+
    '.svc-chip input{appearance:none;width:16px;height:16px;border:1px solid #d1d5db;border-radius:4px;cursor:pointer;}'+
    '.svc-chip input:checked{border-color:#2563eb;background:#2563eb;}'+
    '.svc-chip input:checked::after{content:\"✓\";color:#fff;font-size:10px;position:absolute;}'+
    '.svc-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}'+
    '.svc-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}'+
    '.svc-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}'+
    '.svc-btn:disabled{opacity:.6;cursor:not-allowed;}'+
    '.svc-preview{border:1px solid #d1d5db;border-radius:12px;background:#000;color:#fff;text-align:center;min-height:220px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;}'+
    '.svc-preview video{display:block;max-width:100%;max-height:100%;}'+
    '.svc-empty{font-size:.9rem;color:#6b7280;}'+
    '.svc-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}'+
    '.svc-progress-bar{height:100%;background:#2563eb;width:0%;transition:width .15s;}'+
    '.svc-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}'+
    '.svc-download{margin-top:10px;}'+
    '.svc-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '@media (max-width:700px){.svc-row{flex-direction:column;align-items:stretch;}.svc-input[type=number]{width:100%;}.svc-card{padding:16px;}}';
  root.appendChild(style);

  // Card 1: upload
  const upCard=document.createElement('div'); upCard.className='svc-card';
  const upTitle=document.createElement('h2'); upTitle.className='svc-title';
  upTitle.innerHTML='<span aria-hidden="true">🎬</span> Social Media Video Cropper & Resizer <em>— free, private, offline</em>';
  upCard.appendChild(upTitle);
  const upNote=document.createElement('div'); upNote.className='svc-note';
  upNote.textContent='Pick a video, choose a social aspect ratio and crop mode, then download the resized video. Everything stays in your browser.';
  upCard.appendChild(upNote);
  const fileWrap=document.createElement('div'); fileWrap.className='svc-field';
  const fileLabel=document.createElement('label'); fileLabel.textContent='Choose video file';
  fileWrap.appendChild(fileLabel);
  const fileInp=document.createElement('input'); fileInp.type='file'; fileInp.accept='video/*';
  fileWrap.appendChild(fileInp);
  const clearBtn=document.createElement('button'); clearBtn.className='svc-btn'; clearBtn.textContent='✕ Clear'; clearBtn.style.display='none'; clearBtn.style.marginLeft='8px';
  fileWrap.appendChild(clearBtn);
  upCard.appendChild(fileWrap);
  root.appendChild(upCard);

  // Card 2: controls
  const ctrlCard=document.createElement('div'); ctrlCard.className='svc-card';
  const ctrlTitle=document.createElement('div'); ctrlTitle.style.fontWeight='700'; ctrlTitle.style.marginBottom='10px'; ctrlTitle.textContent='Aspect ratio & crop mode';
  ctrlCard.appendChild(ctrlTitle);
  const ratioWrap=document.createElement('div'); ratioWrap.className='svc-field';
  const ratioLabel=document.createElement('label'); ratioLabel.textContent='Aspect ratio';
  ratioWrap.appendChild(ratioLabel);
  const ratioBox=document.createElement('div'); ratioBox.style.display='flex'; ratioBox.style.gap='8px'; ratioBox.style.flexWrap='wrap';
  const ratioInputs=[];
  RATIOS.forEach((r,i)=>{
    const chip=document.createElement('label'); chip.className='svc-chip';
    const inp=document.createElement('input'); inp.type='radio'; inp.name='svc-ratio'; inp.value=i; if(i===prefs.ratio) inp.checked=true;
    const span=document.createElement('span'); span.textContent=r.label;
    chip.appendChild(inp); chip.appendChild(span); ratioBox.appendChild(chip); ratioInputs.push(inp);
  });
  ratioWrap.appendChild(ratioBox);
  ctrlCard.appendChild(ratioWrap);

  const modeWrap=document.createElement('div'); modeWrap.className='svc-field';
  const modeLabel=document.createElement('label'); modeLabel.textContent='Crop mode';
  modeWrap.appendChild(modeLabel);
  const modeBox=document.createElement('div'); modeBox.style.display='flex'; modeBox.style.gap='8px'; modeBox.style.flexWrap='wrap';
  const modeInputs=[];
  MODES.forEach((m,i)=>{
    const chip=document.createElement('label'); chip.className='svc-chip';
    const inp=document.createElement('input'); inp.type='radio'; inp.name='svc-mode'; inp.value=m.key; if(m.key===prefs.mode) inp.checked=true;
    const span=document.createElement('span'); span.textContent=m.label;
    chip.appendChild(inp); chip.appendChild(span); modeBox.appendChild(chip); modeInputs.push(inp);
  });
  modeWrap.appendChild(modeBox);
  ctrlCard.appendChild(modeWrap);

  const sizeWrap=document.createElement('div'); sizeWrap.className='svc-row';
  const wLab=document.createElement('label'); wLab.textContent='Width (px)';
  const wInp=document.createElement('input'); wInp.type='number'; wInp.min='160'; wInp.max='4096'; wInp.value=String(prefs.width);
  const hLab=document.createElement('label'); hLab.textContent='Height (px)';
  const hInp=document.createElement('input'); hInp.type='number'; hInp.min='160'; hInp.max='4096'; hInp.value=String(prefs.height);
  const qLab=document.createElement('label'); qLab.textContent='Quality';
  const qInp=document.createElement('select'); qInp.className='svc-select';
  ['low','medium','high'].forEach(q=>{ const o=document.createElement('option'); o.value=q; o.textContent=q.charAt(0).toUpperCase()+q.slice(1); if(q===prefs.quality) o.selected=true; qInp.appendChild(o); });
  sizeWrap.appendChild(wLab); sizeWrap.appendChild(wInp);
  sizeWrap.appendChild(hLab); sizeWrap.appendChild(hInp);
  sizeWrap.appendChild(qLab); sizeWrap.appendChild(qInp);
  ctrlCard.appendChild(sizeWrap);
  root.appendChild(ctrlCard);

  // Card 3: preview
  const prevCard=document.createElement('div'); prevCard.className='svc-card';
  const prevTitle=document.createElement('div'); prevTitle.style.fontWeight='700'; prevTitle.style.marginBottom='10px'; prevTitle.textContent='Preview';
  prevCard.appendChild(prevTitle);
  const preview=document.createElement('div'); preview.className='svc-preview';
  const empty=document.createElement('div'); empty.className='svc-empty'; empty.textContent='No video loaded yet';
  const videoEl=document.createElement('video'); videoEl.muted=true; videoEl.playsInline=true; videoEl.style.display='none';
  const canvas=document.createElement('canvas'); canvas.style.display='none';
  preview.appendChild(empty); preview.appendChild(videoEl); preview.appendChild(canvas);
  prevCard.appendChild(preview);
  root.appendChild(prevCard);

  // Progress + actions
  const progWrap=document.createElement('div');
  const progress=document.createElement('div'); progress.className='svc-progress';
  const bar=document.createElement('div'); bar.className='svc-progress-bar';
  progress.appendChild(bar);
  const status=document.createElement('div'); status.className='svc-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  const actions=document.createElement('div'); actions.className='svc-actions';
  const procBtn=document.createElement('button'); procBtn.className='svc-btn primary'; procBtn.textContent='Process video'; procBtn.disabled=true;
  const copyBtn=document.createElement('button'); copyBtn.className='svc-btn'; copyBtn.textContent='Copy result link'; copyBtn.disabled=true;
  const dlBtn=document.createElement('button'); dlBtn.className='svc-btn primary'; dlBtn.textContent='Download video (WebM)'; dlBtn.disabled=true; dlBtn.style.display='none';
  actions.appendChild(procBtn); actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  root.appendChild(actions);

  const note=document.createElement('div'); note.className='svc-note';
  note.textContent='Tip: use 9:16 Fill for Reels/TikTok/Shorts, 1:1 for square posts, and 16:9 for YouTube. Larger resolutions take longer to encode.';
  root.appendChild(note);
  container.appendChild(root);

  // State
  let state={ file:null, url:null, blobUrl:null, duration:0, recordedChunks:[], recorder:null, started:false, aborted:false };

  function setEnabled(processing){
    procBtn.disabled=processing||!state.file;
    dlBtn.disabled=processing||!state.blobUrl;
    copyBtn.disabled=processing;
    fileInp.disabled=processing;
    clearBtn.disabled=processing;
  }

  function showProgress(show){
    progress.style.display=show?'block':'none';
    bar.style.width='0%';
    status.textContent='';
  }
  function setProgress(pct,msg){
    bar.style.width=Math.round(clamp(pct,0,100))+'%';
    if(msg) status.textContent=msg;
  }

  // Aspect ratio -> size
  function updateSizeFromRatio(){
    const r=RATIOS[parseInt(getCheckedRatio(),10)||0];
    const scale=Math.min(prefs.width/r.w, prefs.height/r.h);
    const w=Math.round(r.w*scale), h=Math.round(r.h*scale);
    wInp.value=String(w); hInp.value=String(h);
    return {w,h};
  }
  function getCheckedRatio(){ for(const i of ratioInputs) if(i.checked) return i.value; return '0'; }
  function getCheckedMode(){ for(const i of modeInputs) if(i.checked) return i.value; return 'fit'; }

  ratioInputs.forEach(i=>i.addEventListener('change',()=>{ prefs.ratio=getCheckedRatio(); savePrefs(prefs); updateSizeFromRatio(); drawFrame(); }));
  modeInputs.forEach(i=>i.addEventListener('change',()=>{ prefs.mode=getCheckedMode(); savePrefs(prefs); drawFrame(); }));
  [wInp,hInp,qInp].forEach(el=>el.addEventListener('change',()=>{
    prefs.width=parseInt(wInp.value,10)||1080; prefs.height=parseInt(hInp.value,10)||1920; prefs.quality=qInp.value; savePrefs(prefs);
    drawFrame();
  }));

  fileInp.addEventListener('change',async(e)=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    if(state.blobUrl){ URL.revokeObjectURL(state.blobUrl); state.blobUrl=null; }
    state.file=f; state.url=URL.createObjectURL(f);
    clearBtn.style.display='inline-block';
    videoEl.src=state.url;
    try{ await new Promise((res,rej)=>{ videoEl.onloadedmetadata=res; videoEl.onerror=rej; videoEl.load(); }); }
    catch(err){ status.textContent='Could not read video file.'; setEnabled(false); return; }
    state.duration=videoEl.duration||0;
    empty.style.display='none'; videoEl.style.display='block';
    updateSizeFromRatio(); drawFrame();
    setEnabled(false);
    status.textContent='Loaded '+f.name+' ('+fmt(state.duration)+'s).';
  });

  clearBtn.addEventListener('click',()=>{
    fileInp.value='';
    if(state.blobUrl){ URL.revokeObjectURL(state.blobUrl); state.blobUrl=null; }
    if(state.url){ URL.revokeObjectURL(state.url); state.url=null; }
    state.file=null; state.duration=0;
    empty.style.display='block'; videoEl.style.display='none'; videoEl.src='';
    canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
    dlBtn.style.display='none';
    clearBtn.style.display='none';
    setEnabled(false); showProgress(false); status.textContent='';
    copyBtn.textContent='Copy result link';
  });

  // Draw a single frame to canvas with chosen mode/size
  function drawFrame(t=0){
    if(!state.file) return;
    const ctx=canvas.getContext('2d');
    const W=parseInt(wInp.value,10)||1080, H=parseInt(hInp.value,10)||1920;
    canvas.width=W; canvas.height=H;
    const vw=videoEl.videoWidth||W, vh=videoEl.videoHeight||H;
    if(vw===0||vh===0){ ctx.fillStyle='#111'; ctx.fillRect(0,0,W,H); return; }
    const mode=getCheckedMode();
    let sx=0,sy=0,sw=vw,sh=vh;
    if(mode==='crop'){
      const vAspect=vw/vh, tAspect=W/H;
      if(vAspect>tAspect){ sw=Math.round(vh*tAspect); sx=Math.round((vw-sw)/2); }
      else { sh=Math.round(vw/tAspect); sy=Math.round((vh-sh)/2); }
    }
    ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
    if(mode==='fill'){
      // blur background: draw stretched, then draw centered fit on top
      ctx.save();
      ctx.globalAlpha=0.5;
      ctx.drawImage(videoEl,0,0,W,H);
      ctx.restore();
    }
    // fit draw centered
    const scale=Math.min(W/sw, H/sh);
    const dw=sw*scale, dh=sh*scale;
    const dx=(W-dw)/2, dy=(H-dh)/2;
    ctx.drawImage(videoEl,sx,sy,sw,sh,dx,dy,dw,dh);
    videoEl.currentTime=Math.min(t, Math.max(0, state.duration));
  }

  videoEl.addEventListener('seeked', drawFrame);
  videoEl.addEventListener('loadedmetadata',()=>{ drawFrame(); });

  // Shareable link
  function buildLink(){
    const url=new URL(location.origin+'/?tool=social-media-video-cropper');
    url.searchParams.set('ratio',getCheckedRatio());
    url.searchParams.set('mode',getCheckedMode());
    url.searchParams.set('w',wInp.value); url.searchParams.set('h',hInp.value); url.searchParams.set('q',qInp.value);
    return url.toString();
  }
  function copyLink(){
    const text=buildLink();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fallback); }
    else fallback();
    function fallback(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  }
  copyBtn.addEventListener('click',copyLink);

  // Apply query params on load
  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('ratio')!==null){ const idx=parseInt(sp.get('ratio'),10); if(ratioInputs[idx]) ratioInputs[idx].checked=true; prefs.ratio=getCheckedRatio(); }
    if(sp.get('mode')!==null){ for(const i of modeInputs) i.checked=(i.value===sp.get('mode')); prefs.mode=getCheckedMode(); }
    if(sp.get('w')!==null) wInp.value=sp.get('w');
    if(sp.get('h')!==null) hInp.value=sp.get('h');
    if(sp.get('q')!==null) qInp.value=sp.get('q');
    savePrefs(prefs); updateSizeFromRatio();
  }catch(e){}

  // Processing: record canvas frames at target size via MediaRecorder
  procBtn.addEventListener('click',async()=>{
    if(!state.file) return;
    state.aborted=false; state.recordedChunks=[]; state.started=true;
    procBtn.disabled=true; dlBtn.style.display='none'; dlBtn.disabled=true;
    showProgress(true); setProgress(0,'Starting…');
    status.textContent='Encoding…';

    try{
      const W=parseInt(wInp.value,10)||1080, H=parseInt(hInp.value,10)||1920;
      const mode=getCheckedMode();
      const fps=24;
      const total=state.duration>0?state.duration:5;

      // Offscreen canvas for recording
      const rCanvas=document.createElement('canvas'); rCanvas.width=W; rCanvas.height=H;
      const rCtx=rCanvas.getContext('2d');
      const stream=rCanvas.captureStream(fps);
      const mime='video/webm; codecs=vp9';
      let recorder;
      try{ recorder=new MediaRecorder(stream,{mimeType:mime}); }
      catch(e){ recorder=new MediaRecorder(stream); }
      recorder.ondataavailable=e=>{ if(e.data&&e.data.size) state.recordedChunks.push(e.data); };

      let resolved=false;
      recorder.onstop=()=>{ if(!resolved){ resolved=true; finishRecording(); } };

      recorder.start();
      const startTime=performance.now();
      const frameMs=1000/fps;
      let nextFrame=0;
      const maxFrames=Math.ceil(total*fps);
      let frame=0;

      const drawFrameAt=async(t)=>{
        if(state.aborted) return;
        videoEl.currentTime=Math.min(t, Math.max(0, state.duration));
        await new Promise(r=>{ videoEl.onseeked=r; videoEl.currentTime=Math.min(t,Math.max(0,state.duration)); });
        // give the decoder a tick
        await new Promise(r=>setTimeout(r,0));
        rCtx.fillStyle='#000'; rCtx.fillRect(0,0,W,H);
        const vw=videoEl.videoWidth||W, vh=videoEl.videoHeight||H;
        let sx=0,sy=0,sw=vw,sh=vh;
        if(mode==='crop'){
          const vAspect=vw/vh, tAspect=W/H;
          if(vAspect>tAspect){ sw=Math.round(vh*tAspect); sx=Math.round((vw-sw)/2); }
          else { sh=Math.round(vw/tAspect); sy=Math.round((vh-sh)/2); }
        }
        if(mode==='fill'){
          rCtx.save(); rCtx.globalAlpha=0.5; rCtx.drawImage(videoEl,0,0,W,H); rCtx.restore();
        }
        const scale=Math.min(W/sw,H/sh);
        const dw=sw*scale,dh=sh*scale, dx=(W-dw)/2, dy=(H-dh)/2;
        rCtx.drawImage(videoEl,sx,sy,sw,sh,dx,dy,dw,dh);
      };

      let frameId=0;
      const loop=async()=>{
        if(state.aborted){ recorder.stop(); return; }
        const t=(frame/maxFrames)*total;
        await drawFrameAt(t);
        frame++;
        const pct=Math.round((frame/maxFrames)*100);
        setProgress(pct,`Encoding frame ${frame}/${maxFrames} (${pct}%)`);
        if(frame<maxFrames && !state.aborted){
          frameId++;
          const myId=frameId;
          setTimeout(()=>{ if(myId===frameId && !state.aborted) loop(); }, frameMs);
        } else {
          recorder.stop();
        }
      };
      loop();

      function finishRecording(){
        const blob=new Blob(state.recordedChunks,{type:'video/webm'});
        state.blobUrl=URL.createObjectURL(blob);
        dlBtn.style.display='inline-block';
        dlBtn.href=state.blobUrl;
        dlBtn.download='social-video-cropper.webm';
        dlBtn.disabled=false;
        setProgress(100,'Done.');
        status.textContent='Ready to download.';
        setEnabled(false);
        state.started=false;
      }
    }catch(err){
      setProgress(0,''); status.textContent='Encoding failed: '+(err&&err.message?err.message:String(err));
      setEnabled(false);
      state.started=false;
    }
  });
}
