# NutriPlan – امتحان JavaScript (Route Academy)

تطبيق ويب لتتبع الأكل والتغذية. مكتوب بـ **JavaScript بالـ OOP (Classes)** و ES Modules، والتصميم نفس تصميم Route (HTML + CSS الجاهزين من فولدر الـ Design)، والمنطق كله من تنفيذي.

---

## 1) الملفات والفولدرات

```
nutriplan/
├── index.html                 # الصفحة الوحيدة (الـ HTML الجاهز من التصميم)
├── README_AR.md               # الشرح ده
├── screenshots/               # صور شاشة للتطبيق وهو شغال
└── src/
    ├── css/
    │   ├── style.css          # الـ CSS الجاهز بتاع التصميم
    │   └── index.css          # إضافات صغيرة (list view وغيره)
    ├── images/favicon.png
    └── js/
        ├── main.js            # نقطة البداية: class App بتربط كل حاجة
        ├── config.js          # الثوابت (الـ API، الأهداف اليومية، الألوان)
        ├── router.js          # class Router: تغيير الـ URL مع كل tab (Bonus)
        ├── api/
        │   ├── apiClient.js   # class ApiClient: fetch + timeout + retry + cache
        │   ├── mealdb.js      # class MealService: الوجبات
        │   ├── products.js    # class ProductService: المنتجات
        │   └── nutrition.js   # class NutritionService: القيم الغذائية
        ├── state/
        │   ├── appState.js    # class AppState: حالة التطبيق الحالية
        │   └── foodLogStore.js# class FoodLogStore: الـ Food Log في LocalStorage
        ├── ui/
        │   ├── components.js  # class Components: قوالب الـ HTML
        │   ├── toast.js       # class Toast: رسائل (SweetAlert2)
        │   ├── mealsView.js   # class MealsView: الصفحة الرئيسية + الفلاتر
        │   ├── mealDetailsView.js # class MealDetailsView: صفحة تفاصيل الوجبة
        │   ├── scannerView.js # class ScannerView: Product Scanner
        │   └── foodLogView.js # class FoodLogView: صفحة Food Log
        └── utils/helpers.js   # دوال مساعدة (escapeHtml, debounce, ...)
```

---

## 2) إزاي تشغّل المشروع

المشروع بيفتح **بالدبل كليك** على `index.html` وبيشتغل عادي، مفيش حاجة تعمليها. الكود الأصلي متقسم modules في `src/js/`، وعشان المتصفح بيمنع الـ modules على `file://` عملت ملف واحد مجمّع اسمه `src/js/bundle.js` هو اللي الصفحة بتحمّله.

لو حبيتي تشغّليه بالـ modules الأصلية (زي ما المدرّب متوقع): كليك يمين على `index.html` ← *Open with Live Server* في VS Code، أو `python -m http.server 8000` جوه الفولدر، وبعدها غيّري سطر الـ script في آخر `index.html` لـ `<script type="module" src="./src/js/main.js"></script>`.

لازم يكون فيه إنترنت (الـ API والخطوط وSweetAlert وPlotly وأيقونات FontAwesome بتيجي من CDN).

**مفتاح الـ Nutrition (مهم):** الـ endpoint بتاع حساب القيم الغذائية (`POST /nutrition/analyze`) بيطلب `x-api-key` وهو مفتاح USDA. المشروع بيستخدم `DEMO_KEY` (مفتاح تجريبي عام من USDA، محدود بحوالي 30 طلب في الساعة). لو خلص الحد، التطبيق **مش بيبوظ**: بيعرض قيم تقديرية حسب نوع الوجبة مع تنبيه "Estimated values". عشان تاخد قيم حقيقية دايمًا اعمل مفتاح مجاني من https://fdc.nal.usda.gov/api-key-signup.html (دقيقة واحدة) وحطه في `src/js/config.js` في `USDA_API_KEY`، أو من الـ Console: `localStorage.setItem('nutriplan.usdaKey','مفتاحك')`.

---

## 3) شرح الكود جزء جزء

### الجزء 1: `config.js` (الإعدادات)
كل الثوابت في مكان واحد: عنوان الـ API، عدد الوجبات (25)، الأهداف اليومية، ومفاتيح الـ LocalStorage.

