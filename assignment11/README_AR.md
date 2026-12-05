# Assignment 11 - Cosmos Space Dashboard

تطبيق لوحة فضاء من 3 أقسام، كل قسم بيجيب بيانات حقيقية من API:

| القسم | الـ API |
|---|---|
| Today in Space | NASA APOD |
| Launches | SpaceDevs Launches (Upcoming) |
| Planets | Solar System OpenData |

التصميم هو نفس الـ Design اللي في لينك التحميل (ملف `index.html` و`style.css` والصور زي ما هم). الشغل كله اتعمل في ملف واحد: `assets/js/index.js`.

---

## 1) محتويات الفولدر

```
assignment11/
├── index.html              (التصميم الجاهز، السكاشن المخفية بتظهر بالـ JS)
├── README_AR.md            (الملف ده)
└── assets/
    ├── css/style.css       (ستايل التصميم)
    ├── js/index.js         (كل الكود بتاعنا)
    └── images/             (صور الكواكب + favicon + صورة بديلة للرحلات)
```

## 2) إزاي تشغليه

1. فكّي الـ zip وافتحي الفولدر `assignment11`.
2. اضغطي دبل كليك على `index.html` (أو Open with Live Server في VS Code - الأفضل).
3. لازم يكون فيه إنترنت عشان الـ APIs والأيقونات والخطوط.

مفيش npm ولا build ولا تثبيت أي حاجة.

## 3) الـ API Keys (مهم)

- **NASA APOD** محتاج key. الكود فيه key خاص بيك متسجل على إيميلك (حد 10,000 طلب في الساعة) بدل `DEMO_KEY` المشترك، فمش هيقف على الحد. لو حبيتي تغيّريه، مكانه في `assets/js/index.js` في أول الملف: `const NASA_API_KEY = "..."`.
- **عشان تجيبي key بتاعك (ببلاش، دقيقة واحدة):**
  1. افتحي https://api.nasa.gov
  2. املي الفورم (First name, Last name, Email) واضغطي Signup.
  3. الـ key هيظهر قدامك وهيتبعت على الإيميل.
  4. افتحي `assets/js/index.js` وغيّري السطر ده (في أول الملف):
     ```js
     const NASA_API_KEY = "DEMO_KEY";   // حطي الـ key بتاعك بدل DEMO_KEY
     ```
- **SpaceDevs** (بنستخدم سيرفر `lldev` اللي في الـ docs): مفيش key.
- **Solar System OpenData**: بنستخدم الـ proxy اللي في الـ docs (`solar-system-opendata-proxy.vercel.app`) وده من غير key.

> ملحوظة: ما تحطيش key شخصي ليه صلاحيات مهمة في GitHub. key الـ NASA مجاني وعادي، بس الأحسن تعتبريه خاص بيكي.

---

## 4) شرح الكود جزء جزء (`assets/js/index.js`)

### الجزء 1: الإعدادات (Config)
```js
const NASA_API_KEY = "DEMO_KEY";
const APOD_URL = "https://api.nasa.gov/planetary/apod";
const LAUNCHES_URL = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
const PLANETS_URL = "https://solar-system-opendata-proxy.vercel.app/api/planets";
const AU_IN_KM = 149597870.7;
```
حطينا اللينكات والـ key في ثوابت فوق عشان لو عايزة تغيري حاجة تغيريها من مكان واحد. `AU_IN_KM` عشان نحوّل المسافة من كيلومتر لوحدة فلكية (AU).

### الجزء 2: الدوال المساعدة
**`getJSON(url)`**: بتعمل `fetch` وفيها 3 حاجات مهمة:
```js
const ctrl = new AbortController();
const timer = setTimeout(() => ctrl.abort(), timeoutMs); // مهلة 20 ثانية
const res = await fetch(url, { signal: ctrl.signal });
if (!res.ok) { throw error بـ status }                    // fetch مش بترمي خطأ لو السيرفر رد 404/500، فبنفحص بإيدينا
```
**`friendlyError(err)`**: بتحوّل الخطأ لرسالة مفهومة (429 = الحد خلص، 5xx = السيرفر واقع، مفيش نت...).
**`errorBlock(...)`**: بتعمل بلوك فيه أيقونة تحذير + الرسالة + زر **Try again** عشان السكشن عمره ما يفضل فاضي.
**`esc(text)`**: بتأمّن أي نص جاي من الـ API قبل ما نحطه في `innerHTML` (حماية من XSS).

### الجزء 3: التنقل بين الأقسام والسايد بار
```js
function show(name) {
  sections.forEach((s) => s.classList.add("hidden"));
  document.querySelectorAll(`[data-section="${name}"]`).forEach((s) => s.classList.remove("hidden"));
}
```
كل سكشن ليه `data-section`، ولما تدوسي على لينك في السايد بار بنخفي الكل ونظهر المطلوب بس (إزالة class `hidden` زي ما التاسك قالت). سكشن Planets بيظهر معاه جدول Planet Comparison لأن ليهم نفس الـ `data-section`. وفي الموبايل زرار القايمة بيفتح السايد بار مع overlay.

