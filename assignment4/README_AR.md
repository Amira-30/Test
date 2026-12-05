# Assignment 4: The UX Review (Neubrutalism)

## طريقة التشغيل
1. فك ضغط `assignment4.zip`.
2. افتح `index.html` بالمتصفح (دبل كليك)، أو من VS Code اعمل Open with Live Server.
3. للموبايل: صغّري عرض المتصفح (أقل من 1280px) أو F12 ثم أيقونة الموبايل، هتلاقي الهامبرجر.
ملحوظة: الخط Exo بيتحمل من Google Fonts فمحتاجة نت، لو مفيش نت هيظهر خط بديل.

## هيكل الملفات
assignment4/
- index.html
- css/style.css
- js/script.js
- images/ (كل الصور من رابط الدرايف، محلية) و images/icons/ (الأيقونات)

## شرح الكود جزء جزء

### 1) الأساس والـ Variables (style.css)
```css
:root{ --orange:#ff7a50; --brand-yellow:#ffd15b; --yellow-200:...; }
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;scroll-padding-top:52px}
body{font-family:"Exo",sans-serif}
```
- المتغيرات (CSS variables) بتجمع ألوان التصميم في مكان واحد.
- `box-sizing:border-box` بيخلي الـ padding والـ border داخل العرض المحدد.
- `scroll-behavior:smooth` بيخلي النزول للسيكشن بنعومة، و`scroll-padding-top` بيمنع الهيدر الثابت من تغطية عنوان السيكشن.

### 2) أسلوب الـ Neubrutalism (القلب بتاع التاسك)
```css
.card{background:#fff;border:4px solid #000;box-shadow:6px 6px #000}
.hover-lift:hover{transform:translate(-2px,-2px);box-shadow:6px 6px #000}
```
- الستايل ده يعني: بوردر أسود تقيل + ظل صلب (hard shadow) من غير blur. `box-shadow: 6px 6px #000` يعني إزاحة 6px يمين وتحت، من غير تغبيش، ولون أسود.
- عند hover الكارت بيتحرك لفوق شمال شوية فيبان إنه "اترفع".
- `text-shadow:3px 3px #fff` على عنوان الهيرو بيدي تأثير النص المطبوع.
- الـ `.sticker` و`.chip` ليهم `transform:rotate()` بزوايا بسيطة (NEW, HOT, FEATURED) عشان إحساس "الورقة الملزوقة".

### 3) الهيدر (Header)
```html
<header id="header"> ... <nav class="main-nav"> ... </nav> ... </header>
```
```css
#header{position:fixed;top:0;left:0;right:0;z-index:50}
.header-bar{border:2px solid #000;border-radius:1rem;box-shadow:4px 4px #000}
```
- الهيدر ثابت `position:fixed` فوق كل حاجة (z-index).
- جواه اللوجو، اللينكات (flex)، وزر SUBSCRIBE NOW بشكل حبة (border-radius:999px).
- النجوم الرمادية بين اللينكات صور من فولدر icons.

### 4) البونص الأول: خط تحت اللينك النشط (Active underline)
```css
.nav-link::after{content:"";position:absolute;left:0;bottom:-4px;height:3px;width:100%;
  background:#000;transform:scaleX(0);transform-origin:left;transition:transform .3s}
.nav-link.active::after{transform:scaleX(1)}
html:has(#authors:target) .nav-link[href="#authors"]::after{transform:scaleX(1)}
```
- الخط عبارة عن pseudo-element `::after` عرضه كامل لكن `scaleX(0)` يعني مخفي، وعند الـ active بيبقى `scaleX(1)` فيظهر بتأثير بيمتد من الشمال.
- فيه طريقتين مع بعض: CSS بـ `:target` (لما تدوسي على اللينك الـ URL بيبقى `#authors` فالسيكشن يبقى :target)، و JavaScript (الشرح تحت) عشان يتغير كمان وإنتِ بتعملي scroll.

### 5) البونص التاني: الـ Side menu والهامبرجر بـ checkbox
```html
<input type="checkbox" id="menu-toggle" class="menu-checkbox" />
<label for="menu-toggle" class="hamburger">...</label>
<div class="side-overlay"><aside class="side-menu">...</aside></div>
```
```css
.menu-checkbox{position:absolute;opacity:0;pointer-events:none}
.side-menu{position:absolute;right:0;transform:translateX(100%) rotate(2deg);transition:transform .3s}
.menu-checkbox:checked ~ .side-overlay .side-menu{transform:translateX(0) rotate(0)}
@media (min-width:1280px){ .hamburger,.side-overlay{display:none} .main-nav{display:block} }
```
- الـ checkbox مخفي، والـ `label for="menu-toggle"` هو الزرار اللي بنشوفه: الضغط عليه بيعلّم/يشيل العلامة من الـ checkbox.
- `:checked ~` (general sibling combinator) بيقول: لو الـ checkbox متعلّم، اختار الـ side-overlay اللي بعده. فبنغيّر `transform` من `translateX(100%)` (برا الشاشة) لـ `0` (ظاهر) فيحصل sliding.
- الـ checkbox لازم يكون قبل العناصر اللي بنستهدفها في الـ HTML عشان `~` بيشتغل على الإخوات اللي بعده بس.
- الهامبرجر نفسه 3 خطوط (span) وعند :checked بيتحول لـ X.
- الـ media query: من 1280px وأكبر اللينكات العادية بتظهر والهامبرجر بيختفي، وتحت كده العكس.

