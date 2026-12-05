# Assignment 6: Games Arena (Bootstrap)

صفحة Landing Page لمنصة الألعاب "Games Arena" مبنية بـ **Bootstrap 5.3** ومطابقة للتصميم المرجعي (https://tinyurl.com/assignment-6-demo)، مع البونص (تأثير الـ hover في سكشن Our Team باستخدام `backdrop-filter`).

## إزاي تشغّليه
1. فكّي الـ zip.
2. افتحي `index.html` بالمتصفح (دبل كليك). مفيش تثبيت ولا سيرفر.
3. محتاجة إنترنت بس عشان Bootstrap و Font Awesome والخطوط (بيتحمّلوا من CDN). كل الصور محلية جوه فولدر `images/`.

## شكل الفولدر
```
assignment6/
├── index.html        (الصفحة)
├── css/style.css     (الستايل المخصص)
├── js/main.js        (الـ carousel وقفل المنيو)
├── images/           (كل صور العميل)
├── screenshots/      (لقطات الشاشة)
└── README_AR.md
```

## شرح الكود جزء جزء

### 0) الـ head وربط المكتبات
بنربط Bootstrap CSS وFont Awesome (للأيقونات) وخطي Chakra Petch وDays One، وبعدهم ملف `css/style.css` بتاعنا **آخر حاجة** عشان يقدر يعدّل على Bootstrap. وفي آخر الـ body بنحمّل `bootstrap.bundle.min.js` (فيه الـ collapse بتاع المنيو والـ scrollspy) وبعده `js/main.js`.
```html
<link href=".../bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
<link rel="stylesheet" href="css/style.css" />
...
<script src=".../bootstrap.bundle.min.js"></script>
<script src="js/main.js"></script>
```

### 1) الـ Header (الـ Navbar)
- `navbar navbar-expand-lg fixed-top`: نافبار ثابت فوق، وبيتحول لزرار همبرجر (☰) تحت 992px.
- `data-bs-spy="scroll"` على الـ body: الـ **Scrollspy** بتاع Bootstrap بيلوّن اللينك الأخضر حسب السكشن اللي واقفة عليه (زي الديمو).
- فيه لوجو GameArena، لينكات (Home, OUR GAMES, What We Do, Our Team, Contact Us)، أيقونة جرس ورسالة، وزرار Sign In.
```html
<nav class="navbar navbar-expand-lg fixed-top site-header" id="mainNav">
<body data-bs-spy="scroll" data-bs-target="#mainNav" data-bs-offset="90">
```
زرار الـ Sign In عليه `btn-shine`: لمعة بتعدّي عليه عند الـ hover (بـ `::before` وtransition على `left`).

### 2) الـ Hero
- سكشن بارتفاع الشاشة كلها `min-height:100vh` وخلفية صورة `hero-bg.jpg` تحتها طبقة سودا شفافة (`linear-gradient`) عشان الكلام يبان.
- `row align-items-center` فيه عمودين `col-lg-6`: النص والأزرار على الشمال، والصورة على اليمين.
- إطار الصورة تدرّج أخضر (padding 4px + gradient)، وصندوق "Active Players 2.5M+" متثبت تحت الصورة بـ `position:absolute`.
- على الموبايل العمودين بيبقوا تحت بعض والنص في النص.
```css
#hero{min-height:100vh;background:linear-gradient(#000000e0,#000000e0),url("../images/hero-bg.jpg") center/cover}
```

### 3) Our Latest Games (الـ carousel)
- 9 كروت لعبة جوه `.games-track` (flex). كل كارت `flex: 0 0 33.33%` على الديسكتوب و50% على التابلت و100% على الموبايل.
- **الـ hover على الكارت**: الصورة بتكبر `scale(1.08)`، تدرّج أخضر بيظهر من تحت، التاجات (مثلاً ADVENTURE / MULTIPLAYER) بتنزل من فوق، واسم اللعبة بيطلع من تحت، وإطار أخضر حوالين الكارت.
```css
.game-card:hover img{transform:scale(1.08)}
.game-card:hover .game-tags{top:1rem}
.game-card:hover .game-title{transform:translateY(0)}
```
- **الأسهم** (`js/main.js`): بنحرّك الـ track بـ `translateX` بعرض الكارت × الـ index. بتتحرك 3 كروت مرة واحدة على الديسكتوب (وكارت واحد على الموبايل) ولما توصل للآخر بترجع للأول.
```js
track.style.transform = `translateX(${-index * items[0].offsetWidth}px)`;
```
- زرار VIEW ALL GAMES بإطار أخضر.

### 4) What We Do
- Grid من `row g-3 g-md-4`: `col-6 col-lg-3` يعني 4 في الصف على الديسكتوب و2 على الموبايل.
- 6 كروت خدمات (أيقونة + عنوان) و2 صور `what-we-do-1/2.jpg` متوزعين بينهم زي التصميم. الكروت مربعة بـ `aspect-ratio:1/1`.
- الركن المثلث الرمادي في الكارت متعمل بـ `::before` و`::after`، وعند الـ hover مربع الأيقونة بيبقى أخضر.
- الخط الأخضر المنوّر تحت السكشن بـ `.section-separator::after`.

### 5) الـ Sponsors (شريط اللوجوهات المتحرك)
صفّين لوجوهات بيتحركوا، واحد شمال وواحد يمين، بـ `@keyframes` و`animation: ... linear infinite`. بنكرر اللوجوهات مرتين و نحرّك `translateX` لحد -50% فالحركة بتبقى متواصلة من غير قفزة. على الأطراف تدرّج بيخفي اللوجو تدريجي.
```css
.scroll-left{animation:scroll-left 40s linear infinite}
@keyframes scroll-left{from{transform:translateX(0)}to{transform:translateX(-50%)}}
```

### 6) Our Team + البونص (backdrop-filter) ⭐
- 8 كروت بـ `row g-4` و`col-12 col-md-6 col-lg-3` (1 / 2 / 4 في الصف).
- كل كارت: صورة، تدرّج أسود خفيف من تحت، الاسم والدور والإنجاز، واسم الـ nickname مكتوب عمودي (`writing-mode: vertical-rl`).
- **التأثير**: فوق الصورة بنحط طبقة `::before` بنفس حجمها وعليها `backdrop-filter: grayscale(1) brightness(.9)`. الفلتر ده بيطبّق على أي حاجة **ورا** الطبقة، فالصورة بتظهر أبيض وأسود وأغمق شوية. وعند الـ hover بنزحلق الطبقة لفوق `translateY(-100%)` فيظهر اللون الأصلي للصورة بانسيابية.
```css
.team-photo::before{
  content:""; position:absolute; inset:0; z-index:1;
  -webkit-backdrop-filter:grayscale(1) brightness(.9);
  backdrop-filter:grayscale(1) brightness(.9);
  transform:translateY(0);
  transition:transform .8s cubic-bezier(.4,0,.2,1);
}
.team-card:hover .team-photo::before{ transform:translateY(-100%); }
```
تلاحظي في صورة `screenshots/hover-team-backdrop-filter.png` إن الكارت التاني (Nova) ملوّن والباقي أبيض وأسود.

### 7) Contact Us
- عمودين `col-lg-6`: على الشمال 3 كروت (العنوان، التليفون، الإيميل) بأيقونات في دواير خضرا + كارت "Join Our Community" بتدرّج أخضر وأيقونات السوشيال.
- على اليمين الفورم: First/Last Name جنب بعض (`col-md-6`)، Email، Subject (`form-select` فيه 5 اختيارات)، Message (`textarea`)، checkbox للـ newsletter، وزرار Send Message. تحته 24/7 و <1hr.
- بنستخدم كلاسات Bootstrap للفورم `form-control`, `form-select`, `form-check` وبنغيّر ألوانها للـ dark theme من `style.css`.

### 8) الـ Footer
4 أعمدة (`col-sm-6 col-lg-3`): اللوجو ووصف وأيقونات السوشيال، وقوائم Games وTournaments وSupport. تحتهم خط وحقوق النشر 2025 ولينكات Privacy / Terms / Cookie.

### 9) الـ Responsive
- Bootstrap breakpoints: الشبكة بتتغير بين الموبايل (`col-12`/`col-6`) والتابلت (`col-md-6`) والديسكتوب (`col-lg-*`).
- المنيو بيتحول لهمبرجر ويتقفل لوحده بعد الضغط على لينك (`js/main.js`).
- الـ hero الخلفية بتبقى `scroll` بدل `fixed` على الموبايل.

## Requirements check
- [x] صفحة هبوط مطابقة للتصميم المرجعي (Header, Hero, Our Latest Games, What We Do, Sponsors, Our Team, Contact Us, Footer)
- [x] استخدام Bootstrap 5 (grid, navbar, collapse, scrollspy, forms, utilities)
- [x] كل الصور من ملف الـ Assets الأصلي ومحفوظة محلي في `images/` (من غير hotlinking ولا placeholders)
- [x] الـ carousel شغال بالأسهم
- [x] تأثيرات الـ hover على كروت الألعاب والخدمات
- [x] شريط اللوجوهات المتحرك
- [x] Responsive على الديسكتوب والتابلت والموبايل (متجرّب على 1440px و390px بدون scroll أفقي)
- [x] **Bonus:** تأثير الـ hover في Our Team بـ `backdrop-filter`
- [x] الكود منظم في `index.html` + `css/style.css` + `js/main.js`

## Screenshots (في فولدر screenshots)
- `desktop.png`: الصفحة كاملة على الديسكتوب
- `mobile.png`: الصفحة كاملة على الموبايل
- `mobile-menu.png`: المنيو على الموبايل
- `hover-team-backdrop-filter.png`: البونص (Our Team hover)
- `hover-game-card.png`: hover كارت اللعبة
- `carousel-next.png`: بعد الضغط على السهم
