# Assignment 5: لوحة تحكم "مدبّر" المالية (HTML + CSS Grid)

داشبورد عربية (RTL) بتتابع فيها المرتب والمصروفات، متعملة بـ **HTML و CSS فقط** وبتستخدم **CSS Grid** في التخطيط الأساسي، مع البونص: **كارت الدفع ثلاثي الأبعاد** و **الوضع الليلي/النهاري**.

## إزاي تشغلي المشروع
1. افتحي فولدر `assignment5`.
2. دوسي دبل كليك على `index.html` وهيفتح في المتصفح. مفيش تثبيت ولا إنترنت مطلوب (الخطوط والأيقونات والصور كلها محلية).
3. لو عايزة تجربي الموبايل: افتحي DevTools (F12) ثم Ctrl+Shift+M.
4. للرفع على GitHub: حطي الفولدر كله كما هو (index.html + css + js + images + fonts).

## هيكل الملفات
```
assignment5/
├── index.html          ← كل الصفحة
├── css/
│   ├── style.css       ← كل التصميم (Grid + Flexbox + الثيمات)
│   └── fontawesome.min.css  ← الأيقونات (نسخة محلية)
├── js/theme.js         ← سكريبت صغير للوضع الليلي (بونص)
├── images/             ← avatar-1/2/3.jpg + favicon.png (من لينك الصور)
├── fonts/              ← IBM Plex Sans Arabic + خطوط الأيقونات
└── screenshots/        ← صور للنتيجة
```

---

## شرح الكود جزء بجزء

### 0) بداية الصفحة (اتجاه عربي)
```html
<html lang="ar" dir="rtl">
```
- `lang="ar"` بيعرّف اللغة، و`dir="rtl"` بيقلب اتجاه الصفحة كلها لليمين. عشان كده أول عمود في الـ Grid بيبقى على اليمين (الشريط الجانبي).
- الخط **IBM Plex Sans Arabic** متحمل محلي بـ `@font-face` (نفس خط التصميم الأصلي).

### 1) التخطيط العام: Overall Layout (CSS Grid)
```css
.layout {
  display: grid;
  grid-template-columns: 16rem 1fr;   /* عمود للسايدبار + عمود للمحتوى */
  min-height: 100vh;
}
```
- عمودين: السايدبار (ثابت العرض) والمحتوى (باقي المساحة `1fr`).
- في الـ RTL العمود الأول بيظهر يمين، فالسايدبار على اليمين زي التصميم.

### 2) الشريط الجانبي: Sidebar
```css
.sidebar { position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; }
.nav-link.active { background: var(--nav-active-bg); font-weight: 600; }
```
- فيه: اللوجو + اسم "مدبّر"، قائمة التنقل (الرئيسية، المعاملات، الميزانيات، المدخرات، الفواتير)، وقسم "إجراءات سريعة" (إرسال، إضافة، دفع فاتورة، استثمار).
- `sticky` عشان يفضل ظاهر وانتي بتسكرولي.
- على التابلت (أقل من 1280px) بيتحول لأيقونات فقط، وعلى الموبايل بيبقى شريط أفقي فوق.

### 3) الهيدر: Header / Top Bar
```html
<header class="header">
  <div class="brand">...لوجو + مدبّر + حالة "متصل"...</div>
  <div class="header-actions">زر الثيم + بحث + إشعارات (2) + البروفايل</div>
</header>
```
```css
.header { display: flex; justify-content: space-between; align-items: center; }
```
- Flexbox بيوزع اللوجو على اليمين والأدوات على الشمال.
- نقطة "متصل" الخضرا بتنبض بـ `@keyframes pulse`.
- الإشعارات عليها دايرة حمرا فيها الرقم 2 (`position: absolute`).

### 4) كروت الملخص: Summary Cards
```css
.summary-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
```
- ثلاث كروت: **الرصيد الحالي 8,450** و**الدخل 15,000** و**المصروفات 10,000** مع نسب التغير (+2.5% و+8.2% و-1.2%) بأسهم خضرا/حمرا.
- النسب متغلفة بـ `dir="ltr"` عشان العلامة (+ و-) تظهر في مكانها الصح داخل النص العربي.
- على الموبايل بتبقى عمود واحد.

### 5) شبكة الأقسام الرئيسية: `.widgets` (قلب الـ Grid)
```css
.widgets {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(3, 1fr);
  grid-template-areas:
    "notif   trans   trans"
    "bills   budget  chart"
    "pay     acct    .";
}
.transactions { grid-area: trans; }
```
- استخدمت `grid-template-areas` عشان كل قسم ليه اسم ومكانه واضح.
- المعاملات واخدة عمودين (`trans trans`).
- على التابلت: عمودين. وعلى الموبايل: عمود واحد، بتغيير الـ areas فقط في `@media` من غير ما نغير الـ HTML.

### 6) الأنشطة الحديثة: Recent Activities
- كارتين ملونين (أزرق وأخضر) بحد جانبي سميك (`border-right: 4px solid`)، فيهم أيقونة وعنوان ووصف والوقت، وتحتهم رابط "عرض جميع الأنشطة (23)".

### 7) المعاملات الأخيرة: Transactions
```html
<td data-label="المبلغ" class="amount positive">+350 جنية</td>
```
- جدول من 9 معاملات: (المعاملة، الفئة، التاريخ، الحالة، المبلغ). الفئة والحالة على شكل بادج ملون، والدخل بالأخضر.
- بيتحط جوه `.table-wrap { overflow-x: auto }` فمش بيكسر الصفحة.
- على الموبايل الجدول بيتحول لكروت: `thead` بيختفي وكل `td` بيعرض اسمه من `data-label` بـ `td::before { content: attr(data-label) }`.

