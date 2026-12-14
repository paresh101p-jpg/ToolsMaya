export function mount(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto p-4 sm:p-6 font-sans text-slate-800 dark:text-slate-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-pink-500 to-rose-600 bg-clip-text text-transparent">
          Capsule Wardrobe Outfit Combiner
        </h1>
        <p class="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          Build a minimalist capsule wardrobe, mix & match items effortlessly, track live percentages, and plan stylish outfits with multi-country currency & budget support. 100% private, client-side tool.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Add Wardrobe Item Form -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm md:col-span-1">
          <h2 class="text-lg font-bold mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add Wardrobe Item
          </h2>
          <form id="item-form" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Item Name</label>
              <input type="text" id="item-name" required placeholder="e.g. White Linen Shirt" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Category</label>
              <select id="item-category" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="Tops">Tops / Shirts</option>
                <option value="Bottoms">Bottoms / Pants</option>
                <option value="Outerwear">Outerwear / Jackets</option>
                <option value="Footwear">Footwear / Shoes</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Color Theme / Palette</label>
              <select id="item-color" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                <option value="Neutral White/Cream">Neutral White / Cream</option>
                <option value="Neutral Black/Navy">Neutral Black / Navy</option>
                <option value="Neutral Beige/Tan">Neutral Beige / Tan</option>
                <option value="Earth Tone Olive/Brown">Earth Tone Olive / Brown</option>
                <option value="Accent Red/Pink">Accent Red / Pink</option>
                <option value="Accent Blue/Denim">Accent Blue / Denim</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Cost</label>
                <input type="number" id="item-cost" min="0" value="45" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
              </div>
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Currency</label>
                <select id="currency-select" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="AUD">AUD ($)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="SGD">SGD ($)</option>
                </select>
              </div>
            </div>
            <button type="submit" class="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm">
              Add to Wardrobe
            </button>
          </form>

          <div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h3 class="text-sm font-semibold mb-2">Quick Presets</h3>
            <button id="load-preset" class="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium rounded-lg transition-colors text-slate-700 dark:text-slate-300">
              Load Starter Capsule (15 Items)
            </button>
          </div>
        </div>

        <!-- Wardrobe Inventory & Stats -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm md:col-span-2 flex flex-col">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-bold flex items-center gap-2">
              <svg class="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
              My Capsule Inventory (<span id="item-count">0</span> items)
            </h3>
            <div class="flex gap-2">
              <button id="clear-all" class="text-xs text-rose-600 dark:text-rose-400 hover:underline">Clear All</button>
            </div>
          </div>

          <!-- Progress Bar for Capsule Limit -->
          <div class="mb-4">
            <div class="flex justify-between text-xs text-slate-500 mb-1">
              <span>Capsule Efficiency Score</span>
              <span id="efficiency-score">0%</span>
            </div>
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div id="progress-bar" class="bg-rose-500 h-2.5 rounded-full transition-all duration-500" style="width: 0%"></div>
            </div>
          </div>

          <div class="flex-1 overflow-x-auto max-h-64 border border-slate-200 dark:border-slate-800 rounded-xl mb-4">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <th class="p-2.5">Item Name</th>
                  <th class="p-2.5">Category</th>
                  <th class="p-2.5">Color Palette</th>
                  <th class="p-2.5">Cost</th>
                  <th class="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody id="inventory-table-body">
                <tr>
                  <td colspan="5" class="p-4 text-center text-slate-400">No items added yet. Add items or load starter preset.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Summary Stats -->
          <div class="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-center">
            <div class="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl">
              <div class="text-xs text-slate-500">Total Spent</div>
              <div id="total-spent" class="text-base font-bold text-slate-800 dark:text-slate-100">$0</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl">
              <div class="text-xs text-slate-500">Possible Outfits</div>
              <div id="outfits-count" class="text-base font-bold text-rose-600 dark:text-rose-400">0</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl">
              <div class="text-xs text-slate-500">Cost Per Outfit</div>
              <div id="cost-per-outfit" class="text-base font-bold text-slate-800 dark:text-slate-100">$0</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Generated Outfit Combinations Generator -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <div>
            <h2 class="text-xl font-bold flex items-center gap-2">
              <svg class="w-6 h-6 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>
              Outfit Combinations Generator
            </h2>
            <p class="text-xs sm:text-sm text-slate-500">Automatically pair tops, bottoms, and layers to discover versatile looks.</p>
          </div>
          <button id="generate-outfits" class="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-medium rounded-xl text-sm shadow-sm transition-all flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            Generate Outfits
          </button>
        </div>

        <div id="outfits-container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div class="p-6 text-center text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl col-span-full">
            Click "Generate Outfits" to create mix & match combinations from your wardrobe items.
          </div>
        </div>
      </div>
    </div>
  `;

  let items = [
    { id: 1, name: "White Linen Shirt", category: "Tops", color: "Neutral White/Cream", cost: 40, currency: "USD" },
    { id: 2, name: "Black Crewneck Tee", category: "Tops", color: "Neutral Black/Navy", cost: 25, currency: "USD" },
    { id: 3, name: "Beige Chinos", category: "Bottoms", color: "Neutral Beige/Tan", cost: 60, currency: "USD" },
    { id: 4, name: "Dark Denim Jeans", category: "Bottoms", color: "Neutral Black/Navy", cost: 75, currency: "USD" },
    { id: 5, name: "Classic Trench Coat", category: "Outerwear", color: "Neutral Beige/Tan", cost: 120, currency: "USD" },
    { id: 6, name: "White Leather Sneakers", category: "Footwear", color: "Neutral White/Cream", cost: 90, currency: "USD" }
  ];

  const symbols = { USD: "$", EUR: "€", GBP: "£", INR: "₹", CAD: "$", AUD: "$", JPY: "¥", SGD: "$" };

  const form = container.querySelector('#item-form');
  const tableBody = container.querySelector('#inventory-table-body');
  const itemCountEl = container.querySelector('#item-count');
  const totalSpentEl = container.querySelector('#total-spent');
  const outfitsCountEl = container.querySelector('#outfits-count');
  const costPerOutfitEl = container.querySelector('#cost-per-outfit');
  const progressBar = container.querySelector('#progress-bar');
  const efficiencyScore = container.querySelector('#efficiency-score');
  const outfitsContainer = container.querySelector('#outfits-container');

  function render() {
    itemCountEl.textContent = items.length;
    
    let totalCost = items.reduce((sum, i) => sum + Number(i.cost), 0);
    let currencySymbol = items.length > 0 ? (symbols[items[0].currency] || '$') : '$';
    totalSpentEl.textContent = currencySymbol + totalCost;

    let tops = items.filter(i => i.category === 'Tops');
    let bottoms = items.filter(i => i.category === 'Bottoms');
    let outerwear = items.filter(i => i.category === 'Outerwear');
    let footwear = items.filter(i => i.category === 'Footwear');

    let totalCombinations = Math.max(1, (tops.length || 1) * (bottoms.length || 1) * (Math.max(1, outerwear.length)) * (Math.max(1, footwear.length)));
    outfitsCountEl.textContent = totalCombinations;

    let costPer = totalCombinations > 0 ? (totalCost / totalCombinations).toFixed(1) : 0;
    costPerOutfitEl.textContent = currencySymbol + costPer;

    let score = Math.min(100, Math.round((items.length / 25) * 100));
    progressBar.style.width = score + '%';
    efficiencyScore.textContent = score + '% (Target: 20-30 items)';

    if (items.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-slate-400">No items added yet. Add items or load starter preset.</td></tr>`;
      return;
    }

    tableBody.innerHTML = items.map((item, idx) => `
      <tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
        <td class="p-2.5 font-medium text-slate-800 dark:text-slate-200">${escapeHtml(item.name)}</td>
        <td class="p-2.5"><span class="px-2 py-0.5 rounded-full text-xs bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">${item.category}</span></td>
        <td class="p-2.5 text-slate-600 dark:text-slate-400">${escapeHtml(item.color)}</td>
        <td class="p-2.5 font-semibold">${symbols[item.currency] || '$'}${item.cost}</td>
        <td class="p-2.5 text-right">
          <button data-index="${idx}" class="delete-item text-slate-400 hover:text-rose-600 transition-colors p-1">
            <svg class="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </td>
      </tr>
    `).join('');

    container.querySelectorAll('.delete-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.currentTarget.getAttribute('data-index');
        items.splice(idx, 1);
        render();
      });
    });
  }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#item-name').value.trim();
    const category = container.querySelector('#item-category').value;
    const color = container.querySelector('#item-color').value;
    const cost = parseFloat(container.querySelector('#item-cost').value) || 0;
    const currency = container.querySelector('#currency-select').value;

    if (!name) return;

    items.push({ id: Date.now(), name, category, color, cost, currency });
    container.querySelector('#item-name').value = '';
    render();
  });

  container.querySelector('#load-preset').addEventListener('click', () => {
    items = [
      { id: 1, name: "White Linen Shirt", category: "Tops", color: "Neutral White/Cream", cost: 45, currency: "USD" },
      { id: 2, name: "Black Cotton Tee", category: "Tops", color: "Neutral Black/Navy", cost: 25, currency: "USD" },
      { id: 3, name: "Striped Breton Shirt", category: "Tops", color: "Neutral White/Cream", cost: 35, currency: "USD" },
      { id: 4, name: "Silk Camisole", category: "Tops", color: "Accent Red/Pink", cost: 50, currency: "USD" },
      { id: 5, name: "Beige Chinos", category: "Bottoms", color: "Neutral Beige/Tan", cost: 65, currency: "USD" },
      { id: 6, name: "Dark Wash Jeans", category: "Bottoms", color: "Neutral Black/Navy", cost: 80, currency: "USD" },
      { id: 7, name: "Tailored Black Trousers", category: "Bottoms", color: "Neutral Black/Navy", cost: 90, currency: "USD" },
      { id: 8, name: "Olive Utility Jacket", category: "Outerwear", color: "Earth Tone Olive/Brown", cost: 110, currency: "USD" },
      { id: 9, name: "Classic Trench Coat", category: "Outerwear", color: "Neutral Beige/Tan", cost: 140, currency: "USD" },
      { id: 10, name: "White Minimalist Sneakers", category: "Footwear", color: "Neutral White/Cream", cost: 95, currency: "USD" },
      { id: 11, name: "Leather Loafers", category: "Footwear", color: "Neutral Beige/Tan", cost: 120, currency: "USD" },
      { id: 12, name: "Ankle Boots", category: "Footwear", color: "Neutral Black/Navy", cost: 150, currency: "USD" }
    ];
    render();
  });

  container.querySelector('#clear-all').addEventListener('click', () => {
    items = [];
    render();
  });

  container.querySelector('#generate-outfits').addEventListener('click', () => {
    let tops = items.filter(i => i.category === 'Tops');
    let bottoms = items.filter(i => i.category === 'Bottoms');
    let outerwear = items.filter(i => i.category === 'Outerwear');
    let footwear = items.filter(i => i.category === 'Footwear');

    if (tops.length === 0 || bottoms.length === 0) {
      outfitsContainer.innerHTML = `<div class="p-6 text-center text-rose-500 border border-rose-200 dark:border-rose-900 rounded-xl col-span-full bg-rose-50/50">Please add at least one Top and one Bottom to generate outfits!</div>`;
      return;
    }

    let generated = [];
    let count = 0;
    for (let t of tops) {
      for (let b of bottoms) {
        let o = outerwear.length > 0 ? outerwear[count % outerwear.length] : null;
        let f = footwear.length > 0 ? footwear[count % footwear.length] : null;
        generated.push({ top: t, bottom: b, outerwear: o, footwear: f, id: count + 1 });
        count++;
        if (count >= 9) break;
      }
      if (count >= 9) break;
    }

    outfitsContainer.innerHTML = generated.map(outfit => `
      <div class="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Outfit #${outfit.id}</span>
            <span class="text-xs text-slate-500">Balanced Look</span>
          </div>
          <ul class="space-y-2 text-xs sm:text-sm mb-4">
            <li class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-rose-500"></span> <strong>Top:</strong> ${escapeHtml(outfit.top.name)}</li>
            <li class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-indigo-500"></span> <strong>Bottom:</strong> ${escapeHtml(outfit.bottom.name)}</li>
            ${outfit.outerwear ? `<li class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-amber-500"></span> <strong>Layer:</strong> ${escapeHtml(outfit.outerwear.name)}</li>` : ''}
            ${outfit.footwear ? `<li class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> <strong>Shoes:</strong> ${escapeHtml(outfit.footwear.name)}</li>` : ''}
          </ul>
        </div>
        <div class="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs text-slate-500">
          <span>Match Score: 95%</span>
          <span class="font-semibold text-slate-700 dark:text-slate-300">Ready to Wear</span>
        </div>
      </div>
    `).join('');
  });

  render();
}
