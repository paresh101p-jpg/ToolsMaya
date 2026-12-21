export function mount(container) {
  container.replaceChildren(null);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:14px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;display:grid;gap:12px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const disCard = document.createElement('div');
  disCard.style.cssText = cardStyle + 'border-left:3px solid var(--danger,#ef4444);';
  const disTitle = document.createElement('div');
  disTitle.textContent = 'Educational reference only';
  disTitle.style.cssText = 'font-weight:700;color:var(--danger,#ef4444);font-size:0.9rem;margin-bottom:4px;';
  const disText = document.createElement('div');
  disText.textContent = 'This calculator gives a general reading-glasses strength estimate for presbyopia based on age and distance. It is NOT an eye exam and not a prescription. See an optometrist or ophthalmologist for an accurate prescription, especially if you have headaches, eye strain, or any eye condition.';
  disText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disCard.appendChild(disTitle);
  disCard.appendChild(disText);

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;
  const inTitle = document.createElement('div');
  inTitle.textContent = 'Enter your details';
  inTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const makeField = (id, label, placeholder, unit) => {
    const box = document.createElement('div');
    box.style.cssText = 'display:grid;gap:6px;';
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = labelStyle;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;align-items:flex-end;';
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.id = id;
    inp.placeholder = placeholder;
    inp.step = 'any';
    inp.min = '0';
    inp.style.cssText = inputStyle + 'flex:1;';
    const uni = document.createElement('span');
    uni.textContent = unit;
    uni.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);white-space:nowrap;';
    row.appendChild(inp); row.appendChild(uni);
    box.appendChild(lbl); box.appendChild(row);
    return box;
  };

  const ageBox = makeField('age', 'Your age', 'e.g. 45', 'years');

  const distBox = document.createElement('div');
  distBox.style.cssText = 'display:grid;gap:6px;';
  const dlbl = document.createElement('label');
  dlbl.textContent = 'Reading distance';
  dlbl.style.cssText = labelStyle;
  const dsel = document.createElement('select');
  dsel.id = 'distance';
  dsel.style.cssText = inputStyle;
  [['30','30 cm (very close)'],['35','35 cm (close)'],['40','40 cm (normal reading)'],['50','50 cm (computer/arm length)']].forEach(([v,t])=>{
    const o=document.createElement('option');o.value=v;o.textContent=t;dsel.appendChild(o);
  });
  dsel.value='40';
  distBox.appendChild(dlbl); distBox.appendChild(dsel);

  const currentBox = makeField('current', 'Current ADD (optional)', 'e.g. 1.00', 'D');

  grid.appendChild(ageBox);
  grid.appendChild(distBox);
  grid.appendChild(currentBox);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button');
  calcBtn.type = 'button'; calcBtn.textContent = 'Calculate strength';
  calcBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.95rem;';
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button'; clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;font-size:0.95rem;';
  btnRow.appendChild(calcBtn); btnRow.appendChild(clearBtn);

  inCard.appendChild(inTitle);
  inCard.appendChild(grid);
  inCard.appendChild(btnRow);

  const progCard = document.createElement('div');
  progCard.style.cssText = cardStyle + 'display:none;';
  const progLabel = document.createElement('div'); progLabel.textContent='Calculating\u2026'; progLabel.style.cssText='font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-bottom:6px;';
  const progTrack = document.createElement('div'); progTrack.style.cssText='width:100%;height:8px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.5s ease;';
  progTrack.appendChild(progFill);
  const progPct = document.createElement('div'); progPct.textContent='0%'; progPct.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);text-align:right;margin-top:4px;';
  progCard.appendChild(progLabel); progCard.appendChild(progTrack); progCard.appendChild(progPct);

  const outCard = document.createElement('div');
  outCard.style.cssText = cardStyle;
  const outTitle = document.createElement('div'); outTitle.textContent='Result'; outTitle.style.cssText='font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const resGrid = document.createElement('div'); resGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  const makeRes = (label, valueId) => {
    const box = document.createElement('div'); box.style.cssText='background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:4px;';
    const lbl = document.createElement('div'); lbl.textContent=label; lbl.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
    const val = document.createElement('div'); val.id=valueId; val.textContent='\u2014'; val.style.cssText='font-size:1.35rem;font-weight:700;color:var(--accent,#6366f1);font-family:monospace;';
    box.appendChild(lbl); box.appendChild(val); return box;
  };
  const strengthRes = makeRes('Suggested strength', 'resStrength');
  const rangeRes = makeRes('Typical range for age', 'resRange');
  const distRes = makeRes('For distance', 'resDist');
  resGrid.appendChild(strengthRes); resGrid.appendChild(rangeRes); resGrid.appendChild(distRes);

  const note = document.createElement('div');
  note.id='resNote';
  note.textContent = 'Enter your age to see a suggested reading-glasses strength.';
  note.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:8px;line-height:1.5;';

  const actRow = document.createElement('div'); actRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;';
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy result'; copyBtn.style.cssText='padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  const dlBtn = document.createElement('button'); dlBtn.type='button'; dlBtn.textContent='Download result'; dlBtn.style.cssText='padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  actRow.appendChild(copyBtn); actRow.appendChild(dlBtn);

  outCard.appendChild(outTitle); outCard.appendChild(resGrid); outCard.appendChild(note); outCard.appendChild(actRow);

  wrap.appendChild(disCard); wrap.appendChild(inCard); wrap.appendChild(progCard); wrap.appendChild(outCard);
  container.appendChild(wrap);

  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => { const v=parseFloat((el&&el.value)||''); return isNaN(v)?0:v; };

  const ageToStrength = (age) => {
    if (age < 40) return {min:0, max:0, suggest:0, label:'Usually no reading glasses needed'};
    if (age < 45) return {min:0.75, max:1.25, suggest:1.00, label:'Early presbyopia'};
    if (age < 50) return {min:1.00, max:1.75, suggest:1.50, label:'Mild presbyopia'};
    if (age < 55) return {min:1.50, max:2.25, suggest:2.00, label:'Moderate presbyopia'};
    if (age < 60) return {min:2.00, max:2.75, suggest:2.25, label:'Moderate presbyopia'};
    return {min:2.25, max:3.00, suggest:2.75, label:'Stronger presbyopia'};
  };

  const distanceAdjust = (distCm) => {
    // 40cm is baseline. Closer = slightly stronger, farther = slightly weaker.
    const d = parseFloat(distCm) || 40;
    if (d <= 30) return 0.25;
    if (d <= 35) return 0.12;
    if (d <= 40) return 0;
    return -0.25;
  };

  const roundToQuarter = (v) => Math.round(v * 4) / 4;
  const fmtD = (v) => (v>=0?'+':'') + v.toFixed(2) + ' D';

  const setResult = (id, text) => { const el=gEl(id); if(el) el.textContent=text; };
  const clearResults = () => { ['resStrength','resRange','resDist'].forEach(id=>setResult(id,'\u2014')); gEl('resNote').textContent='Enter your age to see a suggested reading-glasses strength.'; };

  const showProgress = (pct) => { progCard.style.display=''; progFill.style.width=pct+'%'; progPct.textContent=pct+'%'; };
  const hideProgress = () => { progCard.style.display='none'; };

  const compute = () => {
    const age = fNum(gEl('age'));
    const dist = gEl('distance').value;
    const current = fNum(gEl('current'));
    clearResults();
    if (age <= 0) return;
    const base = ageToStrength(age);
    const adj = distanceAdjust(dist);
    let suggest = roundToQuarter(base.suggest + adj + (current>0?current:0));
    if (suggest < 0) suggest = 0;
    let min = roundToQuarter(base.min + adj + (current>0?current:0));
    let max = roundToQuarter(base.max + adj + (current>0?current:0));
    if (min < 0) min = 0; if (max < 0) max = 0;
    setResult('resStrength', suggest === 0 && base.suggest===0 ? 'Not needed' : fmtD(suggest));
    setResult('resRange', base.suggest===0 && min===0 && max===0 ? '0.00 D' : fmtD(min) + ' to ' + fmtD(max));
    const distLabel = dist + ' cm';
    setResult('resDist', distLabel);
    let noteText = base.label + '. ';
    if (age < 40) {
      noteText += 'Most people under 40 do not need reading glasses for presbyopia. If you have trouble reading, see an eye doctor to check for other causes.';
    } else {
      noteText += 'A common starting point at age ' + Math.round(age) + ' is about ' + fmtD(suggest) + ' for reading at ' + dist + ' cm. Try the nearest standard strength (' + fmtD(Math.max(0,suggest-0.25)) + ' or ' + fmtD(suggest+0.25) + ') and pick what feels clearest. This is only a rough guide — an eye exam gives the right prescription.';
    }
    gEl('resNote').textContent = noteText;
  };

  const runCalc = () => {
    showProgress(0); let p=0;
    const tick = setInterval(()=>{ p+=20; showProgress(p); if(p>=100){ clearInterval(tick); compute(); setTimeout(hideProgress,300); } }, 60);
  };

  const getText = () => [
    'Reading Glasses Strength Calculator by Age \u2014 Tools Maya',
    '======================================================',
    'Age: ' + gEl('age').value + ' years',
    'Reading distance: ' + gEl('distance').value + ' cm',
    'Current ADD: ' + gEl('current').value + ' D',
    '',
    'Suggested strength: ' + gEl('resStrength').textContent,
    'Typical range for age: ' + gEl('resRange').textContent,
    'For distance: ' + gEl('resDist').textContent,
    '',
    gEl('resNote').textContent,
    '',
    'Educational reference only \u2014 see an eye doctor for an accurate prescription.'
  ].join('\n');

  const copyText = () => {
    const lines = getText();
    navigator.clipboard.writeText(lines).then(()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result';},1200); }).catch(()=>{
      const ta=document.createElement('textarea'); ta.value=lines; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result';},1200);
    });
  };

  const downloadText = () => {
    const content = getText();
    const blob = new Blob([content], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='reading-glasses-strength-result.txt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', ()=>{ gEl('age').value=''; gEl('distance').value='40'; gEl('current').value=''; clearResults(); hideProgress(); });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);
  [gEl('age'), gEl('distance'), gEl('current')].forEach(el=>el.addEventListener('input', compute));
}
