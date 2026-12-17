/*
 * ATS Resume Score Checker — 100% client-side.
 * Paste a resume and a job description to get an instant keyword match score,
 * missing keywords, section checks and ATS tips. No upload, no signup, no API key.
 */

const STOPWORDS = new Set([
  'a','about','above','after','again','against','all','am','an','and','any','are','aren\'t','as','at','be','because','been','before','being','below','between','both','but','by','can\'t','cannot','could','couldn\'t','did','didn\'t','do','does','doesn\'t','doing','don\'t','down','during','each','few','for','from','further','had','hadn\'t','has','hasn\'t','have','haven\'t','having','he','he\'d','he\'ll','he\'s','her','here','here\'s','hers','herself','him','himself','his','how','how\'s','i','i\'d','i\'ll','i\'m','i\'ve','if','in','into','is','isn\'t','it','it\'s','its','itself','let\'s','me','more','most','mustn\'t','my','myself','no','nor','not','of','off','on','once','only','or','other','ought','our','ours','ourselves','out','over','own','same','shan\'t','she','she\'d','she\'ll','she\'s','should','shouldn\'t','so','some','such','than','that','that\'s','the','their','theirs','them','themselves','then','there','there\'s','these','they','they\'d','they\'ll','they\'re','they\'ve','this','those','through','to','too','under','until','up','very','was','wasn\'t','we','we\'d','we\'ll','we\'re','we\'ve','were','weren\'t','what','what\'s','when','when\'s','where','where\'s','which','while','who','who\'s','whom','why','why\'s','with','won\'t','would','wouldn\'t','you','you\'d','you\'ll','you\'re','you\'ve','your','yours','yourself','yourselves'
]);

const SAMPLE_RESUME = `Alex Rivera
Product Designer
alex.rivera@email.com | (555) 123-4567 | linkedin.com/in/alexrivera | behance.net/alexrivera

SUMMARY
Product designer with 5 years of experience creating user-centered web and mobile experiences. Skilled in Figma, user research, usability testing and design systems. Shipped features used by 200k+ monthly active users.

EXPERIENCE
Senior Product Designer | Nimble Labs | 2022 - Present
- Led end-to-end design of a B2B dashboard used by 500+ enterprise customers.
- Built and maintained a Figma design system adopted across 4 product teams.
- Ran usability studies and A/B tests that improved checkout completion by 18%.

Product Designer | CloudFlow | 2019 - 2022
- Designed mobile-first responsive interfaces for iOS, Android and web.
- Collaborated with engineers and product managers in bi-weekly Scrum ceremonies.
- Delivered wireframes, prototypes and high-fidelity mockups on tight deadlines.

EDUCATION
Bachelor of Fine Arts in Graphic Design | Metro University | 2019

SKILLS
Figma, Sketch, Adobe XD, user research, usability testing, prototyping, design systems, HTML, CSS, CSS`;

const SAMPLE_JD = `We are hiring a Product Designer to join our growing product team. You will own the design of web and mobile experiences from concept to final UI. Proficiency in Figma and design systems is required, along with experience running user research and usability testing. You will collaborate closely with engineers and product managers in an agile Scrum environment. Bonus points for HTML/CSS knowledge and experience with A/B testing.`;

// ---------- helpers ----------

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter(w => w.length >= 3 && !STOPWORDS.has(w));
}

function freqMap(words) {
  const m = {};
  for (const w of words) m[w] = (m[w] || 0) + 1;
  return m;
}

function topKeys(map, limit) {
  return Object.keys(map)
    .sort((a, b) => map[b] - map[a] || a.localeCompare(b))
    .slice(0, limit);
}

function compute(resume, jd) {
  const rWords = tokenize(resume);
  const jWords = tokenize(jd);
  const rFreq = freqMap(rWords);
  const jFreq = freqMap(jWords);

  const jdKeys = Object.keys(jFreq);
  const matched = [];
  const missing = [];
  let matchedWeight = 0, totalWeight = 0;

  for (const k of jdKeys) {
    const w = jFreq[k];
    totalWeight += w;
    if (rFreq[k] > 0) { matched.push(k); matchedWeight += w; }
    else { missing.push(k); }
  }

  const score = totalWeight === 0 ? 0 : Math.round((matchedWeight / totalWeight) * 100);
  const common = topKeys(jFreq, 20).filter(k => rFreq[k] > 0);
  const missingTop = missing.sort((a, b) => jFreq[b] - jFreq[a]).slice(0, 20);

  const sections = [
    { id: 'contact', name: 'Contact info', re: /(@|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b|linkedin|github)/i, hint: 'Add email, phone and LinkedIn near the top.' },
    { id: 'summary', name: 'Summary / Objective', re: /summary|objective|profile/i, hint: 'Add a 2-4 line professional summary under your contact info.' },
    { id: 'experience', name: 'Experience', re: /experience|work history|employment|worked at/i, hint: 'List roles with company, dates and bullet achievements.' },
    { id: 'education', name: 'Education', re: /education|university|college|degree|bachelor|master/i, hint: 'Add your degree, school and graduation year.' },
    { id: 'skills', name: 'Skills', re: /skills|technical skills|tools|technologies/i, hint: 'Add a skills section with tools and technologies you use.' }
  ];

  const sectionResults = sections.map(s => ({
    name: s.name,
    found: s.re.test(resume),
    hint: s.hint
  }));

  return {
    score,
    resumeWords: rWords.length,
    jdWords: jWords.length,
    resumeUnique: Object.keys(rFreq).length,
    jdUnique: jdKeys.length,
    matched: matched.length,
    missing: missingTop,
    common,
    sections: sectionResults
  };
}

