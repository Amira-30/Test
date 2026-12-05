// Central place for every constant used by the app.
export const CONFIG = Object.freeze({
  API_BASE: 'https://nutriplan-api.vercel.app/api',
  // The nutrition endpoint needs a USDA key (header x-api-key).
  // DEMO_KEY is USDA's public demo key (rate-limited, ~30 requests/hour). For heavy use put your own
  // key here, or run localStorage.setItem('nutriplan.usdaKey','YOUR_KEY') in the browser console:
  // https://fdc.nal.usda.gov/api-key-signup.html
  USDA_API_KEY: localStorage.getItem('nutriplan.usdaKey') || 'DEMO_KEY',
  MEALS_LIMIT: 25,
  REQUEST_TIMEOUT_MS: 15000,
  RETRIES: 2,
  STORAGE_KEYS: Object.freeze({
    FOOD_LOG: 'nutriplan.foodlog.v1',
    API_CACHE: 'nutriplan.cache.v1',
  }),
  DAILY_TARGETS: Object.freeze({ calories: 2000, protein: 50, carbs: 250, fat: 65 }),
});

// Used only if the API categories request fails, so the section is never blank.
export const FALLBACK_CATEGORIES = [
  'Beef', 'Chicken', 'Dessert', 'Lamb', 'Miscellaneous', 'Pasta',
  'Pork', 'Seafood', 'Side', 'Starter', 'Vegan', 'Vegetarian',
].map((name) => ({ name }));

export const FALLBACK_AREAS = [
  'American', 'British', 'Chinese', 'Egyptian', 'French', 'Greek', 'Indian',
  'Italian', 'Japanese', 'Mexican', 'Moroccan', 'Spanish', 'Thai', 'Turkish',
].map((name) => ({ name }));

export const FALLBACK_PRODUCT_CATEGORIES = [
  { id: 'snacks', name: 'Snacks' }, { id: 'beverages', name: 'Beverages' },
  { id: 'breakfasts', name: 'Breakfast' }, { id: 'desserts', name: 'Desserts' },
  { id: 'dairies', name: 'Dairy' },
];

// Style per meal category (icon + colours) to match the design.
export const CATEGORY_STYLES = {
  Beef: { icon: 'fa-drumstick-bite', box: 'from-red-50 to-rose-50 border-red-200 hover:border-red-400', ico: 'from-red-400 to-rose-500' },
  Chicken: { icon: 'fa-drumstick-bite', box: 'from-amber-50 to-orange-50 border-amber-200 hover:border-amber-400', ico: 'from-amber-400 to-orange-500' },
  Dessert: { icon: 'fa-cake-candles', box: 'from-pink-50 to-rose-50 border-pink-200 hover:border-pink-400', ico: 'from-pink-400 to-rose-500' },
  Lamb: { icon: 'fa-drumstick-bite', box: 'from-orange-50 to-amber-50 border-orange-200 hover:border-orange-400', ico: 'from-orange-400 to-amber-500' },
  Miscellaneous: { icon: 'fa-bowl-food', box: 'from-gray-50 to-slate-50 border-gray-200 hover:border-gray-400', ico: 'from-gray-500 to-slate-400' },
  Pasta: { icon: 'fa-bowl-food', box: 'from-yellow-50 to-amber-50 border-yellow-200 hover:border-yellow-400', ico: 'from-yellow-400 to-amber-500' },
  Pork: { icon: 'fa-bacon', box: 'from-rose-50 to-red-50 border-rose-200 hover:border-rose-400', ico: 'from-rose-400 to-red-500' },
  Seafood: { icon: 'fa-fish', box: 'from-sky-50 to-blue-50 border-sky-200 hover:border-sky-400', ico: 'from-sky-400 to-blue-500' },
  Side: { icon: 'fa-bowl-food', box: 'from-emerald-50 to-green-50 border-emerald-200 hover:border-emerald-400', ico: 'from-emerald-400 to-green-500' },
  Starter: { icon: 'fa-utensils', box: 'from-teal-50 to-cyan-50 border-teal-200 hover:border-teal-400', ico: 'from-teal-400 to-cyan-500' },
  Vegan: { icon: 'fa-leaf', box: 'from-green-50 to-emerald-50 border-green-200 hover:border-green-400', ico: 'from-green-400 to-emerald-500' },
  Vegetarian: { icon: 'fa-seedling', box: 'from-lime-50 to-green-50 border-lime-200 hover:border-lime-400', ico: 'from-lime-400 to-green-500' },
  Breakfast: { icon: 'fa-bread-slice', box: 'from-amber-50 to-yellow-50 border-amber-200 hover:border-amber-400', ico: 'from-amber-400 to-yellow-500' },
  Goat: { icon: 'fa-drumstick-bite', box: 'from-stone-50 to-gray-50 border-stone-200 hover:border-stone-400', ico: 'from-stone-400 to-gray-500' },
};
export const DEFAULT_CATEGORY_STYLE = CATEGORY_STYLES.Miscellaneous;
