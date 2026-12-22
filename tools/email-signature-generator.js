export function mount(container) {
  container.innerHTML = `
  <div class="tm-esig" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;">
    <style>
      .tm-esig *{box-sizing:border-box}
      .tm-esig .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .tm-esig h2{margin:0 0 6px;font-size:1.35rem}.tm-esig p.sub{margin:0 0 14px;color:#475569;font-size:.95rem;line-height:1.5}
      .tm-esig .layout{display:grid;grid-template-columns:1fr 1fr;gap:16px}
      .tm-esig .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .tm-esig label{display:block;font-size:.82rem;font-weight:600;color:#334155;margin-bottom:4px}
      .tm-esig input,.tm-esig select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:.92rem;background:#fff;color:#0f172a}
      .tm-esig input:focus,.tm-esig select:focus{outline:2px solid #bfdbfe;border-color:#60a5fa}
      .tm-esig .full{grid-column:1/-1}
      .tm-esig .btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:600;font-size:.9rem;cursor:pointer}
      .tm-esig .btn:hover{background:#f8fafc}.tm-esig .btn.primary{background:#2563eb;color:#fff;border-color:#2563eb}
      .tm-esig .btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .tm-esig .preview-wrap{border:1px solid #e2e8f0;border-radius:12px;padding:18px;background:#f8fafc;min-height:180px}
      .tm-esig .preview-label{font-size:.78rem;color:#64748b;text-transform:uppercase;letter-spacing:.04em;margin-bottom:10px;font-weight:700}
      .tm-esig .progress-wrap{margin-top:10px;display:none}.tm-esig .progress-bar{width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden}
      .tm-esig .progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#2563eb,#60a5fa);transition:width .15s}
      .tm-esig .progress-text{font-size:.8rem;color:#334155;margin-top:4px;font-weight:600}
      .tm-esig .note{margin-top:10px;color:#64748b;font-size:.82rem;line-height:1.5}
      @media(max-width:900px){.tm-esig .layout{grid-template-columns:1fr}}
      @media(max-width:560px){.tm-esig .grid{grid-template-columns:1fr}.tm-esig h2{font-size:1.15rem}}
    </style>
    <div class="card">
      <h2>Email Signature Generator</h2>
      <p class="sub">Create a clean, professional email signature with your contact details and links. Preview it live, then copy the HTML into Gmail, Outlook, or Apple Mail.</p>
      <div class="layout">
        <div>
          <div class="grid">
            <div><label for="es-name">Full Name</label><input id="es-name" type="text" value="Alex Morgan" /></div>
            <div><label for="es-title">Job Title</label><input id="es-title" type="text" value="Product Manager" /></div>
            <div><label for="es-company">Company</label><input id="es-company" type="text" value="Acme Inc." /></div>
            <div><label for="es-email">Email</label><input id="es-email" type="email" value="alex@acme.com" /></div>
            <div><label for="es-phone">Phone</label><input id="es-phone" type="text" value="+1 (555) 123-4567" /></div>
            <div><label for="es-website">Website</label><input id="es-website" type="text" value="https://acme.com" /></div>
            <div><label for="es-address">Address / Location</label><input id="es-address" type="text" value="San Francisco, CA" /></div>
            <div><label for="es-photo">Photo URL (optional)</label><input id="es-photo" type="url" value="" placeholder="https://..." /></div>
            <div><label for="es-linkedin">LinkedIn URL</label><input id="es-linkedin" type="url" value="" placeholder="https://linkedin.com/in/..." /></div>
            <div><label for="es-x">X (Twitter) URL</label><input id="es-x" type="url" value="" placeholder="https://x.com/..." /></div>
            <div><label for="es-color">Accent Color</label><input id="es-color" type="color" value="#2563eb" style="height:44px;padding:4px;" /></div>
            <div><label for="es-font">Font</label>
              <select id="es-font">
                <option value="Arial, Helvetica, sans-serif" selected>Arial</option>
                <option value="Georgia, 'Times New Roman', serif">Georgia</option>
                <option value="Verdana, Geneva, sans-serif">Verdana</option>
                <option value="'Trebuchet MS', Helvetica, sans-serif">Trebuchet MS</option>
                <option value="'Times New Roman', Times, serif">Times New Roman</option>
              </select>
            </div>
          </div>
        </div>
        <div>
          <div class="preview-label">Live Preview</div>
          <div class="preview-wrap"><div id="es-preview"></div></div>
          <div class="btn-row">
            <button class="btn primary" id="es-copy-html" type="button">Copy HTML</button>
            <button class="btn" id="es-copy-rich" type="button">Copy Signature</button>
            <button class="btn" id="es-download" type="button">Download HTML</button>
            <button class="btn" id="es-reset" type="button">Reset</button>
          </div>
          <div class="progress-wrap" id="es-progress-wrap"><div class="progress-bar"><div class="progress-fill" id="es-progress-fill"></div></div><div class="progress-text" id="es-progress-text">0%</div></div>
          <div class="note">Tip: In Gmail, go to Settings → See all settings → Signature, then paste. For best results use "Copy Signature" (rich) or "Copy HTML".</div>
        </div>
      </div>
    </div>
  </div>`;
  const $ = (id) => container.querySelector('#' + id);
  const preview = $('es-preview');
  const progressWrap=$('es-progress-wrap'), progressFill=$('es-progress-fill'), progressText=$('es-progress-text');
  function showProgress(p,l){ progressWrap.style.display='block'; progressFill.style.width=Math.max(0,Math.min(100,p))+'%'; progressText.textContent=l||(Math.round(p)+'%'); }
  function hideProgress(){ progressWrap.style.display='none'; progressFill.style.width='0%'; progressText.textContent='0%'; }
  function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function val(id){ return ($(id).value || '').trim(); }
  function safeUrl(u){ const s=(u||'').trim(); if(!s) return ''; if(/^https?:\/\//i.test(s)) return s; if(/^mailto:/i.test(s)) return s; if(/^tel:/i.test(s)) return s; if(s.includes('@') && !s.includes(' ')) return 'mailto:'+s; if(/^[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) return 'https://'+s; return ''; }

  function getData(){
    return {
      name: val('es-name'), title: val('es-title'), company: val('es-company'),
      email: val('es-email'), phone: val('es-phone'), website: val('es-website'),
      address: val('es-address'), photo: val('es-photo'), linkedin: val('es-linkedin'),
      x: val('es-x'), color: val('es-color') || '#2563eb', font: $('es-font').value
    };
  }

  function buildHtml(d){
    const photo = safeUrl(d.photo);
    const website = safeUrl(d.website);
    const linkedin = safeUrl(d.linkedin);
    const x = safeUrl(d.x);
    const emailHref = d.email ? 'mailto:' + esc(d.email) : '';
    const telHref = d.phone ? 'tel:' + esc(d.phone.replace(/[^\d+]/g,'')) : '';
    const websiteLabel = d.website ? esc(d.website.replace(/^https?:\/\//i,'')) : '';
    const photoHtml = photo ? `<td style="vertical-align:top;padding-right:14px;"><img src="${esc(photo)}" width="72" height="72" alt="${esc(d.name||'Photo')}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;display:block;border:2px solid ${esc(d.color)};"></td>` : '';
    const nameHtml = d.name ? `<div style="font-size:18px;font-weight:700;color:#0f172a;line-height:1.2;">${esc(d.name)}</div>` : '';
    const titleLine = [d.title, d.company].filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ');
    const titleHtml = titleLine ? `<div style="font-size:13px;color:#475569;margin-top:4px;">${titleLine}</div>` : '';
    const contactParts = [];
    if (d.email) contactParts.push(`<a href="${emailHref}" style="color:${esc(d.color)};text-decoration:none;">${esc(d.email)}</a>`);
    if (d.phone) contactParts.push(`<a href="${telHref}" style="color:#334155;text-decoration:none;">${esc(d.phone)}</a>`);
    if (website) contactParts.push(`<a href="${esc(website)}" style="color:${esc(d.color)};text-decoration:none;">${websiteLabel}</a>`);
    if (d.address) contactParts.push(`<span style="color:#334155;">${esc(d.address)}</span>`);
    const contactHtml = contactParts.length ? `<div style="font-size:12px;line-height:1.8;margin-top:8px;">${contactParts.join('<span style="color:#94a3b8;">&nbsp;|&nbsp;</span>')}</div>` : '';
    const socialParts = [];
    if (linkedin) socialParts.push(`<a href="${esc(linkedin)}" style="color:${esc(d.color)};text-decoration:none;font-weight:600;">LinkedIn</a>`);
    if (x) socialParts.push(`<a href="${esc(x)}" style="color:${esc(d.color)};text-decoration:none;font-weight:600;">X</a>`);
    const socialHtml = socialParts.length ? `<div style="font-size:12px;margin-top:8px;">${socialParts.join('<span style="color:#94a3b8;">&nbsp;•&nbsp;</span>')}</div>` : '';
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:${esc(d.font)};color:#0f172a;max-width:520px;">
  <tr>
    ${photoHtml}
    <td style="vertical-align:top;border-left:3px solid ${esc(d.color)};padding-left:14px;">
      ${nameHtml}
      ${titleHtml}
      ${contactHtml}
      ${socialHtml}
    </td>
  </tr>
</table>`;
  }

  function render(){
    const d=getData();
    // Render preview safely using DOM
    preview.textContent='';
    const table=document.createElement('table');
    table.cellPadding='0'; table.cellSpacing='0'; table.style.fontFamily=d.font; table.style.maxWidth='520px'; table.style.color='#0f172a';
    const tr=document.createElement('tr');
    const photo=safeUrl(d.photo);
    if(photo){
      const tdPhoto=document.createElement('td');
      tdPhoto.style.verticalAlign='top'; tdPhoto.style.paddingRight='14px';
      const img=document.createElement('img'); img.src=photo; img.width=72; img.height=72; img.alt=d.name||'Photo';
      img.style.width='72px'; img.style.height='72px'; img.style.borderRadius='50%'; img.style.objectFit='cover'; img.style.display='block'; img.style.border=`2px solid ${d.color}`;
      img.onerror=()=>{ img.style.display='none'; };
      tdPhoto.appendChild(img); tr.appendChild(tdPhoto);
    }
    const td=document.createElement('td');
    td.style.verticalAlign='top'; td.style.borderLeft=`3px solid ${d.color}`; td.style.paddingLeft='14px';
    if(d.name){ const name=document.createElement('div'); name.style.fontSize='18px'; name.style.fontWeight='700'; name.style.color='#0f172a'; name.style.lineHeight='1.2'; name.textContent=d.name; td.appendChild(name); }
    const titleLine=[d.title,d.company].filter(Boolean).join(' | ');
    if(titleLine){ const t=document.createElement('div'); t.style.fontSize='13px'; t.style.color='#475569'; t.style.marginTop='4px'; t.textContent=titleLine; td.appendChild(t); }
    const contact=document.createElement('div'); contact.style.fontSize='12px'; contact.style.lineHeight='1.8'; contact.style.marginTop='8px';
    const parts=[];
    function addLink(text, href, color){ const a=document.createElement('a'); a.href=href; a.textContent=text; a.style.color=color; a.style.textDecoration='none'; parts.push(a); }
    function addSpan(text){ const s=document.createElement('span'); s.textContent=text; s.style.color='#334155'; parts.push(s); }
    if(d.email){ addLink(d.email, 'mailto:'+d.email, d.color); }
    if(d.phone){ addLink(d.phone, 'tel:'+d.phone.replace(/[^\d+]/g,''), '#334155'); }
    const website=safeUrl(d.website);
    if(website){ addLink(d.website.replace(/^https?:\/\//i,''), website, d.color); }
    if(d.address){ addSpan(d.address); }
    parts.forEach((p,i)=>{ if(i>0){ const sep=document.createElement('span'); sep.textContent=' | '; sep.style.color='#94a3b8'; contact.appendChild(sep); } contact.appendChild(p); });
    if(parts.length) td.appendChild(contact);
    const social=document.createElement('div'); social.style.fontSize='12px'; social.style.marginTop='8px';
    const sParts=[];
    const linkedin=safeUrl(d.linkedin); const x=safeUrl(d.x);
    if(linkedin){ const a=document.createElement('a'); a.href=linkedin; a.textContent='LinkedIn'; a.style.color=d.color; a.style.textDecoration='none'; a.style.fontWeight='600'; sParts.push(a); }
    if(x){ const a=document.createElement('a'); a.href=x; a.textContent='X'; a.style.color=d.color; a.style.textDecoration='none'; a.style.fontWeight='600'; sParts.push(a); }
    sParts.forEach((p,i)=>{ if(i>0){ const sep=document.createElement('span'); sep.textContent=' • '; sep.style.color='#94a3b8'; social.appendChild(sep); } social.appendChild(p); });
    if(sParts.length) td.appendChild(social);
    tr.appendChild(td); table.appendChild(tr); preview.appendChild(table);
  }

  container.addEventListener('input', (e)=>{ if(e.target && (e.target.tagName==='INPUT'||e.target.tagName==='SELECT')) render(); });
  container.addEventListener('change', (e)=>{ if(e.target && (e.target.tagName==='INPUT'||e.target.tagName==='SELECT')) render(); });

  $('es-copy-html').addEventListener('click', async ()=>{
    const html = buildHtml(getData());
    try{ await navigator.clipboard.writeText(html); const b=$('es-copy-html'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1200); }catch{
      const ta=document.createElement('textarea'); ta.value=html; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');}catch{} document.body.removeChild(ta);
    }
  });

  $('es-copy-rich').addEventListener('click', async ()=>{
    const html = buildHtml(getData());
    try{
      const blobHtml = new Blob([html], {type:'text/html'});
      const blobText = new Blob([preview.innerText || ''], {type:'text/plain'});
      await navigator.clipboard.write([new ClipboardItem({'text/html': blobHtml, 'text/plain': blobText})]);
      const b=$('es-copy-rich'); const o=b.textContent; b.textContent='Copied!'; setTimeout(()=>b.textContent=o,1200);
    }catch{
      // fallback
      const ta=document.createElement('textarea'); ta.value=html; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');}catch{} document.body.removeChild(ta);
    }
  });

  $('es-download').addEventListener('click', async ()=>{
    showProgress(20,'Preparing HTML... 20%'); await new Promise(r=>setTimeout(r,40));
    const html='<!doctype html><html><head><meta charset="utf-8"><title>Email Signature</title></head><body style="margin:24px;">'+buildHtml(getData())+'</body></html>';
    showProgress(90,'Generating file... 90%');
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='email-signature.html'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
    showProgress(100,'Done! 100%'); setTimeout(hideProgress,1200);
  });

  $('es-reset').addEventListener('click', ()=>{
    $('es-name').value='Alex Morgan'; $('es-title').value='Product Manager'; $('es-company').value='Acme Inc.';
    $('es-email').value='alex@acme.com'; $('es-phone').value='+1 (555) 123-4567'; $('es-website').value='https://acme.com';
    $('es-address').value='San Francisco, CA'; $('es-photo').value=''; $('es-linkedin').value=''; $('es-x').value='';
    $('es-color').value='#2563eb'; $('es-font').value='Arial, Helvetica, sans-serif'; render();
  });

  render();
}
