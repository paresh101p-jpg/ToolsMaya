// Tools Maya — New Year Savings Goal Calculator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.

const cardStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';
const btnStyle = 'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#10b981);background:var(--accent,#10b981);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';
const btnOutline = 'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';
const inputStyle = 'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

export function mount(container) {
  container.textContent = '';
  const root = document.createElement('div');

  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">New Year Savings Goal Calculator</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Calculate how much to save monthly for your New Year goals. Enter target amount, timeline, and current savings to get monthly savings requirement and projected totals. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  const targetSection = document.createElement('div');
  targetSection.style.cssText = cardStyle;
  const tLabel = document.createElement('div');
  tLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  tLabel.textContent = 'Target Savings Amount (₹)';
  targetSection.appendChild(tLabel);
  const targetInp = document.createElement('input');
  targetInp.type = 'number';
  targetInp.placeholder = 'e.g. 200000';
  targetInp.value = '200000';
  targetInp.style.cssText = inputStyle;
  targetSection.appendChild(targetInp);
  root.appendChild(targetSection);

  const timelineSection = document.createElement('div');
  timelineSection.style.cssText = cardStyle;
  const tlLabel = document.createElement('div');
  tlLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  tlLabel.textContent = 'Timeline (months)';
  timelineSection.appendChild(tlLabel);
  const timelineInp = document.createElement('input');
  timelineInp.type = 'number';
  timelineInp.placeholder = 'e.g. 12';
  timelineInp.value = '12';
  timelineInp.style.cssText = inputStyle;
  timelineSection.appendChild(timelineInp);
  root.appendChild(timelineSection);

  const currentSection = document.createElement('div');
  currentSection.style.cssText = cardStyle;
  const cLabel = document.createElement('div');
  cLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
  cLabel.textContent = 'Current Savings (₹) (optional)';
  currentSection.appendChild(cLabel);
  const currentInp = document.createElement('input');
  currentInp.type = 'number';
  currentInp.placeholder = 'e.g. 20000';
  currentInp.style.cssText = inputStyle;
  currentSection.appendChild(currentInp);
  root.appendChild(currentSection);

  const calcBtn = document.createElement('button');
  calcBtn.type = 'button';
  calcBtn.textContent = 'Calculate Savings Plan';
  calcBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(calcBtn);

  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#10b981);transition:width 0.3s ease;';
  progressBar.appendChild(progressFill);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;';
  progressText.textContent = 'Ready';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  const results = document.createElement('div');
  results.style.cssText = cardStyle;
  root.appendChild(results);
  container.appendChild(root);

  function setProgress(pct, text) {
    progressFill.style.width = pct + '%';
    progressText.textContent = text;
  }

  function escHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  calcBtn.addEventListener('click', () => {
    setProgress(30, 'Calculating...');
    results.textContent = '';

    const target = parseFloat(targetInp.value) || 0;
    const months = parseInt(timelineInp.value, 10) || 0;
    const current = parseFloat(currentInp.value) || 0;

    if (target <= 0 || months <= 0) {
      const err = document.createElement('div');
      err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
      err.textContent = 'Please enter valid target amount and timeline.';
      results.appendChild(err);
      setProgress(100, 'Invalid input');
      return;
    }

    setProgress(70, 'Rendering results...');

    const remaining = Math.max(0, target - current);
    const monthly = remaining / months;
    const weekly = remaining / (months * 4.33);
    const daily = remaining / (months * 30);

    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:12px;';
    h.textContent = 'Savings Plan Summary';
    results.appendChild(h);

    const statRow = document.createElement('div');
    statRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;';
    const stats = [
      { label: 'Target Amount', value: '₹' + target.toFixed(0) },
      { label: 'Remaining Needed', value: '₹' + remaining.toFixed(0) },
      { label: 'Monthly Savings', value: '₹' + monthly.toFixed(0) },
      { label: 'Timeline', value: months + ' months' }
    ];
    stats.forEach((s) => {
      const card = document.createElement('div');
      card.style.cssText = 'flex:1;min-width:110px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;text-align:center;';
      const val = document.createElement('div');
      val.style.cssText = 'font-size:1.1rem;font-weight:700;color:var(--accent,#10b981);';
      val.textContent = s.value;
      const lab = document.createElement('div');
      lab.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;';
      lab.textContent = s.label;
      card.appendChild(val);
      card.appendChild(lab);
      statRow.appendChild(card);
    });
    results.appendChild(statRow);

    const breakdown = document.createElement('div');
    breakdown.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px;margin-bottom:14px;';
    const bLabel = document.createElement('div');
    bLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    bLabel.textContent = 'Breakdown';
    breakdown.appendChild(bLabel);
    const rows = [
      { label: 'Per Month', value: '₹' + monthly.toFixed(0) },
      { label: 'Per Week', value: '₹' + weekly.toFixed(0) },
      { label: 'Per Day', value: '₹' + daily.toFixed(0) }
    ];
    rows.forEach((r) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-outer);font-size:0.88rem;';
      const l = document.createElement('span');
      l.textContent = r.label;
      l.style.cssText = 'color:var(--text);';
      const v = document.createElement('span');
      v.textContent = r.value;
      v.style.cssText = 'font-weight:700;color:var(--accent,#10b981);';
      row.appendChild(l);
      row.appendChild(v);
      breakdown.appendChild(row);
    });
    results.appendChild(breakdown);

    const feasibility = document.createElement('div');
    feasibility.style.cssText = 'margin-top:10px;font-size:0.88rem;padding:10px;border-radius:8px;';
    const monthlyIncome = monthly * 12;
    if (monthly > 50000) {
      feasibility.style.cssText += 'background:#fef2f2;color:#991b1b;border:1px solid #fecaca;';
      feasibility.textContent = '⚠ High monthly savings required (₹' + monthly.toFixed(0) + '). Consider extending timeline or reducing target.';
    } else if (monthly > 20000) {
      feasibility.style.cssText += 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;';
      feasibility.textContent = '⚡ Moderate monthly savings (₹' + monthly.toFixed(0) + '). Achievable with budget discipline.';
    } else {
      feasibility.style.cssText += 'background:#f0fdf4;color:#166534;border:1px solid #bbf7d0;';
      feasibility.textContent = '✓ Easy monthly savings (₹' + monthly.toFixed(0) + '). Very achievable!';
    }
    results.appendChild(feasibility);

    const tipsSection = document.createElement('div');
    tipsSection.style.cssText = cardStyle;
    const tipsLabel = document.createElement('div');
    tipsLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:8px;';
    tipsLabel.textContent = 'Savings Tips';
    tipsSection.appendChild(tipsLabel);
    const tips = [
      'Automate monthly transfers to a savings account.',
      'Cut one subscription or dining-out expense to free up savings.',
      'Use the 50/30/20 rule: 20% of income for savings.',
      'Track progress monthly and adjust as needed.'
    ];
    tips.forEach((tip) => {
      const row = document.createElement('div');
      row.style.cssText = 'font-size:0.88rem;color:var(--muted);padding:6px 0;border-bottom:1px solid var(--border-outer);';
      row.textContent = '• ' + tip;
      tipsSection.appendChild(row);
    });
    results.appendChild(tipsSection);

    const actions = document.createElement('div');
    actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Summary';
    copyBtn.style.cssText = btnOutline;
    copyBtn.addEventListener('click', () => {
      const lines = ['New Year Savings Goal', 'Target: ₹' + target.toFixed(0), 'Current Savings: ₹' + current.toFixed(0), 'Remaining: ₹' + remaining.toFixed(0), 'Timeline: ' + months + ' months', 'Monthly Savings: ₹' + monthly.toFixed(0), 'Per Week: ₹' + weekly.toFixed(0), 'Per Day: ₹' + daily.toFixed(0)];
      navigator.clipboard.writeText(lines.join('\n')).then(() => {
        const old = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = old; }, 1500);
      });
    });
    actions.appendChild(copyBtn);
    const downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.textContent = 'Download .txt';
    downloadBtn.style.cssText = btnOutline;
    downloadBtn.addEventListener('click', () => {
      const lines = ['New Year Savings Goal', 'Target: ₹' + target.toFixed(0), 'Monthly Savings: ₹' + monthly.toFixed(0), 'Timeline: ' + months + ' months'];
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'new-year-savings-plan.txt';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    actions.appendChild(downloadBtn);
    results.appendChild(actions);

    setProgress(100, 'Complete');
  });

  calcBtn.click();
}