```js
export const CONFIG = Object.freeze({
  API_BASE: 'https://nutriplan-api.vercel.app/api',
  MEALS_LIMIT: 25,
  DAILY_TARGETS: Object.freeze({ calories: 2000, protein: 50, carbs: 250, fat: 65 }),
});
```
فيه كمان بيانات احتياطية (`FALLBACK_CATEGORIES`, `FALLBACK_AREAS`) عشان لو الـ API وقع القسم ميبقاش فاضي.

### الجزء 2: `api/apiClient.js` (class ApiClient)
الـ class الأساسي لكل الطلبات. بيعمل:
- **Timeout** بـ `AbortController` (15 ثانية).
- **Retry** مرتين لو الخطأ 5xx أو الشبكة.
- **Cache** في LocalStorage: لو كل المحاولات فشلت بيرجّع آخر نسخة ناجحة محفوظة.
- لو الخطأ 4xx (زي 404) مبيعيدش المحاولة.

```js
async request(path, { method = 'GET', headers = {}, body, cacheKey = null, retries = CONFIG.RETRIES } = {}) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);
    const res = await fetch(url, { method, headers, body, signal: controller.signal });
    ...
  }
}
```

### الجزء 3: `api/mealdb.js` (class MealService) – الـ endpoints بتاعة الوجبات
| الدالة | الـ Endpoint |
|---|---|
| `getHomeMeals()` | `GET /meals/search?q=&limit=25` (أول 25 وجبة) |
| `search(q)` | `GET /meals/search?q=...` |
| `byCategory(c)` | `GET /meals/filter?category=...` |
| `byArea(a)` | `GET /meals/filter?area=...` |
| `getById(id)` | `GET /meals/{id}` |
| `getCategories()` / `getAreas()` | `GET /meals/categories` / `GET /meals/areas` |

**نقطة مهمة اكتشفتها وأنا بجرب الـ API:** لما تبعت `category` و `area` مع بعض، الـ API بيتجاهل الـ area. عشان كده الفلترة المزدوجة بتتعمل عندنا: بنجيب قايمة الـ category وقايمة الـ area ونأخذ الوجبات اللي موجودة في **الاتنين** (تقاطع بالـ id):

```js
async byCategoryAndArea(category, area) {
  const [cat, ar] = await Promise.all([this.byCategory(category), this.byArea(area)]);
  const areaIds = new Set(ar.map((m) => String(m.id)));
  return cat.filter((m) => areaIds.has(String(m.id)));
}
```
وكمان `GET /meals/filter` من غير أي باراميتر بيرجّع خطأ 500، فالصفحة الرئيسية بتستخدم `/meals/search?q=` اللي بترجّع 25 وجبة كاملة التفاصيل.

### الجزء 4: `api/products.js` (class ProductService)
- `search(q)` ← `GET /products/search?q=`
- `byBarcode(code)` ← `GET /products/barcode/{code}` (لو 404 بيرجّع `null` فنعرض "No products found")
- `getCategories()` ← `GET /products/categories`
- `byCategory(cat)` ← `GET /products/category/{id}`. الـ endpoint ده أحيانًا بيرجّع 502 من OpenFoodFacts، فلو فشل بنبحث بـ اسم الكاتيجوري بدل ما نعرض صفحة فاضية.

### الجزء 5: `api/nutrition.js` (class NutritionService)
بيبعت مكونات الوجبة (`"3/4 cup soy sauce"`) لـ `POST /nutrition/analyze` مع الـ header `x-api-key`، وبياخد `perServing` (سعرات، بروتين، كارب، دهون، ألياف، سكر...). لو فشل بيرجع `estimate()` (قيم تقديرية) عشان زرار Log This Meal يفضل شغال.

```js
const res = await this.client.request('/nutrition/analyze', {
  method: 'POST',
  headers: { 'x-api-key': CONFIG.USDA_API_KEY },
  body: { recipeName: meal.name, ingredients },
});
```

### الجزء 6: `state/appState.js` (class AppState)
بيحتفظ بالحاجات اللي المستخدم واقف عليها: الصفحة الحالية، الـ category والـ area المختارين، كلمة البحث، الوجبات المعروضة، المنتجات، فلتر الـ Nutri-Score.

### الجزء 7: `state/foodLogStore.js` (class FoodLogStore) – الـ Food Log في LocalStorage
مفيش API للـ Food Log، كله في `localStorage` تحت المفتاح `nutriplan.foodlog.v1`. كل عنصر بيتخزن كده:

