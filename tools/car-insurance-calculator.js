/*
 * Car Insurance Calculator — 100% client-side.
 * Estimates a US annual car insurance premium from state, ZIP region,
 * vehicle make/model and safety rating, driver age, annual mileage,
 * credit tier, violations, coverage level, deductible and discounts.
 * Shows a state-minimum vs full-coverage comparison and a factor
 * breakdown. No uploads, no sign-up — everything runs locally.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;';
const cellStyle = 'padding:7px 8px;border-bottom:1px solid var(--border);';
const headStyle = 'padding:7px 8px;border-bottom:2px solid var(--border);text-align:left;font-size:0.8rem;color:var(--muted);';

const CURRENCIES = [
  ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
  ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
  ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
  ['NGN', 'Nigerian Naira'], ['ZAR', 'South African Rand']
];

let CUR = 'USD';

// State average annual full-coverage premium (approximate market averages) and
// the state minimum liability limits drivers must carry.
const STATES = {
  AL: { name: 'Alabama', avg: 1650, min: '25/50/25' },
  AK: { name: 'Alaska', avg: 1550, min: '50/100/25' },
  AZ: { name: 'Arizona', avg: 1600, min: '15/30/10' },
  AR: { name: 'Arkansas', avg: 1600, min: '25/50/25' },
  CA: { name: 'California', avg: 1950, min: '15/30/5' },
  CO: { name: 'Colorado', avg: 1850, min: '25/50/15' },
  CT: { name: 'Connecticut', avg: 1850, min: '25/50/20' },
  DE: { name: 'Delaware', avg: 1600, min: '25/50/10' },
  DC: { name: 'District of Columbia', avg: 1800, min: '25/50/10' },
  FL: { name: 'Florida', avg: 2400, min: '10/20/10' },
  GA: { name: 'Georgia', avg: 1800, min: '25/50/25' },
  HI: { name: 'Hawaii', avg: 1350, min: '20/40/10' },
  ID: { name: 'Idaho', avg: 1350, min: '25/50/15' },
  IL: { name: 'Illinois', avg: 1750, min: '25/50/20' },
  IN: { name: 'Indiana', avg: 1450, min: '25/50/25' },
  IA: { name: 'Iowa', avg: 1400, min: '20/40/15' },
  KS: { name: 'Kansas', avg: 1550, min: '25/50/25' },
  KY: { name: 'Kentucky', avg: 1750, min: '25/50/25' },
  LA: { name: 'Louisiana', avg: 2500, min: '15/30/25' },
  ME: { name: 'Maine', avg: 1250, min: '50/100/25' },
  MD: { name: 'Maryland', avg: 1750, min: '30/60/15' },
  MA: { name: 'Massachusetts', avg: 1650, min: '20/40/5' },
  MI: { name: 'Michigan', avg: 2200, min: '20/40/10' },
  MN: { name: 'Minnesota', avg: 1500, min: '30/60/10' },
  MS: { name: 'Mississippi', avg: 1800, min: '25/50/25' },
  MO: { name: 'Missouri', avg: 1600, min: '25/50/25' },
  MT: { name: 'Montana', avg: 1550, min: '25/50/20' },
  NE: { name: 'Nebraska', avg: 1500, min: '25/50/25' },
  NV: { name: 'Nevada', avg: 1950, min: '25/50/20' },
  NH: { name: 'New Hampshire', avg: 1300, min: '25/50/25' },
  NJ: { name: 'New Jersey', avg: 1850, min: '15/30/5' },
  NM: { name: 'New Mexico', avg: 1600, min: '25/50/10' },
  NY: { name: 'New York', avg: 2100, min: '25/50/10' },
  NC: { name: 'North Carolina', avg: 1400, min: '30/60/25' },
  ND: { name: 'North Dakota', avg: 1450, min: '25/50/25' },
  OH: { name: 'Ohio', avg: 1400, min: '25/50/25' },
  OK: { name: 'Oklahoma', avg: 1750, min: '25/50/25' },
  OR: { name: 'Oregon', avg: 1550, min: '25/50/20' },
  PA: { name: 'Pennsylvania', avg: 1600, min: '15/30/5' },
  RI: { name: 'Rhode Island', avg: 1850, min: '25/50/25' },
  SC: { name: 'South Carolina', avg: 1750, min: '25/50/25' },
  SD: { name: 'South Dakota', avg: 1450, min: '25/50/25' },
  TN: { name: 'Tennessee', avg: 1600, min: '25/50/15' },
  TX: { name: 'Texas', avg: 1900, min: '30/60/25' },
  UT: { name: 'Utah', avg: 1500, min: '25/65/15' },
  VT: { name: 'Vermont', avg: 1300, min: '25/50/10' },
  VA: { name: 'Virginia', avg: 1550, min: '30/60/20' },
  WA: { name: 'Washington', avg: 1600, min: '25/50/10' },
  WV: { name: 'West Virginia', avg: 1650, min: '25/50/25' },
  WI: { name: 'Wisconsin', avg: 1400, min: '25/50/10' },
  WY: { name: 'Wyoming', avg: 1500, min: '25/50/20' }
};

// Vehicle make → model → relative rate factor (repair cost, theft rate, symbol).
const VEHICLES = {
  Toyota: { Corolla: 0.92, Camry: 1.0, RAV4: 0.98, Highlander: 1.0, Tacoma: 1.04 },
  Honda: { Civic: 0.94, Accord: 1.0, 'CR-V': 0.98, Pilot: 1.05, 'HR-V': 0.96 },
  Ford: { 'F-150': 1.06, Escape: 0.98, Explorer: 1.06, Mustang: 1.35, Focus: 0.94 },
  Chevrolet: { Silverado: 1.06, Equinox: 0.98, Malibu: 0.94, Corvette: 1.65, Traverse: 1.03 },
  Tesla: { 'Model 3': 1.25, 'Model Y': 1.3, 'Model S': 1.55 },
  BMW: { '3 Series': 1.3, '5 Series': 1.4, X3: 1.32, X5: 1.45 },
  'Mercedes-Benz': { 'C-Class': 1.34, 'E-Class': 1.42, GLC: 1.36, GLE: 1.48 },
  Hyundai: { Elantra: 0.94, Sonata: 1.0, Tucson: 0.98, Santa: 1.0 },
  Kia: { Forte: 0.94, Sportage: 0.98, Telluride: 1.02, Sorento: 1.0 },
  Nissan: { Altima: 0.98, Rogue: 0.97, Sentra: 0.93, Frontier: 1.02 },
  Subaru: { Impreza: 0.95, Outback: 0.96, Forester: 0.94, Crosstrek: 0.95 },
  Jeep: { Wrangler: 1.1, 'Grand Cherokee': 1.08, Cherokee: 1.02 },
  Ram: { '1500': 1.06, '2500': 1.08 },
  Volkswagen: { Jetta: 0.97, Tiguan: 0.99, Atlas: 1.02 },
  Mazda: { 'Mazda3': 0.96, 'CX-5': 0.98, 'CX-9': 1.0 }
};

const COVERAGE = {
  minimum: { label: 'State minimum liability only', factor: 0.55, limits: null },
  basic: { label: 'Basic — 50/100/50 + collision', factor: 0.82, limits: '50/100/50' },
  full: { label: 'Full — 100/300/100 + comp & collision', factor: 1.0, limits: '100/300/100' },
  premium: { label: 'Premium — 250/500/250 + low deductible', factor: 1.25, limits: '250/500/250' }
};

const DEDUCTIBLE_FACTOR = { '250': 1.08, '500': 1.0, '1000': 0.92, '2000': 0.85 };
const CREDIT_FACTOR = { excellent: 0.85, good: 1.0, fair: 1.2, poor: 1.55 };
const SAFETY_FACTOR = { '5': 0.92, '4': 1.0, '3': 1.08, '2': 1.18 };
const ZIP_FACTOR = { 0: 1.05, 1: 1.08, 2: 1.02, 3: 1.0, 4: 0.95, 5: 0.95, 6: 0.98, 7: 1.02, 8: 1.0, 9: 1.1 };

function money(n) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
  } catch { return CUR + ' ' + Math.round(Number(n) || 0).toFixed(0); }
}

function money2(n) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: CUR, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n) || 0);
  } catch { return CUR + ' ' + (Number(n) || 0).toFixed(2); }
}

function val(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : 0;
}

function ageFactor(age) {
  if (age < 18) return 2.4;
  if (age < 21) return 2.1;
  if (age < 25) return 1.55;
  if (age < 30) return 1.15;
  if (age < 65) return 1.0;
  if (age < 75) return 1.15;
  return 1.35;
}

function mileageFactor(annualMiles) {
  if (annualMiles < 7500) return 0.9;
  if (annualMiles <= 12000) return 1.0;
  if (annualMiles <= 20000) return 1.12;
  return 1.25;
}

function yearFactor(year) {
  const now = new Date().getFullYear();
  const age = Math.max(0, now - year);
  if (age <= 2) return 1.12;
  if (age <= 5) return 1.0;
  if (age <= 10) return 0.9;
  if (age <= 15) return 0.82;
  return 0.75;
}

function quote({ state, zip, make, model, vehicleYear, safety, age, miles, coverage, deductible, credit, violations, discounts }) {
  const st = STATES[state] || STATES.CA;
  const modelFactor = (VEHICLES[make] && VEHICLES[make][model]) || 1.0;
  const zipDigit = parseInt(String(zip || '0')[0], 10);
  const zf = Number.isFinite(zipDigit) && ZIP_FACTOR[zipDigit] ? ZIP_FACTOR[zipDigit] : 1.0;
  const cov = COVERAGE[coverage] || COVERAGE.full;

  const factors = [
    ['State base average (' + (st.name || state) + ')', st.avg, 'base'],
    ['Vehicle model (' + make + ' ' + model + ')', modelFactor, '×'],
    ['Vehicle age (' + vehicleYear + ')', yearFactor(vehicleYear), '×'],
    ['Safety rating (' + safety + '-star)', SAFETY_FACTOR[safety] || 1.0, '×'],
    ['Driver age (' + age + ')', ageFactor(age), '×'],
    ['Annual mileage (' + Math.round(miles).toLocaleString() + ')', mileageFactor(miles), '×'],
    ['ZIP region (' + (zip || '—') + ')', zf, '×'],
    ['Credit tier (' + credit + ')', CREDIT_FACTOR[credit] || 1.0, '×'],
    ['Coverage (' + cov.label + ')', cov.factor, '×'],
    ['Deductible (' + money(deductible) + ')', DEDUCTIBLE_FACTOR[String(deductible)] || 1.0, '×']
  ];

  let premium = st.avg;
  for (const [, f, kind] of factors) {
    if (kind === '×') premium *= f;
  }

  // Violations: +18% each, capped.
  const violationFactor = Math.min(2.2, 1 + 0.18 * Math.max(0, violations));
  if (violations > 0) factors.push(['Violations (' + violations + ')', violationFactor, '×']);
  premium *= violationFactor;

  // Discounts.
  let discountPct = 0;
  const discountLines = [];
  if (discounts.bundle) { discountPct += 10; discountLines.push('Bundle home/renters: −10%'); }
  if (discounts.multiVehicle > 1) {
    const extra = Math.min(3, discounts.multiVehicle - 1) * 5;
    discountPct += extra;
    discountLines.push('Multi-vehicle (' + discounts.multiVehicle + '): −' + extra + '%');
  }
  if (discounts.safeDriver && violations === 0) { discountPct += 10; discountLines.push('Safe driver: −10%'); }
  if (discounts.goodStudent) { discountPct += 8; discountLines.push('Good student: −8%'); }
  if (discounts.paidInFull) { discountPct += 5; discountLines.push('Paid in full: −5%'); }
  if (discounts.telematics) { discountPct += 5; discountLines.push('Telematics: −5%'); }
  discountPct = Math.min(45, discountPct);

  const beforeDiscounts = premium;
  premium *= 1 - discountPct / 100;

  return { premium, beforeDiscounts, discountPct, discountLines, factors, state: st, modelFactor, zipFactor: zf, cov };
}

export function mount(container) {
  const makeOptions = Object.keys(VEHICLES)
    .sort()
    .map((m) => `<option value="${m}">${m}</option>`)
    .join('');

  const stateOptions = Object.entries(STATES)
    .sort((a, b) => a[1].name.localeCompare(b[1].name))
    .map(([code, s]) => `<option value="${code}">${s.name} (${code})</option>`)
    .join('');

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <!-- Currency -->
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
        <label style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Currency</label>
        <select id="ci-currency" style="${inputStyle}"></select>
      </div>
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h2 style="margin:0 0 6px;font-size:1.2rem;">Car Insurance Calculator</h2>
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">
          Estimate your annual and monthly US auto premium from state, ZIP, vehicle, safety rating,
          age, mileage, credit tier, violations, coverage, deductible and discounts.
          100% in your browser, nothing uploaded, no quote form.
        </p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.02rem;">Location &amp; Vehicle</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}" for="ci-state">State</label>
            <select id="ci-state" style="${inputStyle}">${stateOptions}</select>
          </div>
          <div>
            <label style="${labelStyle}" for="ci-zip">ZIP Code</label>
            <input id="ci-zip" type="text" inputmode="numeric" maxlength="5" value="90210" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="ci-make">Vehicle Make</label>
            <select id="ci-make" style="${inputStyle}">${makeOptions}</select>
          </div>
          <div>
            <label style="${labelStyle}" for="ci-model">Model</label>
            <select id="ci-model" style="${inputStyle}"></select>
          </div>
          <div>
            <label style="${labelStyle}" for="ci-year">Vehicle Year</label>
            <input id="ci-year" type="number" min="1980" max="2027" step="1" value="2022" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="ci-safety">Safety Rating</label>
            <select id="ci-safety" style="${inputStyle}">
              <option value="5">5-star (best)</option>
              <option value="4" selected>4-star</option>
              <option value="3">3-star</option>
              <option value="2">2-star</option>
            </select>
          </div>
        </div>

        <h3 style="margin:18px 0 14px;font-size:1.02rem;">Driver &amp; Usage</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}" for="ci-age">Driver Age</label>
            <input id="ci-age" type="number" min="16" max="100" step="1" value="35" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="ci-commute">Daily Commute (miles)</label>
            <input id="ci-commute" type="number" min="0" max="300" step="1" value="20" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="ci-annual">Other Annual Miles</label>
            <input id="ci-annual" type="number" min="0" max="60000" step="500" value="4000" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}" for="ci-credit">Credit Tier</label>
            <select id="ci-credit" style="${inputStyle}">
              <option value="excellent">Excellent (750+)</option>
              <option value="good" selected>Good (700–749)</option>
              <option value="fair">Fair (600–699)</option>
              <option value="poor">Poor (below 600)</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}" for="ci-violations">Violations (last 3 yrs)</label>
            <input id="ci-violations" type="number" min="0" max="5" step="1" value="0" style="${inputStyle}" />
          </div>
        </div>

        <h3 style="margin:18px 0 14px;font-size:1.02rem;">Coverage</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="${labelStyle}" for="ci-coverage">Coverage Level</label>
            <select id="ci-coverage" style="${inputStyle}">
              <option value="minimum">State minimum liability only</option>
              <option value="basic">Basic — 50/100/50 + collision</option>
              <option value="full" selected>Full — 100/300/100 + comp &amp; collision</option>
              <option value="premium">Premium — 250/500/250 + low deductible</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}" for="ci-deductible">Deductible</label>
            <select id="ci-deductible" style="${inputStyle}">
              <option value="250">$250</option>
              <option value="500" selected>$500</option>
              <option value="1000">$1,000</option>
              <option value="2000">$2,000</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}" for="ci-vehicles">Vehicles on Policy</label>
            <input id="ci-vehicles" type="number" min="1" max="4" step="1" value="1" style="${inputStyle}" />
          </div>
        </div>

        <h3 style="margin:18px 0 12px;font-size:1.02rem;">Discounts</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;font-size:0.88rem;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="ci-bundle" type="checkbox" /> Bundle home or renters insurance</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="ci-safedriver" type="checkbox" /> Safe driver course</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="ci-student" type="checkbox" /> Good student</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="ci-paidfull" type="checkbox" /> Pay premium in full</label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="ci-telematics" type="checkbox" /> Telematics / usage-based</label>
        </div>
      </section>

      <section id="ci-results" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;"></section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 6px;font-size:1.02rem;">State Minimum vs Recommended Coverage</h3>
        <p id="ci-minnote" style="margin:0 0 12px;color:var(--muted);font-size:0.82rem;"></p>
        <div style="overflow-x:auto;min-width:0;">
          <table id="ci-compare" style="width:100%;border-collapse:collapse;font-size:0.86rem;min-width:560px;"></table>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.02rem;">How your premium is built</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table id="ci-factors" style="width:100%;border-collapse:collapse;font-size:0.86rem;min-width:460px;"></table>
        </div>
      </section>

      <section style="display:flex;flex-wrap:wrap;gap:8px;">
        <button id="ci-copy" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;">Copy summary</button>
        <button id="ci-reset" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:transparent;color:var(--muted);cursor:pointer;font-size:0.9rem;">Reset</button>
      </section>

      <div id="ci-status" style="font-size:0.85rem;color:var(--muted);min-height:1.4em;"></div>
    </div>
  `;

  const makeSel = document.getElementById('ci-make');
  const modelSel = document.getElementById('ci-model');
  const results = document.getElementById('ci-results');
  const compareTable = document.getElementById('ci-compare');
  const factorsTable = document.getElementById('ci-factors');
  const status = document.getElementById('ci-status');
  let summaryText = '';

  // Populate currency selector
  const curSel = document.getElementById('ci-currency');
  if (curSel) {
    CURRENCIES.forEach(([code, name]) => {
      const o = document.createElement('option');
      o.value = code; o.textContent = `${code} — ${name}`;
      curSel.appendChild(o);
    });
    curSel.value = CUR;
    curSel.addEventListener('change', () => { CUR = curSel.value; compute(); });
  }

  function fillModels() {
    const models = Object.keys(VEHICLES[makeSel.value] || {});
    modelSel.innerHTML = models.map((m) => `<option value="${m}">${m}</option>`).join('');
  }

  function readInputs() {
    const commute = Math.max(0, val('ci-commute'));
    return {
      state: document.getElementById('ci-state').value,
      zip: (document.getElementById('ci-zip').value || '').replace(/\D/g, '').slice(0, 5),
      make: makeSel.value,
      model: modelSel.value,
      vehicleYear: Math.round(val('ci-year') || 2022),
      safety: document.getElementById('ci-safety').value,
      age: Math.round(val('ci-age') || 35),
      miles: commute * 250 + Math.max(0, val('ci-annual')),
      coverage: document.getElementById('ci-coverage').value,
      deductible: document.getElementById('ci-deductible').value,
      credit: document.getElementById('ci-credit').value,
      violations: Math.max(0, Math.round(val('ci-violations'))),
      discounts: {
        bundle: document.getElementById('ci-bundle').checked,
        multiVehicle: Math.max(1, Math.round(val('ci-vehicles'))),
        safeDriver: document.getElementById('ci-safedriver').checked,
        goodStudent: document.getElementById('ci-student').checked,
        paidInFull: document.getElementById('ci-paidfull').checked,
        telematics: document.getElementById('ci-telematics').checked
      }
    };
  }

  function statCard(label, value, sub, color) {
    const box = document.createElement('div');
    box.style.cssText = 'background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;min-width:0;';
    const l = document.createElement('div');
    l.style.cssText = 'font-size:0.78rem;color:var(--muted);';
    l.textContent = label;
    const v = document.createElement('div');
    v.style.cssText = 'font-size:1.15rem;font-weight:700;margin-top:2px;' + (color ? `color:${color};` : '');
    v.textContent = value;
    box.appendChild(l);
    box.appendChild(v);
    if (sub) {
      const s = document.createElement('div');
      s.style.cssText = 'font-size:0.76rem;color:var(--muted);margin-top:2px;';
      s.textContent = sub;
      box.appendChild(s);
    }
    return box;
  }

  function addRow(table, cells, isHead) {
    const tr = document.createElement('tr');
    for (const c of cells) {
      const el = document.createElement(isHead ? 'th' : 'td');
      el.textContent = c.text;
      el.style.cssText = (isHead ? headStyle : cellStyle) + (c.style || '');
      tr.appendChild(el);
    }
    table.appendChild(tr);
  }

  function compute() {
    const inputs = readInputs();
    const q = quote(inputs);
    const recommended = q.premium;

    const minQuote = quote({ ...inputs, coverage: 'minimum', deductible: '1000' });
    const fullQuote = quote({ ...inputs, coverage: 'full', deductible: '500' });

    results.innerHTML = '';
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;';

    grid.appendChild(statCard('Estimated Annual Premium', money(q.premium), `${q.cov.label}`));
    grid.appendChild(statCard('Monthly Equivalent', money2(q.premium / 12), `${money2(q.premium / 12)} per month`));
    grid.appendChild(statCard('Discounts Applied', '−' + q.discountPct + '%', q.discountPct ? money(q.beforeDiscounts - q.premium) + ' saved' : 'No discounts selected', 'var(--success, #16a34a)'));
    grid.appendChild(statCard('State Average (full)', money(q.state.avg), `${q.state.name} · ${q.state.min} minimum`));
    grid.appendChild(statCard('Full Coverage Estimate', money(fullQuote.premium), '100/300/100 + comp & collision'));
    grid.appendChild(statCard('State Minimum Estimate', money(minQuote.premium), 'Legal minimum liability only'));
    grid.appendChild(statCard('Vehicle Factor', '×' + q.modelFactor.toFixed(2), `${inputs.make} ${inputs.model}`));
    grid.appendChild(statCard('ZIP Region Factor', '×' + q.zipFactor.toFixed(2), inputs.zip || 'Enter ZIP'));

    results.appendChild(grid);

    const note = document.createElement('p');
    note.style.cssText = 'margin:12px 0 0;font-size:0.8rem;color:var(--muted);';
    note.textContent = inputs.miles > 20000
      ? 'High annual mileage (' + Math.round(inputs.miles).toLocaleString() + ' mi) raises rates about 25% — consider a low-mileage plan if you drive less.'
      : 'Estimates only. Real quotes vary by insurer, driving record, claims history and exact address. Compare at least three insurers.';
    results.appendChild(note);

    // State minimum vs recommended comparison.
    compareTable.innerHTML = '';
    addRow(compareTable, [
      { text: 'Coverage' },
      { text: 'Liability Limits' },
      { text: 'Annual' },
      { text: 'Monthly' }
    ], true);
    const rows = [
      ['State minimum (legal)', STATES[inputs.state].min, minQuote.premium],
      ['Recommended full', '100/300/100', fullQuote.premium],
      ['Premium', '250/500/250', quote({ ...inputs, coverage: 'premium', deductible: '250' }).premium]
    ];
    for (const [name, limits, premium] of rows) {
      addRow(compareTable, [
        { text: name },
        { text: limits },
        { text: money(premium) },
        { text: money2(premium / 12) }
      ]);
    }
    document.getElementById('ci-minnote').textContent =
      `Your state (${q.state.name}) requires at least ${q.state.min} liability. Minimum-only policies leave your own car unprotected — full coverage costs about ${money(fullQuote.premium - minQuote.premium)} more per year in this estimate.`;

    // Factor breakdown.
    factorsTable.innerHTML = '';
    addRow(factorsTable, [{ text: 'Factor' }, { text: 'Multiplier / Value' }], true);
    for (const [name, factor, kind] of q.factors) {
      addRow(factorsTable, [
        { text: name },
        { text: kind === 'base' ? money(factor) + ' base' : '×' + factor.toFixed(2), style: 'text-align:right;' }
      ]);
    }
    addRow(factorsTable, [
      { text: 'Subtotal before discounts' },
      { text: money(q.beforeDiscounts), style: 'text-align:right;font-weight:600;' }
    ]);
    if (q.discountLines.length) {
      for (const line of q.discountLines) {
        addRow(factorsTable, [{ text: line }, { text: '', style: 'text-align:right;' }]);
      }
    }
    addRow(factorsTable, [
      { text: 'Final estimated premium' },
      { text: money(q.premium), style: 'text-align:right;font-weight:700;' }
    ]);

    summaryText = [
      'Car Insurance Calculator — Tools Maya',
      '',
      `State: ${q.state.name} (${inputs.state}) · ZIP ${inputs.zip || '—'}`,
      `Vehicle: ${inputs.vehicleYear} ${inputs.make} ${inputs.model} · ${inputs.safety}-star safety`,
      `Driver: age ${inputs.age} · ${Math.round(inputs.miles).toLocaleString()} mi/yr · credit ${inputs.credit} · violations ${inputs.violations}`,
      `Coverage: ${q.cov.label} · deductible $${inputs.deductible}`,
      '',
      `Estimated annual premium: ${money(q.premium)}`,
      `Monthly equivalent: ${money2(q.premium / 12)}`,
      `Discounts: ${q.discountPct}% (${money(q.beforeDiscounts - q.premium)} saved)`,
      `State minimum estimate: ${money(minQuote.premium)}/yr`,
      `Full coverage estimate: ${money(fullQuote.premium)}/yr`,
      '',
      'Estimates only — compare real quotes. 100% client-side.'
    ].join('\n');

    status.textContent = '';
  }

  for (const id of ['ci-state', 'ci-zip', 'ci-make', 'ci-model', 'ci-year', 'ci-safety', 'ci-age',
    'ci-commute', 'ci-annual', 'ci-credit', 'ci-violations', 'ci-coverage', 'ci-deductible', 'ci-vehicles',
    'ci-bundle', 'ci-safedriver', 'ci-student', 'ci-paidfull', 'ci-telematics']) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  }

  makeSel.addEventListener('change', () => {
    fillModels();
    compute();
  });

  document.getElementById('ci-copy').addEventListener('click', () => {
    if (!summaryText) { status.textContent = 'Nothing to copy yet.'; return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summaryText)
        .then(() => { status.textContent = 'Summary copied to your clipboard.'; })
        .catch(() => { status.textContent = 'Copy blocked — select the numbers manually.'; });
    } else {
      status.textContent = 'Copy blocked — select the numbers manually.';
    }
  });

  document.getElementById('ci-reset').addEventListener('click', () => {
    const defaults = {
      'ci-state': 'CA', 'ci-zip': '90210', 'ci-year': 2022, 'ci-safety': '4', 'ci-age': 35,
      'ci-commute': 20, 'ci-annual': 4000, 'ci-credit': 'good', 'ci-violations': 0,
      'ci-coverage': 'full', 'ci-deductible': '500', 'ci-vehicles': 1
    };
    for (const [id, v] of Object.entries(defaults)) {
      const el = document.getElementById(id);
      if (el) el.value = v;
    }
    for (const id of ['ci-bundle', 'ci-safedriver', 'ci-student', 'ci-paidfull', 'ci-telematics']) {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    }
    makeSel.value = 'Toyota';
    fillModels();
    modelSel.value = 'Camry';
    status.textContent = '';
    compute();
  });

  fillModels();
  document.getElementById('ci-state').value = 'CA';
  modelSel.value = 'Camry';
  compute();
}
