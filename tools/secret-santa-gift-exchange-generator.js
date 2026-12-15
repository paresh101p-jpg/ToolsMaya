// Tools Maya — Secret Santa & Christmas Gift Exchange Generator
// 100% client-side, no API, no signup, no ads, no eval, no innerHTML with untrusted input.
// Random derangement with exclusion pairs (no self-matching, no forbidden pairs).

const MAX_ATTEMPTS = 1000;

function parseNames(raw) {
  if (!raw) return [];
  return raw
    .split(/[\n,]+/)
    .map((n) => n.trim())
    .filter((n) => n.length > 0);
}

function parseExclusions(raw, names) {
  const nameSet = new Set(names);
  const exclusions = new Map(); // name -> Set of excluded names
  names.forEach((n) => exclusions.set(n, new Set()));

  if (!raw) return exclusions;

  const pairs = raw
    .split(/[\n;]+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  pairs.forEach((pair) => {
    const parts = pair.split(/[,/&-]/).map((p) => p.trim()).filter((p) => p.length > 0);
    if (parts.length === 2 && nameSet.has(parts[0]) && nameSet.has(parts[1])) {
      exclusions.get(parts[0]).add(parts[1]);
      exclusions.get(parts[1]).add(parts[0]);
    }
  });
  return exclusions;
}

// Fisher-Yates shuffle
function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Check if a giver->receiver mapping is valid (no self, no exclusions)
function isValidAssignment(givers, receivers, exclusions) {
  for (let i = 0; i < givers.length; i++) {
    const g = givers[i];
    const r = receivers[i];
    if (g === r) return false;
    const excluded = exclusions.get(g);
    if (excluded && excluded.has(r)) return false;
  }
  return true;
}

function generateAssignment(names, exclusions) {
  const n = names.length;
  if (n < 2) return null;

  // Quick impossibility check: if someone is excluded from everyone, impossible
  for (const g of names) {
    const excl = exclusions.get(g);
    if (excl && excl.size >= n - 1) return null; // excluded from self + everyone else
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const receivers = shuffle(names);
    if (isValidAssignment(names, receivers, exclusions)) {
      return receivers;
    }
  }
  return null;
}

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;min-width:0;';

const btnStyle =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--accent,#6366f1);background:var(--accent,#6366f1);color:#fff;font-weight:700;cursor:pointer;font-size:0.9rem;';

const btnOutline =
  'padding:10px 16px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.9rem;';

export function mount(container) {
  container.textContent = '';

  const root = document.createElement('div');

  // Intro
  const intro = document.createElement('div');
  intro.style.cssText = cardStyle;
  intro.innerHTML =
    '<div style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">Secret Santa & Christmas Gift Exchange Generator</div>' +
    '<div style="font-size:0.85rem;color:var(--muted);line-height:1.6;">Run a Secret Santa or Christmas gift exchange online. Enter participant names, set exclusion pairs (couples, boss-employee, siblings), and get random assignments with no self-matching. Includes shareable results, clipboard copy, and downloadable .txt summary. 100% client-side — no sign-up, no server.</div>';
  root.appendChild(intro);

  // --- Participant names section ---
  const namesSection = document.createElement('div');
  namesSection.style.cssText = cardStyle;
  const nsLabel = document.createElement('div');
  nsLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  nsLabel.textContent = 'Participant Names';
  namesSection.appendChild(nsLabel);

  const nsHint = document.createElement('div');
  nsHint.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:8px;';
  nsHint.textContent = 'Enter one name per line, or separate by commas (min. 2 people).';
  namesSection.appendChild(nsHint);

  const namesInp = document.createElement('textarea');
  namesInp.placeholder = 'Alice\nBob\nCharlie\nDiana';
  namesInp.style.cssText = inputStyle + 'height:120px;resize:vertical;font-family:inherit;';
  namesInp.value = 'Alice\nBob\nCharlie\nDiana';
  namesSection.appendChild(namesInp);
  root.appendChild(namesSection);

  // --- Exclusions section ---
  const exclSection = document.createElement('div');
  exclSection.style.cssText = cardStyle;
  const exLabel = document.createElement('div');
  exLabel.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  exLabel.textContent = 'Exclusion Pairs (optional)';
  exclSection.appendChild(exLabel);

  const exHint = document.createElement('div');
  exHint.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-bottom:8px;';
  exHint.textContent = 'Pairs who should NOT draw each other. One pair per line, e.g. Alice & Bob, or Alice/Bob.';
  exclSection.appendChild(exHint);

  const exclInp = document.createElement('textarea');
  exclInp.placeholder = 'Alice & Bob\nCharlie / Diana';
  exclInp.style.cssText = inputStyle + 'height:90px;resize:vertical;font-family:inherit;';
  exclSection.appendChild(exclInp);
  root.appendChild(exclSection);

  // --- Generate button ---
  const genBtn = document.createElement('button');
  genBtn.type = 'button';
  genBtn.textContent = 'Generate Assignments';
  genBtn.style.cssText = btnStyle + 'margin-top:10px;width:100%;';
  root.appendChild(genBtn);

  // Progress indicator
  const progressWrap = document.createElement('div');
  progressWrap.style.cssText = 'margin-top:10px;';
  const progressBar = document.createElement('div');
  progressBar.style.cssText = 'width:100%;height:8px;background:var(--border-outer);border-radius:4px;overflow:hidden;';
  const progressFill = document.createElement('div');
  progressFill.style.cssText = 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.3s ease;';
  progressBar.appendChild(progressFill);
  const progressText = document.createElement('div');
  progressText.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:4px;text-align:right;';
  progressText.textContent = 'Ready';
  progressWrap.appendChild(progressBar);
  progressWrap.appendChild(progressText);
  root.appendChild(progressWrap);

  // Results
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

  function renderResults() {
    setProgress(20, 'Reading names...');
    const names = parseNames(namesInp.value);
    const exclusions = parseExclusions(exclInp.value, names);

    results.textContent = '';

    if (names.length < 2) {
      const err = document.createElement('div');
      err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
      err.textContent = 'Please enter at least 2 participant names.';
      results.appendChild(err);
      setProgress(100, 'Need 2+ names');
      return;
    }

    setProgress(50, 'Generating assignments...');

    const receivers = generateAssignment(names, exclusions);

    if (!receivers) {
      const err = document.createElement('div');
      err.style.cssText = 'color:#ef4444;font-size:0.9rem;padding:12px;';
      err.textContent = 'Could not generate valid assignments. Try reducing exclusion pairs or adding more participants.';
      results.appendChild(err);
      setProgress(100, 'No valid assignment');
      return;
    }

    setProgress(90, 'Rendering results...');

    const h = document.createElement('div');
    h.style.cssText = 'font-size:1rem;font-weight:700;color:var(--text);margin-bottom:12px;';
    h.textContent = 'Secret Santa Assignments';
    results.appendChild(h);

    const list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:8px;';

    const lines = [];
    for (let i = 0; i < names.length; i++) {
      const giver = names[i];
      const receiver = receivers[i];

      const row = document.createElement('div');
      row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;display:flex;justify-content:space-between;align-items:center;gap:12px;';

      const left = document.createElement('div');
      left.style.cssText = 'font-size:0.95rem;color:var(--text);';
      left.textContent = escHtml(giver) + ' \u2192 ';

      const arrow = document.createElement('span');
      arrow.style.cssText = 'color:var(--muted);font-size:0.85rem;';
      arrow.textContent = '\u2192';

      const right = document.createElement('div');
      right.style.cssText = 'font-size:1rem;font-weight:700;color:var(--accent,#6366f1);';
      right.textContent = escHtml(receiver);

      row.appendChild(left);
      row.appendChild(arrow);
      row.appendChild(right);
      list.appendChild(row);

      lines.push(giver + ' \u2192 ' + receiver);
    }
    results.appendChild(list);

    // Actions
    const actions = document.createElement('div');
    actions.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Results';
    copyBtn.style.cssText = btnOutline;
    copyBtn.addEventListener('click', () => {
      const text = lines.join('\n');
      navigator.clipboard.writeText(text).then(() => {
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
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'secret-santa-assignments.txt';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    actions.appendChild(downloadBtn);

    const shareNote = document.createElement('div');
    shareNote.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:8px;';
    shareNote.textContent = 'Share the names list with participants so everyone can verify their assignment.';
    actions.appendChild(shareNote);

    results.appendChild(actions);

    setProgress(100, 'Complete');
  }

  genBtn.addEventListener('click', renderResults);

  renderResults();
}
