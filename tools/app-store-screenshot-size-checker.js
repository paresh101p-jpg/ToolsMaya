export function mount(container) {
  const presets = [
    {group:'Apple App Store (iPhone)', name:'iPhone 6.9" (iPhone 16 Pro Max)', w:1320,h:2868, note:'Portrait required'},
    {group:'Apple App Store (iPhone)', name:'iPhone 6.7"', w:1290,h:2796, note:'Portrait or landscape'},
    {group:'Apple App Store (iPhone)', name:'iPhone 6.5"', w:1242,h:2688, note:'Portrait or landscape'},
    {group:'Apple App Store (iPhone)', name:'iPhone 5.5"', w:1242,h:2208, note:'Legacy'},
    {group:'Apple App Store (iPad)', name:'iPad 13"', w:2064,h:2752, note:'Portrait or landscape'},
    {group:'Apple App Store (iPad)', name:'iPad 12.9"', w:2048,h:2732, note:'Legacy'},
    {group:'Google Play (Phone)', name:'Phone (min 1080px side)', w:1080,h:1920, note:'16:9 or 9:16, 320-3840px'},
    {group:'Google Play (Phone)', name:'Phone 1440×2560', w:1440,h:2560, note:'Common high quality'},
    {group:'Google Play (Tablet)', name:'7-inch tablet', w:1200,h:1920, note:'Optional'},
    {group:'Google Play (Tablet)', name:'10-inch tablet', w:1600,h:2560, note:'Optional'},
    {group:'Google Play (Feature)', name:'Feature Graphic', w:1024,h:500, note:'Required'},
  ];
  container.innerHTML = `
  <div class="tm-ssz" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-ssz *{box-sizing:border-box}.tm-ssz .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px}
      .tm-ssz h2{margin:0 0 6px;font-size:1.35rem}.tm-ssz p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-ssz .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .tm-ssz label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-ssz input,.tm-ssz select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff}
      .tm-ssz .summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px}
      .tm-ssz .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px}
      .tm-ssz .stat .k{font-size:.75rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}
      .tm-ssz .stat .v{font-size:1.2rem;font-weight:800;color:#0f172a}
      .tm-ssz .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e2e8f0;border-radius:12px;margin-top:12px}
      .tm-ssz table{width:100%;border-collapse:collapse;min-width:700px}.tm-ssz th,.tm-ssz td{padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:.88rem}
      .tm-ssz th{background:#f8fafc;font-size:.78rem;color:#334155;text-transform:uppercase}
      .tm-ssz .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-ssz .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}.tm-ssz .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-ssz .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
      @media(max-width:900px){.tm-ssz .grid,.tm-ssz .summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.tm-ssz .grid,.tm-ssz .summary{grid-template-columns:1fr 1fr}.tm-ssz h2{font-size:1.15rem}}
    </style>
    <div class="card">
      <h2>App Store & Play Store Screenshot Size Checker</h2>
      <p class="sub">Find the right screenshot dimensions for Apple App Store and Google Play. Pick a preset or enter custom width/height to get aspect ratio and pixel count.</p>
      <div class="grid">
        <div><label for="ssz-preset">Preset</label><select id="ssz-preset"></select></div>
        <div><label for="ssz-w">Width (px)</label><input id="ssz-w" type="number" min="1" value="1320" /></div>
        <div><label for="ssz-h">Height (px)</label><input id="ssz-h" type="number" min="1" value="2868" /></div>
        <div><label for="ssz-orient">Orientation</label><select id="ssz-orient"><option value="portrait" selected>Portrait</option><option value="landscape">Landscape</option></select></div>
      </div>
      <div class="btn-row"><button class="btn primary" id="ssz-copy" type="button">Copy Size</button></div>
      <div class="summary">
        <div class="stat"><div class="k">Dimensions</div><div class="v" id="ssz-dim">—</div></div>
        <div class="stat"><div class="k">Aspect Ratio</div><div class="v" id="ssz-ratio">—</div></div>
        <div class="stat"><div class="k">Megapixels</div><div class="v" id="ssz-mp">—</div></div>
        <div class="stat"><div class="k">Orientation</div><div class="v" id="ssz-o">—</div></div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Store / Device</th><th>Size (px)</th><th>Ratio</th><th>Note</th></tr></thead><tbody id="ssz-table"></tbody></table></div>
      <div class="note">Always confirm the latest requirements in Apple App Store Connect and Google Play Console before publishing. Store requirements can change.</div>
    </div>
  </div>`;
  const $=(id)=>container.querySelector('#'+id);
  const sel=$('ssz-preset');
  presets.forEach((p,i)=>{ const o=document.createElement('option'); o.value=String(i); o.textContent=`${p.group} — ${p.name} (${p.w}×${p.h})`; sel.appendChild(o); });
  function gcd(a,b){ a=Math.round(Math.abs(a)); b=Math.round(Math.abs(b)); while(b){ [a,b]=[b,a%b]; } return a||1; }
  function renderTable(){
    const tb=$('ssz-table'); tb.textContent='';
    presets.forEach(p=>{
      const tr=document.createElement('tr');
      const g=gcd(p.w,p.h);
      [p.group+' — '+p.name, `${p.w} × ${p.h}`, `${p.w/g}:${p.h/g}`, p.note].forEach((txt,idx)=>{
        const td=document.createElement('td'); td.textContent=txt; if(idx===1) td.style.fontWeight='700'; tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
  }
  function calc(){
    let w=Math.max(1, Number($('ssz-w').value)||1);
    let h=Math.max(1, Number($('ssz-h').value)||1);
    const orient=$('ssz-orient').value;
    if(orient==='landscape' && h>w){ [w,h]=[h,w]; $('ssz-w').value=String(w); $('ssz-h').value=String(h); }
    if(orient==='portrait' && w>h){ [w,h]=[h,w]; $('ssz-w').value=String(w); $('ssz-h').value=String(h); }
    const g=gcd(w,h);
    $('ssz-dim').textContent=`${w} × ${h}`;
    $('ssz-ratio').textContent=`${w/g}:${h/g}`;
    $('ssz-mp').textContent=((w*h)/1000000).toFixed(2)+' MP';
    $('ssz-o').textContent=w===h?'Square':(h>w?'Portrait':'Landscape');
  }
  sel.addEventListener('change',()=>{ const p=presets[Number(sel.value)]; if(!p) return; $('ssz-w').value=String(p.w); $('ssz-h').value=String(p.h); $('ssz-orient').value=p.h>=p.w?'portrait':'landscape'; calc(); });
  ['ssz-w','ssz-h','ssz-orient'].forEach(id=>{ $(id).addEventListener('input',calc); $(id).addEventListener('change',calc); });
  $('ssz-copy').addEventListener('click', async ()=>{ const txt=`Screenshot size: ${$('ssz-dim').textContent} (${ $('ssz-ratio').textContent }, ${$('ssz-o').textContent})`; try{ await navigator.clipboard.writeText(txt); const b=$('ssz-copy'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{} });
  renderTable(); calc();
}