```js
{ uid, type: 'meal' | 'product' | 'custom', refId, name, image,
  servings, calories, protein, carbs, fat, date: '2026-12-06', loggedAt }
```
الدوال: `add()` و `remove()` و `changeServings()` و `clearToday()` و `totalsFor(date)` (بتجمع بروتين/كارب/دهون/سعرات اليوم) و `weekly()` (آخر 7 أيام للرسم البياني). كل مرة تتغير البيانات بنحفظ ونبلّغ الـ View يتحدث:

```js
static totalsOf(items) {
  return items.reduce((t, i) => ({
    calories: t.calories + i.calories * i.servings,
    protein:  t.protein  + i.protein  * i.servings,
    carbs:    t.carbs    + i.carbs    * i.servings,
    fat:      t.fat      + i.fat      * i.servings,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}
```

### الجزء 8: `router.js` (class Router) – Bonus: الـ URL بيتغير مع كل tab
بنستخدم الـ hash، فاللينك يتشاير ويشتغل بعد الـ Refresh:

| الصفحة | الـ URL |
|---|---|
| الوجبات | `#home` |
| تفاصيل وجبة | `#meal/52772` |
| Product Scanner | `#scanner` |
| Food Log | `#foodlog` |

```js
window.addEventListener('hashchange', () => this.resolve());
```
الـ `App` بيسمع للـ Router وبيظهر الـ sections المناسبة ويخفي الباقي (`style.display`)، وبيلوّن الـ nav الحالي.

### الجزء 9: `ui/components.js` (class Components)
كل قوالب الـ HTML (كروت الوجبات، الكاتيجوري، تفاصيل الوجبة، كروت المنتجات، عناصر الـ Food Log، حالات Loading / Empty / Error). الدوال `static` بترجّع نص HTML بس. كل نص جاي من الـ API بيعدّي على `escapeHtml()` عشان نمنع حقن HTML.

### الجزء 10: `ui/mealsView.js` (class MealsView) – الصفحة الرئيسية + الفلترة
- بيحمّل الـ categories والـ areas والـ 25 وجبة.
- الضغط على كارت **category** (مثلاً Pasta) أو **area chip** (مثلاً Egyptian) بيفلتر، والضغط تاني على نفس الـ category بيلغي الفلتر.
- البحث بالاسم بـ `debounce` (400ms).
- `requestId` بيتجاهل ردود الطلبات القديمة البطيئة.
- زرار Grid / List view.
- لو الـ API فشل بيظهر Error فيه زرار **Try again**.

```js
async fetchMeals() {
  const { category, area, searchTerm } = this.state;
  if (searchTerm.trim()) { /* search ثم فلترة محلية */ }
  if (category && area) return this.meals.byCategoryAndArea(category, area);
  if (category) return this.meals.byCategory(category);
  if (area) return this.meals.byArea(area);
  return this.meals.getHomeMeals();
}
```

### الجزء 11: `ui/mealDetailsView.js` – صفحة تفاصيل الوجبة
بتعرض: الصورة، الـ tags، **المكونات** (مع checkbox لكل مكون)، **خطوات التحضير** مرقمة، **فيديو التحضير** (YouTube embed)، و**القيمة الغذائية** (سعرات، بروتين، كارب، دهون، ألياف، سكر + تفاصيل). القيم الغذائية بتيجي من طلب منفصل فبنعرض Loading لحد ما توصل. زرار **Log This Meal** بيضيف حصة واحدة للـ Food Log:

```js
this.foodLog.add({ type: 'meal', refId: meal.id, name: meal.name, image: meal.thumbnail,
  calories: p.calories, protein: p.protein, carbs: p.carbs, fat: p.fat, servings: 1 });
Toast.show(`${meal.name} added to your Food Log`);
```

### الجزء 12: `ui/scannerView.js` – Product Scanner
- بحث بالاسم (Pepsi, Nutella...) أو بالـ barcode (أرقام بس، مع تحقق).
- كارت المنتج: صورة، Nutri-Score، NOVA، سعرات لكل 100g، بروتين/كارب/دهون/سكر.
- فلتر Nutri-Score (A..E) على النتائج.
- أزرار الكاتيجوري.
- زرار **Add to Food Log (100g)** بيضيف المنتج للـ Food Log كـ `type: 'product'`.

