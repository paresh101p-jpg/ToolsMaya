/*
 * Random Number Generator — 100% client-side.
 * Generate random numbers with custom range, step, count, unique/odd/even modes,
 * optional seed, sorting, formatting, grid/list views, stats, and CSV/TXT/JSON export.
 * No uploads, no sign-up, everything runs locally on the device.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.83rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';

function xmur3(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function () {
    h += h << 13; h ^= h >>> 7;
    h += h << 3; h ^= h >>> 17;
    h += h << 5;
    return (h >>> 0) / 4294967296;
  };
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSeededRng(seedRaw) {
  const seedFn = xmur3(seedRaw);
  const a = Math.floor(seedFn() * 0xffffffff);
  return mulberry32(a);
}

function escapeCsv(v) {
  const s = String(v);
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Generator Settings</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <div><label style="font-size:0.8rem;opacity:0.8;">Minimum</label><input type="number" id="rng-min" value="1" style="${inputStyle}"/></div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Maximum</label><input type="number" id="rng-max" value="100" style="${inputStyle}"/></div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Step</label><input type="number" id="rng-step" value="1" min="0.000001" step="any" style="${inputStyle}"/></div>
          <div><label style="font-size:0.8rem;opacity:0.8;">How many numbers</label><input type="number" id="rng-count" value="10" min="1" max="10000" style="${inputStyle}"/></div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Decimal places</label><input type="number" id="rng-decimals" value="0" min="0" max="10" style="${inputStyle}"/></div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Seed (optional)</label><input type="text" id="rng-seed" placeholder="e.g. maya-42" style="${inputStyle}"/></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;">
          <div><label style="font-size:0.8rem;opacity:0.8;">Number type</label>
            <select id="rng-parity" style="${selectStyle}">
              <option value="any" selected>Any (integers & decimals)</option>
              <option value="even">Even integers only</option>
              <option value="odd">Odd integers only</option>
            </select>
          </div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Sort result</label>
            <select id="rng-sort" style="${selectStyle}">
              <option value="none" selected>Original order</option>
              <option value="asc">Ascending (low to high)</option>
              <option value="desc">Descending (high to low)</option>
            </select>
          </div>
          <div><label style="font-size:0.8rem;opacity:0.8;">Display layout</label>
            <select id="rng-layout" style="${selectStyle}">
              <option value="list" selected>Comma-separated list</option>
              <option value="column">Vertical column</option>
              <option value="grid">Grid cards</option>
            </select>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px;">
          <label style="${toggleRow}"><input type="checkbox" id="rng-unique" style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/> Unique only (no repeats)</label>
          <label style="${toggleRow}"><input type="checkbox" id="rng-thousands" style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/> Thousands separator</label>
        </div>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
          <button type="button" id="rng-generate" style="${bigBtn};flex:1;min-width:160px;">Generate Numbers</button>
          <button type="button" id="rng-copy" style="${smallBtn}">Copy</button>
          <button type="button" id="rng-reset" style="${smallBtn}">Reset</button>
        </div>
        <div id="rng-progress-wrap" style="display:none;margin-top:12px;">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:4px;"><span id="rng-progress-label">Generating…</span><span id="rng-progress-pct">0%</span></div>
          <div style="height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;"><div id="rng-progress-bar" style="height:100%;width:0%;background:var(--primary);transition:width .15s;"></div></div>
        </div>
        <div id="rng-note" style="margin-top:8px;font-size:0.8rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">Result</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="rng-export-csv" style="${smallBtn}">Export CSV</button>
            <button type="button" id="rng-export-txt" style="${smallBtn}">Export TXT</button>
            <button type="button" id="rng-export-json" style="${smallBtn}">Export JSON</button>
          </div>
        </div>
        <div id="rng-result" style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-height:72px;color:var(--muted);font-size:0.95rem;overflow:auto;">No numbers generated yet.</div>
        <p id="rng-result-note" style="margin:8px 0 0;font-size:0.8rem;color:var(--muted);"></p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Statistics</h3>
        <div id="rng-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">History (last 10 batches)</h3>
          <button type="button" id="rng-clear-history" style="${smallBtn}">Clear history</button>
        </div>
        <div id="rng-history" style="display:grid;gap:8px;max-height:220px;overflow-y:auto;"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let current = [];
  let history = [];

  function showProgress(pct, label) {
    $('rng-progress-wrap').style.display = 'block';
    $('rng-progress-bar').style.width = pct + '%';
    $('rng-progress-pct').textContent = Math.round(pct) + '%';
    $('rng-progress-label').textContent = label || 'Working…';
  }
  function hideProgress() { $('rng-progress-wrap').style.display = 'none'; }

  function fmt(n) {
    const decimals = Math.max(0, Math.min(10, parseInt($('rng-decimals').value, 10) || 0));
    const fixed = Number(n).toFixed(decimals);
    if (!$('rng-thousands').checked) return fixed;
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  function cleanNum(v, decimals) {
    const f = Math.pow(10, decimals);
    return Math.round(v * f) / f;
  }

  function buildPool(min, max, step, parity, decimals) {
    const pool = [];
    const maxItems = 200000;
    const stepsCount = Math.floor(((max - min) / step) + 1e-9);
    for (let i = 0; i <= stepsCount && pool.length < maxItems; i++) {
      const raw = min + (i * step);
      if (raw > max + (step / 10)) break;
      const val = cleanNum(raw, decimals);
      if (parity === 'even' || parity === 'odd') {
        if (!Number.isInteger(val)) continue;
        const isEven = Math.abs(val % 2) === 0;
        if (parity === 'even' && !isEven) continue;
        if (parity === 'odd' && isEven) continue;
      }
      pool.push(val);
    }
    return pool;
  }

  function renderStats(nums) {
    const box = $('rng-stats');
    box.innerHTML = '';
    if (!nums.length) {
      const empty = document.createElement('div');
      empty.style.cssText = 'color:var(--muted);font-size:0.85rem;';
      empty.textContent = 'Generate numbers to see stats.';
      box.appendChild(empty);
      return;
    }
    const decimals = Math.max(0, Math.min(10, parseInt($('rng-decimals').value, 10) || 0));
    const sum = nums.reduce((a, b) => a + b, 0);
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const avg = sum / nums.length;
    const range = max - min;
    const defs = [
      ['Count', String(nums.length)],
      ['Sum', fmt(cleanNum(sum, decimals))],
      ['Average', fmt(cleanNum(avg, Math.max(2, decimals)))],
      ['Minimum', fmt(min)],
      ['Maximum', fmt(max)],
      ['Range', fmt(cleanNum(range, decimals))]
    ];
    defs.forEach(([label, value]) => {
      const card = document.createElement('div');
      card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;';
      const l = document.createElement('div');
      l.style.cssText = 'font-size:0.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;';
      l.textContent = label;
      const v = document.createElement('div');
      v.style.cssText = 'margin-top:4px;font-size:1.05rem;font-weight:800;color:var(--text);word-break:break-word;';
      v.textContent = value;
      card.appendChild(l); card.appendChild(v); box.appendChild(card);
    });
  }

  function renderResult(nums) {
    const out = $('rng-result');
    out.innerHTML = '';
    if (!nums.length) {
      out.textContent = 'No numbers generated yet.';
      out.style.color = 'var(--muted)';
      return;
    }
    out.style.color = 'var(--text)';
    const layout = $('rng-layout').value;
    if (layout === 'list') {
      const p = document.createElement('p');
      p.style.cssText = 'margin:0;line-height:1.8;font-size:1rem;word-break:break-word;';
      p.textContent = nums.map(fmt).join(', ');
      out.appendChild(p);
    } else if (layout === 'column') {
      const pre = document.createElement('div');
      pre.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:0.95rem;';
      nums.forEach((n, i) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:10px;padding:4px 0;border-bottom:1px dashed var(--border-outer);';
        const idx = document.createElement('span');
        idx.style.cssText = 'min-width:42px;color:var(--muted);';
        idx.textContent = String(i + 1) + '.';
        const val = document.createElement('span');
        val.style.cssText = 'font-weight:700;color:var(--text);word-break:break-word;';
        val.textContent = fmt(n);
        row.appendChild(idx); row.appendChild(val); pre.appendChild(row);
      });
      out.appendChild(pre);
    } else {
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:8px;';
      nums.forEach((n) => {
        const cell = document.createElement('div');
        cell.style.cssText = 'background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:10px;text-align:center;font-weight:800;font-size:1rem;color:var(--primary);word-break:break-word;';
        cell.textContent = fmt(n);
        grid.appendChild(cell);
      });
      out.appendChild(grid);
    }
  }

  function renderHistory() {
    const box = $('rng-history');
    box.innerHTML = '';
    if (!history.length) {
      const empty = document.createElement('div');
      empty.style.cssText = 'color:var(--muted);font-size:0.85rem;';
      empty.textContent = 'No batches yet.';
      box.appendChild(empty);
      return;
    }
    history.forEach((entry, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;';
      const top = document.createElement('div');
      top.style.cssText = 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:0.75rem;color:var(--muted);margin-bottom:4px;';
      const left = document.createElement('span');
      left.textContent = `Batch ${history.length - idx} · ${entry.count} numbers`;
      const right = document.createElement('span');
      right.textContent = entry.time;
      top.appendChild(left); top.appendChild(right);
      const body = document.createElement('div');
      body.style.cssText = 'font-size:0.85rem;word-break:break-word;color:var(--text);';
      const preview = entry.values.slice(0, 12).map(fmt).join(', ');
      body.textContent = preview + (entry.values.length > 12 ? ` … (+${entry.values.length - 12} more)` : '');
      row.appendChild(top); row.appendChild(body);
      box.appendChild(row);
    });
  }

  function downloadFile(name, mime, text) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
  }

  function exportCSV() {
    if (!current.length) return;
    const header = 'index,value\n';
    const rows = current.map((n, i) => `${i + 1},${escapeCsv(fmt(n))}`).join('\n');
    downloadFile('random-numbers.csv', 'text/csv;charset=utf-8;', header + rows + '\n');
  }
  function exportTXT() {
    if (!current.length) return;
    downloadFile('random-numbers.txt', 'text/plain;charset=utf-8;', current.map(fmt).join('\n') + '\n');
  }
  function exportJSON() {
    if (!current.length) return;
    const decimals = Math.max(0, Math.min(10, parseInt($('rng-decimals').value, 10) || 0));
    const payload = {
      generatedAt: new Date().toISOString(),
      count: current.length,
      settings: {
        min: parseFloat($('rng-min').value), max: parseFloat($('rng-max').value),
        step: parseFloat($('rng-step').value), unique: $('rng-unique').checked,
        parity: $('rng-parity').value, sort: $('rng-sort').value,
        decimals: decimals, thousandsSeparator: $('rng-thousands').checked,
        seed: $('rng-seed').value.trim() || null
      },
      numbers: current
    };
    downloadFile('random-numbers.json', 'application/json;charset=utf-8;', JSON.stringify(payload, null, 2));
  }

  async function generate() {
    const min = parseFloat($('rng-min').value);
    const max = parseFloat($('rng-max').value);
    const step = parseFloat($('rng-step').value);
    const count = Math.floor(parseFloat($('rng-count').value));
    const unique = $('rng-unique').checked;
    const parity = $('rng-parity').value;
    const sortMode = $('rng-sort').value;
    const seedRaw = $('rng-seed').value.trim();
    const decimals = Math.max(0, Math.min(10, parseInt($('rng-decimals').value, 10) || 0));
    const note = $('rng-note');

    if (!isFinite(min) || !isFinite(max) || min > max) { note.textContent = 'Enter a valid range (minimum must be less than or equal to maximum).'; note.style.color = 'var(--danger)'; return; }
    if (!isFinite(step) || step <= 0) { note.textContent = 'Step must be a number greater than 0.'; note.style.color = 'var(--danger)'; return; }
    if (!isFinite(count) || count < 1 || count > 10000) { note.textContent = 'How many numbers must be between 1 and 10,000.'; note.style.color = 'var(--danger)'; return; }
    if ((parity === 'even' || parity === 'odd') && decimals !== 0) { note.textContent = 'Even/odd filter works on integers. Set decimal places to 0.'; note.style.color = 'var(--danger)'; return; }

    showProgress(5, 'Building number pool…');
    await new Promise(r => setTimeout(r, 20));

    const pool = buildPool(min, max, step, parity, decimals);
    if (!pool.length) { hideProgress(); note.textContent = 'No numbers match these settings. Try a wider range, different step, or turn off the even/odd filter.'; note.style.color = 'var(--danger)'; return; }
    if (unique && count > pool.length) { hideProgress(); note.textContent = `Unique mode can produce at most ${pool.length.toLocaleString('en-US')} numbers with these settings.`; note.style.color = 'var(--warning)'; return; }

    showProgress(25, 'Generating numbers…');
    await new Promise(r => setTimeout(r, 20));

    const rng = seedRaw ? makeSeededRng(seedRaw) : Math.random;
    const results = [];
    if (unique) {
      // Fisher-Yates partial shuffle for uniform unique picks
      const arr = pool.slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        if ((arr.length - 1 - i) % 2000 === 0) { /* keep UI responsive */ }
      }
      for (let i = 0; i < count; i++) results.push(arr[i]);
      showProgress(75, 'Finalizing…');
    } else {
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(rng() * pool.length);
        results.push(pool[idx]);
        if (i % 1000 === 0) showProgress(25 + (i / count) * 50, 'Generating numbers…');
      }
      showProgress(75, 'Finalizing…');
    }
    await new Promise(r => setTimeout(r, 20));

    let finalNums = results.map((v) => cleanNum(v, decimals));
    if (sortMode === 'asc') finalNums.sort((a, b) => a - b);
    else if (sortMode === 'desc') finalNums.sort((a, b) => b - a);

    current = finalNums;
    history.unshift({ values: finalNums.slice(), count: finalNums.length, time: new Date().toLocaleString('en-US') });
    if (history.length > 10) history = history.slice(0, 10);

    renderResult(finalNums);
    renderStats(finalNums);
    renderHistory();

    showProgress(100, 'Done');
    setTimeout(hideProgress, 500);

    const modeBits = [];
    modeBits.push(unique ? 'unique' : 'repeats allowed');
    if (parity !== 'any') modeBits.push(parity + ' only');
    if (seedRaw) modeBits.push(`seed: ${seedRaw}`);
    note.textContent = `Generated ${finalNums.length.toLocaleString('en-US')} number${finalNums.length === 1 ? '' : 's'} (${modeBits.join(', ')}).`;
    note.style.color = 'var(--muted)';
    $('rng-result-note').textContent = finalNums.length === 1 ? 'One number generated.' : `${finalNums.length.toLocaleString('en-US')} numbers ready. Use Copy or Export.`;
  }

  $('rng-generate').addEventListener('click', generate);
  $('rng-copy').addEventListener('click', async () => {
    if (!current.length) return;
    const text = current.map(fmt).join(', ');
    try {
      await navigator.clipboard.writeText(text);
      const old = $('rng-copy').textContent; $('rng-copy').textContent = 'Copied!'; setTimeout(() => { $('rng-copy').textContent = old; }, 1400);
    } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      const old = $('rng-copy').textContent; $('rng-copy').textContent = 'Copied!'; setTimeout(() => { $('rng-copy').textContent = old; }, 1400);
    }
  });
  $('rng-reset').addEventListener('click', () => {
    $('rng-min').value = '1'; $('rng-max').value = '100'; $('rng-step').value = '1'; $('rng-count').value = '10';
    $('rng-decimals').value = '0'; $('rng-seed').value = ''; $('rng-parity').value = 'any'; $('rng-sort').value = 'none';
    $('rng-layout').value = 'list'; $('rng-unique').checked = false; $('rng-thousands').checked = false;
    $('rng-note').textContent = 'Settings reset.'; $('rng-note').style.color = 'var(--muted)';
    generate();
  });
  $('rng-clear-history').addEventListener('click', () => { history = []; renderHistory(); });
  $('rng-export-csv').addEventListener('click', exportCSV);
  $('rng-export-txt').addEventListener('click', exportTXT);
  $('rng-export-json').addEventListener('click', exportJSON);

  ['rng-layout','rng-sort','rng-thousands','rng-decimals'].forEach((id) => {
    $(id).addEventListener('change', () => { renderResult(current); renderStats(current); });
  });

  // initial render
  renderStats([]);
  renderHistory();
  generate();
}
