export function mount(container) {
  container.replaceChildren(null);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:760px;margin:0 auto;display:grid;gap:14px;font-family:inherit;';

  const cardStyle = 'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:16px;display:grid;gap:12px;';
  const labelStyle = 'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.95rem;';

  const disCard = document.createElement('div');
  disCard.style.cssText = cardStyle + 'border-left:3px solid var(--info,#3b82f6);';
  const disTitle = document.createElement('div');
  disTitle.textContent = 'Agricultural reference only';
  disTitle.style.cssText = 'font-weight:700;color:var(--info,#3b82f6);font-size:0.9rem;margin-bottom:4px;';
  const disText = document.createElement('div');
  disText.textContent = 'This calculator helps estimate fertilizer application rates for a target N-P-K nutrient rate. It is an educational tool — always follow local agronomy guidance, soil test recommendations, and the fertilizer label before applying.';
  disText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disCard.appendChild(disTitle); disCard.appendChild(disText);

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;
  const inTitle = document.createElement('div');
  inTitle.textContent = 'Enter the details';
  inTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';

  const makeField = (id, label, placeholder, unit) => {
    const box = document.createElement('div'); box.style.cssText = 'display:grid;gap:6px;';
    const lbl = document.createElement('label'); lbl.textContent = label; lbl.style.cssText = labelStyle;
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:flex-end;';
    const inp = document.createElement('input'); inp.type = 'number'; inp.id = id;
    inp.placeholder = placeholder; inp.step = 'any'; inp.min = '0';
    inp.style.cssText = inputStyle + 'flex:1;';
    const uni = document.createElement('span'); uni.textContent = unit;
    uni.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);white-space:nowrap;';
    row.appendChild(inp); row.appendChild(uni);
    box.appendChild(lbl); box.appendChild(row); return box;
  };

  const nField = makeField('targetN', 'Target N', 'e.g. 50', 'lb/ac');
  const pField = makeField('targetP', 'Target P', 'e.g. 30', 'lb/ac');
  const kField = makeField('targetK', 'Target K', 'e.g. 40', 'lb/ac');

  const areaUnitBox = document.createElement('div'); areaUnitBox.style.cssText = 'display:grid;gap:6px;';
  const albl = document.createElement('label'); albl.textContent = 'Area unit'; albl.style.cssText = labelStyle;
  const asel = document.createElement('select'); asel.id = 'areaUnit'; asel.style.cssText = inputStyle;
  [['ac','Acres'],['ha','Hectares']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;asel.appendChild(o);});
  asel.value = 'ac';
  areaUnitBox.appendChild(albl); areaUnitBox.appendChild(asel);

  const areaField = makeField('areaSize', 'Area size', 'e.g. 10', asel.value === 'ac' ? 'acres' : 'hectares');

  const fertBox = document.createElement('div'); fertBox.style.cssText = 'display:grid;gap:6px;';
  const flbl = document.createElement('label'); flbl.textContent = 'Fertilizer analysis (N-P-K)'; flbl.style.cssText = labelStyle;
  const fertRow = document.createElement('div'); fertRow.style.cssText = 'display:flex;gap:6px;align-items:flex-end;';
  const nAn = document.createElement('input'); nAn.type='number'; nAn.id='fertN'; nAn.placeholder='N'; nAn.step='any'; nAn.min='0'; nAn.style.cssText=inputStyle+'flex:1;';
  const pAn = document.createElement('input'); pAn.type='number'; pAn.id='fertP'; pAn.placeholder='P'; pAn.step='any'; pAn.min='0'; pAn.style.cssText=inputStyle+'flex:1;';
  const kAn = document.createElement('input'); kAn.type='number'; kAn.id='fertK'; kAn.placeholder='K'; kAn.step='any'; kAn.min='0'; kAn.style.cssText=inputStyle+'flex:1;';
  fertRow.appendChild(nAn); fertRow.appendChild(pAn); fertRow.appendChild(kAn);
  fertBox.appendChild(flbl); fertBox.appendChild(fertRow);

  grid.appendChild(nField); grid.appendChild(pField); grid.appendChild(kField);
  grid.appendChild(areaUnitBox); grid.appendChild(areaField); grid.appendChild(fertBox);

  const btnRow = document.createElement('div'); btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button'); calcBtn.type='button'; calcBtn.textContent='Calculate fertilizer';
  calcBtn.style.cssText='padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.95rem;';
  const clearBtn = document.createElement('button'); clearBtn.type='button'; clearBtn.textContent='Clear';
  clearBtn.style.cssText='padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;font-size:0.95rem;';
  btnRow.appendChild(calcBtn); btnRow.appendChild(clearBtn);
  inCard.appendChild(inTitle); inCard.appendChild(grid); inCard.appendChild(btnRow);

  const progCard = document.createElement('div'); progCard.style.cssText = cardStyle + 'display:none;';
  const progLabel = document.createElement('div'); progLabel.textContent='Calculating\\u2026'; progLabel.style.cssText='font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-bottom:6px;';
  const progTrack = document.createElement('div'); progTrack.style.cssText='width:100%;height:8px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText='width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.5s ease;';
  progTrack.appendChild(progFill);
  const progPct = document.createElement('div'); progPct.textContent='0%'; progPct.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);text-align:right;margin-top:4px;';
  progCard.appendChild(progLabel); progCard.appendChild(progTrack); progCard.appendChild(progPct);

  const outCard = document.createElement('div'); outCard.style.cssText = cardStyle;
  const outTitle = document.createElement('div'); outTitle.textContent='Result'; outTitle.style.cssText='font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const resGrid = document.createElement('div'); resGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  const makeRes = (label, valueId) => {
    const box = document.createElement('div'); box.style.cssText='background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:4px;';
    const lbl = document.createElement('div'); lbl.textContent=label; lbl.style.cssText='font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
    const val = document.createElement('div'); val.id=valueId; val.textContent='\\u2014';
    val.style.cssText='font-size:1.35rem;font-weight:700;color:var(--accent,#6366f1);font-family:monospace;';
    box.appendChild(lbl); box.appendChild(val); return box;
  };
  const fertPerAcreRes = makeRes('Fertilizer per acre', 'resFertPerAcre');
  const fertTotalRes = makeRes('Total fertilizer', 'resFertTotal');
  const bagsRes = makeRes('50 lb bags (approx)', 'resBags');
  resGrid.appendChild(fertPerAcreRes); resGrid.appendChild(fertTotalRes); resGrid.appendChild(bagsRes);

  const note = document.createElement('div'); note.id='resNote';
  note.textContent = 'Enter target N-P-K rates, area size, and fertilizer analysis to calculate application rate.';
  note.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:8px;line-height:1.5;';

  const actRow = document.createElement('div'); actRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;';
  const copyBtn = document.createElement('button'); copyBtn.type='button'; copyBtn.textContent='Copy result';
  copyBtn.style.cssText='padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  const dlBtn = document.createElement('button'); dlBtn.type='button'; dlBtn.textContent='Download result';
  dlBtn.style.cssText='padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  actRow.appendChild(copyBtn); actRow.appendChild(dlBtn);

  outCard.appendChild(outTitle); outCard.appendChild(resGrid); outCard.appendChild(note); outCard.appendChild(actRow);

  wrap.appendChild(disCard); wrap.appendChild(inCard); wrap.appendChild(progCard); wrap.appendChild(outCard);
  container.appendChild(wrap);

  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => { const v=parseFloat((el&&el.value)||''); return isNaN(v)?0:v; };

  const round2 = (v) => Math.round(v * 100) / 100;

  const compute = () => {
    const targetN = fNum(gEl('targetN'));
    const targetP = fNum(gEl('targetP'));
    const targetK = fNum(gEl('targetK'));
    const areaUnit = gEl('areaUnit').value;
    const areaSize = fNum(gEl('areaSize'));
    const fertN = fNum(gEl('fertN'));
    const fertP = fNum(gEl('fertP'));
    const fertK = fNum(gEl('fertK'));
    clearResults();
    if (areaSize <= 0) return;
    if (targetN <= 0 && targetP <= 0 && targetK <= 0) return;
    if (fertN <= 0 && fertP <= 0 && fertK <= 0) return;

    const lbPerKg = 2.20462;
    const acreToHa = 0.404686;

    // Convert targets to lb/acre basis
    let tN = targetN, tP = targetP, tK = targetK;
    if (areaUnit === 'ha') {
      tN = targetN / lbPerKg * (1/acreToHa); // kg/ha -> lb/ac (approx)
      tP = targetP / lbPerKg * (1/acreToHa);
      tK = targetK / lbPerKg * (1/acreToHa);
    }

    // Fertilizer needed per acre for each nutrient (lb fertilizer / acre)
    const fertPerAcreN = fertN > 0 ? tN / (fertN/100) : 0;
    const fertPerAcreP = fertP > 0 ? tP / (fertP/100) : 0;
    const fertPerAcreK = fertK > 0 ? tK / (fertK/100) : 0;

    // Use the maximum so all targets are met (limiting nutrient approach)
    let fertPerAcre = Math.max(fertPerAcreN, fertPerAcreP, fertPerAcreK);
    if (fertPerAcre <= 0) fertPerAcre = 0;

    const fertTotal = fertPerAcre * areaSize;
    const bags50 = fertTotal / 50;

    const unitLabel = areaUnit === 'ac' ? 'acre' : 'hectare';
    setResult('resFertPerAcre', round2(fertPerAcre) + ' lb per ' + unitLabel);
    setResult('resFertTotal', round2(fertTotal) + ' lb total');
    setResult('resBags', round2(bags50) + ' bags');

    let noteText = 'Apply about ' + round2(fertPerAcre) + ' lb of ' + fertN + '-' + fertP + '-' + fertK + ' fertilizer per ' + unitLabel + '. ';
    noteText += 'For ' + round2(areaSize) + ' ' + (areaUnit === 'ac' ? 'acres' : 'hectares') + ', that is about ' + round2(fertTotal) + ' lb total (~' + round2(bags50) + ' 50-lb bags). ';
    noteText += 'This meets the highest single-nutrient target; verify with a soil test and local extension advice.';
    gEl('resNote').textContent = noteText;

    // Update area field unit label if unit changed
    const afInp = gEl('areaSize');
    if (afInp && afInp.placeholder) {
      // keep placeholder consistent
    }
  };

  const setResult = (id, val) => { const el = gEl(id); if (el) el.textContent = val; };
  const clearResults = () => { ['resFertPerAcre','resFertTotal','resBags'].forEach(id=>setResult(id,'\\u2014')); gEl('resNote').textContent='Enter target N-P-K rates, area size, and fertilizer analysis to calculate application rate.'; };

  const showProgress = (pct) => { progCard.style.display=''; progFill.style.width=pct+'%'; progPct.textContent=pct+'%'; };
  const hideProgress = () => { progCard.style.display='none'; };

  const runCalc = () => {
    showProgress(0); let p=0;
    const tick = setInterval(()=>{ p+=20; showProgress(p); if(p>=100){ clearInterval(tick); compute(); setTimeout(hideProgress,300); } }, 60);
  };

  const getText = () => [
    'Fertilizer NPK Application Rate Calculator \\u2014 Tools Maya',
    '==========================================================',
    'Target N: ' + gEl('targetN').value + ' lb/ac',
    'Target P: ' + gEl('targetP').value + ' lb/ac',
    'Target K: ' + gEl('targetK').value + ' lb/ac',
    'Area unit: ' + gEl('areaUnit').value,
    'Area size: ' + gEl('areaSize').value,
    'Fertilizer analysis: ' + gEl('fertN').value + '-' + gEl('fertP').value + '-' + gEl('fertK').value,
    '',
    'Fertilizer per acre: ' + gEl('resFertPerAcre').textContent,
    'Total fertilizer: ' + gEl('resFertTotal').textContent,
    '50 lb bags (approx): ' + gEl('resBags').textContent,
    '',
    gEl('resNote').textContent,
    '',
    'Agricultural reference only \\u2014 follow local agronomy guidance and the fertilizer label.'
  ].join('\\n');

  const copyText = () => {
    const lines = getText();
    navigator.clipboard.writeText(lines).then(()=>{ copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result';},1200); }).catch(()=>{
      const ta=document.createElement('textarea'); ta.value=lines; ta.style.position='fixed'; ta.style.left='-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      copyBtn.textContent='Copied!'; setTimeout(()=>{copyBtn.textContent='Copy result';},1200);
    });
  };

  const downloadText = () => {
    const content = getText();
    const blob = new Blob([content], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='fertilizer-npk-result.txt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', ()=>{
    gEl('targetN').value=''; gEl('targetP').value=''; gEl('targetK').value='';
    gEl('areaSize').value=''; gEl('fertN').value=''; gEl('fertP').value=''; gEl('fertK').value='';
    clearResults(); hideProgress();
  });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);
  [gEl('targetN'),gEl('targetP'),gEl('targetK'),gEl('areaUnit'),gEl('areaSize'),gEl('fertN'),gEl('fertP'),gEl('fertK')].forEach(el=>el.addEventListener('input', compute));
}