### الجزء 13: `ui/foodLogView.js` – صفحة Food Log
- 4 progress bars: Calories / Protein / Carbs / Fat مقابل الأهداف اليومية (2000 kcal, 50g, 250g, 65g) وبيبيّن الباقي.
- لو السعرات عدّت الحد: الشريط بيبقى **أحمر** وتظهر رسالة تحذير.
- قايمة اللي اتاكل النهارده (وجبات ومنتجات) مع زراير + / − للحصص وحذف عنصر و Clear All.
- Weekly Overview: رسم بياني بـ **Plotly** لسعرات آخر 7 أيام مع خط الهدف.
- Quick Actions: Log a Meal (يروح للوجبات)، Scan Product (يروح للـ Scanner)، Custom Entry (فورم لإضافة أي أكل يدويًا).
- كل حاجة بتتحفظ في LocalStorage فتفضل موجودة بعد الـ Refresh.

### الجزء 14: `main.js` (class App)
بيربط كله: بيعمل الـ services والـ views والـ Router، بيحمّل البيانات الأولى بـ `Promise.allSettled` (لو جزء فشل الباقي يكمل)، بيخفي شاشة الـ Loading، وبيتحكم في القايمة الجانبية للموبايل.

---

## 4) التعامل مع الأخطاء (مفيش قسم فاضي)
- كل طلب فيه timeout + retry، وآخر نسخة ناجحة محفوظة كـ cache.
- الـ categories والـ areas ليهم قايمة احتياطية جوه الكود.
- فشل تحميل الوجبات/المنتجات ← رسالة خطأ + زرار Try again.
- مفيش نتايج ← رسالة "No recipes found" / "No products found".
- فشل الـ Nutrition ← قيم تقديرية متعلّمة بوضوح.
- لو Plotly أو SweetAlert اتحجبوا ← بدائل بسيطة (قايمة نصية / prompt).

## 5) الـ Endpoints اللي استخدمتها (واتجرّبت فعلًا)
`/meals/search` ✅ `/meals/filter` ✅ `/meals/{id}` ✅ `/meals/categories` ✅ `/meals/areas` ✅ `/nutrition/analyze` ✅ (بمفتاح USDA) `/products/search` ✅ `/products/barcode/{code}` ✅ `/products/categories` ✅ `/products/category/{id}` ⚠️ (بيرجع 502 أحيانًا من OpenFoodFacts، وعندي fallback)

---

## 6) Requirements Check (مقابل البريف)

- [x] الـ Website متقسم لأجزاء: Home / Meal Details / Food Log / Product Scanner
- [x] **Home**: عرض **25 وجبة**
- [x] فلترة الوجبات حسب **Category** (مثلاً Pasta فقط)
- [x] فلترة الوجبات حسب **Area** (مثلاً Egyptian فقط)
- [x] الفلترة بالاتنين مع بعض (Category + Area) وبحث بالاسم
- [x] **Meal Details**: تظهر بالضغط على أي وجبة
- [x] المكونات
- [x] خطوات التحضير
- [x] فيديو تحضير الوجبة
- [x] القيمة الغذائية (بروتين، كربوهيدرات، دهون، سعرات، ألياف، سكر وغيره)
- [x] زرار **Log This Meal** فوق الصفحة
- [x] **Food Log**: يجمع Protein / Carbs / Fat / Calories ويقارنهم بالأهداف اليومية
- [x] تنبيه لو السعرات عدّت الحد اليومي
- [x] الـ Food Log كله في **LocalStorage** (من غير endpoints) ويفضل بعد الـ Refresh
- [x] **Product Scanner**: بحث باسم المنتج
- [x] بحث بالـ **barcode**
- [x] المنتج يظهر ويتضاف للـ Food Log
- [x] استخدام الـ endpoints الموثّقة (Swagger / Postman) بعد التأكد إنها بترجع داتا
- [x] التصميم مطابق للـ Design
- [x] Bonus: الـ URL بيتغير مع كل tab (`#home`, `#scanner`, `#foodlog`, `#meal/ID`)
- [x] Bonus: الكود مكتوب بالـ **OOP** (Classes)
- [x] معالجة الأخطاء وحالات Loading / Empty
- [x] اتجرّب كامل في متصفح حقيقي (فلترة ← تفاصيل وجبة ← Log ← Food Log ← Scanner ← Add ← Refresh)

> ملحوظة: مش مرفوع على GitHub زي ما طلبتي. لو عايزة ترفعيه كمان قوليلي.
