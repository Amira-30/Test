import { CATEGORY_STYLES, DEFAULT_CATEGORY_STYLE, CONFIG } from '../config.js';
import { escapeHtml as e, firstSentences, round, youtubeEmbedUrl } from '../utils/helpers.js';

// Pure HTML-string builders. They never touch the DOM, they only
// return markup that the views insert into the page.
export class Components {
  // ---------- generic ----------
  static loading(text = 'Loading...') {
    return `<div class="col-span-full flex flex-col items-center justify-center py-12 text-gray-500">
      <div class="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mb-3"></div>
      <p class="text-sm">${e(text)}</p></div>`;
  }

  static empty(title, text, icon = 'fa-utensils') {
    return `<div class="col-span-full text-center py-10 text-gray-500">
      <i class="fa-solid ${icon} text-4xl mb-3 text-gray-300"></i>
      <p class="font-medium">${e(title)}</p><p class="text-sm">${e(text)}</p></div>`;
  }

  static error(message, retryAction) {
    return `<div class="col-span-full text-center py-10">
      <i class="fa-solid fa-triangle-exclamation text-4xl mb-3 text-amber-400"></i>
      <p class="font-semibold text-gray-800">Something went wrong</p>
      <p class="text-sm text-gray-500 mb-4">${e(message || 'Could not load data.')}</p>
      <button data-retry="${e(retryAction)}" class="px-5 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700">
        <i class="fa-solid fa-rotate-right mr-1"></i>Try again</button></div>`;
  }

  // ---------- meals page ----------
  static areaChip(name, active) {
    const cls = active ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200';
    return `<button data-area="${e(name)}" class="area-chip px-4 py-2 ${cls} rounded-full font-medium text-sm whitespace-nowrap transition-all">${e(name || 'All Cuisines')}</button>`;
  }

  static categoryCard(cat, active) {
    const s = CATEGORY_STYLES[cat.name] || DEFAULT_CATEGORY_STYLE;
    return `<div class="category-card bg-gradient-to-br ${s.box} rounded-xl p-3 border hover:shadow-md cursor-pointer transition-all group ${active ? 'ring-2 ring-emerald-500' : ''}" data-category="${e(cat.name)}">
      <div class="flex items-center gap-2.5">
        <div class="text-white w-9 h-9 bg-gradient-to-br ${s.ico} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
          <i class="fa-solid ${s.icon}"></i></div>
        <div><h3 class="text-sm font-bold text-gray-900">${e(cat.name)}</h3></div>
      </div></div>`;
  }

