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
  disText.textContent = 'This calculator estimates chocolate toxicity risk for dogs based on weight, chocolate type, and amount eaten. It is NOT a substitute for veterinary care. If your dog ate chocolate, contact a veterinarian or animal poison control immediately — do not wait for symptoms.';
  disText.style.cssText = 'font-size:0.86rem;color:var(--text-muted,#9aa4b2);line-height:1.5;';
  disCard.appendChild(disTitle); disCard.appendChild(disText);

  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle;
  const inTitle = document.createElement('div');
  inTitle.textContent = 'Enter the details';
  inTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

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

  const weightBox = document.createElement('div'); weightBox.style.cssText = 'display:grid;gap:6px;';
  const wlbl = document.createElement('label'); wlbl.textContent = 'Dog weight'; wlbl.style.cssText = labelStyle;
  const wrow = document.createElement('div'); wrow.style.cssText = 'display:flex;gap:8px;align-items:flex-end;';
  const wInp = document.createElement('input'); wInp.type = 'number'; wInp.id = 'weight';
  wInp.placeholder = 'e.g. 10'; wInp.step = 'any'; wInp.min = '0';
  wInp.style.cssText = inputStyle + 'flex:1;';
  const wUnit = document.createElement('select'); wUnit.id = 'weightUnit'; wUnit.style.cssText = inputStyle;
  const kgOpt = document.createElement('option'); kgOpt.value = 'kg'; kgOpt.textContent = 'kg';
  const lbOpt = document.createElement('option'); lbOpt.value = 'lb'; lbOpt.textContent = 'lb';
  wUnit.appendChild(kgOpt); wUnit.appendChild(lbOpt);
  wrow.appendChild(wInp); wrow.appendChild(wUnit);
  weightBox.appendChild(wlbl); weightBox.appendChild(wrow);

  const typeBox = document.createElement('div'); typeBox.style.cssText = 'display:grid;gap:6px;';
  const tlbl = document.createElement('label'); tlbl.textContent = 'Chocolate type'; tlbl.style.cssText = labelStyle;
  const tsel = document.createElement('select'); tsel.id = 'chocType'; tsel.style.cssText = inputStyle;
  const types = [
    ['milk', 'Milk chocolate'],
    ['dark', 'Dark chocolate'],
    ['semisweet', 'Semi-sweet chocolate'],
    ['baking', 'Baking chocolate'],
    ['cocoa', 'Cocoa powder'],
    ['white', 'White chocolate']
  ];
  types.forEach(([v, txt]) => { const o = document.createElement('option'); o.value = v; o.textContent = txt; tsel.appendChild(o); });
  typeBox.appendChild(tlbl); typeBox.appendChild(tsel);

  const amountBox = makeField('amount', 'Amount eaten', 'e.g. 30', 'grams');
  const amtUnitBox = document.createElement('div'); amtUnitBox.style.cssText = 'display:grid;gap:6px;';
  const albl = document.createElement('label'); albl.textContent = 'Amount unit'; albl.style.cssText = labelStyle;
  const asel = document.createElement('select'); asel.id = 'amountUnit'; asel.style.cssText = inputStyle;
  [['g','Grams'],['oz','Ounces']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;asel.appendChild(o);});
  asel.value = 'g';
  amtUnitBox.appendChild(albl); amtUnitBox.appendChild(asel);

  grid.appendChild(weightBox); grid.appendChild(typeBox); grid.appendChild(amountBox); grid.appendChild(amtUnitBox);

  const btnRow = document.createElement('div'); btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  const calcBtn = document.createElement('button'); calcBtn.type = 'button'; calcBtn.textContent = 'Check toxicity';
  calcBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.95rem;';
  const clearBtn = document.createElement('button'); clearBtn.type = 'button'; clearBtn.textContent = 'Clear';
  clearBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;font-size:0.95rem;';
  btnRow.appendChild(calcBtn); btnRow.appendChild(clearBtn);
  inCard.appendChild(inTitle); inCard.appendChild(grid); inCard.appendChild(btnRow);

  const progCard = document.createElement('div'); progCard.style.cssText = cardStyle + 'display:none;';
  const progLabel = document.createElement('div'); progLabel.textContent = 'Calculating\\u2026'; progLabel.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-bottom:6px;';
  const progTrack = document.createElement('div'); progTrack.style.cssText = 'width:100%;height:8px;background:rgba(255,255,255,0.08);border-radius:4px;overflow:hidden;';
  const progFill = document.createElement('div'); progFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.5s ease;';
  progTrack.appendChild(progFill);
  const progPct = document.createElement('div'); progPct.textContent = '0%'; progPct.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);text-align:right;margin-top:4px;';
  progCard.appendChild(progLabel); progCard.appendChild(progTrack); progCard.appendChild(progPct);

  const outCard = document.createElement('div'); outCard.style.cssText = cardStyle;
  const outTitle = document.createElement('div'); outTitle.textContent = 'Result'; outTitle.style.cssText = 'font-weight:700;font-size:1rem;color:var(--text,#f3f4f6);';

  const resGrid = document.createElement('div'); resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';
  const makeRes = (label, valueId) => {
    const box = document.createElement('div'); box.style.cssText = 'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:4px;';
    const lbl = document.createElement('div'); lbl.textContent = label; lbl.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#9aa4b2);';
    const val = document.createElement('div'); val.id = valueId; val.textContent = '\\u2014';
    val.style.cssText = 'font-size:1.35rem;font-weight:700;color:var(--accent,#6366f1);font-family:monospace;';
    box.appendChild(lbl); box.appendChild(val); return box;
  };
  const theobromineRes = makeRes('Theobromine dose', 'resTheo');
  const riskRes = makeRes('Risk level', 'resRisk');
  const amountRes = makeRes('Amount (g chocolate)', 'resAmt');
  resGrid.appendChild(theobromineRes); resGrid.appendChild(riskRes); resGrid.appendChild(amountRes);

  const note = document.createElement('div'); note.id = 'resNote';
  note.textContent = 'Enter your dog\'s weight and chocolate details to check toxicity risk.';
  note.style.cssText = 'font-size:0.85rem;color:var(--text-muted,#9aa4b2);margin-top:8px;line-height:1.5;';

  const actRow = document.createElement('div'); actRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;';
  const copyBtn = document.createElement('button'); copyBtn.type = 'button'; copyBtn.textContent = 'Copy result';
  copyBtn.style.cssText = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  const dlBtn = document.createElement('button'); dlBtn.type = 'button'; dlBtn.textContent = 'Download result';
  dlBtn.style.cssText = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:700;cursor:pointer;';
  actRow.appendChild(copyBtn); actRow.appendChild(dlBtn);

  outCard.appendChild(outTitle); outCard.appendChild(resGrid); outCard.appendChild(note); outCard.appendChild(actRow);

  wrap.appendChild(disCard); wrap.appendChild(inCard); wrap.appendChild(progCard); wrap.appendChild(outCard);
  container.appendChild(wrap);

  const gEl = (id) => document.getElementById(id);
  const fNum = (el) => { const v = parseFloat((el && el.value) || ''); return isNaN(v) ? 0 : v; };

  const THEOBROMINE_PER_G = {
    milk: 1.5,
    dark: 5.5,
    semisweet: 6.0,
    baking: 15.0,
    cocoa: 20.0,
    white: 0.1
  };

  const round2 = (v) => Math.round(v * 100) / 100;

  const riskLevel = (dose) => {
    if (dose < 20) return { level: 'None', color: '#22c55e', next: 'Monitor your dog. No chocolate is safe, but this amount is unlikely to cause toxicity.' };
    if (dose < 40) return { level: 'Mild', color: '#eab308', next: 'Mild stomach upset possible. Call your vet for advice.' };
    if (dose < 60) return { level: 'Moderate', color: '#f59e0b', next: 'Contact a vet. Moderate toxicity signs are possible.' };
    if (dose < 100) return { level: 'Severe', color: '#ef4444', next: 'Seek veterinary care promptly. Severe toxicity signs are possible.' };
    return { level: 'Dangerous', color: '#b91c1c', next: 'Emergency — go to a vet or animal poison control right away.' };
  };

  const setResult = (id, text) => { const el = gEl(id); if (el) el.textContent = text; };
  const clearResults = () => { ['resTheo','resRisk','resAmt'].forEach(id => setResult(id, '\\u2014')); gEl('resNote').textContent = 'Enter your dog\'s weight and chocolate details to check toxicity risk.'; };

  const showProgress = (pct) => { progCard.style.display = ''; progFill.style.width = pct + '%'; progPct.textContent = pct + '%'; };
  const hideProgress = () => { progCard.style.display = 'none'; };

  const compute = () => {
    const weight = fNum(gEl('weight'));
    const unit = gEl('weightUnit').value;
    const type = gEl('chocType').value;
    const amount = fNum(gEl('amount'));
    const amtUnit = gEl('amountUnit').value;
    clearResults();
    if (weight <= 0 || amount <= 0) return;
    const weightKg = unit === 'lb' ? weight / 2.20462 : weight;
    const amountG = amtUnit === 'oz' ? amount * 28.3495 : amount;
    const theoPerG = THEOBROMINE_PER_G[type] || 0;
    const totalTheo = amountG * theoPerG;
    const dosePerKg = weightKg > 0 ? totalTheo / weightKg : 0;
    const risk = riskLevel(dosePerKg);
    setResult('resTheo', round2(dosePerKg) + ' mg/kg');
    setResult('resRisk', risk.level);
    setResult('resAmt', round2(amountG) + ' g');
    let noteText = risk.next + ' ';
    noteText += 'Estimated theobromine: ' + round2(totalTheo) + ' mg for ' + round2(weightKg) + ' kg dog.';
    if (dosePerKg >= 20) {
      noteText += ' Chocolate type: ' + type + '. Contact a vet before symptoms appear.';
    }
    gEl('resNote').textContent = noteText;
    gEl('resRisk').style.color = risk.color;
  };

  const runCalc = () => {
    showProgress(0); let p = 0;
    const tick = setInterval(() => { p += 20; showProgress(p); if (p >= 100) { clearInterval(tick); compute(); setTimeout(hideProgress, 300); } }, 60);
  };

  const getText = () => [
    'Dog Chocolate Toxicity Calculator \\u2014 Tools Maya',
    '==================================================',
    'Dog weight: ' + gEl('weight').value + ' ' + gEl('weightUnit').value.toUpperCase(),
    'Chocolate type: ' + gEl('chocType').value,
    'Amount eaten: ' + gEl('amount').value + ' ' + gEl('amountUnit').value,
    '',
    'Theobromine dose: ' + gEl('resTheo').textContent,
    'Risk level: ' + gEl('resRisk').textContent,
    'Amount (g): ' + gEl('resAmt').textContent,
    '',
    gEl('resNote').textContent,
    '',
    'Educational reference only \\u2014 contact a vet if your dog ate chocolate.'
  ].join('\\n');

  const copyText = () => {
    const lines = getText();
    navigator.clipboard.writeText(lines).then(() => { copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy result'; }, 1200); }).catch(() => {
      const ta = document.createElement('textarea'); ta.value = lines; ta.style.position = 'fixed'; ta.style.left = '-9999px'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy result'; }, 1200);
    });
  };

  const downloadText = () => {
    const content = getText();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'dog-chocolate-toxicity-result.txt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  calcBtn.addEventListener('click', runCalc);
  clearBtn.addEventListener('click', () => { gEl('weight').value = ''; gEl('chocType').value = 'milk'; gEl('amount').value = ''; gEl('amountUnit').value = 'g'; clearResults(); hideProgress(); });
  copyBtn.addEventListener('click', copyText);
  dlBtn.addEventListener('click', downloadText);
  [gEl('weight'), gEl('weightUnit'), gEl('chocType'), gEl('amount'), gEl('amountUnit')].forEach(el => el.addEventListener('input', compute));
}
