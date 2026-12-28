/*
 * Archery Score Calculator — 100% client-side.
 * Real arrow-by-arrow and end-by-end scoring with X, 10–1, M support.
 * Zero random/fake data, no innerHTML, nothing uploaded or stored.
 */

const ROUND_PRESETS = {
  FITA: { label: 'FITA / WA 70m Olympic (72 arrows)', arrows: 72, arrowsPerEnd: 6 },
  '900': { label: 'NFAA 900 Round (90 arrows)', arrows: 90, arrowsPerEnd: 6 },
  WA1440: { label: 'World Archery 1440 (144 arrows)', arrows: 144, arrowsPerEnd: 6 },
  FIARC: { label: 'FIARC Double FITA (144 arrows)', arrows: 144, arrowsPerEnd: 6 },
  INDOOR18: { label: 'Indoor 18m Round (60 arrows)', arrows: 60, arrowsPerEnd: 3 },
  CUSTOM: { label: 'Custom Arrow List', arrows: 0, arrowsPerEnd: 6 },
};

const VALID_TOKENS = ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') node.textContent = v;
    else if (k === 'style') node.setAttribute('style', v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of children) {
    if (child !== null && child !== undefined) {
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }
  return node;
}

export function parseArrowScores(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return { ok: false, error: 'Enter at least one arrow score (X, 10–1, or M).', scores: [] };

  const tokens = text
    .split(/[\s,;]+/)
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  if (!tokens.length) {
    return { ok: false, error: 'Enter at least one arrow score (X, 10–1, or M).', scores: [] };
  }

  const scores = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok === 'X') {
      scores.push({ token: 'X', value: 10, isX: true, isTen: true, isHit: true });
    } else if (tok === 'M' || tok === '0') {
      scores.push({ token: 'M', value: 0, isX: false, isTen: false, isHit: false });
    } else if (/^(10|[1-9])$/.test(tok)) {
      const value = Number(tok);
      scores.push({ token: tok, value, isX: false, isTen: value === 10, isHit: true });
    } else {
      return {
        ok: false,
        error: `Invalid arrow value "${tokens[i]}" at position ${i + 1}. Use X, 10–1, or M (0).`,
        scores: [],
      };
    }
  }

  return { ok: true, scores };
}

export function calculateArcheryStats(scores, options = {}) {
  const windAdjustment = Number(options.windAdjustment ?? 0);
  const arrowsPerEnd = Number(options.arrowsPerEnd ?? 6);
  const maxRoundArrows = Number(options.maxRoundArrows ?? 0);

  if (!Number.isFinite(windAdjustment) || Math.abs(windAdjustment) > 500) {
    return { ok: false, error: 'Wind/handicap adjustment must be a number between -500 and 500.' };
  }
  if (!Number.isInteger(arrowsPerEnd) || arrowsPerEnd < 1 || arrowsPerEnd > 12) {
    return { ok: false, error: 'Arrows per end must be a whole number between 1 and 12.' };
  }
  if (!scores.length) {
    return { ok: false, error: 'Enter at least one arrow score to calculate.' };
  }
  if (scores.length > 300) {
    return { ok: false, error: 'Enter 300 arrows or fewer per session.' };
  }

  const rawTotal = scores.reduce((sum, s) => sum + s.value, 0);
  const adjustedTotal = rawTotal + windAdjustment;
  const xCount = scores.filter((s) => s.isX).length;
  const tenPlusX = scores.filter((s) => s.isTen).length;
  const hits = scores.filter((s) => s.isHit).length;
  const misses = scores.length - hits;
  const maxPossibleShot = scores.length * 10;
  const maxPossibleRound = maxRoundArrows > 0 ? maxRoundArrows * 10 : maxPossibleShot;
  const avgPerArrow = rawTotal / scores.length;
  const adjustedAvg = adjustedTotal / scores.length;
  const pct = (rawTotal / maxPossibleShot) * 100;

  const ends = [];
  for (let i = 0; i < scores.length; i += arrowsPerEnd) {
    const slice = scores.slice(i, i + arrowsPerEnd);
    const endTotal = slice.reduce((sum, s) => sum + s.value, 0);
    ends.push({
      end: ends.length + 1,
      tokens: slice.map((s) => s.token),
      total: endTotal,
      xCount: slice.filter((s) => s.isX).length,
      tenPlusX: slice.filter((s) => s.isTen).length,
    });
  }

  return {
    ok: true,
    arrowCount: scores.length,
    rawTotal,
    windAdjustment,
    adjustedTotal,
    xCount,
    tenPlusX,
    hits,
    misses,
    maxPossibleShot,
    maxPossibleRound,
    avgPerArrow,
    adjustedAvg,
    pct,
    ends,
  };
}

