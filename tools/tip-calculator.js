/*
 * Tip Calculator & Itemized Bill Splitter — 100% client-side.
 * Calculate tip amount, sales tax, total, equal or custom per-person split,
 * and itemized multi-diner splits with receipt copy/download export.
 * All math stays in the browser with no sign-up or tracking.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
  ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
];

let CUR = 'USD';

function money(n) {
  if (!Number.isFinite(n)) return '—';
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, maximumFractionDigits: 2 }).format(n);
  } catch {
    return CUR + ' ' + n.toFixed(2);
  }
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Currency -->
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:2px;flex-wrap:wrap;">
        <label for="tip-currency" style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Currency</label>
        <select id="tip-currency" style="${selectStyle}max-width:260px;margin-top:0;"></select>
      </div>

      <!-- Bill inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          Bill &amp; Tip
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="tip-bill" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Bill Amount</label>
            <input id="tip-bill" type="number" min="0" step="0.01" value="100" style="${inputStyle}" />
          </div>
          <div>
            <label for="tip-tax-rate" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sales Tax Rate (%)</label>
            <input id="tip-tax-rate" type="number" min="0" max="100" step="0.01" value="8" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;gap:8px;min-width:0;padding-bottom:8px;">
            <input id="tip-pre-tax" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label for="tip-pre-tax" style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Calculate tip on pre-tax subtotal</label>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:10px;min-width:0;">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <input id="tip-custom-mode" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label for="tip-custom-mode" style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Use custom tip amount</label>
          </div>
          <div>
            <label for="tip-percent" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tip Percentage (%)</label>
            <input id="tip-percent" type="number" min="0" max="100" step="0.5" value="18" style="${inputStyle}" />
          </div>
          <div>
            <label for="tip-custom-amount" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Custom Tip Amount</label>
            <input id="tip-custom-amount" type="number" min="0" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;gap:8px;min-width:0;padding-bottom:8px;">
            <input id="tip-round" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label for="tip-round" style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Round total up to nearest whole unit</label>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;min-width:0;">
          <button type="button" class="btn-ghost btn-sm quick-tip" data-val="15">15%</button>
          <button type="button" class="btn-ghost btn-sm quick-tip" data-val="18">18%</button>
          <button type="button" class="btn-ghost btn-sm quick-tip" data-val="20">20%</button>
          <button type="button" class="btn-ghost btn-sm quick-tip" data-val="25">25%</button>
        </div>
      </section>

      <!-- Split -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Split Between People
        </h3>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0;">
          <label for="tip-split" style="font-size:0.82rem;color:var(--muted);margin:0;white-space:nowrap;">Number of people</label>
          <input id="tip-split" type="number" min="1" max="100" step="1" value="2" style="${inputStyle}width:90px;margin-top:0;" />
        </div>
        <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;min-width:0;">
          <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">
            <input id="tip-custom-split" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            Assign custom tip share per person
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">
            <input id="tip-itemized-mode" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            Itemized bill splitter (assign dishes to diners)
          </label>
        </div>

        <div id="tip-split-custom" style="display:none;margin-top:12px;gap:8px;min-width:0;">
          <div id="tip-split-custom-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;"></div>
        </div>

        <div id="tip-itemized-panel" style="display:none;margin-top:14px;border-top:1px solid var(--border-outer);padding-top:14px;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:0.9rem;">Diners</strong>
            <button type="button" id="tip-diner-add" class="btn-ghost btn-sm">+ Add Diner</button>
          </div>
          <div id="tip-diner-list" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;"></div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:0.9rem;">Menu Items</strong>
            <button type="button" id="tip-item-add" class="btn-ghost btn-sm">+ Add Item</button>
          </div>
          <div id="tip-item-list" style="display:grid;gap:8px;"></div>
          <p id="tip-itemized-note" style="font-size:0.78rem;color:var(--muted);margin:8px 0 0;"></p>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Subtotal (pre-tax)</div>
            <div style="font-size:1.5rem;font-weight:700;" id="res-subtotal">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Sales Tax</div>
            <div style="font-size:1.5rem;font-weight:700;color:#6366f1;" id="res-tax">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Tip Amount</div>
            <div style="font-size:1.5rem;font-weight:700;color:#10b981;" id="res-tip">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Bill</div>
            <div style="font-size:1.5rem;font-weight:700;" id="res-total">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Per Person</div>
            <div style="font-size:1.5rem;font-weight:700;" id="res-per-person">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Tip Per Person</div>
            <div style="font-size:1.5rem;font-weight:700;color:#10b981;" id="res-tip-per-person">$0.00</div>
          </div>
        </div>

        <div id="tip-breakdown" style="display:none;margin-bottom:12px;border:1px solid var(--border-outer);border-radius:10px;padding:12px;background:var(--bg);"></div>

        <p id="tip-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:0 0 12px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;min-width:0;">
          <button type="button" id="btn-copy" class="btn-ghost btn-sm">Copy Summary</button>
          <button type="button" id="btn-download" class="btn-ghost btn-sm">Download .txt</button>
          <button type="button" id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button type="button" id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#tip-status');
  const breakdownBox = q('#tip-breakdown');
  const copyBtn = q('#btn-copy');
  const dlBtn = q('#btn-download');
  const printBtn = q('#btn-print');

  let diners = ['Alex', 'Jordan'];
  let items = [
    { name: 'Shared Appetizer', price: 18, owner: 'all' },
    { name: 'Main Dish 1', price: 24, owner: 0 },
    { name: 'Main Dish 2', price: 28, owner: 1 }
  ];

  // Populate currency selector
  const curSel = q('#tip-currency');
  CURRENCIES.forEach(([code, name]) => {
    const o = document.createElement('option');
    o.value = code;
    o.textContent = `${code} — ${name}`;
    curSel.appendChild(o);
  });
  curSel.value = CUR;
  curSel.addEventListener('change', () => {
    CUR = curSel.value;
    runAll();
  });

  const customSplitBox = q('#tip-split-custom');
  const customSplitList = q('#tip-split-custom-list');
  const itemizedPanel = q('#tip-itemized-panel');
  const dinerList = q('#tip-diner-list');
  const itemList = q('#tip-item-list');
  const itemizedNote = q('#tip-itemized-note');

  function clearResults(msg) {
    ['#res-subtotal', '#res-tax', '#res-tip', '#res-total', '#res-per-person', '#res-tip-per-person'].forEach((id) => {
      q(id).textContent = '—';
    });
    breakdownBox.style.display = 'none';
    breakdownBox.replaceChildren();
    status.style.color = '#dc2626';
    status.textContent = msg;
    copyBtn.disabled = true;
    dlBtn.disabled = true;
    printBtn.disabled = true;
  }

  function buildCustomSplitRows() {
    customSplitList.replaceChildren();
    const n = Math.max(1, Math.min(100, Math.round(Number(q('#tip-split').value) || 1)));
    if (!q('#tip-custom-split').checked || q('#tip-itemized-mode').checked) return;
    for (let i = 1; i <= n; i++) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;min-width:0;';
      const lbl = document.createElement('label');
      lbl.textContent = 'Person ' + i + ' weight';
      lbl.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0;white-space:nowrap;';
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.min = '0';
      inp.max = '100';
      inp.step = '1';
      inp.value = '100';
      inp.setAttribute('aria-label', 'Person ' + i + ' tip share weight');
      inp.style.cssText = inputStyle.replace('width:100%;', 'flex:1 1 0;min-width:60px;margin-top:0;');
      inp.addEventListener('input', runAll);
      inp.addEventListener('change', runAll);
      row.appendChild(lbl);
      row.appendChild(inp);
      customSplitList.appendChild(row);
    }
  }

  function renderDiners() {
    dinerList.replaceChildren();
    diners.forEach((name, idx) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;align-items:center;gap:4px;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:4px 6px;';
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = name;
      inp.setAttribute('aria-label', 'Diner ' + (idx + 1) + ' name');
      inp.style.cssText = 'width:100px;border:none;background:transparent;color:var(--text);font-size:0.84rem;outline:none;';
      inp.addEventListener('input', () => {
        diners[idx] = inp.value.trim() || ('Diner ' + (idx + 1));
        renderItemOwnerSelects();
        runAll();
      });
      wrap.appendChild(inp);
      if (diners.length > 1) {
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.textContent = '×';
        rm.setAttribute('aria-label', 'Remove ' + name);
        rm.style.cssText = 'border:none;background:transparent;color:var(--muted);cursor:pointer;font-size:1rem;padding:0 4px;';
        rm.addEventListener('click', () => {
          diners.splice(idx, 1);
          items = items.map((it) => {
            if (it.owner === 'all') return it;
            if (it.owner === idx) return { ...it, owner: 'all' };
            if (it.owner > idx) return { ...it, owner: it.owner - 1 };
            return it;
          });
          renderDiners();
          renderItems();
          runAll();
        });
        wrap.appendChild(rm);
      }
      dinerList.appendChild(wrap);
    });
  }

  function renderItemOwnerSelects() {
    itemList.querySelectorAll('select.item-owner').forEach((sel) => {
      const curVal = sel.value;
      sel.replaceChildren();
      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = 'Shared (All)';
      sel.appendChild(allOpt);
      diners.forEach((d, i) => {
        const o = document.createElement('option');
        o.value = String(i);
        o.textContent = d;
        sel.appendChild(o);
      });
      sel.value = curVal === 'all' || Number(curVal) < diners.length ? curVal : 'all';
    });
  }

  function renderItems() {
    itemList.replaceChildren();
    items.forEach((it, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:1.4fr 0.9fr 1fr auto;gap:8px;align-items:center;min-width:0;';

      const nameInp = document.createElement('input');
      nameInp.type = 'text';
      nameInp.value = it.name;
      nameInp.placeholder = 'Item name';
      nameInp.setAttribute('aria-label', 'Item ' + (idx + 1) + ' name');
      nameInp.style.cssText = inputStyle + 'margin-top:0;padding:8px;';
      nameInp.addEventListener('input', () => {
        items[idx].name = nameInp.value;
        runAll();
      });

      const priceInp = document.createElement('input');
      priceInp.type = 'number';
      priceInp.min = '0';
      priceInp.step = '0.01';
      priceInp.value = String(it.price);
      priceInp.setAttribute('aria-label', 'Item ' + (idx + 1) + ' price');
      priceInp.style.cssText = inputStyle + 'margin-top:0;padding:8px;';
      priceInp.addEventListener('input', () => {
        items[idx].price = priceInp.value === '' ? NaN : Number(priceInp.value);
        runAll();
      });

      const sel = document.createElement('select');
      sel.className = 'item-owner';
      sel.setAttribute('aria-label', 'Assign item ' + (idx + 1));
      sel.style.cssText = selectStyle + 'margin-top:0;padding:8px;';
      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = 'Shared (All)';
      sel.appendChild(allOpt);
      diners.forEach((d, i) => {
        const o = document.createElement('option');
        o.value = String(i);
        o.textContent = d;
        sel.appendChild(o);
      });
      sel.value = it.owner === 'all' ? 'all' : String(it.owner);
      sel.addEventListener('change', () => {
        items[idx].owner = sel.value === 'all' ? 'all' : Number(sel.value);
        runAll();
      });

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'btn-ghost btn-sm';
      rm.textContent = '×';
      rm.setAttribute('aria-label', 'Remove item ' + (idx + 1));
      rm.addEventListener('click', () => {
        items.splice(idx, 1);
        renderItems();
        runAll();
      });

      row.appendChild(nameInp);
      row.appendChild(priceInp);
      row.appendChild(sel);
      row.appendChild(rm);
      itemList.appendChild(row);
    });
  }

  function parseNumberInput(sel) {
    const raw = q(sel).value.trim();
    if (raw === '') return { ok: false, value: NaN };
    const v = Number(raw);
    if (!Number.isFinite(v)) return { ok: false, value: NaN };
    return { ok: true, value: v };
  }

  function compute() {
    const itemized = q('#tip-itemized-mode').checked;
    const taxRateRes = parseNumberInput('#tip-tax-rate');
    if (!taxRateRes.ok || taxRateRes.value < 0 || taxRateRes.value > 100) {
      return { error: 'Enter a valid sales tax rate between 0% and 100%.' };
    }
    const taxRate = taxRateRes.value;

    const preTax = q('#tip-pre-tax').checked;
    const customMode = q('#tip-custom-mode').checked;
    const roundUp = q('#tip-round').checked;
    const customSplit = q('#tip-custom-split').checked && !itemized;

    let percent = 0;
    let customAmount = 0;
    if (customMode) {
      const caRes = parseNumberInput('#tip-custom-amount');
      if (!caRes.ok || caRes.value < 0) {
        return { error: 'Enter a valid custom tip amount (0 or greater).' };
      }
      customAmount = caRes.value;
    } else {
      const pctRes = parseNumberInput('#tip-percent');
      if (!pctRes.ok || pctRes.value < 0 || pctRes.value > 100) {
        return { error: 'Enter a valid tip percentage between 0% and 100%.' };
      }
      percent = pctRes.value;
    }

    let bill = 0;
    let split = 1;
    let itemizedRows = null;

    if (itemized) {
      if (items.length === 0) {
        return { error: 'Add at least one menu item for an itemized split.' };
      }
      const dinerSubtotals = diners.map(() => 0);
      for (let i = 0; i < items.length; i++) {
        const p = items[i].price;
        if (!Number.isFinite(p) || p < 0) {
          return { error: 'Every menu item needs a valid price (0 or greater).' };
        }
        bill += p;
        if (items[i].owner === 'all') {
          const share = p / diners.length;
          for (let d = 0; d < diners.length; d++) dinerSubtotals[d] += share;
        } else {
          const idx = Math.min(diners.length - 1, Math.max(0, Number(items[i].owner) || 0));
          dinerSubtotals[idx] += p;
        }
      }
      split = diners.length;
      q('#tip-bill').value = bill.toFixed(2);
      itemizedRows = dinerSubtotals.map((sub, i) => ({ name: diners[i], subtotal: sub }));
    } else {
      const billRes = parseNumberInput('#tip-bill');
      if (!billRes.ok || billRes.value < 0) {
        return { error: 'Enter a valid bill amount (0 or greater).' };
      }
      bill = billRes.value;

      const splitRes = parseNumberInput('#tip-split');
      if (!splitRes.ok || splitRes.value < 1 || !Number.isInteger(splitRes.value) || splitRes.value > 100) {
        return { error: 'Enter a whole number of people between 1 and 100.' };
      }
      split = splitRes.value;
    }

    const tax = bill * (taxRate / 100);
    const taxableBase = preTax ? bill : bill + tax;
    const tip = customMode ? customAmount : taxableBase * (percent / 100);

    let total = bill + tax + tip;
    let roundingDiff = 0;
    if (roundUp) {
      const rounded = Math.ceil(total);
      roundingDiff = rounded - total;
      total = rounded;
    }

    const effectiveTip = tip + roundingDiff;
    const perPerson = total / split;
    const tipPerPerson = effectiveTip / split;

    let perPersonDetail = null;
    if (itemizedRows && bill > 0) {
      perPersonDetail = itemizedRows.map((row) => {
        const ratio = row.subtotal / bill;
        const dTax = tax * ratio;
        const dTip = effectiveTip * ratio;
        return {
          name: row.name,
          subtotal: row.subtotal,
          tax: dTax,
          tip: dTip,
          total: row.subtotal + dTax + dTip
        };
      });
    } else if (itemizedRows && bill === 0) {
      perPersonDetail = itemizedRows.map((row) => ({
        name: row.name,
        subtotal: 0,
        tax: 0,
        tip: effectiveTip / split,
        total: effectiveTip / split
      }));
    } else if (customSplit) {
      const inputs = customSplitList.querySelectorAll('input');
      const shares = [];
      let totalShare = 0;
      inputs.forEach((inp) => {
        const v = Math.max(0, Number(inp.value) || 0);
        shares.push(v);
        totalShare += v;
      });
      if (totalShare > 0) {
        const billPerPerson = (bill + tax) / split;
        perPersonDetail = shares.map((s, i) => {
          const dTip = effectiveTip * (s / totalShare);
          return {
            name: 'Person ' + (i + 1),
            subtotal: bill / split,
            tax: tax / split,
            tip: dTip,
            total: billPerPerson + dTip
          };
        });
      }
    }

    return {
      bill, taxRate, tax, preTax, customMode, customAmount, percent,
      tip: effectiveTip, total, split, roundUp, itemized, customSplit,
      perPerson, tipPerPerson, perPersonDetail
    };
  }

  function renderBreakdown(rows) {
    if (!rows || rows.length === 0) {
      breakdownBox.style.display = 'none';
      breakdownBox.replaceChildren();
      return;
    }
    breakdownBox.style.display = 'block';
    breakdownBox.replaceChildren();
    const title = document.createElement('div');
    title.style.cssText = 'font-size:0.86rem;font-weight:700;margin-bottom:8px;';
    title.textContent = 'Per-Person Breakdown';
    breakdownBox.appendChild(title);

    rows.forEach((p) => {
      const line = document.createElement('div');
      line.style.cssText = 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:0.84rem;padding:4px 0;border-bottom:1px solid var(--border-outer);';
      const left = document.createElement('span');
      left.textContent = p.name;
      const right = document.createElement('span');
      right.textContent = `Sub ${money(p.subtotal)} · Tax ${money(p.tax)} · Tip ${money(p.tip)} · Total ${money(p.total)}`;
      line.appendChild(left);
      line.appendChild(right);
      breakdownBox.appendChild(line);
    });
  }

  function buildSummaryText(r) {
    const lines = [
      `ToolsMaya Tip & Bill Split Summary (${CUR})`,
      `Subtotal: ${money(r.bill)}`,
      `Sales Tax (${r.taxRate}%): ${money(r.tax)}`,
      `Tip: ${money(r.tip)}${r.roundUp ? ' (rounded up)' : ''}`,
      `Total Bill: ${money(r.total)}`,
      `Split: ${r.split} ${r.split === 1 ? 'person' : 'people'}`,
      `Per Person: ${money(r.perPerson)}`
    ];
    if (r.perPersonDetail) {
      lines.push('');
      lines.push('Breakdown:');
      r.perPersonDetail.forEach((p) => {
        lines.push(`- ${p.name}: Subtotal ${money(p.subtotal)} | Tax ${money(p.tax)} | Tip ${money(p.tip)} | Total ${money(p.total)}`);
      });
    }
    return lines.join('\n');
  }

  function render(r) {
    if (r.error) {
      clearResults(r.error);
      return;
    }
    copyBtn.disabled = false;
    dlBtn.disabled = false;
    printBtn.disabled = false;

    q('#res-subtotal').textContent = money(r.bill);
    q('#res-tax').textContent = money(r.tax);
    q('#res-tip').textContent = money(r.tip);
    q('#res-total').textContent = money(r.total);
    q('#res-per-person').textContent = money(r.perPerson);
    q('#res-tip-per-person').textContent = money(r.tipPerPerson);

    renderBreakdown(r.perPersonDetail);

    if (r.itemized) {
      itemizedNote.textContent = `Itemized subtotal: ${money(r.bill)} across ${r.split} ${r.split === 1 ? 'diner' : 'diners'}.`;
    }

    const baseLabel = r.preTax ? 'pre-tax subtotal' : 'total (incl. tax)';
    const tipBasis = r.customMode ? 'custom amount' : r.percent + '% on ' + baseLabel;
    status.style.color = 'var(--badge-text, #065f46)';
    let note = `${money(r.bill)} bill · tax ${money(r.tax)} · tip ${money(r.tip)} (${tipBasis}) · total ${money(r.total)}`;
    if (r.roundUp) note += ' (rounded up)';
    note += ` · per person: ${money(r.perPerson)}${r.split > 1 ? ` (split ${r.split} ways)` : ''}`;
    status.textContent = note;
  }

  function runAll() {
    render(compute());
  }

  const togglePanels = () => {
    const itemized = q('#tip-itemized-mode').checked;
    itemizedPanel.style.display = itemized ? 'block' : 'none';
    q('#tip-bill').disabled = itemized;
    q('#tip-split').disabled = itemized;
    q('#tip-custom-split').disabled = itemized;
    if (itemized) {
      customSplitBox.style.display = 'none';
      renderDiners();
      renderItems();
    } else {
      customSplitBox.style.display = q('#tip-custom-split').checked ? 'grid' : 'none';
      buildCustomSplitRows();
    }
    runAll();
  };

  container.querySelectorAll('#tip-bill,#tip-tax-rate,#tip-pre-tax,#tip-percent,#tip-custom-amount,#tip-round,#tip-split').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#tip-custom-mode').addEventListener('change', () => {
    q('#tip-percent').disabled = q('#tip-custom-mode').checked;
    runAll();
  });
  q('#tip-custom-split').addEventListener('change', togglePanels);
  q('#tip-itemized-mode').addEventListener('change', togglePanels);
  q('#tip-split').addEventListener('change', () => {
    buildCustomSplitRows();
    runAll();
  });

  q('#tip-diner-add').addEventListener('click', () => {
    diners.push('Diner ' + (diners.length + 1));
    renderDiners();
    renderItemOwnerSelects();
    runAll();
  });

  q('#tip-item-add').addEventListener('click', () => {
    items.push({ name: 'New Item', price: 10, owner: 'all' });
    renderItems();
    runAll();
  });

  container.querySelectorAll('.quick-tip').forEach((btn) => {
    btn.addEventListener('click', () => {
      q('#tip-custom-mode').checked = false;
      q('#tip-percent').disabled = false;
      q('#tip-percent').value = btn.dataset.val;
      runAll();
    });
  });

  copyBtn.addEventListener('click', () => {
    const r = compute();
    if (r.error) return;
    const txt = buildSummaryText(r);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        status.style.color = 'var(--badge-text, #065f46)';
        status.textContent = 'Summary copied to clipboard.';
      }).catch(() => {
        status.textContent = 'Clipboard blocked — use Download .txt instead.';
      });
    }
  });

  dlBtn.addEventListener('click', () => {
    const r = compute();
    if (r.error) return;
    const blob = new Blob([buildSummaryText(r) + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tip-split-summary.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  printBtn.addEventListener('click', () => {
    if (!compute().error) window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#tip-bill').value = '100';
    q('#tip-tax-rate').value = '8';
    q('#tip-pre-tax').checked = false;
    q('#tip-custom-mode').checked = false;
    q('#tip-percent').disabled = false;
    q('#tip-percent').value = '18';
    q('#tip-custom-amount').value = '0';
    q('#tip-round').checked = false;
    q('#tip-split').value = '2';
    q('#tip-custom-split').checked = false;
    q('#tip-itemized-mode').checked = false;
    diners = ['Alex', 'Jordan'];
    items = [
      { name: 'Shared Appetizer', price: 18, owner: 'all' },
      { name: 'Main Dish 1', price: 24, owner: 0 },
      { name: 'Main Dish 2', price: 28, owner: 1 }
    ];
    togglePanels();
  });

  q('#tip-percent').disabled = false;
  togglePanels();
}
