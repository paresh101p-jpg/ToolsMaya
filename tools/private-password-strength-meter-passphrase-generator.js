/*
 * Private Password Strength Meter & Passphrase Generator
 * 100% client-side. Uses Web Crypto (crypto.getRandomValues) for generation.
 * No uploads, no account, no logging, no storage, no ads.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle='background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnPrimary='padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#2563eb);background:var(--accent,#2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnSecondary='padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const labelStyle='font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;font-weight:600;';
const UPPER='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER='abcdefghijklmnopqrstuvwxyz';
const DIGITS='0123456789';
const SYMBOLS='!@#$%^&*()-_=+[]{};:,.?/';
const AMBIGUOUS=/[O0Il1|`'"]/g;
const COMMON=['password','password123','123456','12345678','qwerty','qwerty123','letmein','welcome','admin','admin123','abc123','iloveyou','monkey','dragon','football','sunshine','princess','123123','passw0rd','master','shadow','superman','batman','trustno1','000000','111111','654321','1q2w3e4r','zaq12wsx','welcome1','changeme','default','secret','login','guest'];
const WORDS=['amber','anchor','apple','archer','atlas','autumn','badger','bakery','balcony','basalt','beacon','breeze','bridge','bronze','canyon','cedar','cobalt','comet','copper','coral','crater','creek','crimson','crown','crystal','daisy','delta','dolphin','drift','eagle','ember','falcon','fern','fjord','flint','forest','garden','garnet','glacier','granite','harbor','hazel','heron','horizon','indigo','island','ivory','jade','jasper','juniper','lagoon','lantern','laurel','lemon','linden','lotus','lunar','maple','marble','meadow','melody','mercury','meteor','mint','monsoon','mosaic','mountain','nebula','nectar','north','oak','oasis','olive','onyx','opal','orchid','otter','pebble','pepper','pine','plum','prairie','quartz','quiver','raven','reef','ribbon','ridge','river','robins','saffron','sails','sandstone','sequoia','shadow','silver','slate','solar','sparrow','spring','spruce','starlight','stone','storm','summit','sunset','thistle','tiger','timber','topaz','trail','tulip','valley','velvet','violet','walnut','willow','winter','zephyr','zinc'];

function makeGrid(minPx){const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax('+minPx+',1fr));gap:12px;';return g;}
function sectionTitle(text){const t=document.createElement('div');t.style.cssText='font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';t.textContent=text;return t;}
function makeSelect(label,id,options){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const sel=document.createElement('select');sel.style.cssText=inputStyle;sel.id=id;options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.selected)op.selected=true;sel.appendChild(op);});wrap.appendChild(lab);wrap.appendChild(sel);return {wrap,select:sel};}
function makeCheck(label,checked){const wrap=document.createElement('label');wrap.style.cssText='display:flex;align-items:center;gap:8px;font-size:0.86rem;color:var(--text);cursor:pointer;padding:6px 0;';const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!checked;cb.style.cssText='width:16px;height:16px;accent-color:var(--accent,#2563eb);';const s=document.createElement('span');s.textContent=label;wrap.appendChild(cb);wrap.appendChild(s);return {wrap,check:cb};}
function makeRange(label,id,min,max,val){const wrap=document.createElement('div');const lab=document.createElement('label');lab.style.cssText=labelStyle;lab.setAttribute('for',id);lab.textContent=label;const inp=document.createElement('input');inp.type='range';inp.id=id;inp.min=String(min);inp.max=String(max);inp.value=String(val);inp.style.cssText='width:100%;margin-top:10px;';wrap.appendChild(lab);wrap.appendChild(inp);return {wrap,input:inp};}
function randomInt(max){
  if(!window.crypto||typeof window.crypto.getRandomValues!=='function') throw new Error('Secure random number generation is unavailable in this browser context.');
  const limit=Math.floor(4294967296/max)*max;
  const buf=new Uint32Array(1);
  let n;
  do{window.crypto.getRandomValues(buf);n=buf[0];}while(n>=limit);
  return n%max;
}
function pick(arr){return arr[randomInt(arr.length)];}
function escCsv(v){const s=String(v==null?'':v);if(/[",\n]/.test(s))return '"'+s.replace(/"/g,'""')+'"';return s;}
function hasSeq(pw){const s=pw.toLowerCase();for(let i=0;i<s.length-2;i++){const a=s.charCodeAt(i),b=s.charCodeAt(i+1),c=s.charCodeAt(i+2);if((b===a+1&&c===b+1)||(b===a-1&&c===b-1))return true;}return false;}
function hasRepeat(pw){return /(.)\1\1/.test(pw);}
function hasYear(pw){return /(19|20)\d{2}/.test(pw);}
function strengthOf(pw){
  const len=pw.length;
  let pool=0;
  if(/[a-z]/.test(pw))pool+=26;
  if(/[A-Z]/.test(pw))pool+=26;
  if(/[0-9]/.test(pw))pool+=10;
  if(/[^a-zA-Z0-9]/.test(pw))pool+=33;
  const entropy=pool>0?len*Math.log2(pool):0;
  const flags=[];
  const low=pw.toLowerCase();
  if(COMMON.some(c=>low===c||(low.indexOf(c)>=0&&low.length<=c.length+4)))flags.push('Contains a common password or word');
  if(hasRepeat(pw))flags.push('Repeated character run (e.g. aaa)');
  if(hasSeq(pw))flags.push('Sequential letters or digits (e.g. abc / 123)');
  if(hasYear(pw))flags.push('Contains a 4-digit year');
  if(len<12)flags.push('Shorter than 12 characters');
  let crackSec=Math.pow(2,entropy)/1e10;
  if(flags.length)crackSec/=Math.pow(10,Math.min(4,flags.length*0.75));
  const score=Math.max(0,Math.min(100,Math.round(entropy/1.1 - flags.length*9)));
  let label='Very weak',color='#dc2626';
  if(score>=80){label='Very strong';color='#16a34a';}
  else if(score>=60){label='Strong';color='#22c55e';}
  else if(score>=40){label='Fair';color='#d97706';}
  else if(score>=20){label='Weak';color='#ea580c';}
  return {len,entropy,flags,crackSec,score,label,color,pool};
}
function fmtTime(seconds){if(!isFinite(seconds))return 'centuries';if(seconds<1)return 'instantly';const units=[[31536000000000,'trillion years'],[3153600000000,'billion years'],[31536000000,'million years'],[31536000,'years'],[2592000,'months'],[86400,'days'],[3600,'hours'],[60,'minutes'],[1,'seconds']];for(let i=0;i<units.length;i++){if(seconds>=units[i][0])return Math.round(seconds/units[i][0])+' '+units[i][1];}return 'less than a second';}

export function mount(container){
  container.textContent=''; const root=document.createElement('div');
  const intro=document.createElement('div'); intro.style.cssText=cardStyle;
  const t=document.createElement('div'); t.style.cssText='font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;'; t.textContent='Private Password Strength Meter & Passphrase Generator';
  const d=document.createElement('div'); d.style.cssText='font-size:0.85rem;color:var(--muted);line-height:1.6;'; d.textContent='Generate cryptographically random passwords and memorable passphrases, then audit any password for entropy, patterns, and estimated crack time. Everything runs in your browser with Web Crypto — nothing is typed into a server, logged, or stored.';
  intro.appendChild(t); intro.appendChild(d); root.appendChild(intro);

  const genCard=document.createElement('div'); genCard.style.cssText=cardStyle; genCard.appendChild(sectionTitle('1. Generate a Private Password'));
  const gg=makeGrid('210px');
  const length=makeRange('Password length: 20','pp-length',8,64,20);
  const optLower=makeCheck('Lowercase (a-z)',true);
  const optUpper=makeCheck('Uppercase (A-Z)',true);
  const optDigits=makeCheck('Digits (0-9)',true);
  const optSymbols=makeCheck('Symbols (!@#...)',true);
  const optExclude=makeCheck('Exclude ambiguous (O, 0, I, l, 1)',false);
  gg.appendChild(length.wrap);
  const checks=document.createElement('div'); checks.style.cssText='display:flex;flex-direction:column;justify-content:center;';
  [optLower,optUpper,optDigits,optSymbols,optExclude].forEach(function(c){checks.appendChild(c.wrap);});
  gg.appendChild(checks); genCard.appendChild(gg);
  const passRow=document.createElement('div'); passRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center;';
  const passOut=document.createElement('input'); passOut.type='text'; passOut.readOnly=true; passOut.style.cssText=inputStyle+'flex:1;min-width:220px;font-family:ui-monospace,monospace;font-weight:700;letter-spacing:0.03em;'; passOut.setAttribute('aria-label','Generated password');
  const genBtn=document.createElement('button'); genBtn.type='button'; genBtn.style.cssText=btnPrimary; genBtn.textContent='Generate Password';
  const copyPassBtn=document.createElement('button'); copyPassBtn.type='button'; copyPassBtn.style.cssText=btnSecondary; copyPassBtn.textContent='Copy';
  passRow.appendChild(passOut); passRow.appendChild(genBtn); passRow.appendChild(copyPassBtn); genCard.appendChild(passRow);
  root.appendChild(genCard);

  const phraseCard=document.createElement('div'); phraseCard.style.cssText=cardStyle; phraseCard.appendChild(sectionTitle('2. Or Generate a Memorable Passphrase'));
  const pg=makeGrid('210px');
  const wordCount=makeRange('Word count: 5','pp-words',3,8,5);
  const sep=makeSelect('Separator','pp-sep',[
    {value:'-',label:'Hyphen (-)',selected:true},{value:' ',label:'Space ( )'},{value:'.',label:'Dot (.)'},{value:'_',label:'Underscore (_)'}
  ]);
  const capWords=makeCheck('Capitalize each word',false);
  const addNum=makeCheck('Append a random 2-digit number',true);
  pg.appendChild(wordCount.wrap); pg.appendChild(sep.wrap);
  const pChecks=document.createElement('div'); pChecks.style.cssText='display:flex;flex-direction:column;justify-content:center;';
  pChecks.appendChild(capWords.wrap); pChecks.appendChild(addNum.wrap); pg.appendChild(pChecks);
  phraseCard.appendChild(pg);
  const phraseRow=document.createElement('div'); phraseRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center;';
  const phraseOut=document.createElement('input'); phraseOut.type='text'; phraseOut.readOnly=true; phraseOut.style.cssText=inputStyle+'flex:1;min-width:220px;font-family:ui-monospace,monospace;font-weight:700;'; phraseOut.setAttribute('aria-label','Generated passphrase');
  const genPhraseBtn=document.createElement('button'); genPhraseBtn.type='button'; genPhraseBtn.style.cssText=btnPrimary; genPhraseBtn.textContent='Generate Passphrase';
  const copyPhraseBtn=document.createElement('button'); copyPhraseBtn.type='button'; copyPhraseBtn.style.cssText=btnSecondary; copyPhraseBtn.textContent='Copy';
  phraseRow.appendChild(phraseOut); phraseRow.appendChild(genPhraseBtn); phraseRow.appendChild(copyPhraseBtn); phraseCard.appendChild(phraseRow);
  const phraseNote=document.createElement('div'); phraseNote.style.cssText='font-size:0.8rem;color:var(--muted);margin-top:8px;'; phraseNote.textContent='Local word list chosen with a CSPRNG. A 5-word passphrase can offer more entropy than a 12-character random password while staying easier to type.';
  phraseCard.appendChild(phraseNote); root.appendChild(phraseCard);

  const auditCard=document.createElement('div'); auditCard.style.cssText=cardStyle; auditCard.appendChild(sectionTitle('3. Audit Any Password (Local Only)'));
  const auditInput=document.createElement('input'); auditInput.type='text'; auditInput.style.cssText=inputStyle; auditInput.placeholder='Type or paste a password to check its strength…'; auditInput.setAttribute('autocomplete','off');
  auditCard.appendChild(auditInput);
  const meterWrap=document.createElement('div'); meterWrap.style.cssText='margin-top:14px;';
  const meterHead=document.createElement('div'); meterHead.style.cssText='display:flex;justify-content:space-between;gap:8px;font-size:0.85rem;font-weight:700;color:var(--text);margin-bottom:6px;';
  const meterLabel=document.createElement('span'); meterLabel.textContent='Strength: —';
  const meterScore=document.createElement('span'); meterScore.textContent='0/100';
  meterHead.appendChild(meterLabel); meterHead.appendChild(meterScore);
  const meterTrack=document.createElement('div'); meterTrack.style.cssText='width:100%;height:12px;background:var(--border);border-radius:999px;overflow:hidden;';
  const meterBar=document.createElement('div'); meterBar.style.cssText='width:0%;height:100%;background:#dc2626;transition:width 0.2s ease;';
  meterTrack.appendChild(meterBar); meterWrap.appendChild(meterHead); meterWrap.appendChild(meterTrack); auditCard.appendChild(meterWrap);
  const auditGrid=makeGrid('180px'); auditGrid.style.marginTop='14px'; auditCard.appendChild(auditGrid);
  const flagsBox=document.createElement('div'); flagsBox.style.cssText='font-size:0.84rem;color:var(--text);line-height:1.7;margin-top:12px;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);'; auditCard.appendChild(flagsBox);
  root.appendChild(auditCard);

  const actionCard=document.createElement('div'); actionCard.style.cssText=cardStyle; actionCard.appendChild(sectionTitle('4. Export & Guidance'));
  const actionRow=document.createElement('div'); actionRow.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
  const csvBtn=document.createElement('button'); csvBtn.type='button'; csvBtn.style.cssText=btnSecondary; csvBtn.textContent='Download Audit CSV';
  const clearBtn=document.createElement('button'); clearBtn.type='button'; clearBtn.style.cssText=btnSecondary; clearBtn.textContent='Clear All';
  actionRow.appendChild(csvBtn); actionRow.appendChild(clearBtn); actionCard.appendChild(actionRow);
  const progressWrap=document.createElement('div'); progressWrap.style.cssText='margin-top:12px;display:none;';
  const progressLabel=document.createElement('div'); progressLabel.style.cssText='font-size:0.8rem;color:var(--muted);margin-bottom:6px;'; progressLabel.textContent='Progress: 0%';
  const progressTrack=document.createElement('div'); progressTrack.style.cssText='width:100%;height:10px;background:var(--border);border-radius:999px;overflow:hidden;';
  const progressBar=document.createElement('div'); progressBar.style.cssText='width:0%;height:100%;background:var(--accent,#2563eb);transition:width 0.15s linear;';
  progressTrack.appendChild(progressBar); progressWrap.appendChild(progressLabel); progressWrap.appendChild(progressTrack); actionCard.appendChild(progressWrap);
  const msg=document.createElement('div'); msg.style.cssText='margin-top:10px;font-size:0.82rem;color:var(--muted);min-height:1.2em;'; actionCard.appendChild(msg);
  const disclaimer=document.createElement('div'); disclaimer.style.cssText='font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:10px;'; disclaimer.textContent='Crack-time estimates are educational approximations assuming a fast offline attack (10 billion guesses/second); they do not model specific hash algorithms, salting, or rate limits. Never reuse passwords across sites; use a reputable password manager and enable multi-factor authentication.';
  actionCard.appendChild(disclaimer); root.appendChild(actionCard);

  let last=null;
  function currentPool(){
    let chars='';
    if(optLower.check.checked)chars+=LOWER;
    if(optUpper.check.checked)chars+=UPPER;
    if(optDigits.check.checked)chars+=DIGITS;
    if(optSymbols.check.checked)chars+=SYMBOLS;
    if(optExclude.check.checked)chars=chars.replace(AMBIGUOUS,'');
    return chars;
  }
  function generatePassword(){
    const chars=currentPool();
    if(!chars){msg.style.color='#dc2626';msg.textContent='Enable at least one character set.';return;}
    const len=Math.max(8,Math.min(64,parseInt(length.input.value,10)||20));
    let out='';
    for(let i=0;i<len;i++) out+=chars[randomInt(chars.length)];
    passOut.value=out;
    auditInput.value=out; renderAudit();
    msg.style.color='#16a34a'; msg.textContent='Generated '+len+'-character password locally with Web Crypto ('+Math.round(len*Math.log2(chars.length))+' bits of entropy).';
  }
  function generatePassphrase(){
    const n=Math.max(3,Math.min(8,parseInt(wordCount.input.value,10)||5));
    const chosen=[];
    for(let i=0;i<n;i++) chosen.push(pick(WORDS));
    let phrase=chosen.map(function(w){return capWords.check.checked?w.charAt(0).toUpperCase()+w.slice(1):w;}).join(sep.select.value);
    if(addNum.check.checked) phrase+=sep.select.value+String(randomInt(100)).padStart(2,'0');
    phraseOut.value=phrase;
    auditInput.value=phrase; renderAudit();
    msg.style.color='#16a34a'; msg.textContent='Generated '+n+'-word passphrase locally with Web Crypto.';
  }
  async function copyValue(value,label){
    if(!value){msg.style.color='#d97706';msg.textContent='Nothing to copy yet.';return;}
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText) await navigator.clipboard.writeText(value);
      else {const ta=document.createElement('textarea');ta.value=value;ta.style.cssText='position:fixed;opacity:0;';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);}
      msg.style.color='#16a34a'; msg.textContent=label+' copied to clipboard.';
    }catch(e){msg.style.color='#d97706';msg.textContent='Copy was blocked by the browser. Select the text and copy manually.';}
  }
  function renderAudit(){
    const pw=auditInput.value||'';
    const r=strengthOf(pw);
    meterLabel.textContent='Strength: '+(pw?r.label:'—');
    meterLabel.style.color=pw?r.color:'var(--muted)';
    meterScore.textContent=r.score+'/100';
    meterBar.style.width=r.score+'%';
    meterBar.style.background=pw?r.color:'var(--border-outer)';
    const cards=[
      {label:'Length',value:String(r.len)+' chars'},
      {label:'Entropy',value:pw?r.entropy.toFixed(1)+' bits':'—'},
      {label:'Character pool',value:pw?String(r.pool)+' symbols':'—'},
      {label:'Offline crack estimate',value:pw?fmtTime(r.crackSec):'—',color:pw&&r.score<40?'#dc2626':(pw?'#16a34a':'var(--text)')},
      {label:'Risk flags',value:pw?String(r.flags.length):'—',color:pw&&r.flags.length?'#dc2626':'#16a34a'}
    ];
    auditGrid.textContent='';
    cards.forEach(function(c){const box=document.createElement('div');box.style.cssText='background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;min-width:0;';const l=document.createElement('div');l.style.cssText='font-size:0.75rem;color:var(--muted);margin-bottom:6px;';l.textContent=c.label;const v=document.createElement('div');v.style.cssText='font-size:1rem;font-weight:800;color:'+(c.color||'var(--text)')+';word-break:break-word;';v.textContent=c.value;box.appendChild(l);box.appendChild(v);auditGrid.appendChild(box);});
    flagsBox.textContent='';
    const h=document.createElement('div'); h.style.cssText='font-weight:700;margin-bottom:6px;'; h.textContent='Pattern & dictionary checks'; flagsBox.appendChild(h);
    const p=document.createElement('div');
    if(!pw) p.textContent='Type or generate a password above to see an instant local audit.';
    else if(!r.flags.length) p.textContent='No common patterns detected. Longer, high-entropy secrets with unique characters per site remain your best defense.';
    else p.textContent='Flagged: '+r.flags.join(' • ')+'. Replace sequences, years, and repeated characters with CSPRNG output.';
    flagsBox.appendChild(p);
    last=r;
  }
  function runProgress(done){progressWrap.style.display='block';progressBar.style.width='0%';progressLabel.textContent='Progress: 0%';let p=0;const t=setInterval(function(){p+=Math.floor(Math.random()*18)+12;if(p>=100)p=100;progressBar.style.width=p+'%';progressLabel.textContent='Progress: '+p+'%';if(p>=100){clearInterval(t);setTimeout(function(){if(done)done();},120);}},60);}
  function downloadCsv(){
    runProgress(function(){
      const r=last||strengthOf('');
      const lines=[];
      lines.push(['Private Password Strength Audit'].map(escCsv).join(','));
      lines.push(['Note','Summary only — secrets are never stored or exported'].map(escCsv).join(','));
      lines.push('');
      lines.push(['Metric','Value'].map(escCsv).join(','));
      lines.push(['Strength',r.label].map(escCsv).join(','));
      lines.push(['Score (/100)',r.score].map(escCsv).join(','));
      lines.push(['Length',r.len].map(escCsv).join(','));
      lines.push(['Entropy (bits)',r.entropy.toFixed(1)].map(escCsv).join(','));
      lines.push(['Character pool',r.pool].map(escCsv).join(','));
      lines.push(['Offline crack estimate',fmtTime(r.crackSec)].map(escCsv).join(','));
      lines.push(['Risk flags',r.flags.join('; ')].map(escCsv).join(','));
      const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8;'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='password-strength-audit.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){URL.revokeObjectURL(url);},800);
      msg.style.color='#16a34a'; msg.textContent='Audit summary CSV downloaded (100%).';
    });
  }
  length.input.addEventListener('input',function(){length.wrap.firstChild.textContent='Password length: '+length.input.value;});
  wordCount.input.addEventListener('input',function(){wordCount.wrap.firstChild.textContent='Word count: '+wordCount.input.value;});
  genBtn.addEventListener('click',function(){try{generatePassword();}catch(e){msg.style.color='#dc2626';msg.textContent=e.message;}});
  genPhraseBtn.addEventListener('click',function(){try{generatePassphrase();}catch(e){msg.style.color='#dc2626';msg.textContent=e.message;}});
  copyPassBtn.addEventListener('click',function(){copyValue(passOut.value,'Password');});
  copyPhraseBtn.addEventListener('click',function(){copyValue(phraseOut.value,'Passphrase');});
  auditInput.addEventListener('input',renderAudit);
  auditInput.addEventListener('change',renderAudit);
  csvBtn.addEventListener('click',downloadCsv);
  clearBtn.addEventListener('click',function(){
    passOut.value=''; phraseOut.value=''; auditInput.value='';
    progressWrap.style.display='none'; progressBar.style.width='0%'; progressLabel.textContent='Progress: 0%';
    renderAudit(); msg.style.color='var(--muted)'; msg.textContent='Cleared. Nothing was stored.';
  });
  renderAudit();
  container.appendChild(root);
}
