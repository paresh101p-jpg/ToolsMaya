/*
 * EV Range & Charging Time Calculator — 100% client-side.
 * Estimates EV driving range and charging time from battery size, current and
 * target charge, vehicle efficiency and charger power. Home, public and DC fast
 * charging compared. All calculations run locally in the browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
}

function num2(n) {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);
}

function num1(n) {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n || 0);
}

function fmtTime(hours) {
  const totalMin = Math.round((hours || 0) * 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return h + 'h ' + m + ' min';
  return m + ' min';
}

// Charger presets: label, power in kW.
const CHARGERS = [
  { label: 'Home / Level 2 (11 kW)', kw: 11 },
  { label: 'Public AC (22 kW)', kw: 22 },
  { label: 'DC Fast 50 kW', kw: 50 },
  { label: 'DC Fast 150 kW', kw: 150 },
  { label: 'DC Fast 350 kW', kw: 350 }
];

function q(sel) {
  return container.querySelector(sel);
}

let container = null;

export function mount(root) {
  container = root;
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">EV range &amp; charging time · Battery kWh, charge %, efficiency, charger power · Home vs public vs DC fast · Cost per charge · All calculations run locally.</p>
      </section>

      <!-- Battery & Charge -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="18" height="18" rx="2" ry="2"/><polyline points="3 11 9 17 21 3"/></svg>
          Battery &amp; Charge Level
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Battery Capacity (kWh)</label>
            <input id="ev-battery" type="number" min="1" step="0.1" value="60" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current Charge (%)</label>
            <input id="ev-charge-from" type="number" min="0" max="100" step="1" value="20" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Target Charge (%)</label>
            <input id="ev-charge-to" type="number" min="0" max="100" step="1" value="80" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Charging Efficiency (%)</label>
            <input id="ev-efficiency" type="number" min="50" max="100" step="1" value="90" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Vehicle Efficiency -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L14 5l-9 8 4 2 6-6"/></svg>
          Vehicle Efficiency
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Efficiency</label>
            <input id="ev-eff" type="number" min="0.5" step="0.1" value="3.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;margin-top:26px;">&nbsp;</label>
            <select id="ev-unit" style="${selectStyle};">
              <option value="mi">mi / kWh (miles)</option>
              <option value="km">km / kWh (kilometres)</option>
            </select>
          </div>
        </div>
        <p style="margin:10px 0 0;color:var(--muted);font-size:0.8rem;">Typical EV: 3.0–4.5 mi/kWh (5–7 km/kWh). Smaller EVs and bikes often do better.</p>
      </section>

      <!-- Charger & Cost -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Charger &amp; Electricity Cost
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Custom Charger Power (kW)</label>
            <input id="ev-custom-kw" type="number" min="0" step="0.1" value="0" style="${inputStyle}" />
            <p style="margin:4px 0 0;color:var(--muted);font-size:0.78rem;">0 = use presets only</p>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Home Rate ($/kWh)</label>
            <input id="ev-home-rate" type="number" min="0" step="0.01" value="0.16" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Public Rate ($/kWh)</label>
            <input id="ev-public-rate" type="number" min="0" step="0.01" value="0.40" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Charges Per Month</label>
            <input id="ev-charges-month" type="number" min="0" step="1" value="4" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Calculate -->
      <div style="display:flex;gap:10px;min-width:0;">
        <button id="ev-calc" class="btn-primary" style="padding:12px 20px;font-size:0.95rem;border-radius:8px;min-width:0;">Calculate Range &amp; Time</button>
        <button id="ev-reset" class="btn-ghost" style="padding:12px 20px;font-size:0.95rem;border-radius:8px;min-width:0;">Reset</button>
      </div>

      <!-- Progress (live %) -->
      <div id="ev-progress-wrap" style="display:none;margin-top:10px;min-width:0;">
        <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);margin-bottom:4px;">
          <span id="ev-progress-label">Calculating</span>
          <span id="ev-progress-pct">0%</span>
        </div>
        <div id="ev-progress-bar" style="height:8px;background:var(--border);border-radius:4px;overflow:hidden;min-width:0;">
          <div id="ev-progress-fill" style="width:0%;height:100%;background:var(--primary,#2563eb);transition:width 0.6s ease;"></div>
        </div>
      </div>

      <!-- Results -->
      <section id="ev-results" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;display:none;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 3L9 3l-3 3H2"/></svg>
          Results
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;min-width:0;">
          <div class="ev-result-card">
            <div class="ev-result-val" id="ev-res-energy">0 kWh</div>
            <div class="ev-result-lab">Energy needed</div>
          </div>
          <div class="ev-result-card">
            <div class="ev-result-val" id="ev-res-range">0 mi</div>
            <div class="ev-result-lab">Driving range (full)</div>
          </div>
          <div class="ev-result-card">
            <div class="ev-result-val" id="ev-res-cost-home">$0</div>
            <div class="ev-result-lab">Cost — home</div>
          </div>
          <div class="ev-result-card">
            <div class="ev-result-val" id="ev-res-cost-public">$0</div>
            <div class="ev-result-lab">Cost — public</div>
          </div>
        </div>

        <h4 style="margin:0 0 8px;font-size:0.88rem;color:var(--muted);">Charging time by charger</h4>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;min-width:0;">
            <thead>
              <tr style="text-align:left;color:var(--muted);font-size:0.8rem;">
                <th style="padding:8px 6px;border-bottom:1px solid var(--border);">Charger</th>
                <th style="padding:8px 6px;border-bottom:1px solid var(--border);text-align:right;">Power</th>
                <th style="padding:8px 6px;border-bottom:1px solid var(--border);text-align:right;">Time (0→100%)</th>
                <th style="padding:8px 6px;border-bottom:1px solid var(--border);text-align:right;">Time (your %)</th>
                <th style="padding:8px 6px;border-bottom:1px solid var(--border);text-align:right;">Added range</th>
              </tr>
            </thead>
            <tbody id="ev-charger-table"></tbody>
          </table>
        </div>

        <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);font-size:0.85rem;color:var(--muted);">
          <strong id="ev-res-note"></strong>
        </div>
      </section>

      <p id="ev-status" style="color:var(--muted);font-size:0.85rem;margin:8px 0 0;min-height:1.2em;"></p>
    </div>
  `;

  const style = document.createElement('style');
  style.textContent = `
    .ev-result-card { background:var(--card,var(--surface));border:1px solid var(--border);border-radius:10px;padding:10px;text-align:center;min-width:0; }
    .ev-result-val { font-size:1.35rem;font-weight:700;color:var(--primary,#2563eb);line-height:1.2;min-width:0; }
    .ev-result-lab { font-size:0.72rem;color:var(--muted);margin-top:3px;min-width:0; }
    #ev-charger-table td { padding:8px 6px;border-bottom:1px solid var(--border);font-size:0.86rem;text-align:right;vertical-align:middle;min-width:0; }
    #ev-charger-table td:first-child { text-align:left;color:var(--text);font-weight:600; }
  `;
  container.appendChild(style);

  function readNum(id) {
    const v = parseFloat(q('#' + id).value);
    return isNaN(v) ? 0 : v;
  }

  function compute() {
    const battery = readNum('ev-battery');
    const from = readNum('ev-charge-from');
    const to = readNum('ev-charge-to');
    const effPct = readNum('ev-efficiency');
    const vehicleEff = readNum('ev-eff');
    const unit = q('#ev-unit').value;
    const homeRate = readNum('ev-home-rate');
    const publicRate = readNum('ev-public-rate');
    const chargesMonth = readNum('ev-charges-month');
    const customKw = readNum('ev-custom-kw');

    if (battery <= 0) {
      q('#ev-status').textContent = 'Please enter a battery capacity greater than 0.';
      q('#ev-results').style.display = 'none';
      return;
    }
    if (to < from) {
      q('#ev-status').textContent = 'Target charge must be greater than or equal to current charge.';
      q('#ev-results').style.display = 'none';
      return;
    }
    if (vehicleEff <= 0) {
      q('#ev-status').textContent = 'Please enter a vehicle efficiency greater than 0.';
      q('#ev-results').style.display = 'none';
      return;
    }

    // Live progress animation 0% -> 100%
    const wrap = q('#ev-progress-wrap');
    const fill = q('#ev-progress-fill');
    const pct = q('#ev-progress-pct');
    wrap.style.display = 'block';
    q('#ev-results').style.display = 'none';
    let progress = 0;
    const interval = setInterval(() => {
      progress += 8;
      if (progress > 100) progress = 100;
      fill.style.width = progress + '%';
      pct.textContent = progress + '%';
      if (progress >= 100) {
        clearInterval(interval);
        showResults(battery, from, to, effPct, vehicleEff, unit, homeRate, publicRate, chargesMonth, customKw);
        setTimeout(() => { wrap.style.display = 'none'; }, 400);
      }
    }, 40);
  }

  function showResults(battery, from, to, effPct, vehicleEff, unit, homeRate, publicRate, chargesMonth, customKw) {
    const deltaPct = Math.max(0, to - from);
    const fraction = deltaPct / 100;
    const energyNeeded = battery * fraction;                       // kWh into the battery
    const efficiency = Math.max(1, Math.min(100, effPct)) / 100;
    const energyFromWall = energyNeeded / efficiency;             // kWh drawn from wall
    const fullRange = battery * vehicleEff;                        // miles or km
    const addedRange = energyNeeded * vehicleEff;                 // range added this session

    const costHome = energyFromWall * homeRate;
    const costPublic = energyFromWall * publicRate;
    const costMonthHome = costHome * chargesMonth;
    const costMonthPublic = costPublic * chargesMonth;

    q('#ev-res-energy').textContent = num2(energyNeeded) + ' kWh';
    q('#ev-res-range').textContent = num1(fullRange) + (unit === 'mi' ? ' mi' : ' km');
    q('#ev-res-cost-home').textContent = money(costHome);
    q('#ev-res-cost-public').textContent = money(costPublic);

    const unitLabel = unit === 'mi' ? 'miles' : 'kilometres';
    q('#ev-res-note').textContent =
      'Adds about ' + num1(addedRange) + ' ' + unitLabel + ' of range. ' +
      'Monthly estimate (' + num1(chargesMonth) + ' charges): home ' + money(costMonthHome) +
      ' · public ' + money(costMonthPublic) + '.';

    // Charger table
    const tbody = q('#ev-charger-table');
    tbody.innerHTML = '';
    const rows = [...CHARGERS];
    if (customKw > 0) rows.push({ label: 'Custom (' + num1(customKw) + ' kW)', kw: customKw });
    rows.forEach((c) => {
      const hours = energyFromWall / c.kw;
      const hoursFull = battery / c.kw;
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + escapeHtml(c.label) + '</td>' +
        '<td>' + num1(c.kw) + ' kW</td>' +
        '<td>' + fmtTime(hoursFull) + '</td>' +
        '<td>' + fmtTime(hours) + '</td>' +
        '<td>' + num1(energyFromWall / c.kw * vehicleEff) + (unit === 'mi' ? ' mi' : ' km') + '</td>';
      tbody.appendChild(tr);
    });

    q('#ev-status').textContent = '';
    q('#ev-results').style.display = 'block';
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  q('#ev-calc').addEventListener('click', compute);
  q('#ev-reset').addEventListener('click', () => {
    q('#ev-battery').value = '60';
    q('#ev-charge-from').value = '20';
    q('#ev-charge-to').value = '80';
    q('#ev-efficiency').value = '90';
    q('#ev-eff').value = '3.5';
    q('#ev-unit').value = 'mi';
    q('#ev-custom-kw').value = '0';
    q('#ev-home-rate').value = '0.16';
    q('#ev-public-rate').value = '0.40';
    q('#ev-charges-month').value = '4';
    q('#ev-results').style.display = 'none';
    q('#ev-progress-wrap').style.display = 'none';
    q('#ev-status').textContent = '';
  });

  compute();
}
