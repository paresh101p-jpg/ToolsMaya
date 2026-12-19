// Tools Maya — Audio Vocal Remover & Karaoke Maker
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Removes/reduces center-panned vocals (karaoke/instrumental) or keeps the vocal-center
// using mid/side cancellation on stereo audio via Web Audio API. Output: WAV. Works offline.

const STORAGE_KEY = 'toolsmaya-audio-vocal-remover';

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
  const root=document.createElement('div'); root.className='avr-tool';

  const style=document.createElement('style');
  style.textContent=
    '.avr-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}'+
    '.avr-tool *{box-sizing:border-box;}'+
    '.avr-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}'+
    '.avr-title{font-size:1.25rem;font-weight:700;margin:0 0 8px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}'+
    '.avr-title em{font-weight:400;font-size:.9rem;color:#6b7280;}'+
    '.avr-field{display:flex;flex-direction:column;gap:6px;min-width:0;}'+
    '.avr-field label{font-size:.85rem;color:#374151;font-weight:600;}'+
    '.avr-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;}'+
    '.avr-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}'+
    '.avr-slider{width:100%;accent-color:#7c3aed;}'+
    '.avr-val{font-size:.85rem;color:#6b7280;min-width:44px;text-align:right;}'+
    '.avr-filewrap{border:1px solid #d1d5db;border-radius:10px;background:#fafafa;padding:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;}'+
    '.avr-filename{font-size:.9rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:120px;}'+
    '.avr-filedetail{font-size:.78rem;color:#6b7280;}'+
    '.avr-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 12px;font-size:.88rem;cursor:pointer;color:#111827;}'+
    '.avr-btn.primary{background:#7c3aed;color:#fff;border-color:#7c3aed;}'+
    '.avr-btn.danger{color:#b91c1c;border-color:#fca5a5;background:#fff7f7;}'+
    '.avr-btn:disabled{opacity:.6;cursor:not-allowed;}'+
    '.avr-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}'+
    '.avr-preview{border:1px solid #d1d5db;border-radius:10px;background:#f9fafb;padding:12px;display:none;flex-direction:column;gap:8px;margin-top:10px;}'+
    '.avr-progress{width:100%;background:#e5e7eb;border-radius:8px;height:8px;overflow:hidden;margin:10px 0 6px;display:none;}'+
    '.avr-progress-bar{height:100%;background:#7c3aed;width:0%;transition:width .15s;}'+
    '.avr-status{font-size:.85rem;color:#6b7280;min-height:1.2em;}'+
    '.avr-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}'+
    '.avr-download{margin-top:10px;}'+
    '@media (max-width:640px){.avr-card{padding:16px;}.avr-actions{flex-direction:column;}}';
  root.appendChild(style);

  // Card 1: upload
  const upCard=document.createElement('div'); upCard.className='avr-card';
  const upTitle=document.createElement('h2'); upTitle.className='avr-title';
  upTitle.innerHTML='<span aria-hidden="true">🎤</span> Audio Vocal Remover & Karaoke Maker <em>— free, private, offline</em>';
  upCard.appendChild(upTitle);
  const upNote=document.createElement('div'); upNote.className='avr-note';
  upNote.textContent='Upload a stereo song and reduce center-panned vocals to make a karaoke/instrumental track, or keep the vocal-center. Everything happens in your browser — nothing is uploaded.';
  upCard.appendChild(upNote);
  const fileInp=document.createElement('input'); fileInp.type='file'; fileInp.accept='audio/*';
  fileInp.className='avr-btn';
  upCard.appendChild(fileInp);
  const clearBtn=document.createElement('button'); clearBtn.className='avr-btn danger'; clearBtn.textContent='✕ Clear'; clearBtn.style.marginLeft='8px';
  upCard.appendChild(clearBtn);
  root.appendChild(upCard);

  // Card 2: controls
  const ctrlCard=document.createElement('div'); ctrlCard.className='avr-card';
  const ctrlWrap=document.createElement('div'); ctrlWrap.style.display='flex'; ctrlWrap.style.gap='16px'; ctrlWrap.style.flexWrap='wrap'; ctrlWrap.style.alignItems='center';
  const modeLab=document.createElement('label'); modeLab.textContent='Mode';
  const modeSel=document.createElement('select'); modeSel.className='avr-select';
  const kOpt=document.createElement('option'); kOpt.value='karaoke'; kOpt.textContent='Remove vocals (karaoke / instrumental)';
  const vOpt=document.createElement('option'); vOpt.value='vocals'; vOpt.textContent='Keep vocals only (vocal focus)';
  modeSel.appendChild(kOpt); modeSel.appendChild(vOpt);
  const modeBox=document.createElement('div'); modeBox.style.display='flex'; modeBox.style.flexDirection='column'; modeBox.style.gap='4px';
  modeBox.appendChild(modeLab); modeBox.appendChild(modeSel);

  const strLab=document.createElement('label'); strLab.textContent='Removal strength';
  const strWrap=document.createElement('div'); strWrap.style.display='flex'; strWrap.style.alignItems='center'; strWrap.style.gap='10px'; strWrap.style.flex='1'; strWrap.style.minWidth='140px';
  const strInp=document.createElement('input'); strInp.type='range'; strInp.min='0'; strInp.max='100'; strInp.step='1'; strInp.value='100'; strInp.className='avr-slider';
  const strVal=document.createElement('div'); strVal.className='avr-val'; strVal.textContent='100%';
  strWrap.appendChild(strInp); strWrap.appendChild(strVal);
  const strBox=document.createElement('div'); strBox.style.display='flex'; strBox.style.flexDirection='column'; strBox.style.gap='4px';
  strBox.appendChild(strLab); strBox.appendChild(strWrap);

  ctrlWrap.appendChild(modeBox); ctrlWrap.appendChild(strBox);
  ctrlCard.appendChild(ctrlWrap);
  root.appendChild(ctrlCard);

  // Preview (original)
  const prevCard=document.createElement('div'); prevCard.className='avr-card';
  const prevTitle=document.createElement('div'); prevTitle.style.fontWeight='700'; prevTitle.style.marginBottom='8px'; prevTitle.textContent='Preview — original';
  prevCard.appendChild(prevTitle);
  const preview=document.createElement('div'); preview.className='avr-preview';
  const audioEl=document.createElement('audio'); audioEl.controls=true; audioEl.preload='none'; audioEl.style.width='100%';
  preview.appendChild(audioEl);
  prevCard.appendChild(preview);
  root.appendChild(prevCard);

  // Preview (result)
  const resCard=document.createElement('div'); resCard.className='avr-card';
  const resTitle=document.createElement('div'); resTitle.style.fontWeight='700'; resTitle.style.marginBottom='8px'; resTitle.textContent='Preview — processed';
  resCard.appendChild(resTitle);
  const result=document.createElement('div'); result.className='avr-preview'; result.style.display='none';
  const resAudio=document.createElement('audio'); resAudio.controls=true; resAudio.preload='none'; resAudio.style.width='100%';
  result.appendChild(resAudio);
  resCard.appendChild(result);
  root.appendChild(resCard);

  // Progress
  const progWrap=document.createElement('div');
  const progress=document.createElement('div'); progress.className='avr-progress';
  const bar=document.createElement('div'); bar.className='avr-progress-bar';
  progress.appendChild(bar);
  const status=document.createElement('div'); status.className='avr-status';
  progWrap.appendChild(progress); progWrap.appendChild(status);
  root.appendChild(progWrap);

  // Actions
  const actions=document.createElement('div'); actions.className='avr-actions';
  const procBtn=document.createElement('button'); procBtn.className='avr-btn primary'; procBtn.textContent='Process audio'; procBtn.disabled=true;
  const dlBtn=document.createElement('button'); dlBtn.className='avr-btn primary'; dlBtn.textContent='Download processed (WAV)'; dlBtn.disabled=true; dlBtn.style.display='none';
  const copyBtn=document.createElement('button'); copyBtn.className='avr-btn'; copyBtn.textContent='Copy shareable link'; copyBtn.disabled=true;
  actions.appendChild(procBtn); actions.appendChild(dlBtn); actions.appendChild(copyBtn);
  root.appendChild(actions);

  const note=document.createElement('div'); note.className='avr-note';
  note.textContent='Best results with stereo files where vocals are center-panned. Bass, kick and other center-panned sounds are also reduced — an honest limitation of center-cancellation (not AI stem separation). Output is WAV.';
  root.appendChild(note);
  container.appendChild(root);

  // State
  let fileObj=null; // {file,url,buffer,duration,name,size}
  let ac=null;

  function setBusy(busy){
    procBtn.disabled=busy||!fileObj;
    fileInp.disabled=busy; clearBtn.disabled=busy;
    modeSel.disabled=busy; strInp.disabled=busy;
  }
  function showProgress(show){ progress.style.display=show?'block':'none'; bar.style.width='0%'; }
  function setProgress(pct,msg){ bar.style.width=Math.round(clamp(pct,0,100))+'%'; if(msg) status.textContent=msg; }
  function ensureAC(){ if(!ac) ac=new (window.AudioContext||window.webkitAudioContext)(); return ac; }

  function syncControls(){
    strVal.textContent=strInp.value+'%';
  }
  strInp.addEventListener('input',()=>syncControls());

  fileInp.addEventListener('change',async(e)=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    setBusy(true); showProgress(true);
    try{
      setProgress(10,'Reading file…');
      const ab=await f.arrayBuffer();
      const ctx=ensureAC();
      setProgress(35,'Decoding audio…');
      const buffer=await ctx.decodeAudioData(ab);
      if(fileObj&&fileObj.url) URL.revokeObjectURL(fileObj.url);
      fileObj={file:f, url:URL.createObjectURL(f), buffer, duration:buffer.duration, name:f.name, size:f.size};
      audioEl.src=fileObj.url;
      preview.style.display='flex';
      const dur=document.createElement('div'); dur.className='avr-filedetail';
      dur.textContent=fmtTime(fileObj.duration)+'  ·  '+fmtSize(fileObj.size)+'  ·  '+fileObj.name.split('.').pop().toUpperCase();
      const old=preview.querySelector('.avr-filedetail'); if(old) old.remove();
      preview.insertBefore(dur, audioEl);
      setProgress(100,'Loaded.');
      result.style.display='none'; resAudio.src='';
      dlBtn.style.display='none'; dlBtn.disabled=true;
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
    const old=preview.querySelector('.avr-filedetail'); if(old) old.remove();
    result.style.display='none'; resAudio.src='';
    dlBtn.style.display='none'; dlBtn.disabled=true;
    status.textContent=''; showProgress(false); setBusy(false);
  });

  // WAV encoder (16-bit PCM interleaved)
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
    setBusy(true); dlBtn.style.display='none'; dlBtn.disabled=true; result.style.display='none'; resAudio.src='';
    showProgress(true); setProgress(0,'Preparing…');
    status.textContent='Processing…';
    try{
      const src=fileObj.buffer;
      const sampleRate=src.sampleRate;
      const numChannels=src.numberOfChannels;
      const mode=modeSel.value;
      const k=clamp(parseFloat(strInp.value)||100,0,100)/100;
      const total=src.length;
      const chunk=4096;
      const outChans=[];
      for(let c=0;c<numChannels;c++) outChans.push(new Float32Array(total));
      let done=0;
      const mono=numChannels===1;
      if(mono){
        // Cannot separate center from side in a mono file — pass through unchanged.
        for(let c=0;c<numChannels;c++){
          const ch=src.getChannelData(c);
          outChans[c].set(ch);
          done=total;
          setProgress(35+Math.round((c+1)/numChannels*55),'Copying channel…');
          await new Promise(r=>setTimeout(r,0));
        }
      }else{
        for(let off=0; off<total; off+=chunk){
          const n=Math.min(chunk, total-off);
          for(let c=0;c<numChannels;c++){
            const inCh=src.getChannelData(c);
            const outCh=outChans[c];
            const other=src.getChannelData(c===0?1:0);
            for(let i=0;i<n;i++){
              const L=inCh[off+i];
              const R=other[off+i];
              const mid=(L+R)*0.5;
              const side=(L-R)*0.5;
              const target=mode==='karaoke' ? side : mid;
              const v=L*(1-k)+target*k;
              outCh[off+i]=v;
            }
          }
          done+=n;
          setProgress(35+Math.round(done/total*55),'Removing center-panned audio… '+Math.round(done/total*100)+'%');
          await new Promise(r=>setTimeout(r,0));
        }
      }
      setProgress(90,'Encoding WAV…');
      const blob=encodeWAV(outChans,sampleRate);
      const url=URL.createObjectURL(blob);
      dlBtn.style.display='inline-block';
      dlBtn.href=url;
      dlBtn.download='vocal-remover-karaoke.wav';
      dlBtn.disabled=false;
      resAudio.src=url;
      result.style.display='flex';
      setProgress(100,'Done.');
      status.textContent='Ready to download.';
      setBusy(false);
    }catch(err){
      showProgress(false); status.textContent='Processing failed: '+(err&&err.message?err.message:String(err));
      setBusy(false);
    }
  });

  copyBtn.addEventListener('click',()=>{
    const url=new URL(location.origin+'/?tool=audio-vocal-remover-karaoke-maker');
    const text=url.toString();
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy shareable link';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb();
    function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  });

  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('mode')!==null) modeSel.value=sp.get('mode');
    if(sp.get('strength')!==null){ strInp.value=sp.get('strength'); syncControls(); }
  }catch(e){}
}