function verdictText(score) {
  if (score >= 80) return { text: 'Strong match', color: 'var(--success)' };
  if (score >= 60) return { text: 'Good match', color: '#16a34a' };
  if (score >= 40) return { text: 'Partial match', color: '#ca8a04' };
  return { text: 'Weak match', color: 'var(--danger)' };
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 6px;font-size:1.05rem;">ATS Resume Score Checker</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;opacity:0.82;line-height:1.55;">Paste your resume and the job description. The tool compares keywords, finds missing keywords, checks resume sections and gives ATS formatting tips — everything runs in your browser. Nothing is uploaded.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Resume text</label>
            <textarea id="ars-resume" rows="8" spellcheck="false" style="width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;min-height:220px;resize:vertical;"></textarea>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button type="button" id="ars-resume-sample" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;">Load sample resume</button>
              <button type="button" id="ars-resume-clear" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;">Clear</button>
            </div>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Job description</label>
            <textarea id="ars-jd" rows="8" spellcheck="false" style="width:100%;padding:10px 12px;margin-top:6px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;min-height:220px;resize:vertical;"></textarea>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button type="button" id="ars-jd-sample" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;">Load sample JD</button>
              <button type="button" id="ars-jd-clear" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;">Clear</button>
            </div>
          </div>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="ars-calc" style="padding:12px 20px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.95rem;font-weight:800;cursor:pointer;">Calculate ATS Score</button>
          <button type="button" id="ars-clear-all" style="padding:10px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;">Clear all</button>
        </div>
        <div id="ars-progress-wrap" style="display:none;margin-top:10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span id="ars-progress-text">Scoring…</span><span id="ars-progress-pct">0%</span></div>
          <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="ars-progress-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .2s;"></div></div>
        </div>
        <div id="ars-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
      </section>

      <section id="ars-results" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:none;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">ATS Score Report</h3>
        <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end;">
          <div style="font-size:2.6rem;font-weight:900;line-height:1;"><span id="ars-score">--</span><span style="font-size:1.1rem;font-weight:700;color:var(--muted);">%</span></div>
          <div style="font-size:0.8rem;opacity:0.8;">Match verdict</div>
          <div id="ars-verdict" style="font-size:1.15rem;font-weight:800;">--</div>
        </div>
        <div style="margin-top:8px;">
          <div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="ars-score-bar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--primary),#22c55e);transition:width .4s;"></div></div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;">
          <div>
            <div style="font-size:0.8rem;opacity:0.8;margin-bottom:6px;">Missing keywords (top 20)</div>
            <div id="ars-missing" style="display:flex;flex-wrap:wrap;gap:6px;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:8px 10px;min-height:34px;">—</div>
          </div>
          <div>
            <div style="font-size:0.8rem;opacity:0.8;margin-bottom:6px;">Common keywords (top 20)</div>
            <div id="ars-common" style="display:flex;flex-wrap:wrap;gap:6px;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);border-radius:10px;padding:8px 10px;min-height:34px;">—</div>
          </div>
        </div>

        <div style="margin-top:12px;">
          <div style="font-size:0.8rem;opacity:0.8;margin-bottom:6px;">Resume sections</div>
          <div style="overflow-x:auto;border:1px solid var(--border-outer);border-radius:10px;">
            <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
              <thead>
                <tr style="text-align:left;">
                  <th style="padding:8px 10px;border-bottom:1px solid var(--border-outer);color:var(--muted);">Section</th>
                  <th style="padding:8px 10px;border-bottom:1px solid var(--border-outer);color:var(--muted);">Status</th>
                  <th style="padding:8px 10px;border-bottom:1px solid var(--border-outer);color:var(--muted);">Tip</th>
                </tr>
              </thead>
              <tbody id="ars-sections"></tbody>
            </table>
          </div>
        </div>

        <div style="margin-top:12px;">
          <div style="font-size:0.8rem;opacity:0.8;margin-bottom:6px;">Quick stats</div>
          <div id="ars-stats" style="font-size:0.85rem;line-height:1.7;color:var(--text);"></div>
        </div>

        <div style="margin-top:12px;">
          <div style="font-size:0.8rem;opacity:0.8;margin-bottom:6px;">ATS formatting tips</div>
          <ul id="ars-tips" style="font-size:0.85rem;line-height:1.7;margin:0;padding-left:18px;color:var(--text);"></ul>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" id="ars-copy-report" style="padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.88rem;font-weight:700;cursor:pointer;">Copy report</button>
          <button type="button" id="ars-download-report" style="padding:12px 18px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:0.9rem;font-weight:800;cursor:pointer;">Download .txt report</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const progressWrap = $('ars-progress-wrap');

  function setProgress(pct, text) {
    progressWrap.style.display = 'block';
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    $('ars-progress-bar').style.width = p + '%';
    $('ars-progress-pct').textContent = p + '%';
    $('ars-progress-text').textContent = text || 'Scoring…';
  }
  function hideProgress() { progressWrap.style.display = 'none'; }
  function setNote(msg, color) { $('ars-note').textContent = msg; $('ars-note').style.color = color || 'var(--muted)'; }

  function fillList(el, items, emptyText, color) {
    el.innerHTML = '';
    if (!items || items.length === 0) {
      const span = document.createElement('span');
      span.style.cssText = 'font-size:0.8rem;opacity:0.6;';
      span.textContent = emptyText;
      el.appendChild(span);
      return;
    }
    for (const k of items) {
      const chip = document.createElement('span');
      chip.style.cssText = 'font-size:0.78rem;padding:4px 8px;border-radius:999px;background:var(--bg);color:var(--text);border:1px solid var(--border-outer);white-space:nowrap;';
      chip.textContent = escapeHtml(k);
      el.appendChild(chip);
    }
  }

  function verdictColor(score) {
    const v = verdictText(score);
    return v.color;
  }

  $('ars-resume-sample').addEventListener('click', () => { $('ars-resume').value = SAMPLE_RESUME; setNote('Sample resume loaded.', 'var(--success)'); });
  $('ars-jd-sample').addEventListener('click', () => { $('ars-jd').value = SAMPLE_JD; setNote('Sample job description loaded.', 'var(--success)'); });
  $('ars-resume-clear').addEventListener('click', () => { $('ars-resume').value = ''; });
  $('ars-jd-clear').addEventListener('click', () => { $('ars-jd').value = ''; });
  $('ars-clear-all').addEventListener('click', () => {
    $('ars-resume').value = '';
    $('ars-jd').value = '';
    $('ars-results').style.display = 'none';
    setNote('Cleared.', 'var(--muted)');
  });

  $('ars-calc').addEventListener('click', () => {
    const resume = $('ars-resume').value.trim();
    const jd = $('ars-jd').value.trim();
    if (!resume || !jd) {
      setNote('Please paste both your resume and the job description.', 'var(--danger)');
      return;
    }
    $('ars-results').style.display = 'none';
    setProgress(10, 'Reading documents…');
    setNote('');

    // Real calculation happens now (synchronous, instant).
    const result = compute(resume, jd);

    // Live progress animation while results prepare.
    setProgress(45, 'Scoring keywords…');
    setTimeout(() => {
      setProgress(75, 'Building report…');
      setTimeout(() => {
        renderResults(result);
        setProgress(100, 'Done');
        setNote('Score ready — your resume never left your device.', 'var(--success)');
        setTimeout(hideProgress, 700);
      }, 200);
    }, 200);
  });

  function renderResults(r) {
    const v = verdictText(r.score);
    $('ars-score').textContent = r.score;
    $('ars-verdict').textContent = v.text;
    $('ars-verdict').style.color = v.color;
    $('ars-score-bar').style.width = r.score + '%';

    fillList($('ars-missing'), r.missing, 'No missing keywords — great keyword coverage!', 'var(--danger)');
    fillList($('ars-common'), r.common, 'No strong keyword overlap.', '#16a34a');

    const tbody = $('ars-sections');
    tbody.innerHTML = '';
    for (const s of r.sections) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      const td1 = document.createElement('td'); td1.style.cssText = 'padding:8px 10px;color:var(--text);'; td1.textContent = s.name;
      const td2 = document.createElement('td'); td2.style.cssText = 'padding:8px 10px;font-weight:700;';
      const td3 = document.createElement('td'); td3.style.cssText = 'padding:8px 10px;font-size:0.8rem;color:var(--muted);';
      if (s.found) {
        td2.textContent = 'Found';
        td2.style.color = '#16a34a';
        td3.textContent = s.hint;
      } else {
        td2.textContent = 'Missing';
        td2.style.color = 'var(--danger)';
        td3.textContent = s.hint;
      }
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
      tbody.appendChild(tr);
    }

    const stats = [
      ['Resume words', r.resumeWords],
      ['Resume unique keywords', r.resumeUnique],
      ['Job description words', r.jdWords],
      ['JD unique keywords', r.jdUnique],
      ['Keywords matched', `${r.matched} / ${r.jdUnique}`],
      ['Match score', `${r.score}%`]
    ];
    $('ars-stats').innerHTML = stats.map(([k, v]) => `<strong>${escapeHtml(k)}:</strong> ${escapeHtml(String(v))}`).join('<br>');

    const tips = [
      'Use standard section headings (Experience, Education, Skills) so ATS parsers recognize them.',
      'Avoid tables, columns, text boxes and graphics — many ATS tools cannot read them.',
      'Mirror keywords from the job description naturally, especially in your summary and experience bullets.',
      'Submit as PDF or DOCX unless the employer asks otherwise; keep headers/footers free of critical info.',
      'Use a clean, single-column layout with common fonts (Arial, Calibri, Roboto) at 10-12pt.',
      'Spell out acronyms at least once (e.g., "Search Engine Optimization (SEO)").'
    ];
    $('ars-tips').innerHTML = tips.map(t => `<li>${escapeHtml(t)}</li>`).join('');

    $('ars-results').style.display = 'block';
    container.querySelector('#ars-results').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function buildReport(r) {
    const v = verdictText(r.score);
    const lines = [
      'ATS RESUME SCORE REPORT',
      '========================',
      '',
      `Match score: ${r.score}%`,
      `Verdict: ${v.text}`,
      '',
      `Resume words: ${r.resumeWords}`,
      `Resume unique keywords: ${r.resumeUnique}`,
      `Job description words: ${r.jdWords}`,
      `JD unique keywords: ${r.jdUnique}`,
      `Keywords matched: ${r.matched} / ${r.jdUnique}`,
      '',
      'MISSING KEYWORDS (top 20)',
      '--------------------------',
      (r.missing.length ? r.missing.join(', ') : 'None — great coverage!'),
      '',
      'COMMON KEYWORDS (top 20)',
      '-------------------------',
      (r.common.length ? r.common.join(', ') : 'None'),
      '',
      'RESUME SECTIONS',
      '---------------',
    ];
    for (const s of r.sections) lines.push(`${s.found ? 'FOUND' : 'MISSING'} — ${s.name}: ${s.hint}`);
    lines.push('', 'ATS FORMATTING TIPS', '------------------');
    for (const t of [
      'Use standard section headings (Experience, Education, Skills) so ATS parsers recognize them.',
      'Avoid tables, columns, text boxes and graphics — many ATS tools cannot read them.',
      'Mirror keywords from the job description naturally, especially in your summary and experience bullets.',
      'Submit as PDF or DOCX unless the employer asks otherwise; keep headers/footers free of critical info.',
      'Use a clean, single-column layout with common fonts at 10-12pt.',
      'Spell out acronyms at least once (e.g., "Search Engine Optimization (SEO)").'
    ]) lines.push(`• ${t}`);
    lines.push('', 'Generated by Tools Maya ATS Resume Score Checker — 100% client-side, no data uploaded.');
    return lines.join('\n');
  }

  $('ars-copy-report').addEventListener('click', async () => {
    const resume = $('ars-resume').value.trim();
    const jd = $('ars-jd').value.trim();
    if (!resume || !jd) { setNote('Calculate a score first.', 'var(--danger)'); return; }
    const result = compute(resume, jd);
    const text = buildReport(result);
    try {
      await navigator.clipboard.writeText(text);
      setNote('Report copied to clipboard.', 'var(--success)');
    } catch (err) {
      console.error(err);
      setNote('Copy failed. Try Download instead.', 'var(--danger)');
    }
  });

  $('ars-download-report').addEventListener('click', () => {
    const resume = $('ars-resume').value.trim();
    const jd = $('ars-jd').value.trim();
    if (!resume || !jd) { setNote('Calculate a score first.', 'var(--danger)'); return; }
    const result = compute(resume, jd);
    const text = buildReport(result);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ats-resume-score-report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 1200);
    setNote('Report downloaded.', 'var(--success)');
  });

  // initial state
  setNote('Paste your resume and job description, then calculate — everything stays on your device.', 'var(--muted)');
}
