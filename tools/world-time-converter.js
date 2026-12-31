/*
 * World Time Converter — 100% client-side.
 * Uses the browser's Intl.DateTimeFormat IANA timezone database so conversions
 * handle Daylight Saving Time (DST) and half-hour offsets (like IST +05:30).
 */

export const CITIES = [
  { id: 'nyc', name: 'New York', tz: 'America/New_York', code: 'NYC' },
  { id: 'lon', name: 'London', tz: 'Europe/London', code: 'LON' },
  { id: 'par', name: 'Paris', tz: 'Europe/Paris', code: 'PAR' },
  { id: 'ber', name: 'Berlin', tz: 'Europe/Berlin', code: 'BER' },
  { id: 'tok', name: 'Tokyo', tz: 'Asia/Tokyo', code: 'TYO' },
  { id: 'syd', name: 'Sydney', tz: 'Australia/Sydney', code: 'SYD' },
  { id: 'dxb', name: 'Dubai', tz: 'Asia/Dubai', code: 'DXB' },
  { id: 'bom', name: 'Mumbai', tz: 'Asia/Kolkata', code: 'BOM' },
  { id: 'lax', name: 'Los Angeles', tz: 'America/Los_Angeles', code: 'LAX' },
  { id: 'sin', name: 'Singapore', tz: 'Asia/Singapore', code: 'SIN' }
];

const esc = (str) => String(str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/**
 * Returns the UTC offset in minutes for an IANA timezone at a given UTC Date.
 * Positive values are east of UTC (e.g., Asia/Kolkata = +330).
 */
export function getOffsetMinutes(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).formatToParts(date);

  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

/**
 * Formats a UTC Date in the target IANA timezone with clean time, date, and zone label.
 */
export function formatInZone(date, timeZone) {
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date);

  const dateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);

  const tzName = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short'
  }).formatToParts(date).find((p) => p.type === 'timeZoneName')?.value || timeZone;

  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);

  return { time, dateLabel, tzName, ymd };
}

/**
 * Formats a minute difference into a readable offset string like "+5h 30m" or "-8h".
 */
export function formatDiff(diffMinutes) {
  if (diffMinutes === 0) return 'Same time';
  const sign = diffMinutes > 0 ? '+' : '-';
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h && m) return `${sign}${h}h ${m}m`;
  if (h) return `${sign}${h}h`;
  return `${sign}${m}m`;
}

/**
 * Converts a local YYYY-MM-DD + HH:MM wall-clock time in `fromTz` into an exact UTC Date.
 * Uses two-pass refinement so DST boundaries resolve accurately.
 */
export function convertLocalTime(dateStr, timeStr, fromTz) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return null;
  if (!/^\d{2}:\d{2}$/.test(String(timeStr || ''))) return null;

  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31 || hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;

  const check = new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }

  const guessUtc = check.getTime();
  const offset1 = getOffsetMinutes(new Date(guessUtc), fromTz);
  const pass1 = guessUtc - offset1 * 60000;
  const offset2 = getOffsetMinutes(new Date(pass1), fromTz);
  return new Date(guessUtc - offset2 * 60000);
}

function getLocalInputDefaults(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).formatToParts(date);
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const hour = map.hour === '24' ? '00' : map.hour;
  return {
    dateStr: `${map.year}-${map.month}-${map.day}`,
    timeStr: `${hour}:${map.minute}`
  };
}

function getDayShiftLabel(fromYmd, toYmd) {
  if (fromYmd === toYmd) return 'Same day';
  return toYmd > fromYmd ? 'Next day' : 'Previous day';
}

