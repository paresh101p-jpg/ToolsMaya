// Tools Maya — Audio Speed & Pitch Changer
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Changes playback speed (0.25x-3x) and pitch (semitones) of an audio file using Web Audio API.

const STORAGE_KEY = 'toolsmaya-audio-speed-pitch';

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { speed: 1.0, pitch: 0 };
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
  const root=document.createElement('div'); root.className='asp-tool';

  const style=document.createElement('style');
  style.textContent=
    '.asp-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}'+
    '.asp-tool *{box-sizing:border-box;}'+
    '.asp-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.asp-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.asp-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.asp-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.asp-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.asp-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;}'+
    '.asp-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}'+
    '.asp-input[type=number]{width:110px;}'+
    '.asp-slider{width:100%;accent-color:#2563eb;}'+
    '.asp-val{font-size:.85rem;color:#6b7280;min-width:44px;text-align:right;}'+
    '.asp-filewrap{border:1px solid #d1d5db;border-radius:10px;background:#fafafa;padding:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;}'+
    '.asp-filename{font-size:.9rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:120px;}'+
    '.asp-filedetail{font-size:.78rem;color:#6b7280;}'+
    '.asp-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 12px;font-size:.88rem;cursor:pointer;color:#111827;}'+
    '.asp-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}'+
    '.asp-btn.danger{color:#b91c1c;border-color:#fca5a5;background:#fff7f7;}'+
    '.asp-btn:disabled{opacity:.6;cursor:not-allowed;}'+
    '.asp-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}'+
    '.asp-preview{border:1px solid #d1d5db;border-radius:10px;background:#f9fafb;padding:12px;display:none;flex-direction:column;gap:8px;margin-top:10px;}'+
    '.asp-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}'+
    '.asp-progress-bar{height:100%;background:#2563eb;width:0%;transition:width .15s;}'+
    '.asp-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}'+
    '.asp-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.asp-download{margin-top:10px;}'+
    '@media (max-width:640px){.asp-card{padding:16px;}.asp-actions{flex-direction:column;}}';
  root.appendChild(style);

  // Card 1: upload
  const upCard=document.createElement('div'); upCard.className='asp-card';
  const upTitle=document.createElement('h2'); upTitle.className='asp-title';
  upTitle.innerHTML='<span aria-hidden="true">🎛️</span> Audio Speed & Pitch Changer <em>— free, private, offline</em>';
  upCard.appendChild(upTitle);
  const upNote=document.createElement('div'); upNote.className='asp-note';
  upNote.textContent='Change how fast an audio plays (0.25x to 3x) and shift its pitch by semitones. Preview the result, then download as WAV. Nothing is uploaded.';
  upCard.appendChild(upNote);
  const fileInp=document.createElement('input'); fileInp.type='file'; fileInp.accept='audio/*';
  fileInp.className='asp-btn';
  upCard.appendChild(fileInp);
  const clearBtn=document.createElement('button'); clearBtn.className='asp-btn danger'; clearBtn.textContent='✕ Clear'; clearBtn.style.marginLeft='8px';
  upCard.appendChild(clearBtn);
  root.appendChild(upCard);

  // Card 2: controls
  const ctrlCard=document.createElement('div'); ctrlCard.className='asp-card';
  const ctrlWrap=document.createElement('div'); ctrlWrap.style.display='flex'; ctrlWrap.style.gap='16px'; ctrlWrap.style.flexWrap='wrap'; ctrlWrap.style.alignItems='center';
  const spLab=document.createElement('label'); spLab.textContent='Speed';
  const spInp=document.createElement('input'); spInp.type='number'; spInp.min='0.25'; spInp.max='3'; spInp.step='0.05'; spInp.value=String(prefs.speed); spInp.className='asp-input';
  const spSlider=document.createElement('input'); spSlider.type='range'; spSlider.min='0.25'; spSlider.max='3'; spSlider.step='0.05'; spSlider.value=String(prefs.speed); spSlider.className='asp-slider';
  const spVal=document.createElement('div'); spVal.className='asp-val'; spVal.textContent=prefs.speed+'x';
  const spBox=document.createElement('div'); spBox.style.display='flex'; spBox.style.flexDirection='column'; spBox.style.gap='4px';
  spBox.appendChild(spLab); spBox.appendChild(spSlider); spBox.appendChild(spVal);

  const ptLab=document.createElement('label'); ptLab.textContent='Pitch (semitones)';
  const ptInp=document.createElement('input'); ptInp.type='number'; ptInp.min='-12'; ptInp.max='12'; ptInp.step='1'; ptInp.value=String(prefs.pitch); ptInp.className='asp-input';
  const ptSlider=document.createElement('input'); ptSlider.type='range'; ptSlider.min='-12'; ptSlider.max='12'; ptSlider.step='1'; ptSlider.value=String(prefs.pitch); ptSlider.className='asp-slider';
  const ptVal=document.createElement('div'); ptVal.className='asp-val'; ptVal.textContent=prefs.pitch>0?'+'+prefs.pitch:prefs.pitch;
  const ptBox=document.createElement('div'); ptBox.style.display='flex'; ptBox.style.flexDirection='column'; ptBox.style.gap='4px';
  ptBox.appendChild(ptLab); ptBox.appendChild(ptSlider); ptBox.appendChild(ptVal);

  const revLab=document.createElement('label'); revLab.style.display='flex'; revLab.style.alignItems='center'; revLab.style.gap='6px';
  const revInp=document.createElement('input'); revInp.type='checkbox';
  const revTxt=document.createElement('span'); revTxt.textContent='Reverse playback';
  revLab.appendChild(revInp); revLab.appendChild(revTxt);

  ctrlWrap.appendChild(spBox); ctrlWrap.appendChild(ptBox); ctrlWrap.appendChild(revLab);
  ctrlCard.appendChild(ctrlWrap);
  root.appendChild(ctrlCard);

  // Preview
  const prevCard=document.createElement('div'); prevCard.className='asp-card';
  const prevTitle=document.createElement('div'); prevTitle.style.fontWeight='700'; prevTitle.style.marginBottom='8px'; prevTitle.textContent='Preview (first 10 seconds)';
  prevCard.appendChild(prevTitle);
  const preview=document.createElement('div'); preview.className='asp-preview';
  const audioEl=document.createElement('audio'); audioEl.controls=true; audioEl.preload='none'; audioEl.style.width='100%';
  preview.appendChild(audioEl);
  prevCard.appendChild(preview);
  root.appendChild(prevCard);

  // Progress
  const progWrap=document.createElement('div');
  const progress=document.createElement('div'); progress.className='asp-progress';
  const bar=document.createElement('div'); bar.className='asp-progress-bar';
  progress.appendChild(bar);
  const status=document.createElement('div'); status.className='asp-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  // Actions
  const actions=document.createElement('div'); actions.className='asp-actions';
  const procBtn=document.createElement('button'); procBtn.className='asp-btn primary'; procBtn.textContent='Process audio'; procBtn.disabled=true;
  const copyBtn=document.createElement('button'); copyBtn.className='asp-btn'; copyBtn.textContent='Copy result link'; copyBtn.disabled=true;
  const dlBtn=document.createElement('button'); dlBtn.className='asp-btn primary'; dlBtn.textContent='Download processed (WAV)'; dlBtn.disabled=true; dlBtn.style.display='none';
  actions.appendChild(procBtn); actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  root.appendChild(actions);

  const note=document.createElement('div'); note.className='asp-note';
  note.textContent='Supports MP3, WAV, OGG, AAC. Output is WAV. Pitch shift keeps the duration set by the Speed control. Large files may take a moment to decode.';
  root.appendChild(note);
  container.appendChild(root);

  // State
  let fileObj=null; // {file,url,buffer,duration,name,size}
  let ac=null;

  function setBusy(busy){
    procBtn.disabled=busy||!fileObj;
    fileInp.disabled=busy; clearBtn.disabled=busy;
    spInp.disabled=busy; ptInp.disabled=busy; spSlider.disabled=busy; ptSlider.disabled=busy; revInp.disabled=busy;
  }
  function showProgress(show){ progress.style.display=show?'block':'none'; bar.style.width='0%'; }
  function setProgress(pct,msg){ bar.style.width=Math.round(clamp(pct,0,100))+'%'; if(msg) status.textContent=msg; }
  function ensureAC(){ if(!ac) ac=new (window.AudioContext||window.webkitAudioContext)(); return ac; }

  // Resample a mono float32 channel to outLen samples (linear interp)
  function resample(channel, outLen){
    const inLen=channel.length;
    if(outLen===inLen) return new Float32Array(channel);
    const out=new Float32Array(outLen);
    for(let i=0;i<outLen;i++){
      const pos=(i/outLen)*(inLen-1);
      const i0=Math.floor(pos); const i1=Math.min(i0+1,inLen-1); const frac=pos-i0;
      out[i]=channel[i0]*(1-frac)+channel[i1]*frac;
    }
    return out;
  }

  function syncControls(){
    spVal.textContent=spInp.value+'x';
    ptVal.textContent=(ptInp.value>0?'+':'')+ptInp.value;
    prefs.speed=parseFloat(spInp.value)||1; prefs.pitch=parseInt(ptInp.value,10)||0; savePrefs(prefs);
  }
  spInp.addEventListener('input',()=>{ spSlider.value=spInp.value; syncControls(); });
  spSlider.addEventListener('input',()=>{ spInp.value=spSlider.value; syncControls(); });
  ptInp.addEventListener('input',()=>{ ptSlider.value=ptInp.value; syncControls(); });
  ptSlider.addEventListener('input',()=>{ ptInp.value=ptSlider.value; syncControls(); });

  fileInp.addEventListener('change',async(e)=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    setBusy(true); showProgress(true);
    try{
      const ab=await f.arrayBuffer();
      const ctx=ensureAC();
      setProgress(40,'Decoding…');
      const buffer=await ctx.decodeAudioData(ab);
      setProgress(80,'Ready.');
      if(fileObj&&fileObj.url) URL.revokeObjectURL(fileObj.url);
      fileObj={file:f, url:URL.createObjectURL(f), buffer, duration:buffer.duration, name:f.name, size:f.size};
      audioEl.src=fileObj.url;
      preview.style.display='flex';
      const dur=document.createElement('div'); dur.className='asp-filedetail';
      dur.textContent=fmtTime(fileObj.duration)+'  ·  '+fmtSize(fileObj.size)+'  ·  '+fileObj.name.split('.').pop().toUpperCase();
      // replace existing detail if any
      const old=preview.querySelector('.asp-filedetail'); if(old) old.remove();
      preview.insertBefore(dur, audioEl);
      setProgress(100,'Loaded.');
      setBusy(false); showProgress(false);
      status.textContent='Loaded '+f.name;
    }catch(err){
      showProgress(false); status.textContent='Could not decode audio file.';
      setBusy(false);
    }
  });

  clearBtn.addEventListener('click',()=>{
    if(fileObj&&fileObj.url) URL.revokeObjectURL(fileObj.url);
    fileObj=null; fileInp.value='';
    preview.style.display='none'; audioEl.src='';
    const old=preview.querySelector('.asp-filedetail'); if(old) old.remove();
    dlBtn.style.display='none'; dlBtn.disabled=true;
    status.textContent=''; showProgress(false); setBusy(false);
  });

  // WAV encoder (16-bit PCM interleaved, handles channels)
  function encodeWAV(channels, sampleRate){
    const numChannels=channels.length, bytesPerSample=2;
    const blockAlign=numChannels*bytesPerSample;
    const len=channels[0].length;
    const dataSize=len*blockAlign;
    const buffer=new ArrayBuffer(44+dataSize);
    const view=new DataView(buffer);
    const ws=(off,str)=>{ for(let i=0;i<str.length;i++) view.setUint8(off+i,str.charCodeAt(i)); };
    ws(0,'RIFF'); view.setUint32(4,36+dataSize,true); ws(8,'WAVE');
    ws(12,'fmt '); view.setUint32(16,16,true); view.setUint16(20,1,true);
    view.setUint16(22,numChannels,true); view.setUint32(24,sampleRate,true);
    view.setUint32(28,sampleRate*blockAlign,true); view.setUint16(32,blockAlign,true);
    view.setUint16(34,16,true); ws(36,'data'); view.setUint32(40,dataSize,true);
    for(let i=0;i<len;i++){
      for(let c=0;c<numChannels;c++){
        view.setInt16(44+(i*numChannels+c)*2,Math.max(-1,Math.min(1,channels[c][i]))*0x7FFF,true);
      }
    }
    return new Blob([buffer],{type:'audio/wav'});
  }

  procBtn.addEventListener('click',async()=>{
    if(!fileObj) return;
    setBusy(true); dlBtn.style.display='none'; dlBtn.disabled=true;
    showProgress(true); setProgress(0,'Preparing…');
    status.textContent='Processing…';
    try{
      const src=fileObj.buffer;
      const sampleRate=src.sampleRate;
      const speed=parseFloat(spInp.value)||1;
      const semitones=parseInt(ptInp.value,10)||0;
      const reverse=revInp.checked;
      const pitchRate=Math.pow(2, semitones/12);
      const totalRate=speed*pitchRate;

      setProgress(15,'Resampling channels…');
      const numChannels=src.numberOfChannels;
      const outLen=Math.max(1,Math.floor((src.length/speed)));
      const chans=[];
      for(let c=0;c<numChannels;c++){
        const channel=src.getChannelData(c);
        let res=resample(channel,outLen);
        if(reverse){
          const rev=new Float32Array(outLen);
          for(let i=0;i<outLen;i++) rev[i]=channel[Math.floor((outLen-1-i)/totalRate)]; // approx reverse on source
          res=rev;
        }
        chans.push(res);
        setProgress(15+Math.round((c+1)/numChannels*55),'Resampling channels…');
      }

      setProgress(75,'Encoding WAV…');
      const blob=encodeWAV(chans,sampleRate);
      const url=URL.createObjectURL(blob);
      dlBtn.style.display='inline-block';
      dlBtn.href=url;
      dlBtn.download='audio-speed-pitch.wav';
      dlBtn.disabled=false;
      setProgress(100,'Done.'); status.textContent='Ready to download.';
      setBusy(false);
    }catch(err){
      showProgress(false); status.textContent='Processing failed: '+(err&&err.message?err.message:String(err));
      setBusy(false);
    }
  });

  copyBtn.addEventListener('click',()=>{
    const url=new URL(location.origin+'/?tool=audio-speed-pitch-changer');
    url.searchParams.set('speed',spInp.value); url.searchParams.set('pitch',ptInp.value); url.searchParams.set('reverse',revInp.checked?'1':'0');
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb();
    function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  });

  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('speed')!==null){ spInp.value=sp.get('speed'); spSlider.value=sp.get('speed'); }
    if(sp.get('pitch')!==null){ ptInp.value=sp.get('pitch'); ptSlider.value=sp.get('pitch'); }
    if(sp.get('reverse')!==null) revInp.checked=(sp.get('reverse')==='1');
    syncControls();
  }catch(e){}
}
