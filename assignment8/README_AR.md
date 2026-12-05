# Assignment 8: What's For Dinner

تطبيق صغير بيختارلك أكلة عشوائي كل ما تدوسي على الزرار، ويعرض تفاصيلها كاملة: الصورة، الوقت، المكونات، الخطوات، القيم الغذائية ونصايح الشيف. متعمل بـ HTML و CSS و JavaScript عادي من غير مكتبات.

## شكل الفولدر

```
assignment8/
├── index.html        الصفحة (الهيكل)
├── css/style.css     التصميم (نفس تصميم الـ reference)
├── js/meals.js       مصفوفة الوجبات (18 وجبة)
├── js/app.js         المنطق: العشوائي + العرض + التابس
├── images/           صور الوجبات (محلية)
└── screenshots/      لقطات الشاشة
```

## إزاي تشغليه

1. افتحي فولدر `assignment8`.
2. دوسي دوبل كليك على `index.html`، هيفتح في المتصفح على طول.
3. دوسي **Try Another Recipe** عشان تاخدي وجبة جديدة.

ملحوظة: التابس في الموبايل بتتقسم على سطرين عشان تفضل ظاهرة كلها. صور الأكل كلها جوه الفولدر. الأيقونات (Font Awesome) والخط (Poppins) جايين من الإنترنت زي ما الـ reference بيعمل.

---

## الجزء 1: الـ Structure بتاع الوجبات (`js/meals.js`)

ده أهم جزء، وهو اللي الـ Hint بيتكلم عنه. اخترت إن:

- **كل وجبة = Object** (لأن ليها خصائص بأسماء: name, image, ...).
- **مجموعة الوجبات = Array** من الـ Objects دي (عشان نقدر نختار منها بـ index عشوائي).
- جوه كل وجبة: القوائم (المكونات، الخطوات، النصايح) = **Arrays**، والقيم الغذائية = **Object** صغير جوه الـ Object.

```js
const meals = [
  {
    name: "Creamy Spaghetti Carbonara",
    nameAr: "سباغيتي كاربونارا",
    description: "A classic Italian pasta dish ...",
    image: "images/creamy-spaghetti-carbonara.jpg",
    prepTime: "15 min", cookTime: "20 min", totalTime: 35, servings: "4 people",
    difficulty: "Easy", category: "Italian",
    ratingsAverage: 4.8, ratingsQuantity: 234,
    ingredients: ["400g spaghetti pasta", "4 large eggs", ...],
    instructions: ["Bring a large pot of salted water ...", ...],
    nutrition: { calories: "520 kcal", protein: "28g", carbs: "62g", fat: "18g", fiber: "3g", sodium: "680mg" },
    tips: ["Use room temperature eggs ...", ...]
  },
  // ... 17 وجبة تانية بنفس الـ structure
];
```

- `totalTime` رقم (بالدقايق) عشان نقارنه بـ 45 ونعرض التحذير.
- كل الوجبات بنفس الـ structure بالظبط، عشان كود العرض يشتغل على أي وجبة.
- الوجبات كلها حلال (من غير لحم خنزير أو نبيذ)، وفي اسم عربي لكل وجبة.

## الجزء 2: الـ HTML (`index.html`)

- **الـ Header**: اللوجو، اسم التطبيق، أيقونات (Saved, Recent, Settings) وزرار المنيو للموبايل.
- **الـ Section الرئيسي** `#recipe-display-section`: بيبقى `hidden` لحد ما نعرض وجبة، وجواه:
  - **جزء الصورة**: الصورة + تقييم النجوم + بوكس (Prep Time / Cook Time / Servings).
  - **جزء التفاصيل**: الـ badges (الصعوبة والنوع)، الاسم، الاسم بالعربي، الوصف، تحذير الوقت، التابس الأربعة، ومحتوى كل تاب، وزرار **Try Another Recipe**.
- كل عنصر بيتغير ليه `id` عشان الـ JS يوصله بـ `getElementById`:

```html
<h2 id="recipe-name"></h2>
<ul id="ingredients-list"></ul>
<button id="try-another-btn" class="try-btn">Try Another Recipe</button>
```

- ترتيب الـ scripts مهم: `meals.js` الأول (عشان المصفوفة تتعرف) وبعدين `app.js`:

```html
<script src="js/meals.js"></script>
<script src="js/app.js"></script>
```

## الجزء 3: الـ CSS (`css/style.css`)

- **الألوان والخط**: خلفية gradient برتقالي فاتح، خط Poppins، ألوان برتقالي وأحمر للأزرار.
- **الكارت**: بيبقى عمود واحد في الموبايل، وفي الشاشات الكبيرة (`min-width: 1024px`) بيتقسم لعمودين `2fr 3fr` (الصورة على الشمال والتفاصيل على اليمين):

```css
@media (min-width: 1024px) {
  .card-grid { grid-template-columns: 2fr 3fr; height: 750px; }
}
```

