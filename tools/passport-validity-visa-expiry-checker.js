export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent">
          Passport Validity &amp; Visa Expiry Checker
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Check whether your passport meets a destination's validity rule for your travel dates, and whether your visa covers the whole trip. Clear pass or warning results, computed locally in your browser.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Trip &amp; Destination</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Destination</label>
              <select id="pv-dest" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"></select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Trip Start</label>
              <input type="date" id="pv-start" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Trip End / Return</label>
              <input type="date" id="pv-end" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <button id="pv-check" class="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Check My Documents
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Your Documents</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Passport Issue Date</label>
              <input type="date" id="pv-issue" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Passport Expiry Date</label>
              <input type="date" id="pv-expiry" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Visa / Permit Expiry (optional)</label>
              <input type="date" id="pv-visa" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>
            <p class="text-[11px] text-slate-400 leading-relaxed">Rules vary by nationality and airline. Always confirm with the destination's embassy or your airline before booking.</p>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Result</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="pv-progress-label">Waiting to check</span>
              <span id="pv-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="pv-progress-bar" class="bg-blue-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-center mb-4">
            <div class="text-xs text-slate-500">Overall Status</div>
            <div id="pv-overall" class="text-2xl font-extrabold text-slate-400 mt-1">--</div>
            <div id="pv-overall-note" class="text-[11px] text-slate-400 mt-1">Enter your dates to check</div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Passport Valid Until</div>
              <div id="pv-valid" class="text-sm font-bold mt-1">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Days Remaining</div>
              <div id="pv-days" class="text-2xl font-bold text-blue-600 dark:text-blue-400">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-4 leading-relaxed">This is a travel-planning aid, not legal advice. Requirements can change without notice — verify with official sources.</p>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 class="text-xl font-bold mb-1">Document Check Details</h2>
        <p class="text-xs sm:text-sm text-slate-500 mb-5" id="pv-detail-caption">Run a check to see your detailed results.</p>
        <div class="space-y-3" id="pv-details">
          <p class="text-slate-400 text-sm">Your detailed pass and warning messages will appear here.</p>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  const destinations = [
    { name: 'Schengen Area / Europe', months: 3 },
    { name: 'United States', months: 6 },
    { name: 'United Kingdom', months: 0 },
    { name: 'India', months: 6 },
    { name: 'China', months: 6 },
    { name: 'Japan', months: 6 },
    { name: 'South Korea', months: 6 },
    { name: 'Singapore', months: 6 },
    { name: 'Thailand', months: 6 },
    { name: 'UAE', months: 6 },
    { name: 'Saudi Arabia', months: 6 },
    { name: 'Australia', months: 0 },
    { name: 'Canada', months: 0 },
    { name: 'Brazil', months: 0 },
    { name: 'Other destination (general 6-month rule)', months: 6 }
  ];

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function parseDate(value) {
    if (!value) return null;
    const d = new Date(value + 'T00:00:00Z');
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function addMonths(date, months) {
    const d = new Date(date.getTime());
    d.setUTCMonth(d.getUTCMonth() + months);
    return d;
  }

  function iso(d) {
    return d.toISOString().slice(0, 10);
  }

  function daysBetween(a, b) {
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function detail(title, ok, text) {
    const cls = ok
      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200';
    return '<div class="p-3 rounded-xl border ' + cls + ' flex gap-3 items-start"><span class="text-lg leading-none">' + (ok ? '✓' : '!') + '</span><div><div class="font-semibold text-sm">' + escapeHtml(title) + '</div><div class="text-xs mt-0.5 opacity-90">' + escapeHtml(text) + '</div></div></div>';
  }

  function check() {
    const dest = destinations[parseInt($('pv-dest').value, 10)];
    const start = parseDate($('pv-start').value);
    const end = parseDate($('pv-end').value);
    const issue = parseDate($('pv-issue').value);
    const expiry = parseDate($('pv-expiry').value);
    const visa = parseDate($('pv-visa').value);

    if (!start || !end || !expiry) {
      $('pv-progress-label').textContent = 'Fill in the required dates';
      $('pv-overall').textContent = 'Incomplete';
      $('pv-overall').className = 'text-2xl font-extrabold text-slate-400 mt-1';
      return;
    }

    const today = new Date();
    const details = [];
    let hasWarning = false;

    if (end < start) {
      details.push(detail('Trip dates', false, 'Your return date is before your departure date. Check the dates.'));
      hasWarning = true;
    } else {
      details.push(detail('Trip dates', true, 'Trip runs from ' + iso(start) + ' to ' + iso(end) + '.'));
    }

    if (issue && expiry <= issue) {
      details.push(detail('Passport dates', false, 'Expiry date must be after the issue date.'));
      hasWarning = true;
    }

    const remaining = daysBetween(today, expiry);
    if (remaining < 0) {
      details.push(detail('Passport expired', false, 'Your passport expired ' + Math.abs(remaining) + ' days ago. Renew before travel.'));
      hasWarning = true;
    } else {
      details.push(detail('Passport currently valid', true, remaining + ' days remain until ' + iso(expiry) + '.'));
    }

    if (expiry < start) {
      details.push(detail('Passport during trip', false, 'Your passport expires before you depart. Renew it.'));
      hasWarning = true;
    } else if (expiry < end) {
      details.push(detail('Passport during trip', false, 'Your passport expires during the trip, on ' + iso(expiry) + '. Renew before travelling.'));
      hasWarning = true;
    } else {
      details.push(detail('Passport during trip', true, 'Your passport covers the full trip.'));
    }

    const requiredUntil = addMonths(end < start ? start : end, dest.months);
    if (dest.months === 0) {
      details.push(detail(dest.name + ' rule', true, 'Passport must be valid for the duration of stay — no extra months required.'));
    } else if (expiry < requiredUntil) {
      details.push(detail(dest.name + ' rule', false, 'Passport should be valid until at least ' + iso(requiredUntil) + ' (' + dest.months + ' months after return). Yours expires ' + iso(expiry) + '.'));
      hasWarning = true;
    } else {
      details.push(detail(dest.name + ' rule', true, 'Passport is valid beyond the required ' + dest.months + ' months after return (' + iso(requiredUntil) + ').'));
    }

    if (visa) {
      if (visa < end) {
        details.push(detail('Visa / permit', false, 'Your visa expires ' + iso(visa) + ', before your trip ends on ' + iso(end) + '.'));
        hasWarning = true;
      } else {
        details.push(detail('Visa / permit', true, 'Your visa covers the whole trip until ' + iso(visa) + '.'));
      }
    }

    $('pv-details').innerHTML = details.join('');
    $('pv-valid').textContent = iso(expiry);
    $('pv-days').textContent = String(remaining);
    $('pv-overall').textContent = hasWarning ? 'ATTENTION NEEDED' : 'LOOKS GOOD';
    $('pv-overall').className = 'text-2xl font-extrabold mt-1 ' + (hasWarning ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400');
    $('pv-overall-note').textContent = dest.name + ' — ' + (dest.months === 0 ? 'valid for stay' : dest.months + '-month rule');
    $('pv-detail-caption').textContent = 'Check results for ' + dest.name + ' covering ' + iso(start) + ' to ' + iso(end) + '.';
  }

  function runProgress(done) {
    let pct = 0;
    $('pv-progress-label').textContent = 'Checking your documents...';
    $('pv-progress-bar').style.width = '0%';
    $('pv-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('pv-progress-bar').style.width = pct + '%';
      $('pv-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        done();
        $('pv-progress-label').textContent = 'Check complete';
      }
    }, 60);
  }

  $('pv-dest').innerHTML = destinations.map((d, i) => '<option value="' + i + '">' + escapeHtml(d.name) + ' — ' + (d.months === 0 ? 'stay only' : d.months + ' months') + '</option>').join('');
  $('pv-start').value = new Date().toISOString().slice(0, 10);
  const defEnd = new Date();
  defEnd.setMonth(defEnd.getMonth() + 1);
  $('pv-end').value = iso(defEnd);
  $('pv-check').addEventListener('click', () => runProgress(check));

  check();
}
