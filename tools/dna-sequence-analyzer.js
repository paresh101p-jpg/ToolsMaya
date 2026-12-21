export function mount(container) {
  container.replaceChildren('');

  const wrap = document.createElement('div');
  wrap.style.cssText =
    'max-width:760px;margin:0 auto;display:grid;gap:16px;font-family:inherit;';

  const cardStyle =
    'background:var(--surface,#141824);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:14px;padding:18px;';
  const labelStyle =
    'display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;color:var(--text-muted,#9aa4b2);';
  const inputStyle =
    'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.14));background:var(--bg,#0d1117);color:var(--text,#f3f4f6);font-size:0.9rem;font-family:monospace;';
  const btnStyle =
    'padding:10px 16px;border-radius:10px;border:none;background:var(--accent,#6366f1);color:#fff;font-weight:600;cursor:pointer;font-size:0.9rem;';
  const btnStyleOutline =
    'padding:10px 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,0.2));background:transparent;color:var(--text,#f3f4f6);font-weight:600;cursor:pointer;font-size:0.9rem;';
  const resultStyle =
    'background:var(--bg,#0d1117);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:10px;padding:14px;font-family:monospace;font-size:0.88rem;color:var(--text,#f3f4f6);white-space:pre-wrap;word-break:break-word;';
  const statStyle =
    'display:flex;gap:8px;flex-wrap:wrap;';
  const statItemStyle =
    'background:var(--surface,#141824;border:1px solid var(--border,rgba(255,255,255,0.1)));border-radius:10px;padding:10px 14px;font-size:0.85rem;color:var(--text,#f3f4f6);min-width:90px;text-align:center;';

  /* ---------- input card ---------- */
  const inCard = document.createElement('div');
  inCard.style.cssText = cardStyle + 'display:grid;gap:12px;';

  const lbl = document.createElement('label');
  lbl.textContent = 'DNA Sequence';
  lbl.style.cssText = labelStyle;

  const hint = document.createElement('p');
  hint.textContent =
    'Paste or type a DNA sequence (A, T, G, C). Lowercase is accepted; spaces and line breaks are ignored.';
  hint.style.cssText =
    'font-size:0.8rem;color:var(--text-muted,#9aa4b2);margin:0;line-height:1.4;';

  const inArea = document.createElement('textarea');
  inArea.rows = 7;
  inArea.placeholder = 'ATGGCCATTGTAATGGGCCGCTG...';
  inArea.style.cssText = inputStyle + 'resize:vertical;';

  const fastaNote = document.createElement('p');
  fastaNote.textContent =
    'Tip: a FASTA header line starting with ">" is accepted and stripped automatically.';
  fastaNote.style.cssText =
    'font-size:0.78rem;color:var(--text-muted,#9aa4b2);margin:0;font-style:italic;';

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';

  const analyseBtn = document.createElement('button');
  analyseBtn.type = 'button';
  analyseBtn.textContent = 'Analyse Sequence';
  analyseBtn.style.cssText = btnStyle;

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = '✕ Clear';
  clearBtn.style.cssText = btnStyleOutline;

  btnRow.appendChild(analyseBtn);
  btnRow.appendChild(clearBtn);

  inCard.appendChild(lbl);
  inCard.appendChild(hint);
  inCard.appendChild(inArea);
  inCard.appendChild(fastaNote);
  inCard.appendChild(btnRow);

  /* ---------- progress bar ---------- */
  const progWrap = document.createElement('div');
  progWrap.style.cssText =
    'width:100%;background:rgba(255,255,255,0.08);border-radius:8px;height:8px;overflow:hidden;display:none;';
  const progBar = document.createElement('div');
  progBar.style.cssText =
    'background:var(--accent,#6366f1);height:100%;width:0%;transition:width 0.3s ease;';
  progWrap.appendChild(progBar);
  const progLabel = document.createElement('div');
  progLabel.style.cssText =
    'font-size:0.78rem;color:var(--text-muted,#9aa4b2);text-align:right;margin-top:2px;';
  progLabel.textContent = '0%';

  /* ---------- stats card ---------- */
  const statsCard = document.createElement('div');
  statsCard.style.cssText = cardStyle + 'display:grid;gap:10px;';
  const statsLbl = document.createElement('label');
  statsLbl.textContent = 'Quick Stats';
  statsLbl.style.cssText = labelStyle;
  const statsWrap = document.createElement('div');
  statsWrap.style.cssText = statStyle;
  const statLength = makeStat('Length', '0 bp');
  const statGC = makeStat('GC content', '0%');
  const statAT = makeStat('AT content', '0%');
  const statMW = makeStat('Mol. weight', '0 Da');
  statsWrap.appendChild(statLength);
  statsWrap.appendChild(statGC);
  statsWrap.appendChild(statAT);
  statsWrap.appendChild(statMW);
  statsCard.appendChild(statsLbl);
  statsCard.appendChild(statsWrap);

  /* ---------- results card ---------- */
  const resCard = document.createElement('div');
  resCard.style.cssText = cardStyle + 'display:grid;gap:12px;';
  const resLbl = document.createElement('label');
  resLbl.textContent = 'Analysis Results';
  resLbl.style.cssText = labelStyle;

  const outArea = document.createElement('textarea');
  outArea.rows = 9;
  outArea.readOnly = true;
  outArea.style.cssText = resultStyle;

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Result';
  copyBtn.style.cssText = btnStyleOutline + 'justify-self:start;';

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.textContent = 'Download .txt';
  dlBtn.style.cssText = btnStyleOutline + 'justify-self:start;';

  const actRow = document.createElement('div');
  actRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;';
  actRow.appendChild(copyBtn);
  actRow.appendChild(dlBtn);

  resCard.appendChild(resLbl);
  resCard.appendChild(outArea);
  resCard.appendChild(actRow);

  wrap.appendChild(inCard);
  wrap.appendChild(progWrap);
  wrap.appendChild(progLabel);
  wrap.appendChild(statsCard);
  wrap.appendChild(resCard);
  container.appendChild(wrap);

  /* ---------- helpers ---------- */
  function makeStat(name, value) {
    const el = document.createElement('div');
    el.style.cssText = statItemStyle;
    el.innerHTML =
      '<div style="font-size:0.7rem;color:var(--text-muted,#9aa4b2);text-transform:uppercase;letter-spacing:0.04em;">' +
      escapeHtml(name) +
      '</div>' +
      '<div style="font-weight:700;font-size:1rem;margin-top:2px;">' +
      escapeHtml(value) +
      '</div>';
    return el;
  }

  function setStat(el, value) {
    el.children[1].textContent = value;
  }

  function cleanSequence(raw) {
    if (!raw) return '';
    // Remove FASTA header lines starting with >
    let s = raw
      .split('\n')
      .filter((line) => !line.trim().startsWith('>'))
      .join('');
    // Keep only ATCG (case-insensitive), drop everything else
    s = s.replace(/[^ATCGatcg]/g, '');
    return s.toUpperCase();
  }

  const COMPLEMENT = { A: 'T', T: 'A', G: 'C', C: 'G' };

  function reverseComplement(seq) {
    let out = '';
    for (let i = seq.length - 1; i >= 0; i--) {
      out += COMPLEMENT[seq[i]] || seq[i];
    }
    return out;
  }

  function transcribe(seq) {
    return seq.replace(/T/g, 'U');
  }

  const CODON_TABLE = {
    TTT: 'F', TCT: 'S', TAT: 'Y', TGT: 'C',
    TTC: 'F', TCC: 'S', TAC: 'Y', TGC: 'C',
    TTA: 'L', TCA: 'S', TAA: '*', TGA: '*',
    TTG: 'L', TCG: 'S', TAG: '*', TGG: 'W',
    CTT: 'L', CCT: 'P', CAT: 'H', CGT: 'R',
    CTC: 'L', CCC: 'P', CAC: 'H', CGC: 'R',
    CTA: 'L', CCA: 'P', CAA: 'Q', CGA: 'R',
    CTG: 'L', CCG: 'P', CAG: 'Q', CGG: 'R',
    ATT: 'I', ACT: 'T', AAT: 'N', AGT: 'S',
    ATC: 'I', ACC: 'T', AAC: 'N', AGC: 'S',
    ATA: 'I', ACA: 'T', AAA: 'K', AGA: 'R',
    ATG: 'M', ACG: 'T', AAG: 'K', AGG: 'R',
    GTT: 'V', GCT: 'A', GAT: 'D', GGT: 'G',
    GTC: 'V', GCC: 'A', GAC: 'D', GGC: 'G',
    GTA: 'V', GCA: 'A', GAA: 'E', GGA: 'G',
    GTG: 'V', GCG: 'A', GAG: 'E', GGG: 'G'
  };

  function translate(seq) {
    let aa = '';
    for (let i = 0; i + 2 < seq.length; i += 3) {
      const codon = seq.slice(i, i + 3);
      aa += CODON_TABLE[codon] || 'X';
    }
    return aa;
  }

  const MW = { A: 313.21, T: 304.2, G: 329.21, C: 289.18 };

  function molecularWeight(seq) {
    let mw = 0;
    for (let i = 0; i < seq.length; i++) {
      mw += MW[seq[i]] || 0;
    }
    // subtract water for each phosphodiester bond (n-1)
    if (seq.length > 1) mw -= 18.015 * (seq.length - 1);
    return mw;
  }

  function codonFrequency(seq) {
    const freq = {};
    let total = 0;
    for (let i = 0; i + 2 < seq.length; i += 3) {
      const codon = seq.slice(i, i + 3);
      freq[codon] = (freq[codon] || 0) + 1;
      total++;
    }
    const rows = Object.entries(freq)
      .map(([codon, count]) => ({
        codon,
        count,
        pct: total ? ((count / total) * 100).toFixed(1) : '0.0',
        aa: CODON_TABLE[codon] || '?'
      }))
      .sort((a, b) => b.count - a.count);
    return { rows, total };
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function showProgress(pct, label) {
    progWrap.style.display = 'block';
    progBar.style.width = pct + '%';
    progLabel.textContent = label;
  }

  function hideProgress() {
    progWrap.style.display = 'none';
    progLabel.textContent = '0%';
  }

  function runAnalysis() {
    const raw = inArea.value;
    const seq = cleanSequence(raw);

    if (!seq) {
      setStat(statLength, '0 bp');
      setStat(statGC, '0%');
      setStat(statAT, '0%');
      setStat(statMW, '0 Da');
      outArea.value =
        'Enter a DNA sequence containing A, T, G, or C bases, then click Analyse Sequence.';
      hideProgress();
      return;
    }

    showProgress(20, 'Cleaning sequence…');

    const length = seq.length;
    let a = 0, t = 0, g = 0, c = 0;
    for (let i = 0; i < length; i++) {
      const b = seq[i];
      if (b === 'A') a++;
      else if (b === 'T') t++;
      else if (b === 'G') g++;
      else if (b === 'C') c++;
    }

    showProgress(45, 'Computing stats…');
    const gc = ((g + c) / length) * 100;
    const at = ((a + t) / length) * 100;
    const mw = molecularWeight(seq);

    showProgress(70, 'Transcribing & translating…');
    const revComp = reverseComplement(seq);
    const mrna = transcribe(seq);
    const protein = translate(mrna);
    const cf = codonFrequency(seq);

    showProgress(100, 'Done');

    setStat(statLength, length + ' bp');
    setStat(statGC, gc.toFixed(1) + '%');
    setStat(statAT, at.toFixed(1) + '%');
    setStat(statMW, mw.toFixed(0) + ' Da');

    const lines = [];
    lines.push('=== DNA Sequence Analysis ===');
    lines.push('');
    lines.push('Input length: ' + length + ' bp');
    lines.push('GC content: ' + gc.toFixed(2) + '%');
    lines.push('AT content: ' + at.toFixed(2) + '%');
    lines.push('A: ' + a + '  T: ' + t + '  G: ' + g + '  C: ' + c);
    lines.push('Estimated molecular weight: ' + mw.toFixed(2) + ' Da');
    lines.push('');
    lines.push('--- Reverse complement (5\' to 3\') ---');
    lines.push(wrapSeq(revComp));
    lines.push('');
    lines.push('--- Transcription (DNA -> mRNA) ---');
    lines.push(wrapSeq(mrna));
    lines.push('');
    lines.push('--- Translation (mRNA -> protein, standard code) ---');
    lines.push(protein || '(no complete codons)');
    lines.push('');
    lines.push('--- Codon frequency ---');
    if (cf.rows.length) {
      lines.push('Codon  Count  %    AA');
      for (const r of cf.rows) {
        lines.push(
          r.codon.padEnd(6) +
          r.count.toString().padStart(5) +
          '  ' +
          r.pct.padStart(5) +
          '  ' +
          r.aa
        );
      }
      lines.push('Total codons: ' + cf.total);
    } else {
      lines.push('(no complete codons)');
    }
    lines.push('');
    lines.push('--- Notes ---');
    lines.push('* = stop codon in translation.');
    lines.push('Molecular weight is an estimate for single-stranded DNA.');
    lines.push('Everything is calculated locally in your browser.');

    outArea.value = lines.join('\n');
  }

  function wrapSeq(seq, width = 60) {
    const lines = [];
    for (let i = 0; i < seq.length; i += width) {
      lines.push(seq.slice(i, i + width));
    }
    return lines.join('\n') || '(empty)';
  }

  analyseBtn.addEventListener('click', runAnalysis);

  clearBtn.addEventListener('click', () => {
    inArea.value = '';
    outArea.value = '';
    setStat(statLength, '0 bp');
    setStat(statGC, '0%');
    setStat(statAT, '0%');
    setStat(statMW, '0 Da');
    hideProgress();
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outArea.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1200);
    } catch {
      outArea.select();
      try { document.execCommand('copy'); } catch {}
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1200);
    }
  });

  dlBtn.addEventListener('click', () => {
    const text = outArea.value;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dna-sequence-analysis.txt';
    a.click();
    URL.revokeObjectURL(url);
  });

  /* initial empty state */
  setStat(statLength, '0 bp');
  setStat(statGC, '0%');
  setStat(statAT, '0%');
  setStat(statMW, '0 Da');
  outArea.value =
    'Enter a DNA sequence above and click Analyse Sequence.';
}
