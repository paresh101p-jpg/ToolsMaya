export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-indigo-500 to-sky-600 bg-clip-text text-transparent">
          Jet Lag Recovery Planner
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          See your time shift, then get a simple day-by-day sleep and light-exposure plan to adjust before and after travel. Uses your browser's built-in timezone data — no API, no upload, 100% private.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Your Trip</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">From Timezone</label>
              <select id="jl-from" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"></select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">To Timezone</label>
              <select id="jl-to" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"></select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Travel Date</label>
              <input type="date" id="jl-date" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <button id="jl-plan" class="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Build My Jet Lag Plan
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Result</h2>
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="jl-progress-label">Waiting to build</span>
              <span id="jl-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div id="jl-progress-bar" class="bg-indigo-500 h-3 rounded-full transition-all duration-200" style="width:0%"></div>
            </div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-center mb-4">
            <div class="text-xs text-slate-500">Time Shift</div>
            <div id="jl-shift" class="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">--</div>
            <div id="jl-direction" class="text-[11px] text-slate-400 mt-1">Choose your route to see the shift</div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Adjustment</div>
              <div id="jl-days" class="text-2xl font-bold">--</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
              <div class="text-xs text-slate-500">Arrival Local Time</div>
              <div id="jl-arrival" class="text-lg font-bold mt-1">--</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-4 leading-relaxed">This is a general wellness guide, not medical advice. Avoid alcohol, stay hydrated, get daylight and consider talking to a doctor before using sleep medication.</p>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Quick Tips</h2>
          <ul class="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <li class="flex gap-2"><span class="text-indigo-500 font-bold">1.</span><span>Shift your sleep by about one hour each day before departure.</span></li>
            <li class="flex gap-2"><span class="text-indigo-500 font-bold">2.</span><span>Seek morning light when flying east, evening light when flying west.</span></li>
            <li class="flex gap-2"><span class="text-indigo-500 font-bold">3.</span><span>Stay hydrated and avoid heavy alcohol during the flight.</span></li>
            <li class="flex gap-2"><span class="text-indigo-500 font-bold">4.</span><span>Take short naps of 20 minutes or less if you need them.</span></li>
          </ul>
          <div class="mt-5 bg-indigo-50 dark:bg-indigo-950/40 p-3 rounded-xl text-xs text-indigo-700 dark:text-indigo-300" id="jl-advice">
            Build a plan to see your personalized advice.
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 class="text-xl font-bold mb-1">Your Day-by-Day Adjustment Plan</h2>
        <p class="text-xs sm:text-sm text-slate-500 mb-5" id="jl-table-caption">Build a plan to see your schedule.</p>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs sm:text-sm border-collapse min-w-[640px]">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th class="p-3">Day</th>
                <th class="p-3">Bedtime</th>
                <th class="p-3">Wake</th>
                <th class="p-3">Light Exposure</th>
                <th class="p-3">Tip</th>
              </tr>
            </thead>
            <tbody id="jl-table">
              <tr><td colspan="5" class="p-5 text-center text-slate-400">Your personalized schedule will appear here.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  const zones = [
    { id: 'America/Los_Angeles', label: 'Los Angeles (PT)' },
    { id: 'America/Denver', label: 'Denver (MT)' },
    { id: 'America/Chicago', label: 'Chicago (CT)' },
    { id: 'America/New_York', label: 'New York (ET)' },
    { id: 'America/Sao_Paulo', label: 'Sao Paulo' },
    { id: 'Europe/London', label: 'London' },
    { id: 'Europe/Paris', label: 'Paris / Berlin' },
    { id: 'Europe/Moscow', label: 'Moscow' },
    { id: 'Africa/Dubai', label: 'Dubai (Asia/Dubai)' },
    { id: 'Asia/Kolkata', label: 'India (IST)' },
    { id: 'Asia/Bangkok', label: 'Bangkok' },
    { id: 'Asia/Singapore', label: 'Singapore' },
    { id: 'Asia/Hong_Kong', label: 'Hong Kong' },
    { id: 'Asia/Tokyo', label: 'Tokyo' },
    { id: 'Asia/Seoul', label: 'Seoul' },
    { id: 'Australia/Sydney', label: 'Sydney' },
    { id: 'Pacific/Auckland', label: 'Auckland' }
  ];

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function tzOffsetHours(tz, date) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).formatToParts(date);
      const get = (t) => parseInt(parts.find((p) => p.type === t).value, 10);
      const asUTC = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
      return (asUTC - date.getTime()) / 3600000;
    } catch {
      return 0;
    }
  }

  function formatHour(hour) {
    const wrapped = ((hour % 24) + 24) % 24;
    const h = Math.floor(wrapped);
    const m = Math.round((wrapped - h) * 60);
    return String(h).padStart(2, '0') + ':' + String(m === 60 ? 0 : m).padStart(2, '0');
  }

  function describeHour(hour) {
    const wrapped = ((hour % 24) + 24) % 24;
    if (wrapped < 5) return 'late night';
    if (wrapped < 12) return 'morning';
    if (wrapped < 17) return 'afternoon';
    if (wrapped < 21) return 'evening';
    return 'night';
  }

  function build() {
    const from = $('jl-from').value;
    const to = $('jl-to').value;
    const dateVal = $('jl-date').value;
    const date = dateVal ? new Date(dateVal + 'T12:00:00Z') : new Date();
    const fromOff = tzOffsetHours(from, date);
    const toOff = tzOffsetHours(to, date);
    let shift = Math.round(toOff - fromOff);
    if (shift > 12) shift -= 24;
    if (shift < -12) shift += 24;

    const east = shift >= 0;
    const abs = Math.abs(shift);
    const days = Math.max(1, Math.round(abs * 0.8));
    const perDay = abs / days;
    const rows = [];

    for (let i = days; i >= 1; i--) {
      const amount = perDay * (days - i + 1);
      const bedtime = (east ? 23 - amount : 23 + amount);
      const wake = (east ? 7 - amount : 7 + amount);
      rows.push({
        day: 'Day -' + i + ' (before)',
        bedtime: formatHour(bedtime),
        wake: formatHour(wake),
        light: east ? 'Morning daylight, dim lights at night' : 'Evening daylight, avoid early morning sun',
        tip: 'Shift sleep by ' + formatHour(Math.abs(amount)).slice(0, 2) + 'h'
      });
    }

    rows.push({
      day: 'Travel day',
      bedtime: 'Follow local time',
      wake: 'Follow local time',
      light: east ? 'Get daylight on arrival morning' : 'Get daylight in the evening',
      tip: 'Hydrate, avoid alcohol, take a short walk'
    });

    for (let i = 1; i <= days; i++) {
      const amount = perDay * i;
      const bedtime = (east ? 23 - amount : 23 + amount);
      const wake = (east ? 7 - amount : 7 + amount);
      rows.push({
        day: 'Day +' + i + ' (after)',
        bedtime: formatHour(bedtime),
        wake: formatHour(wake),
        light: east ? 'Bright morning light, avoid late screens' : 'Bright evening light, delay your bedtime',
        tip: i === days ? 'Back to your normal schedule' : 'Keep meals on destination time'
      });
    }

    $('jl-table').innerHTML = rows.map((r) => '<tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40"><td class="p-3 font-medium">' + escapeHtml(r.day) + '</td><td class="p-3 text-indigo-600 dark:text-indigo-400 font-semibold">' + escapeHtml(r.bedtime) + '</td><td class="p-3">' + escapeHtml(r.wake) + '</td><td class="p-3 text-slate-500 dark:text-slate-400">' + escapeHtml(r.light) + '</td><td class="p-3 text-slate-500 dark:text-slate-400">' + escapeHtml(r.tip) + '</td></tr>').join('');

    $('jl-shift').textContent = (shift > 0 ? '+' : '') + shift + ' h';
    $('jl-direction').textContent = abs === 0 ? 'Same time zone' : (east ? 'Flying east — advance your body clock' : 'Flying west — delay your body clock');
    $('jl-days').textContent = days + ' day' + (days === 1 ? '' : 's');
    const arrivalHour = (12 + shift + 24) % 24;
    $('jl-arrival').textContent = formatHour(arrivalHour) + ' ' + describeHour(arrivalHour);
    $('jl-advice').textContent = abs === 0
      ? 'No time shift — no jet lag plan needed. Keep your normal sleep routine.'
      : 'Start adjusting ' + days + ' day' + (days === 1 ? '' : 's') + ' before departure. ' + (east ? 'Go to bed and wake earlier each day and seek morning light.' : 'Go to bed and wake later each day and seek evening light.');
    $('jl-table-caption').textContent = 'Plan for ' + $('jl-from').selectedOptions[0].textContent + ' to ' + $('jl-to').selectedOptions[0].textContent + ' — ' + abs + ' hour shift, ' + days + ' adjustment days.';
  }

  function runProgress(done) {
    let pct = 0;
    $('jl-progress-label').textContent = 'Building your adjustment plan...';
    $('jl-progress-bar').style.width = '0%';
    $('jl-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('jl-progress-bar').style.width = pct + '%';
      $('jl-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        done();
        $('jl-progress-label').textContent = 'Plan ready';
      }
    }, 60);
  }

  const options = zones.map((z) => '<option value="' + z.id + '">' + escapeHtml(z.label) + '</option>').join('');
  $('jl-from').innerHTML = options;
  $('jl-to').innerHTML = options;
  $('jl-to').value = 'Asia/Tokyo';
  $('jl-date').value = new Date().toISOString().slice(0, 10);
  $('jl-plan').addEventListener('click', () => runProgress(build));

  build();
}
