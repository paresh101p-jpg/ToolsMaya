export function mount(container) {
  container.innerHTML = `
  <div class="tm-dl" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-dl *{box-sizing:border-box}.tm-dl .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px}
      .tm-dl h2{margin:0 0 6px;font-size:1.35rem}.tm-dl p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-dl .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .tm-dl label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-dl input,.tm-dl select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff}
      .tm-dl .summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}
      .tm-dl .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px}
      .tm-dl .stat .k{font-size:.75rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}
      .tm-dl .stat .v{font-size:1.25rem;font-weight:800;color:#0f172a}
      .tm-dl .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-dl .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}.tm-dl .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-dl .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
      .tm-dl table{width:100%;border-collapse:collapse;margin-top:12px}.tm-dl th,.tm-dl td{padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:.9rem}
      .tm-dl th{background:#f8fafc;font-size:.78rem;color:#334155;text-transform:uppercase}
      .tm-dl .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e2e8f0;border-radius:12px}
      @media(max-width:900px){.tm-dl .grid,.tm-dl .summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.tm-dl .grid,.tm-dl .summary{grid-template-columns:1fr 1fr}.tm-dl h2{font-size:1.15rem}}
    </style>
    <div class="card">
      <h2>Download Time & Data Transfer Calculator</h2>
      <p class="sub">Estimate how long a file will take to download or upload based on file size and your internet speed. Supports bits/bytes units and common speed presets.</p>
      <div class="grid">
        <div><label for="dl-size">File Size</label><input id="dl-size" type="number" min="0" step="0.01" value="5" /></div>
        <div><label for="dl-size-unit">Size Unit</label><select id="dl-size-unit"><option value="MB">MB</option><option value="GB" selected>GB</option><option value="TB">TB</option><option value="KB">KB</option></select></div>
        <div><label for="dl-speed">Internet Speed</label><input id="dl-speed" type="number" min="0" step="0.1" value="100" /></div>
        <div><label for="dl-speed-unit">Speed Unit</label><select id="dl-speed-unit"><option value="Mbps" selected>Mbps (megabits/s)</option><option value="MBps">MB/s (megabytes/s)</option><option value="Kbps">Kbps</option><option value="Gbps">Gbps</option></select></div>
      </div>
      <div class="btn-row">
        <button class="btn" id="dl-preset-10" type="button">10 Mbps</button>
        <button class="btn" id="dl-preset-100" type="button">100 Mbps</button>
        <button class="btn" id="dl-preset-1000" type="button">1 Gbps</button>
        <button class="btn primary" id="dl-copy" type="button">Copy Result</button>
      </div>
    </div>
    <div class="card">
      <div style="font-weight:700;color:#0f172a;margin-bottom:10px;">Estimated Transfer Time</div>
      <div class="summary">
        <div class="stat"><div class="k">Time Needed</div><div class="v" id="dl-time">—</div></div>
        <div class="stat"><div class="k">Seconds</div><div class="v" id="dl-seconds">—</div></div>
        <div class="stat"><div class="k">Effective Speed</div><div class="v" id="dl-eff">—</div></div>
        <div class="stat"><div class="k">File Size (MB)</div><div class="v" id="dl-mb">—</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Speed</th><th>Estimated Time (for this file)</th></tr></thead>
          <tbody id="dl-compare"></tbody>
        </table>
      </div>
      <div class="note">Real-world speeds are often lower due to network overhead, Wi-Fi, server limits, and congestion. This calculator uses a direct math estimate (8 bits = 1 byte).</div>
    </div>
  </div>`;
  const $ = (id) => container.querySelector('#'+id);
  function sizeToMB(v, unit){ const n=Math.max(0,Number(v)||0); if(unit==='KB') return n/1024; if(unit==='MB') return n; if(unit==='GB') return n*1024; if(unit==='TB') return n*1024*1024; return n; }
  function speedToMbps(v, unit){ const n=Math.max(0,Number(v)||0); if(unit==='Kbps') return n/1000; if(unit==='Mbps') return n; if(unit==='Gbps') return n*1000; if(unit==='MBps') return n*8; return n; }
  function fmtTime(seconds){
    if(!isFinite(seconds) || seconds < 0) return '—';
    if(seconds === 0) return '0 sec';
    const s = Math.round(seconds);
    const d = Math.floor(s/86400); const h = Math.floor((s%86400)/3600); const m = Math.floor((s%3600)/60); const sec=s%60;
    const parts=[];
    if(d) parts.push(d+' day'+(d>1?'s':''));
    if(h) parts.push(h+' hr'+(h>1?'s':''));
    if(m) parts.push(m+' min');
    if(sec || parts.length===0) parts.push(sec+' sec');
    return parts.slice(0,3).join(' ');
  }
  function calc(){
    const mb = sizeToMB($('dl-size').value, $('dl-size-unit').value);
    const mbps = speedToMbps($('dl-speed').value, $('dl-speed-unit').value);
    const seconds = mbps>0 ? (mb*8)/mbps : Infinity;
    return {mb, mbps, seconds};
  }
  function render(){
    const c=calc();
    $('dl-time').textContent = c.mbps>0 ? fmtTime(c.seconds) : '—';
    $('dl-seconds').textContent = c.mbps>0 && isFinite(c.seconds) ? c.seconds.toLocaleString('en-US',{maximumFractionDigits:2}) : '—';
    $('dl-eff').textContent = c.mbps>0 ? (c.mbps>=1000 ? (c.mbps/1000).toFixed(2)+' Gbps' : c.mbps.toFixed(2)+' Mbps') : '—';
    $('dl-mb').textContent = c.mb.toLocaleString('en-US',{maximumFractionDigits:2});
    const compareSpeeds = [{label:'10 Mbps (basic broadband)', mbps:10},{label:'50 Mbps', mbps:50},{label:'100 Mbps (fast broadband)', mbps:100},{label:'500 Mbps', mbps:500},{label:'1 Gbps (fiber)', mbps:1000}];
    const tbody=$('dl-compare'); tbody.textContent='';
    compareSpeeds.forEach(s=>{
      const tr=document.createElement('tr');
      const td1=document.createElement('td'); td1.textContent=s.label;
      const td2=document.createElement('td'); td2.textContent=c.mb>0?fmtTime((c.mb*8)/s.mbps):'—'; td2.style.fontWeight='600';
      tr.appendChild(td1); tr.appendChild(td2); tbody.appendChild(tr);
    });
  }
  ['dl-size','dl-size-unit','dl-speed','dl-speed-unit'].forEach(id=>{ $(id).addEventListener('input',render); $(id).addEventListener('change',render); });
  $('dl-preset-10').addEventListener('click',()=>{ $('dl-speed').value='10'; $('dl-speed-unit').value='Mbps'; render(); });
  $('dl-preset-100').addEventListener('click',()=>{ $('dl-speed').value='100'; $('dl-speed-unit').value='Mbps'; render(); });
  $('dl-preset-1000').addEventListener('click',()=>{ $('dl-speed').value='1'; $('dl-speed-unit').value='Gbps'; render(); });
  $('dl-copy').addEventListener('click', async ()=>{
    const c=calc(); const text=`Download Time Estimate\nFile size: ${c.mb.toLocaleString('en-US',{maximumFractionDigits:2})} MB\nSpeed: ${$('dl-speed').value} ${$('dl-speed-unit').value}\nEstimated time: ${c.mbps>0?fmtTime(c.seconds):'—'}`;
    try{ await navigator.clipboard.writeText(text); const b=$('dl-copy'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{}
  });
  render();
}
