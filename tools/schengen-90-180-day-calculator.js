/*
 * Schengen 90/180-Day Visa Calculator & Overstay Checker — 100% client-side.
 * Calculates exact rolling 180-day Schengen stay totals, remaining days,
 * overstay alerts, and CSV report export with live % progress.
 * Nothing is uploaded, no email wall, no ads.
 */

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style') {
      node.style.cssText = v;
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v !== undefined && v !== null) {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

function parseUTC(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fmtUTC(ms) {
  const d = new Date(ms);
  return d.toISOString().slice(0, 10);
}

const DAY_MS = 86400000;

function countDaysInWindow(trips, checkDateMs) {
  const windowStart = checkDateMs - 179 * DAY_MS;
  const stayedDays = new Set();
  for (const t of trips) {
    const s = parseUTC(t.entry);
    const e = parseUTC(t.exit);
    if (Number.isNaN(s) || Number.isNaN(e) || e < s) continue;
    const from = Math.max(s, windowStart);
    const to = Math.min(e, checkDateMs);
    for (let d = from; d <= to; d += DAY_MS) {
      stayedDays.add(d);
    }
  }
  return stayedDays.size;
}

export function mount(root) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const state = {
    checkDate: todayStr,
    trips: [
      { id: 1, country: 'France & Spain', entry: '2026-08-01', exit: '2026-08-20' },
      { id: 2, country: 'Italy', entry: '2026-10-05', exit: '2026-10-25' }
    ],
    nextId: 3
  };

  const inputCss =
    'width:100%;padding:9px 11px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
  const labelCss = 'font-size:0.8rem;color:var(--muted);display:block;margin-bottom:4px;font-weight:600;';
  const primaryBtnCss =
    'padding:9px 16px;border:none;border-radius:8px;background:var(--accent,#6366f1);color:#fff;font-size:0.88rem;cursor:pointer;font-weight:600;';
  const btnCss =
    'padding:9px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;cursor:pointer;font-weight:600;';
  const cardCss =
    'border:1px solid var(--border-outer);border-radius:12px;padding:16px;background:var(--surface,var(--bg));margin-bottom:16px;';

  const progressWrap = el('div', { style: 'display:none;margin-top:10px;' });
  const progressBarOuter = el('div', {
    style: 'width:100%;height:10px;background:var(--border-outer);border-radius:999px;overflow:hidden;'
  });
  const progressBarInner = el('div', {
    style: 'width:0%;height:100%;background:var(--accent,#6366f1);transition:width 0.15s ease;'
  });
  const progressText = el('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:4px;' }, '0%');
  progressBarOuter.appendChild(progressBarInner);
  progressWrap.appendChild(progressBarOuter);
  progressWrap.appendChild(progressText);

  function exportCSV() {
    progressWrap.style.display = 'block';
    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + 25);
      progressBarInner.style.width = `${pct}%`;
      progressText.textContent = `Generating Schengen CSV report... ${pct}%`;
      if (pct < 100) {
        setTimeout(step, 55);
      } else {
        setTimeout(() => {
          const checkMs = parseUTC(state.checkDate);
          const used = countDaysInWindow(state.trips, checkMs);
          const rows = [
            ['Check Date', state.checkDate],
            ['180-Day Window Start', fmtUTC(checkMs - 179 * DAY_MS)],
            ['Days Used (Max 90)', used],
            ['Days Remaining', Math.max(0, 90 - used)],
            [],
            ['Destination / Note', 'Entry Date', 'Exit Date', 'Trip Days'],
            ...state.trips.map((t) => {
              const days = Math.max(0, Math.round((parseUTC(t.exit) - parseUTC(t.entry)) / DAY_MS) + 1);
              return [t.country, t.entry, t.exit, days];
            })
          ];
          const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = el('a', { href: url, download: `schengen-90-180-report-${state.checkDate}.csv` });
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          progressWrap.style.display = 'none';
          progressBarInner.style.width = '0%';
        }, 120);
      }
    };
    step();
  }

  const contentWrap = el('div');

  function render() {
    contentWrap.replaceChildren();
    const checkMs = parseUTC(state.checkDate);
    const windowStartStr = fmtUTC(checkMs - 179 * DAY_MS);
    const usedDays = countDaysInWindow(state.trips, checkMs);
    const remainingDays = Math.max(0, 90 - usedDays);
    const overstayDays = Math.max(0, usedDays - 90);
    const pctUsed = Math.min(100, Math.round((usedDays / 90) * 100));

    // 1. Check Date Card
    const checkInput = el('input', {
      type: 'date',
      value: state.checkDate,
      style: inputCss,
      onChange: (e) => {
        if (e.target.value) {
          state.checkDate = e.target.value;
          render();
        }
      }
    });

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 10px 0;font-size:1.05rem;' }, '1. Evaluation / Entry Check Date'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;' }, [
        el('div', {}, [el('label', { style: labelCss }, 'Check Date (Today or Planned Entry)'), checkInput]),
        el('div', {}, [
          el('label', { style: labelCss }, 'Rolling 180-Day Window'),
          el('div', { style: 'padding:9px 11px;border:1px solid var(--border-outer);border-radius:8px;font-size:0.9rem;color:var(--muted);' }, `${windowStartStr} → ${state.checkDate}`)
        ])
      ])
    ]));

    // 2. Summary Card
    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '2. Schengen 90/180 Allowance Status'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px;' }, [
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, 'Days Used (of 90)'),
          el('div', { style: 'font-size:1.3rem;font-weight:700;' }, `${usedDays} days`)
        ]),
        el('div', { style: 'padding:12px;border:1px solid var(--border-outer);border-radius:10px;' }, [
          el('div', { style: 'font-size:0.78rem;color:var(--muted);' }, overstayDays > 0 ? 'Overstay Alert' : 'Days Remaining'),
          el('div', { style: `font-size:1.3rem;font-weight:700;color:${overstayDays > 0 ? '#ef4444' : '#10b981'};` }, overstayDays > 0 ? `+${overstayDays} over!` : `${remainingDays} days`)
        ])
      ]),
      el('div', { style: 'font-size:0.82rem;color:var(--muted);margin-bottom:4px;' }, `90-Day Limit Used: ${pctUsed}%`),
      el('div', { style: 'width:100%;height:10px;background:var(--border-outer);border-radius:999px;overflow:hidden;' }, [
        el('div', { style: `width:${pctUsed}%;height:100%;background:${overstayDays > 0 ? '#ef4444' : '#10b981'};` })
      ])
    ]));

    // 3. Add Trip Card
    const countryIn = el('input', { type: 'text', placeholder: 'e.g. Germany / France', style: inputCss });
    const entryIn = el('input', { type: 'date', style: inputCss });
    const exitIn = el('input', { type: 'date', style: inputCss });
    const addBtn = el('button', {
      type: 'button',
      style: `${primaryBtnCss}margin-top:12px;`,
      onClick: () => {
        if (!entryIn.value || !exitIn.value) return;
        if (parseUTC(exitIn.value) < parseUTC(entryIn.value)) return;
        state.trips.push({
          id: state.nextId++,
          country: countryIn.value.trim() || 'Schengen Area',
          entry: entryIn.value,
          exit: exitIn.value
        });
        render();
      }
    }, '+ Add Schengen Trip');

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('h3', { style: 'margin:0 0 12px 0;font-size:1.05rem;' }, '3. Add Past or Planned Trip'),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;' }, [
        el('div', {}, [el('label', { style: labelCss }, 'Country / Note'), countryIn]),
        el('div', {}, [el('label', { style: labelCss }, 'Entry Date'), entryIn]),
        el('div', {}, [el('label', { style: labelCss }, 'Exit Date'), exitIn])
      ]),
      addBtn
    ]));

    // 4. Trips Table
    const table = el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.86rem;min-width:480px;' }, [
      el('thead', {}, [
        el('tr', { style: 'border-bottom:1px solid var(--border-outer);text-align:left;color:var(--muted);' }, [
          el('th', { style: 'padding:8px;' }, 'Destination'),
          el('th', { style: 'padding:8px;' }, 'Entry'),
          el('th', { style: 'padding:8px;' }, 'Exit'),
          el('th', { style: 'padding:8px;' }, 'Days'),
          el('th', { style: 'padding:8px;' }, 'Action')
        ])
      ]),
      el('tbody', {},
        state.trips.map((t) => {
          const days = Math.max(0, Math.round((parseUTC(t.exit) - parseUTC(t.entry)) / DAY_MS) + 1);
          return el('tr', { style: 'border-bottom:1px solid var(--border-outer);' }, [
            el('td', { style: 'padding:8px;font-weight:600;' }, t.country),
            el('td', { style: 'padding:8px;' }, t.entry),
            el('td', { style: 'padding:8px;' }, t.exit),
            el('td', { style: 'padding:8px;' }, `${days}d`),
            el('td', { style: 'padding:8px;' }, [
              el('button', {
                type: 'button',
                style: 'padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:transparent;color:#ef4444;cursor:pointer;font-size:0.8rem;',
                onClick: () => {
                  state.trips = state.trips.filter((x) => x.id !== t.id);
                  render();
                }
              }, 'Delete')
            ])
          ]);
        })
      )
    ]);

    contentWrap.appendChild(el('div', { style: cardCss }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;' }, [
        el('h3', { style: 'margin:0;font-size:1.05rem;' }, `4. Schengen Trip Log (${state.trips.length})`),
        el('button', { type: 'button', style: btnCss, onClick: exportCSV }, 'Export CSV Report')
      ]),
      progressWrap,
      el('div', { style: 'overflow-x:auto;' }, [table])
    ]));
  }

  root.replaceChildren(contentWrap);
  render();
}
