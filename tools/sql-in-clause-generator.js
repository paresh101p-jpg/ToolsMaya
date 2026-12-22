export function mount(container){
  container.innerHTML=`
  <div class="tm-sqlin" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-sqlin *{box-sizing:border-box}.tm-sqlin .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px}
      .tm-sqlin h2{margin:0 0 6px;font-size:1.35rem}.tm-sqlin p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-sqlin .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .tm-sqlin label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-sqlin textarea,.tm-sqlin select,.tm-sqlin input{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff}
      .tm-sqlin textarea{min-height:180px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:.85rem}
      .tm-sqlin .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-sqlin .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}.tm-sqlin .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-sqlin .opts{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px;font-size:.88rem;color:#334155}
      .tm-sqlin .opts label{display:inline-flex;align-items:center;gap:6px;font-weight:500;margin:0}
      @media(max-width:800px){.tm-sqlin .grid{grid-template-columns:1fr}}
    </style>
    <div class="card">
      <h2>SQL IN Clause & Values List Generator</h2>
      <p class="sub">Paste a list of values and instantly get a clean SQL IN clause. Deduplicate, quote strings, or keep numbers — all in your browser.</p>
      <div class="grid">
        <div><label for="sqin-in">Input values (one per line or comma-separated)</label><textarea id="sqin-in">apple
banana
orange
apple</textarea></div>
        <div><label for="sqin-out">SQL Output</label><textarea id="sqin-out" readonly></textarea></div>
      </div>
      <div class="grid" style="margin-top:12px;">
        <div><label for="sqin-col">Column name (optional)</label><input id="sqin-col" type="text" value="product_name" /></div>
        <div><label for="sqin-mode">Value type</label><select id="sqin-mode"><option value="string" selected>Strings (quote values)</option><option value="number">Numbers (no quotes)</option></select></div>
      </div>
      <div class="opts">
        <label><input type="checkbox" id="sqin-dedupe" checked /> Remove duplicates</label>
        <label><input type="checkbox" id="sqin-trim" checked /> Trim spaces</label>
        <label><input type="checkbox" id="sqin-skip-empty" checked /> Skip empty lines</label>
        <label><input type="checkbox" id="sqin-notin" /> Use NOT IN</label>
      </div>
      <div class="btn-row">
        <button class="btn primary" id="sqin-copy" type="button">Copy SQL</button>
        <button class="btn" id="sqin-copy-values" type="button">Copy Values Only</button>
        <button class="btn" id="sqin-clear" type="button">Clear</button>
      </div>
    </div>
  </div>`;
  const $=(id)=>container.querySelector('#'+id);
  function parseValues(){
    let raw=$('sqin-in').value || '';
    let parts = raw.split(/\n|,/);
    if($('sqin-trim').checked) parts = parts.map(s=>s.trim());
    if($('sqin-skip-empty').checked) parts = parts.filter(s=>s.length>0);
    if($('sqin-dedupe').checked) parts = [...new Set(parts)];
    return parts;
  }
  function escSql(s){ return String(s).replace(/'/g,"''"); }
  function render(){
    const vals=parseValues();
    const mode=$('sqin-mode').value;
    const col=($('sqin-col').value||'').trim();
    const op=$('sqin-notin').checked ? 'NOT IN' : 'IN';
    const formatted = vals.map(v=>{
      if(mode==='number'){ const n=Number(v); return Number.isFinite(n) && v.trim()!=='' ? String(n) : 'NULL'; }
      return `'${escSql(v)}'`;
    });
    const list = '(' + formatted.join(', ') + ')';
    $('sqin-out').value = col ? `${col} ${op} ${list};` : `${op} ${list}`;
  }
  ['sqin-in','sqin-col','sqin-mode','sqin-dedupe','sqin-trim','sqin-skip-empty','sqin-notin'].forEach(id=>{
    $(id).addEventListener('input',render); $(id).addEventListener('change',render);
  });
  $('sqin-copy').addEventListener('click', async ()=>{ try{ await navigator.clipboard.writeText($('sqin-out').value); const b=$('sqin-copy'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{} });
  $('sqin-copy-values').addEventListener('click', async ()=>{ try{ await navigator.clipboard.writeText(parseValues().join('\n')); const b=$('sqin-copy-values'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{} });
  $('sqin-clear').addEventListener('click', ()=>{ $('sqin-in').value=''; render(); });
  render();
}