### 8) متابعة الفواتير الشهرية: Monthly Bills
```css
.bills-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: .75rem; }
```
- إجمالي **1920 جنية** وتحته 4 فواتير (إنترنت 450، كهرباء 400، هاتف 290، Netflix 780) في Grid 2×2.
- لون موعد الاستحقاق بيتغير: أحمر (قريب) ثم برتقالي ثم أخضر.

### 9) نظرة عامة على الميزانية: Budget Overview
```html
<div class="progress"><div class="bar orange" style="width: 50%"></div></div>
```
- كارت الإجمالي (10000، المتبقي 1750، المستخدم 8250 = 82.5%) وتحته 4 فئات (ترفيه، فواتير، العناية الشخصية، مستلزمات المنزل).
- كل فئة ليها progress bar عرضه بالنسبة المستخدمة، ولونها بيدل على الحالة.

### 10) الدخل مقابل المصروفات: Chart
```css
.bars { display: grid; grid-template-columns: repeat(4, 1fr); align-items: end; }
```
- رسم أعمدة بـ CSS بس (من غير مكتبات): كل أسبوع عمودين (أخضر للدخل وأحمر للمصروفات)، والارتفاع بيتحدد بـ `style="height: 95px"`.
- فيه Legend بتوضح الألوان وعند الوقوف على العمود تظهر القيمة (`title`).

### 11) وسائل الدفع + البونص: الكارت ثلاثي الأبعاد (3D Flip)
```css
.flip-card  { perspective: 1000px; }
.flip-inner { transform-style: preserve-3d; transition: transform .8s; }
.flip-card:hover .flip-inner { transform: rotateY(180deg); }
.face       { position: absolute; inset: 0; backface-visibility: hidden; }
.face.back  { transform: rotateY(180deg); }
```
- `perspective` بتدي عمق 3D، و`preserve-3d` بيخلي الوجهين في فراغ ثلاثي الأبعاد، و`backface-visibility: hidden` بيخفي ظهر الوجه أثناء الدوران، والوجه الخلفي متلف مسبقاً 180 درجة.
- **3 بطاقات:** Visa و Mastercard و PayPal.
- **الوش:** شريحة (chip) ورقم البطاقة واسم الحامل وتاريخ الانتهاء.
- **الضهر:** الشريط المغناطيسي وخانة التوقيع وهولوجرام ورمز **CVV**.
- بيشتغل بالـ hover، وبالـ focus (`tabindex="0"`) فيشتغل بلمسة على الموبايل.

### 12) ملخص الحساب: Account Summary
- 3 كروت: حساب جاري 8,450 وحساب التوفير 297,540 وبطاقة ائتمان (متاح 1,850 من 2,500) والمبلغ بالأحمر.
- `dir="ltr"` على "مصر" ورقم الحساب `[•••• 4532]` عشان الأرقام والأقواس تظهر صح.

### 13) البونص التاني: الوضع الليلي والنهاري
```css
:root { --surface: #fff; --text: #111827; ... }
[data-theme="dark"] { --surface: #151e2f; --text: #f3f4f6; ... }
```
```js
toggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("mudabbir-theme", next);
});
```
- كل الألوان متخزنة في متغيرات CSS، ولما `data-theme="dark"` بتتبدل كلها مرة واحدة.
- زر القمر/الشمس في الهيدر بيبدل الثيم، والاختيار بيتحفظ في `localStorage`.
- أول مرة بيتبع إعداد الجهاز (`prefers-color-scheme`).
- سكريبت صغير في `<head>` بيطبق الثيم قبل رسم الصفحة عشان ميبقاش فيه وميض.
- (الـ JS هنا للبونص بس. باقي الداشبورد HTML و CSS فقط زي المطلوب.)

### 14) الريسبونسيف
| الشاشة | التغيير |
|---|---|
| أكبر من 1280px | سايدبار كامل + 3 أعمدة |
| 768 إلى 1279px | سايدبار أيقونات فقط + عمودين |
| أقل من 768px | عمود واحد، سايدبار أفقي، الجدول كروت |

---

## مراجعة المتطلبات (Requirements Check)

- [x] Dashboard **باللغة العربية** واتجاه RTL (`lang="ar" dir="rtl"`)
- [x] نفس شكل وتصميم الـ Reference (ألوان، كروت، ترتيب الأقسام، البيانات)
- [x] استخدام **CSS Grid** (التخطيط العام، كروت الملخص، شبكة الأقسام بـ areas، الفواتير، الرسم البياني)
- [x] 1. Overall Layout & Sidebar Navigation
- [x] 2. Header / Top Bar (بروفايل + إشعارات + لوجو مدبّر)
- [x] 3. Summary Cards (الرصيد، الدخل، المصروفات + نسب التغير)
- [x] 4. Recent Activities & Transactions
- [x] 5. Monthly Bills Tracker (مواعيد ومبالغ)
- [x] 6. Budget Overview (progress bars)
- [x] 7. Income vs. Expenses Chart (أسبوعي)
- [x] 8. Payment Methods
- [x] 9. Account Summary
- [x] **Bonus 1:** كارت ائتمان 3D بدوران (perspective + backface-visibility) مع شريحة وهولوجرام و CVV
- [x] **Bonus 2:** Dark / Light mode
- [x] الصور من لينك الصور (avatar-1/2/3 وfavicon) ومحملة محلي، من غير hotlinking
- [x] Responsive (ديسكتوب، تابلت، موبايل)
- [x] HTML و CSS فقط للتصميم (JS للثيم الليلي بس)

## ملاحظات
- صور الأشخاص مستخدمة من avatar-1 و avatar-2 و avatar-3. السايدبار والهيدر والبطاقات كلها فيها بيانات نفس التصميم الأصلي.
