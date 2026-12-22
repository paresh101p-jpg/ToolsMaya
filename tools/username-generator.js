export function mount(container) {
  const adjectives = ['swift','bright','calm','bold','lucky','cosmic','neon','quiet','wild','clever','sunny','midnight','pixel','urban','nova','rapid','chill','epic','tiny','royal'];
  const nouns = ['tiger','falcon','coder','artist','voyager','echo','orbit','spark','panda','wolf','ninja','maker','dreamer','cloud','river','storm','phoenix','byte','atlas','comet'];
  const gamer = ['frag','loot','quest','raid','boss','sniper','clutch','combo','arena','pixel','noob','pro','gg','crit','drift'];
  const aesthetic = ['luna','bloom','haze','mochi','petal','dusk','aurora','velvet','honey','misty','pearl','sage'];
  container.innerHTML = `
  <div class="tm-ug" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-ug *{box-sizing:border-box}.tm-ug .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px}
      .tm-ug h2{margin:0 0 6px;font-size:1.35rem}.tm-ug p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-ug .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .tm-ug label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-ug input,.tm-ug select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.95rem;background:#fff}
      .tm-ug .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-ug .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}.tm-ug .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-ug .results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
      .tm-ug .item{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc}
      .tm-ug .name{font-weight:700;color:#0f172a;word-break:break-word}.tm-ug .copy{border:none;background:#e2e8f0;color:#0f172a;padding:6px 10px;border-radius:8px;cursor:pointer;font-weight:600;font-size:.78rem}
      .tm-ug .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
      @media(max-width:900px){.tm-ug .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-ug .results{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.tm-ug .grid{grid-template-columns:1fr}.tm-ug .results{grid-template-columns:1fr}.tm-ug h2{font-size:1.15rem}}
    </style>
    <div class="card">
      <h2>Username Generator</h2>
      <p class="sub">Generate unique username ideas for social media, gaming, or professional profiles. Pick a style, add a keyword, and copy your favorite.</p>
      <div class="grid">
        <div><label for="ug-keyword">Keyword (optional)</label><input id="ug-keyword" type="text" placeholder="e.g. maya, design, play" /></div>
        <div><label for="ug-style">Style</label><select id="ug-style"><option value="cool" selected>Cool</option><option value="aesthetic">Aesthetic</option><option value="pro">Professional</option><option value="gamer">Gamer</option></select></div>
        <div><label for="ug-len">Max Length</label><input id="ug-len" type="number" min="6" max="24" value="16" /></div>
        <div><label for="ug-count">How many</label><select id="ug-count"><option>12</option><option selected>18</option><option>24</option></select></div>
      </div>
      <div class="btn-row">
        <button class="btn primary" id="ug-gen" type="button">Generate Usernames</button>
        <button class="btn" id="ug-copy-all" type="button">Copy All</button>
      </div>
      <div class="results" id="ug-results"></div>
      <div class="note">Tip: Add a number or underscore only if your favorite name is taken on the platform. This tool creates ideas locally in your browser.</div>
    </div>
  </div>`;
  const $ = (id) => container.querySelector('#'+id);
  const results = $('ug-results');
  function rand(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
  function clean(s){ return (s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12); }
  function cap(s){ return s ? s.charAt(0).toUpperCase()+s.slice(1) : s; }
  function makeOne(keyword, style){
    const k = clean(keyword);
    const n = Math.floor(Math.random()*99);
    let base = '';
    if(style==='gamer'){
      const a = rand(adjectives); const g = rand(gamer); const b = rand(nouns);
      const patterns = [a+g, g+b, k? k+g : a+b, b+g+n, k? k+'_'+g : a+'_'+b];
      base = rand(patterns);
    } else if(style==='aesthetic'){
      const a = rand(aesthetic); const b = rand(['skies','studio','notes','diary','club','life','vibes','co']);
      const patterns = [a+b, k? k+'.'+a : a+'.'+rand(aesthetic), a+'_'+rand(aesthetic), k? a+k : rand(aesthetic)+n];
      base = rand(patterns);
    } else if(style==='pro'){
      const a = rand(['hello','meet','try','ask','the','its']); const b = rand(['build','design','dev','work','studio','labs','hq']);
      const patterns = [k? k+b : rand(nouns)+b, k? k+'.'+rand(['pro','hq','io','co']) : rand(adjectives)+'studio', k? k+cap(rand(nouns)) : cap(rand(nouns))+cap(rand(['studio','labs','works']))];
      base = rand(patterns);
    } else {
      const a = rand(adjectives); const b = rand(nouns);
      const patterns = [a+b, k? k+b : b+a, k? a+k : a+'_'+b, k? k+n : b+n, cap(a)+cap(b)];
      base = rand(patterns);
    }
    base = base.replace(/[^a-zA-Z0-9._]/g,'');
    const max = Math.max(6, Math.min(24, Number($('ug-len').value)||16));
    if(base.length > max) base = base.slice(0,max);
    if(base.length < 4) base = base + rand(nouns);
    return base;
  }
  function generate(){
    const keyword = $('ug-keyword').value;
    const style = $('ug-style').value;
    const count = Math.max(6, Math.min(30, Number($('ug-count').value)||18));
    const set = new Set();
    let tries=0;
    while(set.size < count && tries < 500){ set.add(makeOne(keyword, style)); tries++; }
    results.textContent='';
    [...set].forEach(name=>{
      const item=document.createElement('div'); item.className='item';
      const span=document.createElement('div'); span.className='name'; span.textContent=name;
      const btn=document.createElement('button'); btn.type='button'; btn.className='copy'; btn.textContent='Copy';
      btn.addEventListener('click', async ()=>{ try{ await navigator.clipboard.writeText(name); btn.textContent='Copied!'; setTimeout(()=>btn.textContent='Copy',900);}catch{} });
      item.appendChild(span); item.appendChild(btn); results.appendChild(item);
    });
  }
  $('ug-gen').addEventListener('click', generate);
  $('ug-copy-all').addEventListener('click', async ()=>{
    const names=[...results.querySelectorAll('.name')].map(n=>n.textContent).filter(Boolean);
    if(!names.length) return;
    try{ await navigator.clipboard.writeText(names.join('\n')); const b=$('ug-copy-all'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1000);}catch{}
  });
  generate();
}
