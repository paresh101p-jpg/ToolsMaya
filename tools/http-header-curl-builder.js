export function mount(container) {
  let headers=[{k:'Content-Type',v:'application/json'},{k:'Authorization',v:'Bearer YOUR_TOKEN'}];
  container.innerHTML=`
  <div class="tm-hcb" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-hcb *{box-sizing:border-box}.tm-hcb .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px}
      .tm-hcb h2{margin:0 0 6px;font-size:1.35rem}.tm-hcb p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-hcb .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .tm-hcb label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-hcb input,.tm-hcb select,.tm-hcb textarea{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff}
      .tm-hcb textarea{min-height:120px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:.85rem}
      .tm-hcb .table-wrap{overflow-x:auto;border:1px solid #e2e8f0;border-radius:12px}.tm-hcb table{width:100%;border-collapse:collapse;min-width:560px}
      .tm-hcb th,.tm-hcb td{padding:8px;border-bottom:1px solid #e2e8f0;text-align:left}.tm-hcb th{background:#f8fafc;font-size:.78rem;color:#334155;text-transform:uppercase}
      .tm-hcb .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-hcb .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}.tm-hcb .btn.danger{color:#b91c1c;border-color:#fecaca}
      .tm-hcb .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-hcb pre{white-space:pre-wrap;word-break:break-word;background:#0f172a;color:#e2e8f0;padding:14px;border-radius:12px;font-size:.84rem;line-height:1.6;overflow:auto}
      @media(max-width:900px){.tm-hcb .grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.tm-hcb .grid{grid-template-columns:1fr}.tm-hcb h2{font-size:1.15rem}}
    </style>
    <div class="card">
      <h2>HTTP Header & cURL Builder</h2>
      <p class="sub">Build HTTP request headers and get a ready-to-copy cURL command. Everything stays in your browser — no requests are sent.</p>
      <div class="grid">
        <div><label for="hcb-method">Method</label><select id="hcb-method"><option>GET</option><option selected>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option></select></div>
        <div style="grid-column:span 3"><label for="hcb-url">Request URL</label><input id="hcb-url" type="text" value="https://api.example.com/v1/users" /></div>
      </div>
      <div style="margin-top:12px;"><label>Headers</label>
        <div class="table-wrap"><table><thead><tr><th>Header</th><th>Value</th><th>Action</th></tr></thead><tbody id="hcb-body"></tbody></table></div>
      </div>
      <div class="btn-row"><button class="btn" id="hcb-add" type="button">+ Add Header</button><button class="btn primary" id="hcb-copy" type="button">Copy cURL</button><button class="btn" id="hcb-copy-json" type="button">Copy Headers JSON</button></div>
      <div style="margin-top:12px;"><label for="hcb-data">JSON Body (optional)</label><textarea id="hcb-data">{&#10;  "name": "Maya",&#10;  "role": "admin"&#10;}</textarea></div>
    </div>
    <div class="card"><div style="font-weight:700;margin-bottom:8px;">Generated cURL</div><pre id="hcb-out"></pre></div>
  </div>`;
  const $=(id)=>container.querySelector('#'+id);
  const body=$('hcb-body'); const out=$('hcb-out');
  function escShell(s){ return String(s).replace(/'/g, "'\\''"); }
  function renderHeaders(){
    body.textContent='';
    headers.forEach((h,i)=>{
      const tr=document.createElement('tr');
      const tdK=document.createElement('td'); const ik=document.createElement('input'); ik.value=h.k; ik.placeholder='Header name'; ik.addEventListener('input',e=>{headers[i].k=e.target.value; renderOut();}); tdK.appendChild(ik);
      const tdV=document.createElement('td'); const iv=document.createElement('input'); iv.value=h.v; iv.placeholder='Header value'; iv.addEventListener('input',e=>{headers[i].v=e.target.value; renderOut();}); tdV.appendChild(iv);
      const tdA=document.createElement('td'); const del=document.createElement('button'); del.className='btn danger'; del.type='button'; del.textContent='✕'; del.addEventListener('click',()=>{ headers.splice(i,1); if(headers.length===0) headers.push({k:'',v:''}); renderHeaders(); renderOut(); }); tdA.appendChild(del);
      tr.appendChild(tdK); tr.appendChild(tdV); tr.appendChild(tdA); body.appendChild(tr);
    });
  }
  function renderOut(){
    const method=$('hcb-method').value;
    const url=$('hcb-url').value.trim() || 'https://api.example.com';
    const data=$('hcb-data').value.trim();
    const parts=[`curl -X ${method} '${escShell(url)}'`];
    headers.forEach(h=>{ const k=(h.k||'').trim(); const v=(h.v||'').trim(); if(k) parts.push(`  -H '${escShell(k)}: ${escShell(v)}'`); });
    if(data && ['POST','PUT','PATCH','DELETE'].includes(method)) parts.push(`  -d '${escShell(data)}'`);
    out.textContent = parts.join(' \\\n');
  }
  $('hcb-add').addEventListener('click',()=>{ headers.push({k:'',v:''}); renderHeaders(); renderOut(); });
  ['hcb-method','hcb-url','hcb-data'].forEach(id=>{ $(id).addEventListener('input',renderOut); $(id).addEventListener('change',renderOut); });
  $('hcb-copy').addEventListener('click', async ()=>{ try{ await navigator.clipboard.writeText(out.textContent); const b=$('hcb-copy'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{} });
  $('hcb-copy-json').addEventListener('click', async ()=>{ const obj={}; headers.forEach(h=>{ if((h.k||'').trim()) obj[h.k.trim()]=h.v; }); try{ await navigator.clipboard.writeText(JSON.stringify(obj,null,2)); const b=$('hcb-copy-json'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{} });
  renderHeaders(); renderOut();
}