function buildSummaryText(roundLabel, stats) {
  const lines = [
    `Archery Score Summary — ${roundLabel}`,
    `Arrows Shot: ${stats.arrowCount}`,
    `Raw Score: ${stats.rawTotal} / ${stats.maxPossibleShot} (${stats.pct.toFixed(1)}%)`,
    `Average per Arrow: ${stats.avgPerArrow.toFixed(2)}`,
    `10+X Count: ${stats.tenPlusX} (X: ${stats.xCount})`,
    `Hits / Misses: ${stats.hits} / ${stats.misses}`,
  ];
  if (stats.windAdjustment !== 0) {
    lines.push(`Adjustment: ${stats.windAdjustment > 0 ? '+' : ''}${stats.windAdjustment}`);
    lines.push(`Adjusted Total: ${stats.adjustedTotal} (Avg: ${stats.adjustedAvg.toFixed(2)})`);
  }
  return lines.join('\n');
}

export function mount(container) {
  container.textContent = '';

  const root = el('div', { style: 'display:grid;gap:16px;width:100%;min-width:0;' });

  const roundSelect = el('select', {
    id: 'arch-round',
    style: 'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;',
  }, Object.entries(ROUND_PRESETS).map(([key, cfg]) =>
    el('option', { value: key, text: cfg.label, selected: key === 'FITA' })
  ));

  const endSizeInput = el('input', {
    id: 'arch-end-size',
    type: 'number',
    min: '1',
    max: '12',
    step: '1',
    value: '6',
    style: 'display:block;visibility:visible;opacity:1;min-height:42px;width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;',
  });

  const windInput = el('input', {
    id: 'arch-wind',
    type: 'number',
    min: '-500',
    max: '500',
    step: '1',
    value: '0',
    style: 'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;',
  });

  const scoresInput = el('textarea', {
    id: 'arch-scores',
    rows: '3',
    placeholder: 'e.g. X 10 9 9 8 7, 10 9 8 8 7 M',
    'aria-label': 'Arrow scores separated by spaces or commas',
    style: 'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.95rem;font-family:monospace;box-sizing:border-box;resize:vertical;',
  });

  const message = el('p', {
    id: 'arch-msg',
    role: 'status',
    'aria-live': 'polite',
    style: 'font-size:0.84rem;min-height:1.25em;margin:0;color:var(--muted);',
  });

  const output = el('div', { id: 'arch-output', style: 'display:grid;gap:12px;min-width:0;' });
  let lastSummary = '';

  const setMessage = (text, isError = false) => {
    message.textContent = text;
    message.style.color = isError ? 'var(--danger, #ef4444)' : 'var(--muted)';
  };

  const clearOutput = () => {
    output.textContent = '';
    lastSummary = '';
  };

  const makeStatCard = (label, value, accent = false) =>
    el('div', {
      style: 'background:var(--card);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;',
    }, [
      el('div', { text: label, style: 'font-size:0.78rem;color:var(--muted);margin-bottom:4px;' }),
      el('div', {
        text: value,
        style: `font-size:1.15rem;font-weight:700;${accent ? 'color:var(--primary, #3b82f6);' : ''}`,
      }),
    ]);

  const calculate = () => {
    const parsed = parseArrowScores(scoresInput.value);
    if (!parsed.ok) {
      clearOutput();
      setMessage(parsed.error, true);
      return null;
    }

    const preset = ROUND_PRESETS[roundSelect.value] || ROUND_PRESETS.CUSTOM;
    const stats = calculateArcheryStats(parsed.scores, {
      windAdjustment: windInput.value === '' ? 0 : Number(windInput.value),
      arrowsPerEnd: endSizeInput.value === '' ? preset.arrowsPerEnd : Number(endSizeInput.value),
      maxRoundArrows: preset.arrows,
    });

    if (!stats.ok) {
      clearOutput();
      setMessage(stats.error, true);
      return null;
    }

    lastSummary = buildSummaryText(preset.label, stats);
    output.textContent = '';

    const grid = el('div', {
      style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;',
    }, [
      makeStatCard('Total Score', `${stats.rawTotal} / ${stats.maxPossibleShot}`, true),
      makeStatCard('Percentage', `${stats.pct.toFixed(1)}%`),
      makeStatCard('Avg / Arrow', stats.avgPerArrow.toFixed(2)),
      makeStatCard('10+X (X)', `${stats.tenPlusX} (${stats.xCount})`),
      makeStatCard('Hits / Misses', `${stats.hits} / ${stats.misses}`),
      makeStatCard('Round Max', String(stats.maxPossibleRound)),
    ]);

    if (stats.windAdjustment !== 0) {
      grid.appendChild(makeStatCard('Adjusted Total', `${stats.adjustedTotal} (${stats.windAdjustment > 0 ? '+' : ''}${stats.windAdjustment})`, true));
    }

    output.appendChild(grid);

    const endCard = el('div', {
      style: 'background:var(--card);border:1px solid var(--border-outer);border-radius:10px;padding:12px;overflow-x:auto;',
    }, [
      el('h3', { text: 'End Breakdown', style: 'margin:0 0 8px 0;font-size:0.95rem;' }),
      el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.86rem;' }, [
        el('thead', {}, [
          el('tr', {}, [
            el('th', { text: 'End', style: 'text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);' }),
            el('th', { text: 'Arrows', style: 'text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);' }),
            el('th', { text: '10+X / X', style: 'text-align:right;padding:6px 8px;border-bottom:1px solid var(--border-outer);' }),
            el('th', { text: 'End Total', style: 'text-align:right;padding:6px 8px;border-bottom:1px solid var(--border-outer);' }),
          ]),
        ]),
        el('tbody', {}, stats.ends.map((row) =>
          el('tr', {}, [
            el('td', { text: String(row.end), style: 'padding:6px 8px;border-bottom:1px solid var(--border-outer);' }),
            el('td', { text: row.tokens.join(' '), style: 'padding:6px 8px;font-family:monospace;border-bottom:1px solid var(--border-outer);' }),
            el('td', { text: `${row.tenPlusX} / ${row.xCount}`, style: 'text-align:right;padding:6px 8px;border-bottom:1px solid var(--border-outer);' }),
            el('td', { text: String(row.total), style: 'text-align:right;font-weight:700;padding:6px 8px;border-bottom:1px solid var(--border-outer);' }),
          ])
        )),
      ]),
    ]);

    output.appendChild(endCard);
    setMessage(`Calculated ${stats.arrowCount} arrow${stats.arrowCount === 1 ? '' : 's'} across ${stats.ends.length} end${stats.ends.length === 1 ? '' : 's'}.`);
    return stats;
  };

  const appendToken = (tok) => {
    const current = scoresInput.value.trim();
    scoresInput.value = current ? `${current} ${tok}` : tok;
    calculate();
  };

  const keypad = el('div', {
    role: 'group',
    'aria-label': 'Quick arrow score keypad',
    style: 'display:flex;flex-wrap:wrap;gap:6px;',
  }, [
    ...VALID_TOKENS.map((tok) =>
      el('button', {
        type: 'button',
        class: 'btn-ghost',
        text: tok,
        'data-arrow-token': tok,
        style: 'min-width:42px;padding:8px 10px;font-weight:600;',
        onclick: () => appendToken(tok),
      })
    ),
    el('button', {
      type: 'button',
      class: 'btn-ghost',
      text: 'Undo',
      id: 'arch-undo',
      style: 'padding:8px 12px;',
      onclick: () => {
        const parts = scoresInput.value.trim().split(/[\s,;]+/).filter(Boolean);
        parts.pop();
        scoresInput.value = parts.join(' ');
        if (parts.length) calculate();
        else {
          clearOutput();
          setMessage('Cleared last arrow.');
        }
      },
    }),
  ]);

  const controls = el('div', {
    style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;',
  }, [
    el('label', { style: 'display:grid;gap:4px;font-size:0.86rem;font-weight:600;' }, ['Round Type', roundSelect]),
    el('label', { style: 'display:grid;gap:4px;font-size:0.86rem;font-weight:600;' }, ['Arrows per End', endSizeInput]),
    el('label', { style: 'display:grid;gap:4px;font-size:0.86rem;font-weight:600;' }, ['Adjustment (pts)', windInput]),
  ]);

  const scoreBlock = el('div', { style: 'display:grid;gap:8px;' }, [
    el('label', { for: 'arch-scores', text: 'Arrow Scores (X, 10–1, M)', style: 'font-size:0.86rem;font-weight:600;' }),
    scoresInput,
    keypad,
  ]);

  const actions = el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;' }, [
    el('button', {
      id: 'arch-calc',
      type: 'button',
      class: 'btn-primary',
      text: 'Calculate Score',
      style: 'padding:10px 16px;font-size:0.9rem;',
      onclick: calculate,
    }),
    el('button', {
      id: 'arch-copy',
      type: 'button',
      class: 'btn-ghost',
      text: 'Copy Summary',
      style: 'padding:10px 16px;font-size:0.9rem;',
      onclick: async () => {
        if (!lastSummary) {
          setMessage('Calculate a valid score before copying.', true);
          return;
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(lastSummary);
          }
          setMessage('Summary copied to clipboard.');
        } catch {
          setMessage('Could not access clipboard on this browser.', true);
        }
      },
    }),
    el('button', {
      id: 'arch-clear',
      type: 'button',
      class: 'btn-ghost',
      text: 'Clear',
      style: 'padding:10px 16px;font-size:0.9rem;',
      onclick: () => {
        scoresInput.value = '';
        windInput.value = '0';
        endSizeInput.value = String(ROUND_PRESETS[roundSelect.value]?.arrowsPerEnd || 6);
        clearOutput();
        setMessage('Ready — tap keypad buttons or type arrow scores.');
      },
    }),
  ]);

  roundSelect.addEventListener('change', () => {
    const preset = ROUND_PRESETS[roundSelect.value];
    if (preset && preset.arrowsPerEnd) endSizeInput.value = String(preset.arrowsPerEnd);
    if (scoresInput.value.trim()) calculate();
  });

  root.append(controls, scoreBlock, actions, message, output);
  container.appendChild(root);

  setMessage('Ready — tap keypad buttons or type arrow scores (e.g. X 10 9 8 7 M).');
}
