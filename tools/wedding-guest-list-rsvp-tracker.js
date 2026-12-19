export function mount(container) {
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">
          Wedding Guest List &amp; RSVP Tracker
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Build your wedding guest list with names, RSVP status, plus-ones, dietary restrictions and table numbers, plus a live count of confirmed, pending and declined guests. 100% free, private and client-side.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Add Guest</h2>
          <div class="space-y-3">
            <input type="text" id="wg-name" placeholder="Guest name" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
            <div class="flex items-center gap-2">
              <select id="wg-status" class="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="declined">Declined</option>
              </select>
              <select id="wg-plusone" class="w-[110px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="0">No plus-one</option>
                <option value="1">Plus-one</option>
              </select>
            </div>
            <input type="text" id="wg-diet" placeholder="Dietary (optional)" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
            <input type="text" id="wg-table" placeholder="Table no. (optional)" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
            <button id="wg-add" class="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Add Guest
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 class="text-lg font-bold mb-4">Live Counts</h2>
          <div class="space-y-3">
            <div class="flex justify-between text-sm p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <span class="text-slate-600 dark:text-slate-400">Total guests</span>
              <span id="wg-total" class="font-bold text-slate-800 dark:text-slate-200">--</span>
            </div>
            <div class="flex justify-between text-sm p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800">
              <span class="text-emerald-700 dark:text-emerald-400">Confirmed ✓</span>
              <span id="wg-confirmed" class="font-bold text-emerald-600 dark:text-emerald-400">--</span>
            </div>
            <div class="flex justify-between text-sm p-3 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-100 dark:border-amber-800">
              <span class="text-amber-700 dark:text-amber-400">Pending …</span>
              <span id="wg-pending" class="font-bold text-amber-600 dark:text-amber-400">--</span>
            </div>
            <div class="flex justify-between text-sm p-3 rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-100 dark:border-rose-800">
              <span class="text-rose-700 dark:text-rose-400">Declined ✗</span>
              <span id="wg-declined" class="font-bold text-rose-600 dark:text-rose-400">--</span>
            </div>
          </div>
          <div class="mt-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Plus-ones are counted toward your final headcount.
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col">
          <h2 class="text-lg font-bold mb-4">Live Progress</h2>
          <div class="mb-4 shrink-0">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span id="wg-progress-label">Waiting</span>
              <span id="wg-progress-value">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden shrink-0">
              <div id="wg-progress-bar" class="bg-rose-500 h-3 rounded-full transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <p class="text-[11px] text-slate-400 mt-auto leading-relaxed">
            All data stays in your browser — nothing is uploaded or stored.
          </p>
        </div>
      </div>

      <div id="wg-result" class="hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 class="text-xl font-bold mb-4">Guest List</h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm border-collapse min-w-[600px]">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 sticky top-0">
                  <th class="p-3">Name</th>
                  <th class="p-3">Status</th>
                  <th class="p-3">Plus-one</th>
                  <th class="p-3">Dietary</th>
                  <th class="p-3">Table</th>
                  <th class="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="wg-list-body"></tbody>
            </table>
          </div>
        </div>

        <div class="mt-4 flex gap-3">
          <button id="wg-copy" class="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg transition-colors">
            Copy List
          </button>
          <button id="wg-clear" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg transition-colors hover:bg-slate-200 dark:hover:bg-slate-700">
            Clear All
          </button>
        </div>
      </div>

      <div id="wg-empty" class="text-center py-16">
        <p class="text-slate-500 dark:text-slate-400">Add your first guest to start building your RSVP tracker.</p>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const escapeHtml = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;');

  let guests = []; // { id, name, status, plusone, diet, table }

  function statusColor(status) {
    return { confirmed: 'emerald', pending: 'amber', declined: 'rose' }[status] || 'slate';
  }

  function statusLabel(status) {
    return { confirmed: 'Confirmed', pending: 'Pending', declined: 'Declined' }[status] || status;
  }

  function renderList() {
    const tbody = $('wg-list-body');
    if (guests.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-slate-400 text-xs">No guests added yet.</td></tr>';
    } else {
      tbody.innerHTML = guests.map((g) => {
        const color = statusColor(g.status);
        return '<tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40">' +
          '<td class="p-3 font-medium text-slate-800 dark:text-slate-200">' + escapeHtml(g.name) + '</td>' +
          '<td class="p-3"><span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-' + color + '-100 dark:bg-' + color + '-900/30 text-' + color + '-700 dark:text-' + color + '-400 border border-' + color + '-200 dark:border-' + color + '-800">' + statusLabel(g.status) + '</span></td>' +
          '<td class="p-3 text-slate-600 dark:text-slate-400 capitalize">' + (g.plusone === '1' ? 'Yes' : 'No') + '</td>' +
          '<td class="p-3 text-slate-600 dark:text-slate-400">' + (g.diet ? escapeHtml(g.diet) : '<span class="text-slate-300 dark:text-slate-500 italic">—</span>') + '</td>' +
          '<td class="p-3 text-slate-600 dark:text-slate-400 capitalize">' + (g.table ? escapeHtml(g.table) : '<span class="text-slate-300 dark:text-slate-500 italic">—</span>') + '</td>' +
          '<td class="p-3 text-right"><button type="button" data-remove="' + g.id + '" class="text-slate-400 hover:text-rose-500 p-1">✕</button></td>' +
          '</tr>';
      }).join('');
    }
  }

  function updateCounts() {
    const total = guests.length;
    const confirmed = guests.filter((g) => g.status === 'confirmed').length;
    const pending = guests.filter((g) => g.status === 'pending').length;
    const declined = guests.filter((g) => g.status === 'declined').length;
    const plusOnes = guests.filter((g) => g.plusone === '1').length;
    $('wg-total').textContent = total + (plusOnes > 0 ? ' (+' + plusOnes + ' plus-one)' : '');
    $('wg-confirmed').textContent = confirmed;
    $('wg-pending').textContent = pending;
    $('wg-declined').textContent = declined;
  }

  function addGuest() {
    const name = $('wg-name').value.trim();
    if (!name) return;
    const guest = {
      id: Date.now() + Math.random(),
      name,
      status: $('wg-status').value,
      plusone: $('wg-plusone').value,
      diet: $('wg-diet').value.trim(),
      table: $('wg-table').value.trim()
    };
    guests.push(guest);
    $('wg-name').value = '';
    $('wg-diet').value = '';
    $('wg-table').value = '';
    renderList();
    updateCounts();
  }

  function removeGuest(id) {
    guests = guests.filter((g) => g.id !== id);
    renderList();
    updateCounts();
  }

  $('wg-add').addEventListener('click', addGuest);
  $('wg-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') addGuest(); });
  $('wg-list-body').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (btn) removeGuest(Number(btn.dataset.remove));
  });

  function showProgress() {
    let pct = 0;
    $('wg-progress-label').textContent = 'Saving your list...';
    $('wg-progress-bar').style.width = '0%';
    $('wg-progress-value').textContent = '0%';
    const timer = setInterval(() => {
      pct += 10;
      $('wg-progress-bar').style.width = pct + '%';
      $('wg-progress-value').textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        $('wg-progress-label').textContent = 'List ready';
      }
    }, 40);
  }

  function copyList() {
    if (guests.length === 0) return;
    const lines = ['Wedding Guest List', ''];
    guests.forEach((g, i) => {
      const plus = g.plusone === '1' ? ' (+1)' : '';
      const diet = g.diet ? ' | Diet: ' + g.diet : '';
      const table = g.table ? ' | Table: ' + g.table : '';
      lines.push((i + 1) + '. ' + g.name + ' — ' + statusLabel(g.status) + plus + diet + table);
    });
    lines.push('', 'Total: ' + guests.length + ' guests');
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      const btn = $('wg-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1500);
    });
  }

  function clearAll() {
    guests = [];
    renderList();
    updateCounts();
    $('wg-result').classList.add('hidden');
    $('wg-empty').classList.remove('hidden');
    $('wg-progress-bar').style.width = '0%';
    $('wg-progress-value').textContent = '0%';
    $('wg-progress-label').textContent = 'Waiting';
  }

  // container click delegation for action buttons (copy / clear)
  container.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'wg-copy') { showProgress(); copyList(); }
    if (e.target && e.target.id === 'wg-clear') clearAll();
  });

  renderList();
  updateCounts();
}
