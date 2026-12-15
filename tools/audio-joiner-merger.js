// Tools Maya — Audio Joiner & Merger
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Joins multiple audio files (MP3/WAV/OGG/etc.) into one file using Web Audio API.

const STORAGE_KEY = 'toolsmaya-audio-joiner-merger';

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { gapMs: 0, normalize: true, order: [] };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function clamp(v,a,b){ return Math.min(b, Math.max(a, v)); }
function fmtTime(s){
  if(!isFinite(s)||s<0) return '—';
  s=Math.max(0,s); const m=Math.floor(s/60); const sec=Math.floor(s%60);
  return m+':'+(sec<10?'0':'')+sec;
}
function fmtSize(b){
  if(!b) return '0 B'; const k=1024; const sizes=['B','KB','MB','GB']; const i=Math.floor(Math.log(b)/Math.log(k));
  return parseFloat((b/Math.pow(k,i)).toFixed(2))+' '+sizes[i];
}

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='ajm-tool';

  const style=document.createElement('style');
  style.textContent=
    '.ajm-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}'+
    '.ajm-tool *{box-sizing:border-box;}'+
    '.ajm-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.ajm-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.ajm-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.ajm-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.ajm-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.ajm-filewrap{border:1px solid #d1d5db;border-radius:10px;background:#fafafa;padding:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;}'+
    '.ajm-fileinfo{flex:1;min-width:140px;}'+
    '.ajm-filename{font-size:.9rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'+
    '.ajm-filedetail{font-size:.78rem;color:#6b7280;}'+
    '.ajm-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 12px;font-size:.88rem;cursor:pointer;color:#111827;}'+
    '.ajm-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}'+
    '.ajm-btn.danger{color:#b91c1c;border-color:#fca5a5;background:#fff7f7;}'+
    '.ajm-btn:disabled{opacity:.6;cursor:not-allowed;}'+
    '.ajm-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}'+
    '.ajm-list{border:1px solid #e5e7eb;border-radius:10px;background:#fff;max-height:320px;overflow-y:auto;margin-top:10px;}'+
    '.ajm-item{padding:10px 12px;border-bottom:1px solid #f3f4f6;display:flex;align-items:center;gap:10px;}'+
    '.ajm-item:last-child{border-bottom:none;}'+
    '.ajm-handle{cursor:grab;color:#9ca3af;user-select:none;}'+
    '.ajm-handle:active{cursor:grabbing;}'+
    '.ajm-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}'+
    '.ajm-progress-bar{height:100%;background:#2563eb;width:0%;transition:width .15s;}'+
    '.ajm-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}'+
    '.ajm-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.ajm-download{margin-top:10px;}'+
    '.ajm-empty{text-align:center;color:#9ca3af;padding:24px;font-size:.9rem;}'+
    '@media (max-width:640px){.ajm-card{padding:16px;}.ajm-actions{flex-direction:column;}}';
  root.appendChild(style);

  // Card 1: upload
  const upCard=document.createElement('div'); upCard.className='ajm-card';
  const upTitle=document.createElement('h2'); upTitle.className='ajm-title';
  upTitle.innerHTML='<span aria-hidden="true">🎵</span> Audio Joiner & Merger <em>— free, private, offline</em>';
  upCard.appendChild(upTitle);
  const upNote=document.createElement('div'); upNote.className='ajm-note';
  upNote.textContent='Add several audio files, arrange their order, and merge them into one file. Everything runs in your browser — nothing is uploaded.';
  upCard.appendChild(upNote);
  const fileInp=document.createElement('input'); fileInp.type='file'; fileInp.multiple=true; fileInp.accept='audio/*';
  fileInp.className='ajm-btn'; fileInp.textContent='Choose audio files';
  upCard.appendChild(fileInp);
  const clearBtn=document.createElement('button'); clearBtn.className='ajm-btn danger'; clearBtn.textContent='✕ Clear all'; clearBtn.style.marginLeft='8px';
  upCard.appendChild(clearBtn);
  root.appendChild(upCard);

  // Card 2: settings
  const setCard=document.createElement('div'); setCard.className='ajm-card';
  const setWrap=document.createElement('div'); setWrap.style.display='flex'; setWrap.style.gap='16px'; setWrap.style.flexWrap='wrap'; setWrap.style.alignItems='center';
  const gapLab=document.createElement('label'); gapLab.textContent='Gap between files (seconds)';
  const gapInp=document.createElement('input'); gapInp.type='number'; gapInp.min='0'; gapInp.max='30'; gapInp.step='0.5'; gapInp.value=String(prefs.gapMs||0);
  const normLab=document.createElement('label'); normLab.style.display='flex'; normLab.style.alignItems='center'; normLab.style.gap='6px';
  const normInp=document.createElement('input'); normInp.type='checkbox'; normInp.checked=prefs.normalize!==false;
  const normTxt=document.createElement('span'); normTxt.textContent='Normalize volume';
  normLab.appendChild(normInp); normLab.appendChild(normTxt);
  setWrap.appendChild(gapLab); setWrap.appendChild(gapInp); setWrap.appendChild(normLab);
  setCard.appendChild(setWrap);
  root.appendChild(setCard);

  // Card 3: file list
  const listCard=document.createElement('div'); listCard.className='ajm-card';
  const listTitle=document.createElement('div'); listTitle.style.fontWeight='700'; listTitle.style.marginBottom='8px'; listTitle.textContent='Files in order';
  listCard.appendChild(listTitle);
  const list=document.createElement('div'); list.className='ajm-list'; list.id='ajm-list';
  const empty=document.createElement('div'); empty.className='ajm-empty'; empty.textContent='No files added yet';
  list.appendChild(empty);
  listCard.appendChild(list);
  root.appendChild(listCard);

  // Progress
  const progWrap=document.createElement('div');
  const progress=document.createElement('div'); progress.className='ajm-progress';
  const bar=document.createElement('div'); bar.className='ajm-progress-bar';
  progress.appendChild(bar);
  const status=document.createElement('div'); status.className='ajm-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  // Actions
  const actions=document.createElement('div'); actions.className='ajm-actions';
  const joinBtn=document.createElement('button'); joinBtn.className='ajm-btn primary'; joinBtn.textContent='Join audio'; joinBtn.disabled=true;
  const copyBtn=document.createElement('button'); copyBtn.className='ajm-btn'; copyBtn.textContent='Copy result link'; copyBtn.disabled=true;
  const dlBtn=document.createElement('button'); dlBtn.className='ajm-btn primary'; dlBtn.textContent='Download merged (WAV)'; dlBtn.disabled=true; dlBtn.style.display='none';
  actions.appendChild(joinBtn); actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  root.appendChild(actions);

  const note=document.createElement('div'); note.className='ajm-note';
  note.textContent='Supports MP3, WAV, OGG, AAC and most browser audio formats. Output is a WAV file. Large files may take a moment to decode.';
  root.appendChild(note);
  container.appendChild(root);

  // State
  let files=[]; // {file, url, buffer, duration, name, size}
  let ac=null;

  function setBusy(busy){
    joinBtn.disabled=busy||files.length===0;
    fileInp.disabled=busy;
    clearBtn.disabled=busy;
  }
  function showProgress(show){ progress.style.display=show?'block':'none'; bar.style.width='0%'; }
  function setProgress(pct,msg){ bar.style.width=Math.round(clamp(pct,0,100))+'%'; if(msg) status.textContent=msg; }
  function ensureAC(){
    if(!ac) ac=new (window.AudioContext||window.webkitAudioContext)();
    return ac;
  }

  function renderList(){
    list.innerHTML='';
    if(files.length===0){ list.appendChild(empty.cloneNode(false)); joinBtn.disabled=true; return; }
    files.forEach((f,i)=>{
      const item=document.createElement('div'); item.className='ajm-item';
      const handle=document.createElement('span'); handle.className='ajm-handle'; handle.textContent='⠿';
      const info=document.createElement('div'); info.className='ajm-fileinfo';
      const name=document.createElement('div'); name.className='ajm-filename'; name.textContent=f.name;
      const detail=document.createElement('div'); detail.className='ajm-filedetail';
      detail.textContent=fmtTime(f.duration)+'  ·  '+fmtSize(f.size);
      info.appendChild(name); info.appendChild(detail);
      const upBtn=document.createElement('button'); upBtn.className='ajm-btn'; upBtn.textContent='↑'; upBtn.title='Move up'; upBtn.disabled=(i===0);
      const dnBtn=document.createElement('button'); dnBtn.className='ajm-btn'; dnBtn.textContent='↓'; dnBtn.title='Move down'; dnBtn.disabled=(i===files.length-1);
      const rmBtn=document.createElement('button'); rmBtn.className='ajm-btn danger'; rmBtn.textContent='✕'; rmBtn.title='Remove';
      upBtn.addEventListener('click',()=>{ if(i>0){ [files[i-1],files[i]]=[files[i],files[i-1]]; renderList(); } });
      dnBtn.addEventListener('click',()=>{ if(i<files.length-1){ [files[i],files[i+1]]=[files[i+1],files[i]]; renderList(); } });
      rmBtn.addEventListener('click',()=>{ if(f.url) URL.revokeObjectURL(f.url); files.splice(i,1); renderList(); savePrefs(prefs); });
      item.appendChild(handle); item.appendChild(info); item.appendChild(upBtn); item.appendChild(dnBtn); item.appendChild(rmBtn);
      list.appendChild(item);
    });
    joinBtn.disabled=false;
  }

  async function decodeFile(file){
    const arrayBuffer=await file.arrayBuffer();
    const ctx=ensureAC();
    const audioBuffer=await ctx.decodeAudioData(arrayBuffer);
    return {file, url:URL.createObjectURL(file), buffer:audioBuffer, duration:audioBuffer.duration, name:file.name, size:file.size};
  }

  fileInp.addEventListener('change',async(e)=>{
    const fl=e.target.files; if(!fl||fl.length===0) return;
    setBusy(true); showProgress(true);
    let added=0;
    for(let i=0;i<fl.length;i++){
      try{
        const f=await decodeFile(fl[i]);
        files.push(f); added++;
        const pct=Math.round(((i+1)/fl.length)*100);
        setProgress(pct,`Decoding ${f.name} (${pct}%)`);
      }catch(err){
        status.textContent='Skipped unreadable file: '+(fl[i]&&fl[i].name);
      }
    }
    fileInp.value='';
    renderList(); savePrefs(prefs);
    showProgress(false); status.textContent=added+' file(s) added.';
    setBusy(false);
  });

  clearBtn.addEventListener('click',()=>{
    files.forEach(f=>{ if(f.url) URL.revokeObjectURL(f.url); });
    files=[]; fileInp.value=''; renderList(); savePrefs(prefs);
    dlBtn.style.display='none'; status.textContent=''; showProgress(false);
  });

  gapInp.addEventListener('change',()=>{ prefs.gapMs=parseFloat(gapInp.value)||0; savePrefs(prefs); });
  normInp.addEventListener('change',()=>{ prefs.normalize=normInp.checked; savePrefs(prefs); });

  // WAV encoder (16-bit PCM interleaved)
  function encodeWAV(interleaved, sampleRate){
    const bytesPerSample=2, numChannels=1;
    const blockAlign=numChannels*bytesPerSample;
    const dataSize=interleaved.length*bytesPerSample;
    const buffer=new ArrayBuffer(44+dataSize);
    const view=new DataView(buffer);
    const writeString=(offset,str)=>{ for(let i=0;i<str.length;i++) view.setUint8(offset+i,str.charCodeAt(i)); };
    writeString(0,'RIFF'); view.setUint32(4,36+dataSize,true); writeString(8,'WAVE');
    writeString(12,'fmt '); view.setUint32(16,16,true); view.setUint16(20,1,true);
    view.setUint16(22,numChannels,true); view.setUint32(24,sampleRate,true);
    view.setUint32(28,sampleRate*blockAlign,true); view.setUint16(32,blockAlign,true);
    view.setUint16(34,16,true); writeString(36,'data'); view.setUint32(40,dataSize,true);
    for(let i=0;i<interleaved.length;i++){ view.setInt16(44+i*2,Math.max(-1,Math.min(1,interleaved[i]))*0x7FFF,true); }
    return new Blob([buffer],{type:'audio/wav'});
  }

  joinBtn.addEventListener('click',async()=>{
    if(files.length===0) return;
    setBusy(true); dlBtn.style.display='none'; dlBtn.disabled=true;
    showProgress(true); setProgress(0,'Preparing…');
    status.textContent='Joining…';
    try{
      const ctx=ensureAC();
      const sampleRate=ctx.sampleRate||44100;
      const gapSec=parseFloat(gapInp.value)||0;
      const normalize=prefs.normalize!==false;

      // total length
      let total=0;
      for(const f of files) total+=f.buffer.duration+gapSec;
      total=Math.max(0,total);

      const offline=new OfflineAudioContext(1,total*sampleRate,sampleRate);
      const dest=offline.destination;
      let offset=0;
      const peak={v:0};

      for(const f of files){
        const ch0=f.buffer.getChannelData(0);
        for(let i=0;i<ch0.length;i++){ const m=Math.abs(ch0[i]); if(m>peak.v) peak.v=m; }
        const src=offline.createBufferSource(); src.buffer=f.buffer; src.connect(dest);
        src.start(offset);
        offset+=f.buffer.duration+gapSec;
        const pct=Math.round((offset/total)*60);
        setProgress(pct,`Scheduling ${f.name} (${pct}%)`);
        await new Promise(r=>setTimeout(r,0));
      }

      setProgress(65,'Rendering merged audio…');
      const rendered=await offline.startRendering();
      const ch=rendered.getChannelData(0);
      let samples=ch;
      if(normalize && peak.v>0){
        const gain=1/peak.v;
        samples=new Float32Array(ch.length);
        for(let i=0;i<ch.length;i++) samples[i]=clamp(ch[i]*gain,-1,1);
      }
      const blob=encodeWAV(samples,sampleRate);
      const url=URL.createObjectURL(blob);
      dlBtn.style.display='inline-block';
      dlBtn.href=url; dlBtn.download='merged-audio.wav'; dlBtn.disabled=false;
      setProgress(100,'Done.'); status.textContent='Ready to download.';
      setBusy(false);
    }catch(err){
      showProgress(false); status.textContent='Join failed: '+(err&&err.message?err.message:String(err));
      setBusy(false);
    }
  });

  copyBtn.addEventListener('click',()=>{
    const url=new URL(location.origin+'/?tool=audio-joiner-merger');
    url.searchParams.set('gap',gapInp.value); url.searchParams.set('normalize',normInp.checked?'1':'0');
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb();
    function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  });

  // query params on load
  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('gap')!==null) gapInp.value=sp.get('gap');
    if(sp.get('normalize')!==null) normInp.checked=(sp.get('normalize')==='1');
    prefs.gapMs=parseFloat(gapInp.value)||0; prefs.normalize=normInp.checked; savePrefs(prefs);
  }catch(e){}
}