- **الصورة**: `object-fit: cover` عشان أي صورة تملا المكان من غير ما تتمط.
- **بوكس الوقت**: `position: absolute` فوق الصورة مع `backdrop-filter: blur`.
- **التابس**: التاب النشط بياخد الكلاس `active` (لون برتقالي وخط تحت).
- **`.hidden { display: none !important; }`**: كلاس بنضيفه ونشيله من الـ JS عشان نخبي ونظهر.
- **Responsive**: `@media (min-width: 768px)` للتابلت، وفي الموبايل القايمة بتظهر بدل أيقونات الـ header.

## الجزء 4: الاختيار العشوائي (`js/app.js`)

```js
let lastIndex = -1;
function getRandomMeal() {
  if (meals.length <= 1) return meals[0];
  let index;
  do {
    index = Math.floor(Math.random() * meals.length);
  } while (index === lastIndex);   // ما نكررش نفس الوجبة ورا بعض
  lastIndex = index;
  return meals[index];
}
```

- `Math.random()` بترجع رقم من 0 لحد أقل من 1.
- ضربناه في `meals.length` وعملنا `Math.floor` فطلع رقم صحيح من 0 لـ (عدد الوجبات - 1)، وده الـ index.
- الـ `do...while` بتضمن إن الزرار ما يرجعش نفس الأكلة مرتين ورا بعض، فكل دوسة بتديكي حاجة جديدة.
- اتجربت 300 دوسة ورا بعض: ظهرت كل الـ 18 وجبة، وصفر تكرار ورا بعض.

## الجزء 5: عرض الوجبة (`displayMeal`)

الدالة بتاخد Object الوجبة وتحط كل خاصية في مكانها بـ `textContent`:

```js
$("recipe-name").textContent = meal.name;
$("recipe-image").src = meal.image;
$("prep-time-display").textContent = meal.prepTime;
```

والقوائم بنعملها بـ `map` + `join` وبنحطها في `innerHTML`:

```js
$("ingredients-list").innerHTML = meal.ingredients
  .map((item, i) => `<li class="ingredient"><span class="num-circle">${i + 1}</span><span>${item}</span></li>`)
  .join("");
```

- `map` بتلف على كل عنصر في الـ Array وتطلع منه HTML، و`i + 1` بيعمل الترقيم.
- نفس الفكرة للخطوات (`instructions`) والنصايح (`tips`).
- القيم الغذائية بتتحط واحدة واحدة من `meal.nutrition.calories` وهكذا.

## الجزء 6: تحذير الوقت

لو الوقت الكلي أكتر من 45 دقيقة بيظهر البوكس الأحمر، وغير كده بيختفي:

```js
$("time-warning").classList.toggle("hidden", meal.totalTime <= 45);
```

`toggle` مع شرط: لو الشرط `true` بتضيف `hidden`، ولو `false` بتشيله.

## الجزء 7: التابس

```js
function showTab(name) {
  tabButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  tabContents.forEach((c) => c.classList.toggle("hidden", c.id !== name + "-tab"));
}
```

- كل زرار ليه `data-tab` (ingredients / instructions / nutrition / tips).
- بنفعّل الزرار اللي اتداس، ونخبي كل المحتويات إلا اللي اسمه `name-tab`.
- بعد كل وجبة جديدة بنرجع لتاب Ingredients: `showTab("ingredients")`.

## الجزء 8: الأزرار والتشغيل

```js
tryBtn.addEventListener("click", () => displayMeal(getRandomMeal()));
displayMeal(getRandomMeal()); // وجبة عشوائية أول ما الصفحة تفتح
```

- كل دوسة على **Try Another Recipe** = اختيار عشوائي جديد + عرض كامل.
- زرار المنيو في الموبايل بيفتح ويقفل القايمة ويبدل الأيقونة بين `fa-bars` و`fa-xmark`.

---

## Requirements Check

- [x] تطبيق بيحتوي على مجموعة وصفات (18 وجبة)
- [x] كل وجبة Object، ومجموعة الوجبات Array (الـ structure اللي الـ Hint طالبه)
- [x] تفاصيل كل وجبة جوه الـ Object بتاعها (مكونات، خطوات، قيم غذائية، نصايح)
- [x] الاختيار عشوائي بـ `Math.random()` ويشتغل في كل دوسة
- [x] بيعرض تفاصيل الوجبة كاملة (صورة، اسم، وصف، تقييم، Prep/Cook/Servings، الصعوبة والنوع)
- [x] تابس: Ingredients / Instructions / Nutrition / Chef's Tips
- [x] تحذير الوقت لو الوقت الكلي أكتر من 45 دقيقة
- [x] زرار Try Another Recipe
- [x] مستخدمة Functions و Objects و Arrays
- [x] التصميم مطابق للـ reference (header، كارت بعمودين، ألوان، تابس) وresponsive للموبايل
- [x] صور حقيقية محلية جوه فولدر `images`
- [x] متجربة بلقطات شاشة (الشاشة الكبيرة والموبايل ونتيجة العشوائي)