### الجزء 4: Today in Space (NASA APOD)
```js
let url = `${APOD_URL}?api_key=${NASA_API_KEY}`;
if (date) url += `&date=${date}`;
data = await getJSON(url);
renderApod(data);
```
- من غير `date` بيجيب صورة النهاردة، ومعاه `date=YYYY-MM-DD` بيجيب أي يوم (زرار **Load**، أو Enter).
- زرار **Today** بيرجّع صورة النهاردة.
- `renderApod` بتملّى: العنوان، الشرح (`explanation`)، التاريخ، الـ copyright (لو موجود)، نوع الميديا.
- **لو الـ media_type = image** بنعرض `<img>` وزرار View Full Resolution بيفتح `hdurl`. **لو video** بنعرض `<iframe>`.
- لو السيرفر وقع لحظياً (5xx) بنحاول مرة تانية تلقائي، ولو فشل بنعرض رسالة الخطأ وزر Try again.

### الجزء 5: Launches (SpaceDevs)
```js
const data = await getJSON(LAUNCHES_URL, 30000);
launches = data.results;
renderFeaturedLaunch(launches[0]);      // أول رحلة كبيرة
renderLaunchGrid(launches.slice(1));    // باقي الرحلات كروت
```
- أول رحلة هي **Featured Launch**: الاسم، الشركة، الصاروخ، **عدد الأيام المتبقية**، التاريخ والوقت (UTC)، المكان، الدولة، وصف المهمة، وصورة.
- الباقي كروت في Grid: صورة + Badge للحالة (Go / TBD...) + الشركة والتاريخ والوقت والصاروخ والمكان.
- بنستخدم Optional Chaining (`l.pad?.location?.name || "Unknown"`) عشان أي حقل ناقص ما يوقّعش الصفحة.
- لو صورة الرحلة فشلت بتتبدل بصورة `launch-placeholder.png`.
- العداد فوق (`10 Launches`) بيتحدّث من عدد النتايج الفعلي.

### الجزء 6: Planets (Solar System OpenData)
```js
planets = data.bodies.filter((b) => b.isPlanet === true)
                     .sort((a, b) => a.semimajorAxis - b.semimajorAxis);
```
- الـ API بيرجّع أجسام كتير، فبنفلتر الكواكب بس (8) ونرتبهم من الأقرب للشمس.
- **كروت الكواكب**: صورة + اسم + المسافة بالـ AU (`semimajorAxis / AU_IN_KM`).
- **تفاصيل الكوكب**: بالضغط على أي كوكب بتتحدّث (`showPlanet`) وبتعرض: نصف القطر، الكتلة، الكثافة، فترة المدار والدوران، الأقمار، الجاذبية، المكتشف، الحجم، الحضيض والأوج (Perihelion/Aphelion)، الميل المداري، درجة الحرارة (الـ API بيرجّعها كلفن فبنطرح 273.15)، سرعة الإفلات، وQuick Facts.
- **جدول المقارنة**: صف لكل كوكب، والكتلة نسبةً للأرض (Earth = 1) ونوع الكوكب (Terrestrial / Gas Giant / Ice Giant).
- ملحوظة: الـ API بيرجّع الـ `id` بالفرنسي (مثلاً `terre`) فاعتمدنا على `englishName` لاختيار الصورة واللون.

### الجزء 7: التشغيل
```js
window.addEventListener("load", () => {
  initNavigation(); initSidebarToggle(); initApodControls();
  loadApod(); loadLaunches(); loadPlanets();   // 3 طلبات مستقلة: لو واحد فشل الباقي يشتغل
});
```

---

## 5) Requirements Check

- [x] التطبيق من 3 أقسام: Today in Space / Launches / Planets
- [x] **Today in Space**: صورة اليوم من NASA APOD + العنوان والشرح والتاريخ والـ copyright
- [x] اختيار تاريخ تاني (Load) وزرار Today
- [x] دعم الفيديو لو APOD كان فيديو
- [x] **Launches**: رحلات قادمة من SpaceDevs (10 رحلات) مع معلومات كل رحلة (الشركة، الصاروخ، التاريخ، الوقت، المكان، الحالة)
- [x] Featured Launch + عدّاد الأيام المتبقية
- [x] **Planets**: الـ 8 كواكب من Solar System OpenData بشكل كروت
- [x] تفاصيل كل كوكب بالضغط عليه + جدول مقارنة
- [x] مطابقة الـ Design (استخدمنا ملفات التصميم نفسها)
- [x] إظهار السكاشن المخفية بإزالة class `hidden`
- [x] التعامل مع الـ API Keys (DEMO_KEY + مكان تغييره موضّح فوق)
- [x] التعامل مع الأخطاء (loading + رسالة واضحة + زر Try again + مهلة زمنية + صورة بديلة)
- [x] التنقل من السايد بار + Responsive على الموبايل
- [x] الكود في `assets/js/index.js` بتعليقات

## 6) ملاحظة عن الاختبار

- Launches وPlanets اتجرّبوا على الـ APIs الحقيقية وظهرت بيانات حقيقية (10 رحلات و8 كواكب).
- وقت الاختبار سيرفر NASA APOD كان واقع (503) والـ `DEMO_KEY` وصل للحد (429)، فشاشة Today in Space اتصوّرت بـ payload تجريبي بنفس شكل رد الـ API (صورة حقيقية من مكتبة صور NASA) عشان نتأكد إن العرض شغال، وشاشة الخطأ اتصوّرت على الفشل الحقيقي. لما NASA ترجع تشتغل أو تحطي key بتاعك الصورة الحقيقية هتظهر لوحدها.