  static recipeCard(meal, listMode = false) {
    const desc = firstSentences((meal.instructions || [])[0] || 'Delicious recipe to try!', 90);
    const area = meal.area || '';
    return `<div class="recipe-card ${listMode ? 'list-view' : ''} bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${e(meal.id)}">
      <div class="recipe-img relative h-48 overflow-hidden">
        <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${e(meal.thumbnail)}" alt="${e(meal.name)}" loading="lazy" onerror="this.style.visibility='hidden'" />
        <div class="absolute bottom-3 left-3 flex gap-2">
          ${meal.category ? `<span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"><i class="fa-solid fa-tag text-emerald-600 mr-1"></i>${e(meal.category)}</span>` : ''}
          ${area ? `<span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"><i class="fa-solid fa-globe mr-1"></i>${e(area)}</span>` : ''}
        </div></div>
      <div class="p-4 flex-1">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${e(meal.name)}</h3>
        <p class="text-xs text-gray-600 mb-3 line-clamp-2">${e(desc)}</p>
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>${e(meal.category || '-')}</span>
          <span class="font-semibold text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i>${e(area || 'International')}</span>
        </div></div></div>`;
  }

  // ---------- meal details ----------
  static nutritionLoading() {
    return `<div class="py-8 text-center text-gray-500"><div class="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-3"></div><p class="text-sm">Calculating nutrition...</p></div>`;
  }

  static nutritionFacts(n) {
    const p = n.perServing;
    const v = (x) => Math.max(0, round(x));
    const T = CONFIG.DAILY_TARGETS;
    const bar = (label, val, unit, color, pct) => `
      <div class="flex items-center justify-between"><div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-${color}-500"></div><span class="text-gray-700">${label}</span></div>
      <span class="font-bold text-gray-900">${val}${unit}</span></div>
      <div class="w-full bg-gray-100 rounded-full h-2"><div class="bg-${color}-500 h-2 rounded-full" style="width: ${Math.min(100, Math.max(0, pct))}%"></div></div>`;
    const dv = (x, ref) => `${Math.min(999, round((x / ref) * 100))}%`;
    return `
      <p class="text-sm text-gray-500 mb-4">Per serving${n.servings ? ` (${n.servings} servings)` : ''}</p>
      <div class="text-center py-4 mb-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl">
        <p class="text-sm text-gray-600">Calories per serving</p>
        <p id="nutrition-calories" class="text-4xl font-bold text-emerald-600">${v(p.calories)}</p>
        <p class="text-xs text-gray-500 mt-1">Total: ${v(p.calories * (n.servings || 1))} cal</p>
      </div>
      <div class="space-y-4">
        ${bar('Protein', v(p.protein), 'g', 'emerald', (p.protein / T.protein) * 100)}
        ${bar('Carbs', v(p.carbs), 'g', 'blue', (p.carbs / T.carbs) * 100)}
        ${bar('Fat', v(p.fat), 'g', 'purple', (p.fat / T.fat) * 100)}
        ${bar('Fiber', v(p.fiber), 'g', 'orange', (p.fiber / 28) * 100)}
        ${bar('Sugar', v(p.sugar), 'g', 'pink', (p.sugar / 50) * 100)}
      </div>
      <div class="mt-6 pt-6 border-t border-gray-100">
        <h3 class="text-sm font-semibold text-gray-900 mb-3">More details (% Daily Value)</h3>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between"><span class="text-gray-600">Saturated fat</span><span class="font-medium">${v(p.saturatedFat)}g (${dv(p.saturatedFat, 20)})</span></div>
          <div class="flex justify-between"><span class="text-gray-600">Cholesterol</span><span class="font-medium">${v(p.cholesterol)}mg (${dv(p.cholesterol, 300)})</span></div>
          <div class="flex justify-between"><span class="text-gray-600">Sodium</span><span class="font-medium">${v(p.sodium)}mg (${dv(p.sodium, 2300)})</span></div>
        </div>
      </div>
      ${n.source === 'estimate' ? '<p class="mt-4 text-xs text-amber-600"><i class="fa-solid fa-circle-info mr-1"></i>Estimated values (nutrition service unavailable right now).</p>' : '<p class="mt-4 text-xs text-gray-400">Calculated from the ingredients using the USDA database.</p>'}`;
  }

  static mealDetails(meal, minutes) {
    const embed = youtubeEmbedUrl(meal.youtube);
    const tags = (meal.tags || []).slice(0, 3);
    const ingredients = meal.ingredients || [];
    const steps = (meal.instructions || []).filter((s) => String(s).trim().length > 2 && !/^[▢•\-\d.]*$/.test(String(s).trim()));
    return `<div class="max-w-7xl mx-auto">
      <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
        <i class="fa-solid fa-arrow-left"></i><span>Back to Recipes</span></button>
      <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
        <div class="relative h-80 md:h-96">
          <img src="${e(meal.thumbnail)}" alt="${e(meal.name)}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          <div class="absolute bottom-0 left-0 right-0 p-8">
            <div class="flex items-center gap-3 mb-3 flex-wrap">
              ${meal.category ? `<span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${e(meal.category)}</span>` : ''}
              ${meal.area ? `<span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${e(meal.area)}</span>` : ''}
              ${tags.map((t) => `<span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">${e(t)}</span>`).join('')}
            </div>
            <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">${e(meal.name)}</h1>
            <div class="flex items-center gap-6 text-white/90">
              <span class="flex items-center gap-2"><i class="fa-solid fa-clock"></i><span>~${minutes} min</span></span>
              <span class="flex items-center gap-2"><i class="fa-solid fa-utensils"></i><span id="hero-servings">... servings</span></span>
              <span class="flex items-center gap-2"><i class="fa-solid fa-fire"></i><span id="hero-calories">... cal/serving</span></span>
            </div></div></div></div>
      <div class="flex flex-wrap gap-3 mb-8">
        <button id="log-meal-btn" class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all" data-meal-id="${e(meal.id)}">
          <i class="fa-solid fa-clipboard-list"></i><span>Log This Meal</span></button>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-8">
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-list-check text-emerald-600"></i>Ingredients
              <span class="text-sm font-normal text-gray-500 ml-auto">${ingredients.length} items</span></h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${ingredients.map((i) => `<div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
                <span class="text-gray-700"><span class="font-medium text-gray-900">${e(i.measure || '')}</span> ${e(i.ingredient)}</span></div>`).join('')}
            </div></div>
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-shoe-prints text-emerald-600"></i>Instructions</h2>
            <div class="space-y-4">
              ${steps.map((s, idx) => `<div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${idx + 1}</div>
                <p class="text-gray-700 leading-relaxed pt-2">${e(s)}</p></div>`).join('') || '<p class="text-gray-500">No instructions available.</p>'}
            </div></div>
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-video text-red-500"></i>Video Tutorial</h2>
            ${embed ? `<div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
              <iframe src="${e(embed)}" class="absolute inset-0 w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
              <a href="${e(meal.youtube)}" target="_blank" rel="noopener" class="inline-block mt-3 text-sm text-emerald-600 hover:underline">Open on YouTube <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i></a>`
              : '<p class="text-gray-500 text-sm py-6 text-center"><i class="fa-solid fa-video-slash mr-1"></i>No video available for this meal.</p>'}
          </div></div>
        <div class="space-y-6"><div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
          <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-chart-pie text-emerald-600"></i>Nutrition Facts</h2>
          <div id="nutrition-facts-container">${Components.nutritionLoading()}</div>
        </div></div></div></div>`;
  }

  // ---------- products ----------
  static productCard(p) {
    const grade = String(p.nutritionGrade || '').toLowerCase();
    const gradeColors = { a: 'bg-green-500', b: 'bg-lime-500', c: 'bg-yellow-500', d: 'bg-orange-500', e: 'bg-red-500' };
    const novaColors = { 1: 'bg-green-500', 2: 'bg-lime-500', 3: 'bg-orange-500', 4: 'bg-red-500' };
    const n = p.nutrients || {};
    const f = (x) => `${round(x, 1)}g`;
    return `<div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group" data-barcode="${e(p.barcode)}">
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        ${p.image ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${e(p.image)}" alt="${e(p.name)}" loading="lazy" onerror="this.style.display='none'" />` : '<i class="fa-solid fa-image text-4xl text-gray-300"></i>'}
        ${gradeColors[grade] ? `<div class="absolute top-2 left-2 ${gradeColors[grade]} text-white text-xs font-bold px-2 py-1 rounded uppercase">Nutri-Score ${e(grade)}</div>` : ''}
        ${novaColors[p.novaGroup] ? `<div class="absolute top-2 right-2 ${novaColors[p.novaGroup]} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${e(p.novaGroup)}">${e(p.novaGroup)}</div>` : ''}
      </div>
      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${e((p.brand || 'Unknown brand').replace(/^xx:/, ''))}</p>
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${e(p.name || 'Unnamed product')}</h3>
        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span><i class="fa-solid fa-fire mr-1"></i>${round(n.calories)} kcal/100g</span>
          <span class="text-gray-400"><i class="fa-solid fa-barcode mr-1"></i>${e(p.barcode)}</span>
        </div>
        <div class="grid grid-cols-4 gap-1 text-center mb-3">
          <div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold text-emerald-700">${f(n.protein)}</p><p class="text-[10px] text-gray-500">Protein</p></div>
          <div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold text-blue-700">${f(n.carbs)}</p><p class="text-[10px] text-gray-500">Carbs</p></div>
          <div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold text-purple-700">${f(n.fat)}</p><p class="text-[10px] text-gray-500">Fat</p></div>
          <div class="bg-orange-50 rounded p-1.5"><p class="text-xs font-bold text-orange-700">${f(n.sugar)}</p><p class="text-[10px] text-gray-500">Sugar</p></div>
        </div>
        <button class="log-product-btn w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-all" data-barcode="${e(p.barcode)}">
          <i class="fa-solid fa-plus mr-1"></i>Add to Food Log (100g)</button>
      </div></div>`;
  }

  // ---------- food log ----------
  static progressCard(label, value, target, unit, theme) {
    const pct = target ? Math.min(100, (value / target) * 100) : 0;
    const over = value > target;
    const bar = over ? 'bg-red-500' : theme.bar;
    return `<div class="${theme.bg} rounded-xl p-4" data-metric="${label.toLowerCase()}">
      <div class="flex items-center justify-between mb-2"><span class="text-sm font-semibold text-gray-700">${label}</span>
        <span class="text-sm ${over ? 'text-red-600 font-semibold' : 'text-gray-500'}">${round(value, 1)} / ${target} ${unit}</span></div>
      <div class="w-full bg-gray-200 rounded-full h-2.5"><div class="${bar} h-2.5 rounded-full transition-all" style="width: ${pct}%"></div></div>
      <p class="text-xs text-gray-500 mt-2">${over ? `Over by ${round(value - target, 1)} ${unit}` : `${round(target - value, 1)} ${unit} left`}</p></div>`;
  }

  static loggedItem(item) {
    const total = (k) => round(item[k] * item.servings, 1);
    const isProduct = item.type === 'product';
    return `<div class="flex items-center gap-4 p-3 bg-gray-50 rounded-xl" data-uid="${e(item.uid)}">
      ${item.image ? `<img src="${e(item.image)}" alt="" class="w-14 h-14 rounded-lg object-${isProduct ? 'contain bg-white' : 'cover'}" onerror="this.style.display='none'" />`
        : '<div class="w-14 h-14 rounded-lg bg-gray-200 flex items-center justify-center"><i class="fa-solid fa-utensils text-gray-400"></i></div>'}
      <div class="flex-1 min-w-0">
        <p class="font-semibold text-gray-900 truncate">${e(item.name)}</p>
        <p class="text-xs text-gray-500"><span class="px-2 py-0.5 rounded-full ${isProduct ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'} font-medium">${isProduct ? 'Product' : 'Meal'}</span>
          ${new Date(item.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        <p class="text-xs text-gray-600 mt-1">P ${total('protein')}g &middot; C ${total('carbs')}g &middot; F ${total('fat')}g</p></div>
      <div class="flex items-center gap-1 text-sm">
        <button class="servings-btn w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-gray-100" data-delta="-0.5" aria-label="Less">-</button>
        <span class="w-16 text-center text-gray-700">${item.servings} ${item.unit === '100g' ? 'x 100g' : item.servings === 1 ? 'serving' : 'servings'}</span>
        <button class="servings-btn w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-gray-100" data-delta="0.5" aria-label="More">+</button></div>
      <div class="text-right w-20"><p class="font-bold text-emerald-600">${round(item.calories * item.servings)}</p><p class="text-xs text-gray-500">kcal</p></div>
      <button class="remove-log-btn text-gray-400 hover:text-red-500 p-2" aria-label="Remove"><i class="fa-solid fa-trash"></i></button></div>`;
  }

  static foodLogEmpty() {
    return `<div class="text-center py-8 text-gray-500"><i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
      <p class="font-medium">No meals logged today</p><p class="text-sm">Add meals from the Meals page or scan products</p></div>`;
  }
}