### 6) سيكشن الـ Hero
- `display:grid` بعمودين من 1024px (`grid-template-columns:1fr 1fr`) وعمود واحد على الموبايل.
- العنوان: BRUTAL أسود، THOUGHTS أحمر، BOLD IDEAS أزرق مع text-shadow.
- الزراران ليهم ظل بـ pseudo-element `::before` (مربع أسود إزاحته 6px)، وعند hover الزر بيتحرك 6px فيغطي الظل (تأثير الضغطة).
- صورة hero-img.png جوه إطار بـ `rotate(2deg)` وعليها ستيكر FEATURED.
- المربعات الشفافة في الخلفية `.deco` بـ opacity:.1 و rotate.

### 7) Latest Articles
- شبكة بعمودين `2fr 1fr`: المقالات على الشمال، والـ sidebar على اليمين.
- كل مقال `article` فيه: صورة + ستيكر + chip للقسم + عنوان + وصف + سطر ميتا (الكاتب، التاريخ، الوقت، اللايكات) بأيقونات من الصور.
- `.sidebar{position:sticky;top:2rem}` بيخلي الـ sidebar يفضل ثابت وإنتِ بتنزلي.
- Trending Now (أرقام ملونة) و Categories (كل قسم بلون خلفية وبيتغير لون أغمق عند hover).

### 8) Authors
- خلفية `--amber-300` وأشكال زخرفية بـ `isolate` و z-index:-1.
- `grid` بـ 3 أعمدة (xl) / 2 (lg) / 1 (موبايل).
- كل كارت: صورة 8rem بحدود، ستيكر، اسم بيتلون عند hover، وصف، وأيقونات سوشيال في مربعات سوداء بيتغير لونها عند hover (تويتر أزرق، لينكدإن أزرق غامق، انستجرام وردي).

### 9) Community
- عمودين: على الشمال نص + 4 مميزات (مربع ملون فيه أيقونة + نص) + زر JOIN NOW. على اليمين كارت "What rebels are saying" فيه 3 آراء، كل رأي بـ `border-left:8px` بلون مختلف.

### 10) Footer
- خلفية سودا، grid (لوجو + وصف / Categories / Newsletter).
- الـ input والزر ليهم تأثيرات `:focus` و`:hover` و`:active`.
- سطر الحقوق واللينكات تحت بخط أبيض `border-top:4px solid #fff`.

### 11) JavaScript (script.js)
```js
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) setActive(e.target.id); });
},{ rootMargin:"-40% 0px -55% 0px" });
sections.forEach(s=>observer.observe(s));
```
- الـ IntersectionObserver بيراقب كل section. لما السيكشن يوصل لنص الشاشة تقريبًا (بسبب الـ rootMargin) بنضيف class `active` للينك بتاعه ونشيله من الباقي، فيظهر الخط تحت اللينك الصح وإنتِ بتعملي scroll.
- الجزء التاني بيقفل الـ side menu لما تدوسي على لينك جواه: `toggle.checked = false`.

### الـ Responsive
- الأعمدة بتتحول لعمود واحد على الشاشات الصغيرة (media queries).
- أحجام الخط في العنوان `clamp(3rem,10vw,4.5rem)` عشان تصغر مع الشاشة.

## Requirements check
- [x] تصميم مطابق للـ reference (ألوان، خط Exo، هيكل السيكشنز)
- [x] Neubrutalism: بوردرات سودا تقيلة + box-shadow صلب بدون blur
- [x] استخدام text-shadow (عنوان الهيرو) و box-shadow (الكروت والأزرار)
- [x] الصور الحقيقية من رابط الدرايف محلية (بدون hotlinking أو placeholders) + الأيقونات
- [x] سيكشنز: Hero، Latest Articles (+Trending/Categories)، Authors، Community، Footer
- [x] هيدر ثابت بلينكات تنقل لكل سيكشن
- [x] Hover effects على الكروت والأزرار واللينكات
- [x] Responsive (موبايل / تابلت / ديسكتوب)
- [x] بونص 1: اللينك النشط بخط تحته (`:target` و class active)
- [x] بونص 2: side menu بهامبرجر checkbox + label + `:checked` + `~` مع sliding
- [x] ملفات منظمة: index.html + css + js + images
