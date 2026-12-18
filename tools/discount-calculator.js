/*
 * Discount Calculator — 100% client-side.
 * Calculate sale price and savings with percent/flat discounts, tax (before/after),
 * multi-item comparison, tiered discounts, and reverse original-price mode.
 * No server, no ads, no sign-up.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';
const card = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' }
];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between;margin-bottom:10px;">
          <div>
            <h3 style="margin:0 0 4px;font-size:1.05rem;">Discount Calculator</h3>
            <p style="margin:0;font-size:0.84rem;color:var(--muted);">Calculate sale price, tax, tiered offers, and reverse original price — all in your browser.</p>
          </div>
          <label style="font-size:0.8rem;min-width:160px;">Currency
            <select id="dc-currency" style="${selectStyle}">${CURRENCIES.map(c => `<option value="${c.code}" ${c.code==='USD'?'selected':''}>${c.code} — ${c.name}</option>`).join('')}</select>
          </label>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <button type="button" class="dc-tab" data-tab="standard" style="${smallBtn};background:var(--primary);color:var(--on-primary);border-color:var(--primary);">Standard</button>
          <button type="button" class="dc-tab" data-tab="tiered" style="${smallBtn}">Tiered discount</button>
          <button type="button" class="dc-tab" data-tab="reverse" style="${smallBtn}">Find original price</button>
          <button type="button" class="dc-tab" data-tab="compare" style="${smallBtn}">Compare deals</button>
        </div>

        <div id="dc-panel-standard">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Original price (<span class="dc-sym">$</span>)</label>
              <input type="number" id="dc-price" placeholder="e.g. 1000" min="0" step="any" style="${inputStyle}"/>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Discount type</label>
              <select id="dc-type" style="${selectStyle}">
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat amount</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Discount value</label>
              <input type="number" id="dc-value" placeholder="e.g. 20" min="0" step="any" style="${inputStyle}"/>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Quantity</label>
              <input type="number" id="dc-qty" value="1" min="1" step="1" style="${inputStyle}"/>
            </div>
          </div>
          <div style="margin-top:12px;padding:12px;border:1px dashed var(--border-outer);border-radius:10px;">
            <div style="font-size:0.82rem;font-weight:700;margin-bottom:8px;">Sales tax / VAT (optional)</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
              <div>
                <label style="font-size:0.8rem;opacity:0.85;">Tax rate (%)</label>
                <input type="number" id="dc-tax" placeholder="e.g. 8.5" min="0" step="any" style="${inputStyle}"/>
              </div>
              <div>
                <label style="font-size:0.8rem;opacity:0.85;">Apply tax</label>
                <select id="dc-tax-mode" style="${selectStyle}">
                  <option value="after">After discount (most common)</option>
                  <option value="before">Before discount (tax on original)</option>
                  <option value="none">No tax</option>
                </select>
              </div>
            </div>
          </div>
          <div style="margin-top:12px;"><button type="button" id="dc-calc" style="${bigBtn}">Calculate</button></div>
        </div>

        <div id="dc-panel-tiered" style="display:none;">
          <p style="margin:0 0 10px;font-size:0.84rem;color:var(--muted);">Add spending thresholds. The best matching tier is applied automatically (e.g. 10% off over $50, 20% off over $100).</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Order subtotal (<span class="dc-sym">$</span>)</label>
              <input type="number" id="dc-tier-subtotal" placeholder="e.g. 120" min="0" step="any" style="${inputStyle}"/>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Tax rate % (optional)</label>
              <input type="number" id="dc-tier-tax" placeholder="e.g. 8" min="0" step="any" style="${inputStyle}"/>
            </div>
          </div>
          <div id="dc-tiers" style="display:grid;gap:8px;"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" id="dc-add-tier" style="${smallBtn}">+ Add tier</button>
            <button type="button" id="dc-calc-tier" style="${bigBtn};width:auto;flex:1;">Apply best tier</button>
          </div>
        </div>

        <div id="dc-panel-reverse" style="display:none;">
          <p style="margin:0 0 10px;font-size:0.84rem;color:var(--muted);">Know the sale price and the discount? Find the original price before the discount.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Final sale price (<span class="dc-sym">$</span>)</label>
              <input type="number" id="dc-rev-final" placeholder="e.g. 80" min="0" step="any" style="${inputStyle}"/>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Discount type</label>
              <select id="dc-rev-type" style="${selectStyle}">
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat amount</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.8rem;opacity:0.85;">Discount value</label>
              <input type="number" id="dc-rev-value" placeholder="e.g. 20" min="0" step="any" style="${inputStyle}"/>
            </div>
          </div>
          <div style="margin-top:12px;"><button type="button" id="dc-calc-rev" style="${bigBtn}">Find original price</button></div>
        </div>

        <div id="dc-panel-compare" style="display:none;">
          <p style="margin:0 0 10px;font-size:0.84rem;color:var(--muted);">Compare up to 3 deals side by side and see which one gives the lowest final price and best savings.</p>
          <div id="dc-compare-rows" style="display:grid;gap:10px;"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" id="dc-add-compare" style="${smallBtn}">+ Add deal</button>
            <button type="button" id="dc-calc-compare" style="${bigBtn};width:auto;flex:1;">Compare deals</button>
          </div>
        </div>

        <div id="dc-note" style="margin-top:10px;font-size:0.8rem;color:var(--muted);min-height:1.1em;"></div>
      </section>

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">Result</h3>
          <button type="button" id="dc-copy" style="${smallBtn}">Copy result</button>
        </div>
        <div id="dc-result" style="display:grid;gap:8px;font-size:0.9rem;"></div>
        <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border-outer);display:flex;justify-content:space-between;font-size:0.92rem;">
          <span style="color:var(--muted);">You pay</span>
          <span id="dc-total" style="font-weight:800;font-size:1.05rem;">$0.00</span>
        </div>
      </section>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">No upload</span>
        <span class="badge-local">No ads</span>
        <span class="badge-local">100% client-side</span>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const sym = () => (CURRENCIES.find(c => c.code === $('dc-currency').value) || CURRENCIES[0]).symbol;
  const fmt = (v) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return sym() + '0.00';
    const code = $('dc-currency').value;
    const digits = (code === 'JPY') ? 0 : 2;
    return sym() + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  };
  const fmtSigned = (v) => (v < 0 ? '-' : '') + fmt(v);

  function setNote(msg, bad) { const n=$('dc-note'); n.textContent=msg||''; n.style.color=bad?'#ef4444':'var(--muted)'; }
  function syncSymbols() { container.querySelectorAll('.dc-sym').forEach(el => { el.textContent = sym(); }); }
  function showTab(tab) {
    ['standard','tiered','reverse','compare'].forEach(t => { const p=$('dc-panel-'+t); if(p) p.style.display = (t===tab?'':'none'); });
    container.querySelectorAll('.dc-tab').forEach(btn => { const on=btn.dataset.tab===tab; btn.style.background=on?'var(--primary)':'var(--bg)'; btn.style.color=on?'var(--on-primary)':'var(--text)'; btn.style.borderColor=on?'var(--primary)':'var(--border-outer)'; });
    setNote('');
  }
  function row(label, value, color, bold) {
    return `<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-outer);">
      <span style="color:var(--muted);">${label}</span>
      <span style="${color?`color:${color};`:''}${bold?'font-weight:700;':''}">${value}</span>
    </div>`;
  }
  function moneyInput(id, ph, val='') { return `<input type="number" id="${id}" placeholder="${ph}" value="${val}" min="0" step="any" style="${inputStyle}"/>`; }

  // Standard
  function calcStandard() {
    const price = parseFloat($('dc-price').value);
    const type = $('dc-type').value;
    const value = parseFloat($('dc-value').value);
    const qty = Math.max(1, parseInt($('dc-qty').value, 10) || 1);
    const taxRate = parseFloat($('dc-tax').value) || 0;
    const taxMode = $('dc-tax-mode').value;
    if (!(price >= 0) || !(value >= 0)) { setNote('Enter a valid original price and discount.', true); $('dc-result').innerHTML=''; $('dc-total').textContent=fmt(0); return; }
    let discountPerItem = type === 'percent' ? price * (value/100) : value;
    if (type === 'percent' && value > 100) { setNote('Discount percent is over 100%. Capped at 100%.', false); }
    if (discountPerItem > price) discountPerItem = price;
    const salePerItem = price - discountPerItem;
    const totalOriginal = price * qty;
    const totalDiscount = discountPerItem * qty;
    let taxableBasePerItem = salePerItem;
    if (taxMode === 'before') taxableBasePerItem = price; // tax on original, then discount applied to price portion (common confusion) -> show both clearly
    let taxPerItem = 0;
    let totalPay = 0;
    if (taxMode === 'none' || !(taxRate > 0)) {
      taxPerItem = 0; totalPay = salePerItem * qty;
      setNote(taxRate>0 && taxMode==='none' ? 'Tax rate entered but tax is set to “No tax”.' : '');
    } else if (taxMode === 'after') {
      taxPerItem = salePerItem * (taxRate/100); totalPay = (salePerItem + taxPerItem) * qty;
      setNote('Tax applied after discount (most common).');
    } else { // before
      taxPerItem = price * (taxRate/100); totalPay = (price + taxPerItem - discountPerItem) * qty;
      setNote('Tax applied on original price, then discount subtracted.');
    }
    const savedPct = totalOriginal > 0 ? ((totalDiscount/totalOriginal)*100) : 0;
    $('dc-result').innerHTML =
      row('Original price (per item)', fmt(price)) +
      row('Discount (per item)', '−' + fmt(discountPerItem), '#ef4444', true) +
      row('Sale price before tax (per item)', fmt(salePerItem), '', true) +
      (taxPerItem>0 ? row(`Tax per item (${taxRate}%)`, '+' + fmt(taxPerItem), 'var(--muted)') : '') +
      row(`Quantity`, String(qty)) +
      row(`Total savings (${qty} item${qty===1?'':'s'})`, fmt(totalDiscount) + ` (${savedPct.toFixed(1).replace(/\.0$/,'')}%)`, '#16a34a', true);
    $('dc-total').textContent = fmt(totalPay);
  }

  // Tiered
  let tierCount = 0;
  function addTier(minSpend='', off='', type='percent') {
    tierCount++;
    const id = 'tier' + tierCount;
    const div = document.createElement('div');
    div.className = 'dc-tier';
    div.dataset.tierId = id;
    div.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:8px;align-items:end;padding:10px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);';
    div.innerHTML = `
      <label style="font-size:0.78rem;opacity:0.85;">Min spend (<span class="dc-sym">$</span>)<input type="number" class="dc-tier-min" value="${minSpend}" min="0" step="any" placeholder="50" style="${inputStyle}"/></label>
      <label style="font-size:0.78rem;opacity:0.85;">Discount type<select class="dc-tier-type" style="${selectStyle}"><option value="percent" ${type==='percent'?'selected':''}>Percent (%)</option><option value="flat" ${type==='flat'?'selected':''}>Flat amount</option></select></label>
      <label style="font-size:0.78rem;opacity:0.85;">Discount value<input type="number" class="dc-tier-off" value="${off}" min="0" step="any" placeholder="10" style="${inputStyle}"/></label>
      <button type="button" class="dc-tier-del" style="${smallBtn};padding:10px 12px;">✕</button>`;
    div.querySelector('.dc-tier-del').addEventListener('click', () => { div.remove(); syncSymbols(); });
    $('dc-tiers').appendChild(div);
    syncSymbols();
  }
  function calcTiered() {
    const subtotal = parseFloat($('dc-tier-subtotal').value);
    const taxRate = parseFloat($('dc-tier-tax').value) || 0;
    if (!(subtotal >= 0)) { setNote('Enter a valid subtotal.', true); return; }
    const tiers = Array.from(container.querySelectorAll('.dc-tier')).map(el => ({
      min: parseFloat(el.querySelector('.dc-tier-min').value) || 0,
      type: el.querySelector('.dc-tier-type').value,
      off: parseFloat(el.querySelector('.dc-tier-off').value) || 0
    }));
    const eligible = tiers.filter(t => subtotal >= t.min);
    if (!tiers.length) { setNote('Add at least one tier.', true); return; }
    if (!eligible.length) { setNote('No tier matches this subtotal. Try a lower minimum spend.', true); $('dc-result').innerHTML = row('Subtotal', fmt(subtotal)) + row('Discount', fmt(0)); $('dc-total').textContent = fmt(subtotal * (1+taxRate/100)); return; }
    // pick best (max discount amount)
    let best = null; let bestAmt = -1;
    eligible.forEach(t => { let amt = t.type==='percent' ? subtotal*(t.off/100) : t.off; if(amt>subtotal) amt=subtotal; if(amt>bestAmt){bestAmt=amt; best=t;} });
    const tax = (subtotal - bestAmt) * (taxRate/100);
    const total = (subtotal - bestAmt) + tax;
    setNote(`Best tier applied: ${best.type==='percent'?best.off+'%':'flat '+fmt(best.off)} off on orders over ${fmt(best.min)}.`);
    $('dc-result').innerHTML =
      row('Subtotal', fmt(subtotal)) +
      row('Best tier discount', '−' + fmt(bestAmt), '#ef4444', true) +
      row('After discount', fmt(subtotal - bestAmt), '', true) +
      (taxRate>0 ? row(`Tax (${taxRate}%)`, '+' + fmt(tax), 'var(--muted)') : '') +
      row('You save', fmt(bestAmt) + ` (${subtotal>0?((bestAmt/subtotal)*100).toFixed(1).replace(/\.0$/,''):'0'}%)`, '#16a34a', true);
    $('dc-total').textContent = fmt(total);
  }

  // Reverse
  function calcReverse() {
    const finalPrice = parseFloat($('dc-rev-final').value);
    const type = $('dc-rev-type').value;
    const value = parseFloat($('dc-rev-value').value);
    if (!(finalPrice >= 0) || !(value >= 0)) { setNote('Enter a valid sale price and discount.', true); return; }
    let original = 0;
    if (type === 'percent') {
      if (value >= 100) { setNote('A 100% (or more) discount makes the original price impossible to determine.', true); return; }
      original = finalPrice / (1 - value/100);
    } else {
      original = finalPrice + value;
    }
    const discountAmt = original - finalPrice;
    const savedPct = original > 0 ? (discountAmt/original)*100 : 0;
    setNote('Original price calculated from the final sale price.');
    $('dc-result').innerHTML =
      row('Final sale price (what you paid)', fmt(finalPrice), '', true) +
      row('Discount applied', (type==='percent'? value + '%':'flat ' + fmt(value)) + ` (−${fmt(discountAmt)})`, '#ef4444') +
      row('Original price (before discount)', fmt(original), '#16a34a', true) +
      row('You saved', fmt(discountAmt) + ` (${savedPct.toFixed(1).replace(/\.0$/,'')}%)`, '#16a34a');
    $('dc-total').textContent = fmt(finalPrice);
  }

  // Compare
  let compareCount = 0;
  function addCompareRow(name='', price='', type='percent', value='') {
    if (container.querySelectorAll('.dc-cmp').length >= 3) { setNote('You can compare up to 3 deals at a time.', false); return; }
    compareCount++;
    const div = document.createElement('div');
    div.className = 'dc-cmp';
    div.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;align-items:end;padding:10px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);';
    div.innerHTML = `
      <label style="font-size:0.78rem;opacity:0.85;">Deal name<input type="text" class="dc-cmp-name" value="${name}" placeholder="Deal ${compareCount}" maxlength="30" style="${inputStyle}"/></label>
      <label style="font-size:0.78rem;opacity:0.85;">Original price (<span class="dc-sym">$</span>)<input type="number" class="dc-cmp-price" value="${price}" min="0" step="any" placeholder="100" style="${inputStyle}"/></label>
      <label style="font-size:0.78rem;opacity:0.85;">Discount type<select class="dc-cmp-type" style="${selectStyle}"><option value="percent" ${type==='percent'?'selected':''}>Percent (%)</option><option value="flat" ${type==='flat'?'selected':''}>Flat amount</option></select></label>
      <label style="font-size:0.78rem;opacity:0.85;">Discount value<input type="number" class="dc-cmp-val" value="${value}" min="0" step="any" placeholder="20" style="${inputStyle}"/></label>
      <button type="button" class="dc-cmp-del" style="${smallBtn};padding:10px 12px;">✕</button>`;
    div.querySelector('.dc-cmp-del').addEventListener('click', () => { div.remove(); syncSymbols(); });
    $('dc-compare-rows').appendChild(div);
    syncSymbols();
  }
  function calcCompare() {
    const rows = Array.from(container.querySelectorAll('.dc-cmp'));
    if (rows.length < 2) { setNote('Add at least 2 deals to compare.', true); return; }
    const deals = rows.map((el, i) => {
      const name = (el.querySelector('.dc-cmp-name').value || `Deal ${i+1}`).trim();
      const price = parseFloat(el.querySelector('.dc-cmp-price').value) || 0;
      const type = el.querySelector('.dc-cmp-type').value;
      const val = parseFloat(el.querySelector('.dc-cmp-val').value) || 0;
      let disc = type==='percent' ? price*(val/100) : val;
      if (disc > price) disc = price;
      const finalPrice = price - disc;
      const pct = price>0 ? (disc/price)*100 : 0;
      return { name, price, disc, finalPrice, pct };
    });
    let best = deals[0];
    deals.forEach(d => { if (d.finalPrice < best.finalPrice) best = d; });
    setNote(`Best deal: ${best.name} (lowest final price ${fmt(best.finalPrice)}).`);
    const header = `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:420px;">
      <thead><tr style="text-align:left;border-bottom:1px solid var(--border-outer);">
        <th style="padding:8px 6px;">Deal</th><th style="padding:8px 6px;">Original</th><th style="padding:8px 6px;">You save</th><th style="padding:8px 6px;">Final price</th>
      </tr></thead><tbody>`;
    const body = deals.map(d => {
      const isBest = d === best;
      return `<tr style="border-bottom:1px solid var(--border-outer);${isBest?'background:rgba(34,197,94,0.08);':''}">
        <td style="padding:8px 6px;font-weight:${isBest?700:500};">${d.name}${isBest?' <span style="color:#16a34a;font-size:0.75rem;">(Best)</span>':''}</td>
        <td style="padding:8px 6px;">${fmt(d.price)}</td>
        <td style="padding:8px 6px;color:#16a34a;">${fmt(d.disc)} (${d.pct.toFixed(1).replace(/\.0$/,'')}%)</td>
        <td style="padding:8px 6px;font-weight:700;">${fmt(d.finalPrice)}</td>
      </tr>`;
    }).join('');
    $('dc-result').innerHTML = header + body + '</tbody></table></div>';
    $('dc-total').textContent = fmt(best.finalPrice);
  }

  // Wire up
  container.querySelectorAll('.dc-tab').forEach(btn => btn.addEventListener('click', () => showTab(btn.dataset.tab)));
  $('dc-calc').addEventListener('click', calcStandard);
  ['dc-price','dc-value','dc-qty','dc-tax'].forEach(id => $(id).addEventListener('input', calcStandard));
  ['dc-type','dc-tax-mode','dc-currency'].forEach(id => $(id).addEventListener('change', () => { syncSymbols(); calcStandard(); }));

  $('dc-add-tier').addEventListener('click', () => addTier());
  $('dc-calc-tier').addEventListener('click', calcTiered);
  addTier('50','10','percent');
  addTier('100','20','percent');
  addTier('200','30','percent');

  $('dc-calc-rev').addEventListener('click', calcReverse);
  ['dc-rev-final','dc-rev-value'].forEach(id => $(id).addEventListener('input', calcReverse));
  $('dc-rev-type').addEventListener('change', calcReverse);

  $('dc-add-compare').addEventListener('click', () => addCompareRow());
  $('dc-calc-compare').addEventListener('click', calcCompare);
  addCompareRow('Deal A','100','percent','20');
  addCompareRow('Deal B','100','percent','15');

  $('dc-copy').addEventListener('click', async () => {
    const text = $('dc-result').innerText.replace(/\n{2,}/g,'\n').trim() + '\nYou pay: ' + $('dc-total').textContent;
    try { await navigator.clipboard.writeText(text); setNote('Result copied.'); } catch(e) { setNote('Could not copy automatically. Select and copy manually.', true); }
  });

  syncSymbols();
  showTab('standard');
  // Seed a helpful example
  $('dc-price').value = '100';
  $('dc-value').value = '20';
  $('dc-tax').value = '8';
  $('dc-tax-mode').value = 'after';
  calcStandard();
}
