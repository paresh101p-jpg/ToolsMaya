// Tools Maya — NDA (Non-Disclosure Agreement) Generator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Generates a plain-text NDA (mutual or one-way). Includes not-legal-advice disclaimer.

const STORAGE_KEY = 'toolsmaya-nda-generator';

function loadPrefs(){
  try{ const r=localStorage.getItem(STORAGE_KEY); if(r) return JSON.parse(r); }catch(e){}
  return { type:'mutual', disclosingParty:'', receivingParty:'', effectiveDate:'', governingState:'', termYears:'3', confidentialDef:'', exclusions:'', returnClause:'yes' };
}
function savePrefs(p){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }catch(e){} }
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

export function mount(container){
  if(!container) return;
  container.innerHTML='';
  const prefs=loadPrefs();
  const root=document.createElement('div'); root.className='nda-tool';

  const style=document.createElement('style');
  style.textContent=
    '.nda-tool{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:0 auto;padding:16px;color:#111827;}' +
    '.nda-tool *{box-sizing:border-box;}' +
    '.nda-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.05);margin-bottom:14px;}' +
    '.nda-title{font-size:1.25rem;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}' +
    '.nda-title em{font-weight:400;font-size:.9rem;color:#6b7280;}' +
    '.nda-field{display:flex;flex-direction:column;gap:6px;min-width:0;}' +
    '.nda-field label{font-size:.85rem;color:#374151;font-weight:600;}' +
    '.nda-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;}' +
    '.nda-input{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.nda-input[type=date],.nda-input[type=number]{width:150px;}' +
    '.nda-textarea{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;min-height:90px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}' +
    '.nda-select{width:100%;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;font-size:.95rem;background:#fff;min-width:0;}' +
    '.nda-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 12px;font-size:.9rem;cursor:pointer;}' +
    '.nda-chip input{appearance:none;width:16px;height:16px;border:1px solid #d1d5db;border-radius:4px;cursor:pointer;}' +
    '.nda-chip input:checked{border-color:#2563eb;background:#2563eb;}' +
    '.nda-chip input:checked::after{content:"✓";color:#fff;font-size:10px;position:absolute;}' +
    '.nda-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}' +
    '.nda-btn{border:1px solid #d1d5db;background:#fff;border-radius:10px;padding:10px 16px;font-size:.92rem;cursor:pointer;color:#111827;}' +
    '.nda-btn.primary{background:#2563eb;color:#fff;border-color:#2563eb;}' +
    '.nda-btn:disabled{opacity:.6;cursor:not-allowed;}' +
    '.nda-preview{border:1px solid #d1d5db;border-radius:12px;background:#f9fafb;padding:16px;white-space:pre-wrap;overflow:auto;max-height:420px;margin-top:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.88rem;line-height:1.6;color:#374151;}' +
    '.nda-note{font-size:.82rem;color:#6b7280;margin-top:10px;line-height:1.5;}' +
    '.nda-warning{border-left:4px solid #f59e0b;background:#fffbeb;padding:10px 14px;border-radius:0 8px 8px 0;margin-top:10px;font-size:.82rem;color:#92400e;}' +
    '@media (max-width:640px){.nda-card{padding:16px;}.nda-actions{flex-direction:column;}}';
  root.appendChild(style);

  // Card 1: inputs
  const inCard=document.createElement('div'); inCard.className='nda-card';
  const inTitle=document.createElement('h2'); inTitle.className='nda-title';
  inTitle.innerHTML='<span aria-hidden="true">📄</span> NDA (Non-Disclosure Agreement) Generator <em>— free, private, offline</em>';
  inCard.appendChild(inTitle);
  const inNote=document.createElement('div'); inNote.className='nda-note';
  inNote.textContent='Generate a plain-text mutual or one-way NDA. Fill in the parties, dates and terms, then copy or download the document. Not legal advice — consult an attorney before use.';
  inCard.appendChild(inNote);

  const typeWrap=document.createElement('div'); typeWrap.className='nda-field';
  const typeLab=document.createElement('label'); typeLab.textContent='Agreement type'; typeWrap.appendChild(typeLab);
  const typeBox=document.createElement('div'); typeBox.style.display='flex'; typeBox.style.gap='10px'; typeBox.style.flexWrap='wrap';
  const types=[{key:'mutual',label:'Mutual (both parties protect)'},{key:'oneway',label:'One-way (one disclosing party)'}];
  const typeInputs=[];
  types.forEach((t,i)=>{
    const chip=document.createElement('label'); chip.className='nda-chip';
    const inp=document.createElement('input'); inp.type='radio'; inp.name='nda-type'; inp.value=t.key; if(t.key===prefs.type) inp.checked=true;
    const span=document.createElement('span'); span.textContent=t.label;
    chip.appendChild(inp); chip.appendChild(span); typeBox.appendChild(chip); typeInputs.push(inp);
  });
  typeWrap.appendChild(typeBox);
  inCard.appendChild(typeWrap);

  const row1=document.createElement('div'); row1.className='nda-row';
  const mkField=(label,id,val,typeAttr)=>{ const w=document.createElement('div'); w.className='nda-field'; const l=document.createElement('label'); l.textContent=label; w.appendChild(l); const i=document.createElement('input'); i.type=typeAttr||'text'; i.id=id; i.value=String(val); i.className='nda-input'; w.appendChild(i); return {w,input:i}; };
  const fDP=mkField('Disclosing party','nda-DP',prefs.disclosingParty);
  const fRP=mkField('Receiving party','nda-RP',prefs.receivingParty);
  row1.appendChild(fDP.w); row1.appendChild(fRP.w);
  inCard.appendChild(row1);

  const row2=document.createElement('div'); row2.className='nda-row';
  const fED=mkField('Effective date','nda-ED',prefs.effectiveDate,'date');
  const fGS=mkField('Governing state','nda-GS',prefs.governingState);
  const fTY=mkField('Term (years)','nda-TY',prefs.termYears,'number');
  fTY.input.min='1'; fTY.input.step='1';
  row2.appendChild(fED.w); row2.appendChild(fGS.w); row2.appendChild(fTY.w);
  inCard.appendChild(row2);

  const fCD=mkField('Confidential information definition','nda-CD',prefs.confidentialDef); fCD.input.className='nda-textarea'; fCD.input.style.minHeight='80px'; fCD.input.placeholder='e.g. business plans, customer lists, pricing, source code, trade secrets';
  inCard.appendChild(fCD.w);

  const fEX=mkField('Exclusions (optional)','nda-EX',prefs.exclusions); fEX.input.className='nda-textarea'; fEX.input.style.minHeight='60px'; fEX.input.placeholder='e.g. information already public, received from a third party, independently developed';
  inCard.appendChild(fEX.w);

  const retWrap=document.createElement('div'); retWrap.className='nda-field'; retWrap.style.display='flex'; retWrap.style.gap='8px'; retWrap.style.alignItems='center'; retWrap.style.flexWrap='wrap';
  const retLab=document.createElement('label'); retLab.textContent='Include return/destruction of materials clause'; retWrap.appendChild(retLab);
  const retBox=document.createElement('div'); retBox.style.display='flex'; retBox.style.gap='6px';
  const yesChip=document.createElement('label'); yesChip.className='nda-chip';
  const yesInp=document.createElement('input'); yesInp.type='radio'; yesInp.name='nda-return'; yesInp.value='yes'; if(prefs.returnClause==='yes') yesInp.checked=true;
  const yesSpan=document.createElement('span'); yesSpan.textContent='Yes';
  yesChip.appendChild(yesInp); yesChip.appendChild(yesSpan);
  const noChip=document.createElement('label'); noChip.className='nda-chip';
  const noInp=document.createElement('input'); noInp.type='radio'; noInp.name='nda-return'; noInp.value='no'; if(prefs.returnClause==='no') noInp.checked=true;
  const noSpan=document.createElement('span'); noSpan.textContent='No';
  noChip.appendChild(noInp); noChip.appendChild(noSpan);
  retBox.appendChild(yesChip); retBox.appendChild(noChip); retWrap.appendChild(retBox);
  inCard.appendChild(retWrap);

  const actions=document.createElement('div'); actions.className='nda-actions';
  const copyBtn=document.createElement('button'); copyBtn.className='nda-btn'; copyBtn.textContent='Copy NDA text';
  const dlBtn=document.createElement('button'); dlBtn.className='nda-btn primary'; dlBtn.textContent='Download NDA (.txt)';
  actions.appendChild(copyBtn); actions.appendChild(dlBtn);
  inCard.appendChild(actions);
  root.appendChild(inCard);

  // Card 2: preview
  const prevCard=document.createElement('div'); prevCard.className='nda-card';
  const prevTitle=document.createElement('div'); prevTitle.style.fontWeight='700'; prevTitle.style.marginBottom='10px'; prevTitle.textContent='Preview';
  prevCard.appendChild(prevTitle);
  const preview=document.createElement('div'); preview.className='nda-preview'; preview.textContent='Fill the form to generate the NDA.';
  prevCard.appendChild(preview);
  root.appendChild(prevCard);

  const warn=document.createElement('div'); warn.className='nda-warning';
  warn.textContent='Disclaimer: This document is generated for informational purposes only and is not legal advice. Laws vary by jurisdiction. Consult a qualified attorney before using any NDA.';
  root.appendChild(warn);
  const note=document.createElement('div'); note.className='nda-note';
  note.textContent='Everything runs in your browser. No data is uploaded or stored on any server.';
  root.appendChild(note);
  container.appendChild(root);

  const allInputs=[fDP.input,fRP.input,fED.input,fGS.input,fTY.input,fCD.input,fEX.input];

  function getType(){ for(const i of typeInputs) if(i.checked) return i.value; return 'mutual'; }
  function getReturn(){ const checked=document.querySelector('input[name="nda-return"]:checked'); return checked?checked.value:'yes'; }
  function readVals(){
    return {
      type:getType(),
      disclosingParty:fDP.input.value,
      receivingParty:fRP.input.value,
      effectiveDate:fED.input.value,
      governingState:fGS.input.value,
      termYears:fTY.input.value,
      confidentialDef:fCD.input.value,
      exclusions:fEX.input.value,
      returnClause:getReturn()
    };
  }

  function fmtDate(d){
    if(!d) return 'the Effective Date';
    const m=['January','February','March','April','May','June','July','August','September','October','November','December'];
    const dt=new Date(d+'T00:00:00');
    return m[dt.getMonth()]+' '+dt.getDate()+', '+dt.getFullYear();
  }

  function generateNDA(v){
    const dp=esc(v.disclosingParty||'[Disclosing Party]');
    const rp=esc(v.receivingParty||'[Receiving Party]');
    const ed=fmtDate(v.effectiveDate);
    const gs=esc(v.governingState||'[State]');
    const ty=v.termYears||'3';
    const cd=esc(v.confidentialDef||'any non-public, proprietary or confidential information disclosed by a Party');
    const ex=esc(v.exclusions||'information that is or becomes publicly available through no breach, was already known to the Receiving Party, or is independently developed without use of Confidential Information');
    const mutual=v.type==='mutual';

    let out='NON-DISCLOSURE AGREEMENT\n';
    out+='=======================\n\n';
    out+='This Non-Disclosure Agreement ("Agreement") is entered into as of '+ed+' (the "Effective Date"), by and between '+dp+' ("Disclosing Party") and '+rp+' ("Receiving Party"), each a "Party" and together the "Parties".\n\n';
    out+='WHEREAS, the Parties wish to discuss and/or disclose certain confidential information for the purpose of evaluating a potential business relationship;\n';
    out+='NOW, THEREFORE, in consideration of the mutual covenants contained herein, the Parties agree as follows:\n\n';
    out+='1. DEFINITION OF CONFIDENTIAL INFORMATION\n';
    out+='   "Confidential Information" means '+cd+', whether disclosed orally, in writing or in any other form, and marked or identified as confidential at the time of disclosure or summarized in writing and designated confidential within fifteen (15) days of disclosure.\n\n';
    out+='2. EXCLUSIONS\n';
    out+='   Confidential Information does not include '+ex+'.\n\n';
    out+='3. OBLIGATIONS OF RECEIVING PARTY\n';
    out+='   The Receiving Party shall: (a) hold the Confidential Information in strict confidence; (b) use it solely for the purpose of evaluating the potential business relationship; (c) not disclose it to any third party without the Disclosing Party’s prior written consent; and (d) protect it with at least the same degree of care it uses for its own confidential information, but no less than reasonable care.\n\n';
    out+='   '+ (mutual ? 'These obligations apply to both Parties, each as Disclosing Party and Receiving Party with respect to the other\'s Confidential Information.' : 'These obligations apply to the Receiving Party with respect to the Disclosing Party\'s Confidential Information.')+'\n\n';
    out+='4. TERM\n';
    out+='   This Agreement shall remain in effect for '+ty+' year(s) from the Effective Date. The obligations of confidentiality shall survive termination for a period of '+ty+' year(s) with respect to Confidential Information disclosed during the term.\n\n';
    out+='5. RETURN OR DESTRUCTION\n';
    out+='   '+ (v.returnClause==='yes' ? 'Upon written request, the Receiving Party shall return or destroy all Confidential Information and all copies thereof.' : 'This Agreement does not include a return/destruction clause.')+'\n\n';
    out+='6. NO LICENSE\n';
    out+='   Nothing herein grants any right or license to use the Confidential Information except as expressly stated.\n\n';
    out+='7. GOVERNING LAW\n';
    out+='   This Agreement shall be governed by and construed in accordance with the laws of the State of '+gs+', without regard to conflict-of-law principles.\n\n';
    out+='8. ENTIRE AGREEMENT\n';
    out+='   This Agreement constitutes the entire agreement between the Parties concerning its subject matter and supersedes all prior discussions or understandings.\n\n';
    out+='IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.\n\n';
    out+='______________________________          ______________________________\n';
    out+=''+dp+'                          '+rp+'\n';
    out+='Disclosing Party                      Receiving Party\n';
    out+='Date: '+ed+'                       Date: '+ed+'\n\n';
    out+='---\n';
    out+='Disclaimer: This NDA was generated by a free browser tool and is not legal advice. Laws vary by jurisdiction. Consult a qualified attorney before using this document.\n';
    return out;
  }

  function update(){
    const v=readVals();
    prefs.type=v.type; prefs.disclosingParty=v.disclosingParty; prefs.receivingParty=v.receivingParty;
    prefs.effectiveDate=v.effectiveDate; prefs.governingState=v.governingState; prefs.termYears=v.termYears;
    prefs.confidentialDef=v.confidentialDef; prefs.exclusions=v.exclusions; prefs.returnClause=v.returnClause; savePrefs(prefs);
    preview.textContent=generateNDA(v);
  }

  typeInputs.forEach(i=>i.addEventListener('change',update));
  allInputs.forEach(i=>i.addEventListener('input',update));
  document.querySelectorAll('input[name="nda-return"]').forEach(i=>i.addEventListener('change',update));
  update();

  copyBtn.addEventListener('click',()=>{
    const v=readVals(); const text=generateNDA(v);
    const done=()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy NDA text';},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(fb); } else fb();
    function fb(){ const ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); done();}catch(e){} document.body.removeChild(ta); }
  });

  dlBtn.addEventListener('click',()=>{
    const v=readVals(); const text=generateNDA(v);
    const blob=new Blob([text],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const safeName=(v.disclosingParty||'NDA').replace(/[^a-z0-9]/gi,'_')+'-'+(v.receivingParty||'party').replace(/[^a-z0-9]/gi,'_');
    const a=document.createElement('a'); a.href=url; a.download=safeName+'-NDA.txt'; a.click(); URL.revokeObjectURL(url);
  });

  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('type')!==null){ for(const i of typeInputs) i.checked=(i.value===sp.get('type')); }
    const set=(id,val)=>{ if(val!==null){ const el=document.getElementById(id); if(el) el.value=val; } };
    set('nda-DP',sp.get('disclosingParty')); set('nda-RP',sp.get('receivingParty'));
    set('nda-ED',sp.get('effectiveDate')); set('nda-GS',sp.get('governingState')); set('nda-TY',sp.get('termYears'));
    set('nda-CD',sp.get('confidentialDef')); set('nda-EX',sp.get('exclusions'));
    if(sp.get('returnClause')!==null){ const checked=document.querySelector('input[name="nda-return"][value="'+sp.get('returnClause')+'"]'); if(checked) checked.checked=true; }
    update();
  }catch(e){}
}