export function mount(container) {
  const inputStyle =
    'width:100%;padding:9px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">Live World Clocks</h3>
          <button id="wtc-refresh" type="button" class="btn-ghost btn-sm">Refresh clocks</button>
        </div>
        <div id="city-selector" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;width:100%;min-width:0;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;display:grid;gap:12px;min-width:0;">
        <h3 style="margin:0;font-size:1rem;">Convert a Date &amp; Time</h3>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end;">
          <div style="display:grid;gap:4px;">
            <label for="convert-from" style="font-size:0.84rem;font-weight:600;">Convert From</label>
            <select id="convert-from" style="${inputStyle}">
              ${CITIES.map((city, i) => `<option value="${i}"${i === 0 ? ' selected' : ''}>${esc(city.name)} (${esc(city.code)})</option>`).join('')}
            </select>
          </div>
          <div style="display:grid;gap:4px;">
            <label for="convert-to" style="font-size:0.84rem;font-weight:600;">Convert To</label>
            <select id="convert-to" style="${inputStyle}">
              ${CITIES.map((city, i) => `<option value="${i}"${i === 7 ? ' selected' : ''}>${esc(city.name)} (${esc(city.code)})</option>`).join('')}
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;align-items:end;">
          <div style="display:grid;gap:4px;">
            <label for="wtc-date" style="font-size:0.84rem;font-weight:600;">Source Date</label>
            <input id="wtc-date" type="date" style="${inputStyle}" />
          </div>
          <div style="display:grid;gap:4px;">
            <label for="wtc-time" style="font-size:0.84rem;font-weight:600;">Source Time (24h)</label>
            <input id="wtc-time" type="time" style="${inputStyle}" />
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="wtc-convert" type="button" class="btn-primary btn-sm">Convert</button>
          <button id="wtc-swap" type="button" class="btn-ghost btn-sm">Swap cities</button>
          <button id="wtc-now" type="button" class="btn-ghost btn-sm">Use current time</button>
          <button id="wtc-copy" type="button" class="btn-ghost btn-sm" disabled>Copy result</button>
          <button id="wtc-clear" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>

        <p id="msg" role="status" aria-live="polite" style="font-size:0.84rem;min-height:1.2em;margin:0;color:var(--muted);"></p>

        <div id="result" style="display:none;padding:14px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;min-width:0;"></div>
      </section>

      <p style="margin:0;font-size:0.78rem;color:var(--muted);">
        Powered by IANA timezones via your browser's Intl API. Daylight Saving Time (DST) and half-hour offsets adjust automatically.
      </p>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const citySelector = q('#city-selector');
  const convertFrom = q('#convert-from');
  const convertTo = q('#convert-to');
  const dateInput = q('#wtc-date');
  const timeInput = q('#wtc-time');
  const msg = q('#msg');
  const result = q('#result');
  const copyBtn = q('#wtc-copy');

  let lastSummary = '';

  const showError = (text) => {
    msg.textContent = text;
    msg.style.color = '#dc2626';
    result.style.display = 'none';
    result.innerHTML = '';
    lastSummary = '';
    copyBtn.disabled = true;
  };

  const renderClocks = () => {
    const now = new Date();
    citySelector.innerHTML = CITIES.map((city, i) => {
      const f = formatInZone(now, city.tz);
      return `
        <button type="button" data-city-idx="${i}" style="text-align:left;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;cursor:pointer;color:var(--text);">
          <div style="font-weight:600;font-size:0.88rem;">${esc(city.name)}</div>
          <div style="font-size:1.08rem;font-weight:700;color:var(--primary, #2563eb);margin:2px 0;">${esc(f.time)}</div>
          <div style="font-size:0.74rem;color:var(--muted);">${esc(f.tzName)} · ${esc(f.dateLabel)}</div>
        </button>
      `;
    }).join('');
  };

  const applyCurrentTime = () => {
    const fromCity = CITIES[Number(convertFrom.value)] || CITIES[0];
    const defaults = getLocalInputDefaults(new Date(), fromCity.tz);
    dateInput.value = defaults.dateStr;
    timeInput.value = defaults.timeStr;
  };

  const runConversion = () => {
    const fromCity = CITIES[Number(convertFrom.value)];
    const toCity = CITIES[Number(convertTo.value)];
    if (!fromCity || !toCity) {
      showError('Please choose valid source and target cities.');
      return;
    }

    const dVal = dateInput.value.trim();
    const tVal = timeInput.value.trim();
    if (!dVal || !tVal) {
      showError('Enter both a date and time to convert.');
      return;
    }

    const utcDate = convertLocalTime(dVal, tVal, fromCity.tz);
    if (!utcDate || Number.isNaN(utcDate.getTime())) {
      showError('Please enter a valid calendar date and 24-hour time.');
      return;
    }

    const fromF = formatInZone(utcDate, fromCity.tz);
    const toF = formatInZone(utcDate, toCity.tz);
    const fromOff = getOffsetMinutes(utcDate, fromCity.tz);
    const toOff = getOffsetMinutes(utcDate, toCity.tz);
    const diffStr = formatDiff(toOff - fromOff);
    const dayShift = getDayShiftLabel(fromF.ymd, toF.ymd);

    lastSummary = `${fromCity.name}: ${fromF.time} (${fromF.dateLabel}, ${fromF.tzName}) → ${toCity.name}: ${toF.time} (${toF.dateLabel}, ${toF.tzName}) [${diffStr}, ${dayShift}]`;

    result.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">
        <div>
          <div style="font-size:0.78rem;color:var(--muted);">${esc(fromCity.name)} (${esc(fromF.tzName)})</div>
          <div id="wtc-from-out" style="font-size:1.35rem;font-weight:800;margin-top:2px;">${esc(fromF.time)}</div>
          <div style="font-size:0.82rem;color:var(--muted);">${esc(fromF.dateLabel)}</div>
        </div>
        <div>
          <div style="font-size:0.78rem;color:var(--muted);">${esc(toCity.name)} (${esc(toF.tzName)})</div>
          <div id="wtc-to-out" style="font-size:1.35rem;font-weight:800;color:var(--primary, #2563eb);margin-top:2px;">${esc(toF.time)}</div>
          <div style="font-size:0.82rem;color:var(--muted);">${esc(toF.dateLabel)}</div>
        </div>
      </div>
      <div id="wtc-meta" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border-outer);font-size:0.82rem;color:var(--muted);">
        Difference: <strong style="color:var(--text);">${esc(diffStr)}</strong> · <strong style="color:var(--text);">${esc(dayShift)}</strong>
      </div>
    `;
    result.style.display = 'block';
    msg.textContent = `Converted ${fromCity.name} to ${toCity.name}.`;
    msg.style.color = 'var(--muted)';
    copyBtn.disabled = false;
  };

  citySelector.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-city-idx]');
    if (!btn) return;
    convertFrom.value = btn.getAttribute('data-city-idx');
    runConversion();
  });

  q('#wtc-refresh').addEventListener('click', () => {
    renderClocks();
    msg.textContent = 'Live clocks refreshed.';
    msg.style.color = 'var(--muted)';
  });

  q('#wtc-convert').addEventListener('click', runConversion);

  q('#wtc-swap').addEventListener('click', () => {
    const prevFrom = convertFrom.value;
    convertFrom.value = convertTo.value;
    convertTo.value = prevFrom;
    runConversion();
  });

  q('#wtc-now').addEventListener('click', () => {
    applyCurrentTime();
    runConversion();
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastSummary) return;
    try {
      await navigator.clipboard.writeText(lastSummary);
      msg.textContent = 'Conversion copied to clipboard.';
      msg.style.color = 'var(--muted)';
    } catch {
      msg.textContent = lastSummary;
      msg.style.color = 'var(--muted)';
    }
  });

  q('#wtc-clear').addEventListener('click', () => {
    dateInput.value = '';
    timeInput.value = '';
    result.style.display = 'none';
    result.innerHTML = '';
    lastSummary = '';
    copyBtn.disabled = true;
    msg.textContent = 'Cleared. Enter a date and time to convert.';
    msg.style.color = 'var(--muted)';
  });

  convertFrom.addEventListener('change', runConversion);
  convertTo.addEventListener('change', runConversion);
  dateInput.addEventListener('change', runConversion);
  timeInput.addEventListener('change', runConversion);

  renderClocks();
  applyCurrentTime();
  runConversion();
}
