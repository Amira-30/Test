(() => {
  // src/js/state/appState.js
  var AppState = class {
    constructor() {
      this.page = "home";
      this.category = "";
      this.area = "";
      this.searchTerm = "";
      this.viewMode = "grid";
      this.showAllCategories = false;
      this.meals = [];
      this.currentMeal = null;
      this.currentNutrition = null;
      this.products = [];
      this.nutriGrade = "";
    }
  };

  // src/js/config.js
  var CONFIG = Object.freeze({
    API_BASE: "https://nutriplan-api.vercel.app/api",
    // The nutrition endpoint needs a USDA key (header x-api-key).
    // DEMO_KEY is USDA's public demo key (rate-limited, ~30 requests/hour). For heavy use put your own
    // key here, or run localStorage.setItem('nutriplan.usdaKey','YOUR_KEY') in the browser console:
    // https://fdc.nal.usda.gov/api-key-signup.html
    USDA_API_KEY: localStorage.getItem("nutriplan.usdaKey") || "DEMO_KEY",
    MEALS_LIMIT: 25,
    REQUEST_TIMEOUT_MS: 15e3,
    RETRIES: 2,
    STORAGE_KEYS: Object.freeze({
      FOOD_LOG: "nutriplan.foodlog.v1",
      API_CACHE: "nutriplan.cache.v1"
    }),
    DAILY_TARGETS: Object.freeze({ calories: 2e3, protein: 50, carbs: 250, fat: 65 })
  });
  var FALLBACK_CATEGORIES = [
    "Beef",
    "Chicken",
    "Dessert",
    "Lamb",
    "Miscellaneous",
    "Pasta",
    "Pork",
    "Seafood",
    "Side",
    "Starter",
    "Vegan",
    "Vegetarian"
  ].map((name) => ({ name }));
  var FALLBACK_AREAS = [
    "American",
    "British",
    "Chinese",
    "Egyptian",
    "French",
    "Greek",
    "Indian",
    "Italian",
    "Japanese",
    "Mexican",
    "Moroccan",
    "Spanish",
    "Thai",
    "Turkish"
  ].map((name) => ({ name }));
  var FALLBACK_PRODUCT_CATEGORIES = [
    { id: "snacks", name: "Snacks" },
    { id: "beverages", name: "Beverages" },
    { id: "breakfasts", name: "Breakfast" },
    { id: "desserts", name: "Desserts" },
    { id: "dairies", name: "Dairy" }
  ];
  var CATEGORY_STYLES = {
    Beef: { icon: "fa-drumstick-bite", box: "from-red-50 to-rose-50 border-red-200 hover:border-red-400", ico: "from-red-400 to-rose-500" },
    Chicken: { icon: "fa-drumstick-bite", box: "from-amber-50 to-orange-50 border-amber-200 hover:border-amber-400", ico: "from-amber-400 to-orange-500" },
    Dessert: { icon: "fa-cake-candles", box: "from-pink-50 to-rose-50 border-pink-200 hover:border-pink-400", ico: "from-pink-400 to-rose-500" },
    Lamb: { icon: "fa-drumstick-bite", box: "from-orange-50 to-amber-50 border-orange-200 hover:border-orange-400", ico: "from-orange-400 to-amber-500" },
    Miscellaneous: { icon: "fa-bowl-food", box: "from-gray-50 to-slate-50 border-gray-200 hover:border-gray-400", ico: "from-gray-500 to-slate-400" },
    Pasta: { icon: "fa-bowl-food", box: "from-yellow-50 to-amber-50 border-yellow-200 hover:border-yellow-400", ico: "from-yellow-400 to-amber-500" },
    Pork: { icon: "fa-bacon", box: "from-rose-50 to-red-50 border-rose-200 hover:border-rose-400", ico: "from-rose-400 to-red-500" },
    Seafood: { icon: "fa-fish", box: "from-sky-50 to-blue-50 border-sky-200 hover:border-sky-400", ico: "from-sky-400 to-blue-500" },
    Side: { icon: "fa-bowl-food", box: "from-emerald-50 to-green-50 border-emerald-200 hover:border-emerald-400", ico: "from-emerald-400 to-green-500" },
    Starter: { icon: "fa-utensils", box: "from-teal-50 to-cyan-50 border-teal-200 hover:border-teal-400", ico: "from-teal-400 to-cyan-500" },
    Vegan: { icon: "fa-leaf", box: "from-green-50 to-emerald-50 border-green-200 hover:border-green-400", ico: "from-green-400 to-emerald-500" },
    Vegetarian: { icon: "fa-seedling", box: "from-lime-50 to-green-50 border-lime-200 hover:border-lime-400", ico: "from-lime-400 to-green-500" },
    Breakfast: { icon: "fa-bread-slice", box: "from-amber-50 to-yellow-50 border-amber-200 hover:border-amber-400", ico: "from-amber-400 to-yellow-500" },
    Goat: { icon: "fa-drumstick-bite", box: "from-stone-50 to-gray-50 border-stone-200 hover:border-stone-400", ico: "from-stone-400 to-gray-500" }
  };
  var DEFAULT_CATEGORY_STYLE = CATEGORY_STYLES.Miscellaneous;

  // src/js/utils/helpers.js
  function escapeHtml(value) {
    return String(value != null ? value : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function round(value, digits = 0) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    const f = 10 ** digits;
    return Math.round(n * f) / f;
  }
  function debounce(fn, wait = 400) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }
  function youtubeEmbedUrl(url) {
    if (!url) return null;
    const m = String(url).match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
    return m ? `https://www.youtube.com/embed/${m[1]}` : null;
  }
  function todayKey(date = /* @__PURE__ */ new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  function firstSentences(text, max = 110) {
    const t = String(text || "").replace(/\s+/g, " ").trim();
    return t.length > max ? `${t.slice(0, max - 1)}\u2026` : t;
  }

  // src/js/state/foodLogStore.js
  var FoodLogStore = class _FoodLogStore {
    constructor(key = CONFIG.STORAGE_KEYS.FOOD_LOG) {
      this.key = key;
      this.listeners = /* @__PURE__ */ new Set();
      this.data = this.load();
    }
    load() {
      try {
        const parsed = JSON.parse(localStorage.getItem(this.key) || "null");
        if (parsed && Array.isArray(parsed.items)) return parsed;
      } catch {
      }
      return { items: [] };
    }
    save() {
      try {
        localStorage.setItem(this.key, JSON.stringify(this.data));
      } catch (e) {
        console.warn("could not save food log", e);
      }
      this.listeners.forEach((fn) => fn(this));
    }
    onChange(fn) {
      this.listeners.add(fn);
    }
    add({ type, refId = null, name, image = "", calories = 0, protein = 0, carbs = 0, fat = 0, servings = 1, unit = "serving" }) {
      const item = {
        uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type,
        refId,
        name,
        image,
        unit,
        servings: Number(servings) || 1,
        calories: round(calories, 1),
        protein: round(protein, 1),
        carbs: round(carbs, 1),
        fat: round(fat, 1),
        date: todayKey(),
        loggedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      this.data.items.push(item);
      this.save();
      return item;
    }
    remove(uid) {
      this.data.items = this.data.items.filter((i) => i.uid !== uid);
      this.save();
    }
    changeServings(uid, delta) {
      const item = this.data.items.find((i) => i.uid === uid);
      if (!item) return;
      item.servings = Math.max(0.5, round(item.servings + delta, 1));
      this.save();
    }
    clearToday() {
      const today = todayKey();
      this.data.items = this.data.items.filter((i) => i.date !== today);
      this.save();
    }
    itemsFor(date = todayKey()) {
      return this.data.items.filter((i) => i.date === date);
    }
    static totalsOf(items) {
      return items.reduce((t, i) => ({
        calories: t.calories + i.calories * i.servings,
        protein: t.protein + i.protein * i.servings,
        carbs: t.carbs + i.carbs * i.servings,
        fat: t.fat + i.fat * i.servings
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    }
    totalsFor(date = todayKey()) {
      const t = _FoodLogStore.totalsOf(this.itemsFor(date));
      return { calories: round(t.calories), protein: round(t.protein, 1), carbs: round(t.carbs, 1), fat: round(t.fat, 1) };
    }
    // Last 7 days (oldest first) for the weekly chart.
    weekly() {
      const days = [];
      for (let i = 6; i >= 0; i -= 1) {
        const d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() - i);
        const key = todayKey(d);
        days.push({ key, label: d.toLocaleDateString("en-US", { weekday: "short" }), ...this.totalsFor(key) });
      }
      return days;
    }
  };

  // src/js/api/apiClient.js
  var ApiClient = class {
    constructor(baseUrl = CONFIG.API_BASE) {
      this.baseUrl = baseUrl;
      this.memory = /* @__PURE__ */ new Map();
    }
    async request(path, { method = "GET", headers = {}, body, cacheKey = null, retries = CONFIG.RETRIES } = {}) {
      const url = `${this.baseUrl}${path}`;
      let lastError;
      for (let attempt = 0; attempt <= retries; attempt += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);
        try {
          const res = await fetch(url, {
            method,
            headers: { Accept: "application/json", ...body ? { "Content-Type": "application/json" } : {}, ...headers },
            body: body ? JSON.stringify(body) : void 0,
            signal: controller.signal
          });
          clearTimeout(timer);
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            if (cacheKey) this.writeCache(cacheKey, data);
            return data;
          }
          const err = new Error(data.error || `Request failed (${res.status})`);
          err.status = res.status;
          if (res.status >= 400 && res.status < 500) throw err;
          lastError = err;
        } catch (error) {
          clearTimeout(timer);
          if (error.status && error.status < 500) throw error;
          lastError = error;
        }
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
      if (cacheKey) {
        const cached = this.readCache(cacheKey);
        if (cached) {
          cached.__fromCache = true;
          return cached;
        }
      }
      throw lastError || new Error("Network error");
    }
    readCache(key) {
      try {
        const all = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.API_CACHE) || "{}");
        return all[key] || null;
      } catch {
        return null;
      }
    }
    writeCache(key, data) {
      try {
        const all = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.API_CACHE) || "{}");
        all[key] = data;
        const keys = Object.keys(all);
        if (keys.length > 40) delete all[keys[0]];
        localStorage.setItem(CONFIG.STORAGE_KEYS.API_CACHE, JSON.stringify(all));
      } catch {
      }
    }
  };

  // src/js/api/mealdb.js
  var MealService = class {
    constructor(client = new ApiClient()) {
      this.client = client;
    }
    async getCategories() {
      var _a;
      try {
        const data = await this.client.request("/meals/categories", { cacheKey: "categories" });
        if ((_a = data.results) == null ? void 0 : _a.length) return data.results;
      } catch (e) {
        console.warn("categories failed, using fallback", e);
      }
      return FALLBACK_CATEGORIES;
    }
    async getAreas() {
      var _a;
      try {
        const data = await this.client.request("/meals/areas", { cacheKey: "areas" });
        if ((_a = data.results) == null ? void 0 : _a.length) return data.results;
      } catch (e) {
        console.warn("areas failed, using fallback", e);
      }
      return FALLBACK_AREAS;
    }
    // The first 25 meals for the home page (empty query = all meals, API limit 25).
    async getHomeMeals() {
      const data = await this.client.request(`/meals/search?q=&limit=${CONFIG.MEALS_LIMIT}`, { cacheKey: "home" });
      return data.results || [];
    }
    async search(query) {
      const q = encodeURIComponent(query.trim());
      const data = await this.client.request(`/meals/search?q=${q}`, { cacheKey: `search:${query.trim().toLowerCase()}` });
      return data.results || [];
    }
    async byCategory(category) {
      const data = await this.client.request(`/meals/filter?category=${encodeURIComponent(category)}&limit=100`, { cacheKey: `cat:${category}` });
      return data.results || [];
    }
    async byArea(area) {
      const data = await this.client.request(`/meals/filter?area=${encodeURIComponent(area)}&limit=100`, { cacheKey: `area:${area}` });
      return data.results || [];
    }
    // The API ignores `area` when `category` is sent too, so combine the
    // two filters on our side: keep only the meals that are in BOTH lists.
    async byCategoryAndArea(category, area) {
      const [cat, ar] = await Promise.all([this.byCategory(category), this.byArea(area)]);
      const areaIds = new Set(ar.map((m) => String(m.id)));
      return cat.filter((m) => areaIds.has(String(m.id))).map((m) => ({ ...m, area: m.area || area }));
    }
    async getById(id) {
      const data = await this.client.request(`/meals/${encodeURIComponent(id)}`, { cacheKey: `meal:${id}` });
      return data.result || null;
    }
  };

  // src/js/api/products.js
  var ProductService = class {
    constructor(client = new ApiClient()) {
      this.client = client;
    }
    async getCategories() {
      var _a;
      try {
        const data = await this.client.request("/products/categories?limit=50", { cacheKey: "pcats" });
        if ((_a = data.results) == null ? void 0 : _a.length) return data.results;
      } catch (e) {
        console.warn("product categories failed, using fallback", e);
      }
      return FALLBACK_PRODUCT_CATEGORIES;
    }
    async search(query) {
      const data = await this.client.request(`/products/search?q=${encodeURIComponent(query.trim())}`, { cacheKey: `psearch:${query.trim().toLowerCase()}` });
      return data.results || [];
    }
    // Returns the product or null if the barcode does not exist (404).
    async byBarcode(code) {
      try {
        const data = await this.client.request(`/products/barcode/${encodeURIComponent(code.trim())}`, { cacheKey: `barcode:${code.trim()}` });
        return data.result || null;
      } catch (e) {
        if (e.status === 404) return null;
        throw e;
      }
    }
    // The upstream category endpoint is flaky (502). If it still fails
    // after the retries we search by the category name instead.
    async byCategory(category) {
      var _a;
      try {
        const data = await this.client.request(`/products/category/${encodeURIComponent(category.id)}?limit=24`, { cacheKey: `pcat:${category.id}`, retries: 1 });
        if ((_a = data.results) == null ? void 0 : _a.length) return data.results;
      } catch (e) {
        console.warn("category endpoint failed, searching by name", e);
      }
      return this.search(category.name);
    }
  };

  // src/js/api/nutrition.js
  var NutritionService = class {
    constructor(client = new ApiClient()) {
      this.client = client;
    }
    async analyzeMeal(meal) {
      const ingredients = (meal.ingredients || []).map((i) => `${i.measure || ""} ${i.ingredient || ""}`.trim()).filter(Boolean);
      try {
        const res = await this.client.request("/nutrition/analyze", {
          method: "POST",
          headers: { "x-api-key": CONFIG.USDA_API_KEY },
          body: { recipeName: meal.name, ingredients },
          cacheKey: `nutrition:${meal.id}`,
          retries: 0
        });
        const d = res.data;
        if (d == null ? void 0 : d.perServing) {
          return { source: "api", servings: d.servings || 1, perServing: d.perServing, totals: d.totals || null };
        }
      } catch (e) {
        console.warn("nutrition analyze failed, using estimate", e);
      }
      return this.estimate(meal);
    }
    // Rough numbers when the nutrition service is unavailable, so the
    // panel (and the Log button) still work. Clearly labelled as an estimate.
    estimate(meal) {
      const base = {
        Beef: [520, 38, 22, 28],
        Chicken: [430, 40, 20, 18],
        Dessert: [380, 5, 52, 16],
        Lamb: [540, 36, 18, 32],
        Pasta: [520, 20, 70, 16],
        Pork: [500, 34, 20, 28],
        Seafood: [380, 34, 18, 16],
        Side: [220, 6, 30, 8],
        Starter: [240, 9, 24, 12],
        Vegan: [330, 12, 48, 10],
        Vegetarian: [350, 14, 46, 12],
        Breakfast: [380, 16, 44, 14],
        Goat: [480, 36, 18, 26]
      }[meal.category] || [400, 18, 40, 16];
      const [calories, protein, carbs, fat] = base;
      return {
        source: "estimate",
        servings: 4,
        perServing: {
          calories,
          protein,
          carbs,
          fat,
          fiber: 4,
          sugar: round(carbs * 0.2),
          saturatedFat: round(fat * 0.3),
          cholesterol: 60,
          sodium: 600
        },
        totals: null
      };
    }
  };

  // src/js/router.js
  var Router = class _Router {
    constructor(onRoute) {
      this.onRoute = onRoute;
      window.addEventListener("hashchange", () => this.resolve());
    }
    static parse(hash = window.location.hash) {
      const clean = hash.replace(/^#\/?/, "");
      const [name, param] = clean.split("/");
      switch (name) {
        case "meal":
          return param ? { page: "meal", id: decodeURIComponent(param) } : { page: "home" };
        case "scanner":
          return { page: "scanner" };
        case "foodlog":
          return { page: "foodlog" };
        default:
          return { page: "home" };
      }
    }
    static href(page, id) {
      return page === "meal" ? `#meal/${encodeURIComponent(id)}` : `#${page}`;
    }
    go(page, id) {
      const target = _Router.href(page, id);
      if (window.location.hash === target) this.resolve();
      else window.location.hash = target;
    }
    resolve() {
      this.onRoute(_Router.parse());
    }
  };

  // src/js/ui/components.js
  var Components = class _Components {
    // ---------- generic ----------
    static loading(text = "Loading...") {
      return `<div class="col-span-full flex flex-col items-center justify-center py-12 text-gray-500">
      <div class="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mb-3"></div>
      <p class="text-sm">${escapeHtml(text)}</p></div>`;
    }
    static empty(title, text, icon = "fa-utensils") {
      return `<div class="col-span-full text-center py-10 text-gray-500">
      <i class="fa-solid ${icon} text-4xl mb-3 text-gray-300"></i>
      <p class="font-medium">${escapeHtml(title)}</p><p class="text-sm">${escapeHtml(text)}</p></div>`;
    }
    static error(message, retryAction) {
      return `<div class="col-span-full text-center py-10">
      <i class="fa-solid fa-triangle-exclamation text-4xl mb-3 text-amber-400"></i>
      <p class="font-semibold text-gray-800">Something went wrong</p>
      <p class="text-sm text-gray-500 mb-4">${escapeHtml(message || "Could not load data.")}</p>
      <button data-retry="${escapeHtml(retryAction)}" class="px-5 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700">
        <i class="fa-solid fa-rotate-right mr-1"></i>Try again</button></div>`;
    }
    // ---------- meals page ----------
    static areaChip(name, active) {
      const cls = active ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-gray-100 text-gray-700 hover:bg-gray-200";
      return `<button data-area="${escapeHtml(name)}" class="area-chip px-4 py-2 ${cls} rounded-full font-medium text-sm whitespace-nowrap transition-all">${escapeHtml(name || "All Cuisines")}</button>`;
    }
    static categoryCard(cat, active) {
      const s = CATEGORY_STYLES[cat.name] || DEFAULT_CATEGORY_STYLE;
      return `<div class="category-card bg-gradient-to-br ${s.box} rounded-xl p-3 border hover:shadow-md cursor-pointer transition-all group ${active ? "ring-2 ring-emerald-500" : ""}" data-category="${escapeHtml(cat.name)}">
      <div class="flex items-center gap-2.5">
        <div class="text-white w-9 h-9 bg-gradient-to-br ${s.ico} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
          <i class="fa-solid ${s.icon}"></i></div>
        <div><h3 class="text-sm font-bold text-gray-900">${escapeHtml(cat.name)}</h3></div>
      </div></div>`;
    }
    static recipeCard(meal, listMode = false) {
      const desc = firstSentences((meal.instructions || [])[0] || "Delicious recipe to try!", 90);
      const area = meal.area || "";
      return `<div class="recipe-card ${listMode ? "list-view" : ""} bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${escapeHtml(meal.id)}">
      <div class="recipe-img relative h-48 overflow-hidden">
        <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${escapeHtml(meal.thumbnail)}" alt="${escapeHtml(meal.name)}" loading="lazy" onerror="this.style.visibility='hidden'" />
        <div class="absolute bottom-3 left-3 flex gap-2">
          ${meal.category ? `<span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"><i class="fa-solid fa-tag text-emerald-600 mr-1"></i>${escapeHtml(meal.category)}</span>` : ""}
          ${area ? `<span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"><i class="fa-solid fa-globe mr-1"></i>${escapeHtml(area)}</span>` : ""}
        </div></div>
      <div class="p-4 flex-1">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${escapeHtml(meal.name)}</h3>
        <p class="text-xs text-gray-600 mb-3 line-clamp-2">${escapeHtml(desc)}</p>
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>${escapeHtml(meal.category || "-")}</span>
          <span class="font-semibold text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i>${escapeHtml(area || "International")}</span>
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
      const dv = (x, ref) => `${Math.min(999, round(x / ref * 100))}%`;
      return `
      <p class="text-sm text-gray-500 mb-4">Per serving${n.servings ? ` (${n.servings} servings)` : ""}</p>
      <div class="text-center py-4 mb-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl">
        <p class="text-sm text-gray-600">Calories per serving</p>
        <p id="nutrition-calories" class="text-4xl font-bold text-emerald-600">${v(p.calories)}</p>
        <p class="text-xs text-gray-500 mt-1">Total: ${v(p.calories * (n.servings || 1))} cal</p>
      </div>
      <div class="space-y-4">
        ${bar("Protein", v(p.protein), "g", "emerald", p.protein / T.protein * 100)}
        ${bar("Carbs", v(p.carbs), "g", "blue", p.carbs / T.carbs * 100)}
        ${bar("Fat", v(p.fat), "g", "purple", p.fat / T.fat * 100)}
        ${bar("Fiber", v(p.fiber), "g", "orange", p.fiber / 28 * 100)}
        ${bar("Sugar", v(p.sugar), "g", "pink", p.sugar / 50 * 100)}
      </div>
      <div class="mt-6 pt-6 border-t border-gray-100">
        <h3 class="text-sm font-semibold text-gray-900 mb-3">More details (% Daily Value)</h3>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between"><span class="text-gray-600">Saturated fat</span><span class="font-medium">${v(p.saturatedFat)}g (${dv(p.saturatedFat, 20)})</span></div>
          <div class="flex justify-between"><span class="text-gray-600">Cholesterol</span><span class="font-medium">${v(p.cholesterol)}mg (${dv(p.cholesterol, 300)})</span></div>
          <div class="flex justify-between"><span class="text-gray-600">Sodium</span><span class="font-medium">${v(p.sodium)}mg (${dv(p.sodium, 2300)})</span></div>
        </div>
      </div>
      ${n.source === "estimate" ? '<p class="mt-4 text-xs text-amber-600"><i class="fa-solid fa-circle-info mr-1"></i>Estimated values (nutrition service unavailable right now).</p>' : '<p class="mt-4 text-xs text-gray-400">Calculated from the ingredients using the USDA database.</p>'}`;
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
          <img src="${escapeHtml(meal.thumbnail)}" alt="${escapeHtml(meal.name)}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          <div class="absolute bottom-0 left-0 right-0 p-8">
            <div class="flex items-center gap-3 mb-3 flex-wrap">
              ${meal.category ? `<span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${escapeHtml(meal.category)}</span>` : ""}
              ${meal.area ? `<span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${escapeHtml(meal.area)}</span>` : ""}
              ${tags.map((t) => `<span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">${escapeHtml(t)}</span>`).join("")}
            </div>
            <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">${escapeHtml(meal.name)}</h1>
            <div class="flex items-center gap-6 text-white/90">
              <span class="flex items-center gap-2"><i class="fa-solid fa-clock"></i><span>~${minutes} min</span></span>
              <span class="flex items-center gap-2"><i class="fa-solid fa-utensils"></i><span id="hero-servings">... servings</span></span>
              <span class="flex items-center gap-2"><i class="fa-solid fa-fire"></i><span id="hero-calories">... cal/serving</span></span>
            </div></div></div></div>
      <div class="flex flex-wrap gap-3 mb-8">
        <button id="log-meal-btn" class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all" data-meal-id="${escapeHtml(meal.id)}">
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
                <span class="text-gray-700"><span class="font-medium text-gray-900">${escapeHtml(i.measure || "")}</span> ${escapeHtml(i.ingredient)}</span></div>`).join("")}
            </div></div>
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-shoe-prints text-emerald-600"></i>Instructions</h2>
            <div class="space-y-4">
              ${steps.map((s, idx) => `<div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${idx + 1}</div>
                <p class="text-gray-700 leading-relaxed pt-2">${escapeHtml(s)}</p></div>`).join("") || '<p class="text-gray-500">No instructions available.</p>'}
            </div></div>
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-video text-red-500"></i>Video Tutorial</h2>
            ${embed ? `<div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
              <iframe src="${escapeHtml(embed)}" class="absolute inset-0 w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
              <a href="${escapeHtml(meal.youtube)}" target="_blank" rel="noopener" class="inline-block mt-3 text-sm text-emerald-600 hover:underline">Open on YouTube <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i></a>` : '<p class="text-gray-500 text-sm py-6 text-center"><i class="fa-solid fa-video-slash mr-1"></i>No video available for this meal.</p>'}
          </div></div>
        <div class="space-y-6"><div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
          <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="fa-solid fa-chart-pie text-emerald-600"></i>Nutrition Facts</h2>
          <div id="nutrition-facts-container">${_Components.nutritionLoading()}</div>
        </div></div></div></div>`;
    }
    // ---------- products ----------
    static productCard(p) {
      const grade = String(p.nutritionGrade || "").toLowerCase();
      const gradeColors = { a: "bg-green-500", b: "bg-lime-500", c: "bg-yellow-500", d: "bg-orange-500", e: "bg-red-500" };
      const novaColors = { 1: "bg-green-500", 2: "bg-lime-500", 3: "bg-orange-500", 4: "bg-red-500" };
      const n = p.nutrients || {};
      const f = (x) => `${round(x, 1)}g`;
      return `<div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group" data-barcode="${escapeHtml(p.barcode)}">
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        ${p.image ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.style.display='none'" />` : '<i class="fa-solid fa-image text-4xl text-gray-300"></i>'}
        ${gradeColors[grade] ? `<div class="absolute top-2 left-2 ${gradeColors[grade]} text-white text-xs font-bold px-2 py-1 rounded uppercase">Nutri-Score ${escapeHtml(grade)}</div>` : ""}
        ${novaColors[p.novaGroup] ? `<div class="absolute top-2 right-2 ${novaColors[p.novaGroup]} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${escapeHtml(p.novaGroup)}">${escapeHtml(p.novaGroup)}</div>` : ""}
      </div>
      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${escapeHtml((p.brand || "Unknown brand").replace(/^xx:/, ""))}</p>
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${escapeHtml(p.name || "Unnamed product")}</h3>
        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span><i class="fa-solid fa-fire mr-1"></i>${round(n.calories)} kcal/100g</span>
          <span class="text-gray-400"><i class="fa-solid fa-barcode mr-1"></i>${escapeHtml(p.barcode)}</span>
        </div>
        <div class="grid grid-cols-4 gap-1 text-center mb-3">
          <div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold text-emerald-700">${f(n.protein)}</p><p class="text-[10px] text-gray-500">Protein</p></div>
          <div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold text-blue-700">${f(n.carbs)}</p><p class="text-[10px] text-gray-500">Carbs</p></div>
          <div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold text-purple-700">${f(n.fat)}</p><p class="text-[10px] text-gray-500">Fat</p></div>
          <div class="bg-orange-50 rounded p-1.5"><p class="text-xs font-bold text-orange-700">${f(n.sugar)}</p><p class="text-[10px] text-gray-500">Sugar</p></div>
        </div>
        <button class="log-product-btn w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-all" data-barcode="${escapeHtml(p.barcode)}">
          <i class="fa-solid fa-plus mr-1"></i>Add to Food Log (100g)</button>
      </div></div>`;
    }
    // ---------- food log ----------
    static progressCard(label, value, target, unit, theme) {
      const pct = target ? Math.min(100, value / target * 100) : 0;
      const over = value > target;
      const bar = over ? "bg-red-500" : theme.bar;
      return `<div class="${theme.bg} rounded-xl p-4" data-metric="${label.toLowerCase()}">
      <div class="flex items-center justify-between mb-2"><span class="text-sm font-semibold text-gray-700">${label}</span>
        <span class="text-sm ${over ? "text-red-600 font-semibold" : "text-gray-500"}">${round(value, 1)} / ${target} ${unit}</span></div>
      <div class="w-full bg-gray-200 rounded-full h-2.5"><div class="${bar} h-2.5 rounded-full transition-all" style="width: ${pct}%"></div></div>
      <p class="text-xs text-gray-500 mt-2">${over ? `Over by ${round(value - target, 1)} ${unit}` : `${round(target - value, 1)} ${unit} left`}</p></div>`;
    }
    static loggedItem(item) {
      const total = (k) => round(item[k] * item.servings, 1);
      const isProduct = item.type === "product";
      return `<div class="flex items-center gap-4 p-3 bg-gray-50 rounded-xl" data-uid="${escapeHtml(item.uid)}">
      ${item.image ? `<img src="${escapeHtml(item.image)}" alt="" class="w-14 h-14 rounded-lg object-${isProduct ? "contain bg-white" : "cover"}" onerror="this.style.display='none'" />` : '<div class="w-14 h-14 rounded-lg bg-gray-200 flex items-center justify-center"><i class="fa-solid fa-utensils text-gray-400"></i></div>'}
      <div class="flex-1 min-w-0">
        <p class="font-semibold text-gray-900 truncate">${escapeHtml(item.name)}</p>
        <p class="text-xs text-gray-500"><span class="px-2 py-0.5 rounded-full ${isProduct ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"} font-medium">${isProduct ? "Product" : "Meal"}</span>
          ${new Date(item.loggedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
        <p class="text-xs text-gray-600 mt-1">P ${total("protein")}g &middot; C ${total("carbs")}g &middot; F ${total("fat")}g</p></div>
      <div class="flex items-center gap-1 text-sm">
        <button class="servings-btn w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-gray-100" data-delta="-0.5" aria-label="Less">-</button>
        <span class="w-16 text-center text-gray-700">${item.servings} ${item.unit === "100g" ? "x 100g" : item.servings === 1 ? "serving" : "servings"}</span>
        <button class="servings-btn w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-gray-100" data-delta="0.5" aria-label="More">+</button></div>
      <div class="text-right w-20"><p class="font-bold text-emerald-600">${round(item.calories * item.servings)}</p><p class="text-xs text-gray-500">kcal</p></div>
      <button class="remove-log-btn text-gray-400 hover:text-red-500 p-2" aria-label="Remove"><i class="fa-solid fa-trash"></i></button></div>`;
    }
    static foodLogEmpty() {
      return `<div class="text-center py-8 text-gray-500"><i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
      <p class="font-medium">No meals logged today</p><p class="text-sm">Add meals from the Meals page or scan products</p></div>`;
    }
  };

  // src/js/ui/mealsView.js
  var MealsView = class {
    constructor({ state, meals, onOpenMeal }) {
      this.state = state;
      this.meals = meals;
      this.onOpenMeal = onOpenMeal;
      this.el = {
        areas: document.getElementById("area-filters"),
        categories: document.getElementById("categories-grid"),
        grid: document.getElementById("recipes-grid"),
        count: document.getElementById("recipes-count"),
        search: document.getElementById("search-input"),
        viewAll: document.getElementById("view-all-categories-btn"),
        gridBtn: document.getElementById("grid-view-btn"),
        listBtn: document.getElementById("list-view-btn")
      };
      this.categoryList = [];
      this.areaList = [];
      this.requestId = 0;
      this.bind();
    }
    bind() {
      this.el.areas.addEventListener("click", (ev) => {
        const chip = ev.target.closest("[data-area]");
        if (!chip) return;
        this.state.area = chip.dataset.area;
        this.renderAreas();
        this.loadMeals();
      });
      this.el.categories.addEventListener("click", (ev) => {
        const card = ev.target.closest("[data-category]");
        if (!card) return;
        this.state.category = this.state.category === card.dataset.category ? "" : card.dataset.category;
        this.renderCategories();
        this.loadMeals();
      });
      this.el.grid.addEventListener("click", (ev) => {
        const retry = ev.target.closest('[data-retry="meals"]');
        if (retry) {
          this.loadMeals();
          return;
        }
        const card = ev.target.closest("[data-meal-id]");
        if (card) this.onOpenMeal(card.dataset.mealId);
      });
      this.el.search.addEventListener("input", debounce(() => {
        this.state.searchTerm = this.el.search.value;
        this.loadMeals();
      }, 400));
      this.el.viewAll.addEventListener("click", () => {
        this.state.showAllCategories = !this.state.showAllCategories;
        this.renderCategories();
      });
      this.el.gridBtn.addEventListener("click", () => this.setView("grid"));
      this.el.listBtn.addEventListener("click", () => this.setView("list"));
    }
    setView(mode) {
      this.state.viewMode = mode;
      this.el.gridBtn.className = `px-3 py-1.5 ${mode === "grid" ? "bg-white rounded-md shadow-sm" : ""}`;
      this.el.listBtn.className = `px-3 py-1.5 ${mode === "list" ? "bg-white rounded-md shadow-sm" : ""}`;
      this.renderMeals();
    }
    async init() {
      this.el.categories.innerHTML = Components.loading("Loading categories...");
      this.el.areas.innerHTML = "";
      const [cats, areas] = await Promise.all([this.meals.getCategories(), this.meals.getAreas()]);
      this.categoryList = cats;
      this.areaList = areas;
      this.renderCategories();
      this.renderAreas();
      await this.loadMeals();
    }
    renderCategories() {
      const list = this.state.showAllCategories ? this.categoryList : this.categoryList.slice(0, 12);
      this.el.categories.innerHTML = list.map((c) => Components.categoryCard(c, c.name === this.state.category)).join("");
      this.el.viewAll.innerHTML = this.state.showAllCategories ? 'Show less <i class="fa-solid fa-chevron-up text-xs"></i>' : 'View All <i class="fa-solid fa-chevron-right text-xs"></i>';
      this.el.viewAll.style.display = this.categoryList.length > 12 ? "" : "none";
    }
    renderAreas() {
      const all = [{ name: "" }, ...this.areaList];
      this.el.areas.innerHTML = all.map((a) => Components.areaChip(a.name, a.name === this.state.area)).join("");
      const active = this.el.areas.querySelector(".bg-emerald-600");
      if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center" });
    }
    async fetchMeals() {
      const { category, area, searchTerm } = this.state;
      const term = searchTerm.trim();
      if (term) {
        let list = await this.meals.search(term);
        if (category) list = list.filter((m) => m.category === category);
        if (area) list = list.filter((m) => m.area === area);
        return list;
      }
      if (category && area) return this.meals.byCategoryAndArea(category, area);
      if (category) return this.meals.byCategory(category);
      if (area) return (await this.meals.byArea(area)).map((m) => ({ ...m, area: m.area || area }));
      return this.meals.getHomeMeals();
    }
    async loadMeals() {
      const id = ++this.requestId;
      this.el.grid.innerHTML = Components.loading("Loading recipes...");
      try {
        const list = await this.fetchMeals();
        if (id !== this.requestId) return;
        this.total = list.length;
        this.state.meals = list.slice(0, CONFIG.MEALS_LIMIT);
        this.renderMeals();
      } catch (error) {
        if (id !== this.requestId) return;
        console.error(error);
        this.el.count.textContent = "Could not load recipes";
        this.el.grid.innerHTML = Components.error(error.message, "meals");
      }
    }
    renderMeals() {
      const list = this.state.meals;
      const listMode = this.state.viewMode === "list";
      this.el.grid.className = listMode ? "grid grid-cols-1 gap-4" : "grid grid-cols-4 gap-5";
      if (!list.length) {
        this.el.count.textContent = "Showing 0 recipes";
        this.el.grid.innerHTML = Components.empty("No recipes found", "Try another category, cuisine or search word.");
        return;
      }
      const extra = this.total > list.length ? ` of ${this.total}` : "";
      const filters = [this.state.category, this.state.area].filter(Boolean).join(" - ");
      this.el.count.textContent = `Showing ${list.length}${extra} recipes${filters ? ` (${filters})` : ""}`;
      this.el.grid.innerHTML = list.map((m) => Components.recipeCard(m, listMode)).join("");
    }
  };

  // src/js/ui/toast.js
  var Toast = class {
    static show(message, icon = "success") {
      if (window.Swal) {
        window.Swal.fire({ toast: true, position: "top-end", icon, title: message, showConfirmButton: false, timer: 2200, timerProgressBar: true });
        return;
      }
      const el = document.createElement("div");
      el.className = "toast-fallback";
      el.textContent = message;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2200);
    }
  };

  // src/js/ui/mealDetailsView.js
  var MealDetailsView = class {
    constructor({ state, meals, nutrition, foodLog, onBack }) {
      this.state = state;
      this.meals = meals;
      this.nutrition = nutrition;
      this.foodLog = foodLog;
      this.onBack = onBack;
      this.root = document.getElementById("meal-details");
      this.token = 0;
      this.root.addEventListener("click", (ev) => {
        if (ev.target.closest("#back-to-meals-btn")) this.onBack();
        if (ev.target.closest("#log-meal-btn")) this.logMeal();
        if (ev.target.closest('[data-retry="meal"]')) this.show(this.currentId);
      });
    }
    async show(id) {
      const token = ++this.token;
      this.currentId = id;
      this.state.currentMeal = null;
      this.state.currentNutrition = null;
      this.root.innerHTML = `<div class="max-w-7xl mx-auto">${Components.loading("Loading recipe...")}</div>`;
      let meal;
      try {
        meal = await this.meals.getById(id);
      } catch (error) {
        console.error(error);
        if (token !== this.token) return;
        this.root.innerHTML = `<div class="max-w-7xl mx-auto"><button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6"><i class="fa-solid fa-arrow-left"></i><span>Back to Recipes</span></button>${Components.error(error.status === 404 ? "This recipe was not found." : error.message, "meal")}</div>`;
        return;
      }
      if (token !== this.token) return;
      if (!meal) {
        this.root.innerHTML = `<div class="max-w-7xl mx-auto">${Components.empty("Recipe not found", "Go back and pick another recipe.")}</div>`;
        return;
      }
      this.state.currentMeal = meal;
      const steps = (meal.instructions || []).length;
      this.root.innerHTML = Components.mealDetails(meal, 10 + steps * 5);
      window.scrollTo({ top: 0 });
      this.nutritionPromise = this.nutrition.analyzeMeal(meal);
      const n = await this.nutritionPromise;
      if (token !== this.token) return;
      this.state.currentNutrition = n;
      document.getElementById("nutrition-facts-container").innerHTML = Components.nutritionFacts(n);
      document.getElementById("hero-servings").textContent = `${n.servings} servings`;
      document.getElementById("hero-calories").textContent = `${Math.round(n.perServing.calories)} cal/serving`;
    }
    async logMeal() {
      const btn = document.getElementById("log-meal-btn");
      const meal = this.state.currentMeal;
      if (!meal || !this.nutritionPromise) return;
      btn.disabled = true;
      const n = await this.nutritionPromise;
      const p = n.perServing;
      this.foodLog.add({
        type: "meal",
        refId: meal.id,
        name: meal.name,
        image: meal.thumbnail,
        calories: Math.max(0, p.calories),
        protein: Math.max(0, p.protein),
        carbs: Math.max(0, p.carbs),
        fat: Math.max(0, p.fat),
        servings: 1
      });
      btn.disabled = false;
      Toast.show(`${meal.name} added to your Food Log`);
    }
  };

  // src/js/ui/scannerView.js
  var ScannerView = class {
    constructor({ state, products, foodLog }) {
      this.state = state;
      this.products = products;
      this.foodLog = foodLog;
      this.el = {
        nameInput: document.getElementById("product-search-input"),
        barcodeInput: document.getElementById("barcode-input"),
        searchBtn: document.getElementById("search-product-btn"),
        lookupBtn: document.getElementById("lookup-barcode-btn"),
        grid: document.getElementById("products-grid"),
        count: document.getElementById("products-count"),
        cats: document.getElementById("product-categories"),
        filters: document.querySelectorAll(".nutri-score-filter")
      };
      this.categories = [];
      this.lastRetry = null;
      this.requestId = 0;
      this.bind();
      this.renderIdle();
    }
    bind() {
      this.el.searchBtn.addEventListener("click", () => this.searchByName());
      this.el.nameInput.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") this.searchByName();
      });
      this.el.lookupBtn.addEventListener("click", () => this.lookupBarcode());
      this.el.barcodeInput.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") this.lookupBarcode();
      });
      this.el.filters.forEach((btn) => btn.addEventListener("click", () => {
        this.state.nutriGrade = btn.dataset.grade;
        this.markFilter();
        this.renderProducts();
      }));
      this.el.cats.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-cat-id]");
        if (btn) this.loadCategory(this.categories.find((c) => c.id === btn.dataset.catId));
      });
      this.el.grid.addEventListener("click", (ev) => {
        const retry = ev.target.closest('[data-retry="products"]');
        if (retry && this.lastRetry) {
          this.lastRetry();
          return;
        }
        const add = ev.target.closest(".log-product-btn");
        if (add) this.logProduct(add.dataset.barcode);
      });
    }
    async init() {
      this.categories = await this.products.getCategories();
      const palette = [
        ["bg-emerald-100 text-emerald-700 hover:bg-emerald-200", "fa-cookie"],
        ["bg-blue-100 text-blue-700 hover:bg-blue-200", "fa-glass-water"],
        ["bg-amber-100 text-amber-700 hover:bg-amber-200", "fa-bread-slice"],
        ["bg-purple-100 text-purple-700 hover:bg-purple-200", "fa-ice-cream"],
        ["bg-rose-100 text-rose-700 hover:bg-rose-200", "fa-cheese"]
      ];
      this.el.cats.innerHTML = this.categories.map((c, i) => {
        const [cls, icon] = palette[i % palette.length];
        return `<button data-cat-id="${c.id}" class="product-category-btn px-4 py-2 ${cls} rounded-lg text-sm font-medium whitespace-nowrap transition-all"><i class="fa-solid ${icon} mr-1.5"></i>${c.name}</button>`;
      }).join("");
    }
    renderIdle() {
      this.el.count.textContent = "Search for products to see results";
      this.el.grid.innerHTML = Components.empty("Search for a product", "Type a name (Pepsi, Nutella...) or a barcode, then press Search or Lookup.", "fa-barcode");
    }
    markFilter() {
      const colors = { "": "bg-emerald-600 text-white", a: "bg-green-100 text-green-700 hover:bg-green-200", b: "bg-lime-100 text-lime-700 hover:bg-lime-200", c: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200", d: "bg-orange-100 text-orange-700 hover:bg-orange-200", e: "bg-red-100 text-red-700 hover:bg-red-200" };
      const strong = { a: "bg-green-600 text-white", b: "bg-lime-600 text-white", c: "bg-yellow-500 text-white", d: "bg-orange-500 text-white", e: "bg-red-600 text-white", "": "bg-emerald-600 text-white" };
      this.el.filters.forEach((btn) => {
        const g = btn.dataset.grade;
        const active = g === this.state.nutriGrade;
        btn.className = `nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all ${active ? strong[g] : g === "" ? "bg-gray-100 text-gray-700 hover:bg-gray-200" : colors[g]}`;
      });
    }
    async run(promiseFactory, label) {
      const id = ++this.requestId;
      this.lastRetry = () => this.run(promiseFactory, label);
      this.el.count.textContent = "Loading...";
      this.el.grid.innerHTML = Components.loading(label);
      try {
        const list = await promiseFactory();
        if (id !== this.requestId) return;
        this.state.products = list;
        this.renderProducts();
      } catch (error) {
        if (id !== this.requestId) return;
        console.error(error);
        this.el.count.textContent = "Could not load products";
        this.el.grid.innerHTML = Components.error(error.message, "products");
      }
    }
    searchByName() {
      const q = this.el.nameInput.value.trim();
      if (!q) {
        Toast.show("Type a product name first", "warning");
        return;
      }
      this.run(() => this.products.search(q), "Searching products...");
    }
    lookupBarcode() {
      const code = this.el.barcodeInput.value.replace(/\s+/g, "");
      if (!/^\d{4,14}$/.test(code)) {
        Toast.show("Enter a valid barcode (digits only)", "warning");
        return;
      }
      this.run(async () => {
        const p = await this.products.byBarcode(code);
        return p ? [p] : [];
      }, "Looking up barcode...");
    }
    loadCategory(category) {
      if (!category) return;
      this.run(() => this.products.byCategory(category), `Loading ${category.name}...`);
    }
    renderProducts() {
      this.markFilter();
      const all = this.state.products;
      const grade = this.state.nutriGrade;
      const list = grade ? all.filter((p) => String(p.nutritionGrade).toLowerCase() === grade) : all;
      if (!all.length) {
        this.el.count.textContent = "0 products found";
        this.el.grid.innerHTML = Components.empty("No products found", "Check the spelling or the barcode and try again.", "fa-box-open");
        return;
      }
      this.el.count.textContent = `${list.length} product${list.length === 1 ? "" : "s"}${grade ? ` (Nutri-Score ${grade.toUpperCase()})` : ""}`;
      this.el.grid.innerHTML = list.length ? list.map((p) => Components.productCard(p)).join("") : Components.empty("No products with this Nutri-Score", 'Choose "All" to see every result.', "fa-filter");
    }
    logProduct(barcode) {
      const p = this.state.products.find((x) => String(x.barcode) === String(barcode));
      if (!p) return;
      const n = p.nutrients || {};
      this.foodLog.add({
        type: "product",
        refId: p.barcode,
        name: p.name || "Product",
        image: p.image || "",
        unit: "100g",
        calories: n.calories,
        protein: n.protein,
        carbs: n.carbs,
        fat: n.fat,
        servings: 1
      });
      Toast.show(`${p.name || "Product"} added to your Food Log`);
    }
  };

  // src/js/ui/foodLogView.js
  var FoodLogView = class {
    constructor({ foodLog, onNavigate }) {
      this.foodLog = foodLog;
      this.onNavigate = onNavigate;
      this.el = {
        date: document.getElementById("foodlog-date"),
        progress: document.getElementById("foodlog-progress"),
        warning: document.getElementById("foodlog-warning"),
        list: document.getElementById("logged-items-list"),
        title: document.getElementById("logged-items-title"),
        clear: document.getElementById("clear-foodlog"),
        chart: document.getElementById("weekly-chart"),
        quick: document.querySelectorAll(".quick-log-btn")
      };
      this.bind();
    }
    bind() {
      this.el.list.addEventListener("click", (ev) => {
        const row = ev.target.closest("[data-uid]");
        if (!row) return;
        if (ev.target.closest(".remove-log-btn")) this.foodLog.remove(row.dataset.uid);
        const step = ev.target.closest(".servings-btn");
        if (step) this.foodLog.changeServings(row.dataset.uid, Number(step.dataset.delta));
      });
      this.el.clear.addEventListener("click", () => this.confirmClear());
      this.el.quick.forEach((btn) => btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "log-meal") this.onNavigate("home");
        if (action === "scan-product") this.onNavigate("scanner");
        if (action === "custom-entry") this.customEntry();
      }));
      this.foodLog.onChange(() => this.render());
    }
    async confirmClear() {
      if (window.Swal) {
        const res = await window.Swal.fire({ title: "Clear today's log?", text: "All items logged today will be removed.", icon: "warning", showCancelButton: true, confirmButtonText: "Yes, clear", confirmButtonColor: "#dc2626" });
        if (!res.isConfirmed) return;
      } else if (!window.confirm("Clear all logged items for today?")) return;
      this.foodLog.clearToday();
    }
    async customEntry() {
      let values = null;
      if (window.Swal) {
        const res = await window.Swal.fire({
          title: "Custom entry",
          html: ["name:Food name:text", "calories:Calories (kcal):number", "protein:Protein (g):number", "carbs:Carbs (g):number", "fat:Fat (g):number"].map((f) => {
            const [id, label, type] = f.split(":");
            return `<input id="ce-${id}" class="swal2-input" type="${type}" min="0" placeholder="${label}">`;
          }).join(""),
          showCancelButton: true,
          confirmButtonText: "Add to log",
          preConfirm: () => {
            const g = (id) => document.getElementById(`ce-${id}`).value;
            if (!g("name").trim()) {
              window.Swal.showValidationMessage("Please enter a food name");
              return false;
            }
            return { name: g("name").trim(), calories: +g("calories") || 0, protein: +g("protein") || 0, carbs: +g("carbs") || 0, fat: +g("fat") || 0 };
          }
        });
        if (res.isConfirmed) values = res.value;
      } else {
        const name = window.prompt("Food name?");
        if (name) values = { name, calories: +window.prompt("Calories?", "0") || 0, protein: +window.prompt("Protein (g)?", "0") || 0, carbs: +window.prompt("Carbs (g)?", "0") || 0, fat: +window.prompt("Fat (g)?", "0") || 0 };
      }
      if (values) {
        this.foodLog.add({ type: "custom", ...values });
        Toast.show(`${values.name} added to your Food Log`);
      }
    }
    render() {
      const T = CONFIG.DAILY_TARGETS;
      const totals = this.foodLog.totalsFor();
      const items = this.foodLog.itemsFor();
      this.el.date.textContent = (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
      this.el.progress.innerHTML = [
        Components.progressCard("Calories", totals.calories, T.calories, "kcal", { bg: "bg-emerald-50", bar: "bg-emerald-500" }),
        Components.progressCard("Protein", totals.protein, T.protein, "g", { bg: "bg-blue-50", bar: "bg-blue-500" }),
        Components.progressCard("Carbs", totals.carbs, T.carbs, "g", { bg: "bg-amber-50", bar: "bg-amber-500" }),
        Components.progressCard("Fat", totals.fat, T.fat, "g", { bg: "bg-purple-50", bar: "bg-purple-500" })
      ].join("");
      this.el.warning.innerHTML = totals.calories > T.calories ? `<div class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"><i class="fa-solid fa-triangle-exclamation mr-2"></i>You went over your daily calorie limit by ${totals.calories - T.calories} kcal.</div>` : "";
      this.el.title.textContent = `Logged Items (${items.length})`;
      this.el.clear.style.display = items.length ? "" : "none";
      this.el.list.innerHTML = items.length ? [...items].reverse().map((i) => Components.loggedItem(i)).join("") : Components.foodLogEmpty();
      this.renderChart();
    }
    renderChart() {
      const week = this.foodLog.weekly();
      if (!window.Plotly) {
        this.el.chart.innerHTML = `<ul class="text-sm text-gray-600 p-4 w-full">${week.map((d) => `<li>${escapeHtml(d.label)}: ${d.calories} kcal</li>`).join("")}</ul>`;
        return;
      }
      this.el.chart.innerHTML = "";
      window.Plotly.newPlot(this.el.chart, [
        { x: week.map((d) => d.label), y: week.map((d) => d.calories), type: "bar", name: "Calories", marker: { color: week.map((d) => d.calories > CONFIG.DAILY_TARGETS.calories ? "#ef4444" : "#10b981") } }
      ], {
        margin: { t: 20, r: 20, b: 40, l: 50 },
        yaxis: { title: "kcal" },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        shapes: [{ type: "line", xref: "paper", x0: 0, x1: 1, y0: CONFIG.DAILY_TARGETS.calories, y1: CONFIG.DAILY_TARGETS.calories, line: { color: "#6366f1", dash: "dash", width: 2 } }]
      }, { displayModeBar: false, responsive: true });
    }
  };

  // src/js/main.js
  var PAGES = {
    home: { sections: ["search-filters-section", "meal-categories-section", "all-recipes-section"], title: "Meals & Recipes", subtitle: "Discover delicious and nutritious recipes tailored for you", nav: "home" },
    meal: { sections: ["meal-details"], title: "Recipe Details", subtitle: "Ingredients, steps, video and nutrition", nav: "home" },
    scanner: { sections: ["products-section"], title: "Product Scanner", subtitle: "Search packaged foods by name or barcode", nav: "scanner" },
    foodlog: { sections: ["foodlog-section"], title: "Food Log", subtitle: "Track your daily calories and macros", nav: "foodlog" }
  };
  var ALL_SECTIONS = [...new Set(Object.values(PAGES).flatMap((p) => p.sections))];
  var App = class {
    constructor() {
      this.state = new AppState();
      this.foodLog = new FoodLogStore();
      this.router = new Router((route) => this.onRoute(route));
      const meals = new MealService();
      this.mealsView = new MealsView({ state: this.state, meals, onOpenMeal: (id) => this.router.go("meal", id) });
      this.detailsView = new MealDetailsView({ state: this.state, meals, nutrition: new NutritionService(), foodLog: this.foodLog, onBack: () => this.router.go("home") });
      this.scannerView = new ScannerView({ state: this.state, products: new ProductService(), foodLog: this.foodLog });
      this.foodLogView = new FoodLogView({ foodLog: this.foodLog, onNavigate: (page) => this.router.go(page) });
      this.bindShell();
    }
    bindShell() {
      const sidebar = document.getElementById("sidebar");
      const overlay = document.getElementById("sidebar-overlay");
      const toggle = (open) => {
        sidebar.classList.toggle("open", open);
        overlay.classList.toggle("active", open);
      };
      document.getElementById("header-menu-btn").addEventListener("click", () => toggle(true));
      document.getElementById("sidebar-close-btn").addEventListener("click", () => toggle(false));
      overlay.addEventListener("click", () => toggle(false));
      document.querySelectorAll(".nav-link").forEach((link) => link.addEventListener("click", () => toggle(false)));
    }
    async start() {
      await Promise.allSettled([this.mealsView.init(), this.scannerView.init()]);
      this.router.resolve();
      this.hideLoader();
    }
    hideLoader() {
      const overlay = document.getElementById("app-loading-overlay");
      overlay.style.opacity = "0";
      overlay.style.pointerEvents = "none";
      setTimeout(() => {
        overlay.style.display = "none";
      }, 500);
    }
    onRoute(route) {
      const page = PAGES[route.page];
      this.state.page = route.page;
      ALL_SECTIONS.forEach((id) => {
        document.getElementById(id).style.display = page.sections.includes(id) ? "" : "none";
      });
      document.getElementById("page-title").textContent = page.title;
      document.getElementById("page-subtitle").textContent = page.subtitle;
      document.title = `${page.title} | NutriPlan`;
      this.markNav(page.nav);
      if (route.page === "meal") this.detailsView.show(route.id);
      if (route.page === "foodlog") this.foodLogView.render();
      if (route.page !== "meal") window.scrollTo({ top: 0 });
    }
    markNav(active) {
      document.querySelectorAll(".nav-link").forEach((link) => {
        const on = link.dataset.page === active;
        link.className = `nav-link flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${on ? "bg-emerald-50 text-emerald-700" : "text-gray-600 hover:bg-gray-50"}`;
        link.querySelector("span").className = on ? "font-semibold" : "font-medium";
      });
    }
  };
  new App().start();
})();
