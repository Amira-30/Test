# Assignment 9: ContactHub 📇

تطبيق ويب لإدارة جهات الاتصال (زي الأجندة القديمة بس مودرن). مكتوب بـ HTML + CSS + JavaScript عادي، ومعاه مكتبة **SweetAlert2** للتنبيهات و**Font Awesome** للأيقونات. البيانات بتتحفظ في **LocalStorage** فمبتضيعش بعد الـ Reload.

## 📁 شكل الفولدر

```
assignment9/
├── index.html        ← هيكل الصفحة (الهيدر، الإحصائيات، البحث، الكروت، المودال)
├── css/style.css     ← كل التصميم (مطابق للديزاين المطلوب + Responsive)
├── js/app.js         ← كل الوظائف (CRUD، بحث، مفضلة، Validation، LocalStorage)
├── images/logo.svg   ← أيقونة الموقع
└── screenshots/      ← صور من التطبيق وهو شغال
```

## ▶️ إزاي تشغله

1. افتح فولدر `assignment9`.
2. دوس دبل كليك على `index.html` (هيفتح في المتصفح علطول، مش محتاج سيرفر).
3. لازم يكون فيه إنترنت عشان مكتبة SweetAlert والأيقونات والخط بيتحملوا من CDN.
4. (اختياري) لو عندك VS Code: Live Server → Open with Live Server.

---

## 🧩 شرح الكود جزء جزء

### 1) `index.html`: هيكل الصفحة

الصفحة مقسومة لأجزاء واضحة:

| الجزء | الوصف |
|---|---|
| `<header>` | اللوجو وزرار **Add Contact** |
| `.stats` | 3 كروت: Total / Favorites / Emergency |
| `.contacts-header` | العنوان وصندوق البحث `#searchInput` |
| `#contactsGrid` | هنا الـ JS بيرسم كروت الـ Contacts |
| `<aside class="sidebar">` | قايمة Favorites وقايمة Emergency |
| `#contactModal` | الـ Modal بتاع الإضافة والتعديل (مخفي بـ `hidden`) |

المودال متعمل في الـ HTML عادي وبيتخفى بكلاس `hidden` (`display:none`) زي ما الـ Hint قال، ولما نضغط **Add Contact** بنشيل الكلاس فيظهر:

```html
<div id="contactModal" class="modal hidden"> ... </div>
```
```css
.hidden{display:none!important}
```

تحميل المكتبات في آخر الصفحة:

```html
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script src="js/app.js"></script>
```
(الترتيب مهم: SweetAlert الأول عشان `app.js` يستخدمها.)

### 2) `css/style.css`: التصميم

- **الألوان:** تدرجات البنفسجي (`#7c3aed` → `#4f46e5`) زي الديزاين، والأصفر للمفضلة، والأحمر للطوارئ.
- **الهيدر** `position: sticky` فيفضل فوق وانت بتعمل Scroll.
- **الكروت** بـ `display:grid`: عمود واحد في الموبايل وعمودين من 640px وطالع.
- **السايدبار** على الشاشات الكبيرة (من 1280px) جنب الكروت، وعلى الموبايل بينزل تحتهم.
- **المودال** `position: fixed` فوق الصفحة كلها، والخلفية معتمة بـ `backdrop-filter: blur`.

```css
.contacts-grid{display:grid;grid-template-columns:1fr;gap:1rem}
@media(min-width:640px){ .contacts-grid{grid-template-columns:repeat(2,1fr)} }
@media(min-width:1280px){ .layout{flex-direction:row} .sidebar{width:20rem;position:sticky} }
```

### 3) `js/app.js`: المنطق

#### أ) الـ State والثوابت
```js
let contacts = [];     // كل جهات الاتصال
let editingId = null;  // null = إضافة، غير كده = بنعدّل contact
const nameRegex  = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;       // حروف (عربي/إنجليزي) ومسافات
const phoneRegex = /^(\+20|0020|20)?0?1[0125][0-9]{8}$/;    // رقم مصري
const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
```

#### ب) LocalStorage (المطلب 6)
الداتا بتتحول لـ JSON وتتحفظ بعد أي تغيير، وبتتقرأ أول ما الصفحة تفتح:
```js
function saveContacts(){ localStorage.setItem('contacts', JSON.stringify(contacts)); }
function loadContacts(){
  const saved = localStorage.getItem('contacts');
  contacts = saved ? JSON.parse(saved) : [];
}
// في آخر الملف:
loadContacts();
renderAll();
```

#### ج) الإضافة Add (المطلب 1)
لما نضغط Save: بنعمل Validation الأول، لو تمام بنضيف object جديد في المصفوفة ونحفظ ونرسم من جديد ونعرض SweetAlert نجاح:
```js
contacts.push({ id: 'c_' + Date.now(), ...data, createdAt: new Date().toISOString() });
saveContacts();
renderAll();
closeModal();
Swal.fire({ icon:'success', title:'Added!', text:'Contact has been added successfully.', timer:1800, showConfirmButton:false });
```

#### د) التعديل Update (المطلب 1)
زرار القلم بيفتح نفس المودال بس بيملاه ببيانات الـ contact ويغير العنوان لـ **Edit Contact**، وبيحفظ `editingId`. عند الحفظ لو `editingId` موجود بنعدّل الـ object بدل ما نضيف جديد:
```js
if (wasEditing) {
  Object.assign(findContact(editingId), data);   // UPDATE
} else {
  contacts.push({ ... });                         // ADD
}
```

#### هـ) الحذف Delete مع التأكيد (المطلب 1)
مبنحذفش علطول، بنسأل الأول بـ SweetAlert ولو داس "Yes, delete it!" بس هيتحذف:
```js
Swal.fire({
  title:'Delete Contact?', text:`Are you sure you want to delete ${c.name}?`,
  icon:'warning', showCancelButton:true, confirmButtonText:'Yes, delete it!'
}).then((result) => {
  if (!result.isConfirmed) return;                       // لو داس Cancel مفيش حاجة تحصل
  contacts = contacts.filter((x) => x.id !== id);        // حذف
  saveContacts(); renderAll();
});
```

#### و) البحث (المطلب 2)
كل ما تكتب حرف، بنفلتر المصفوفة بالاسم أو التليفون أو الإيميل ونرسم النتيجة:
```js
contacts.filter((c) =>
  c.name.toLowerCase().includes(q) ||
  c.phone.includes(q) ||
  c.email.toLowerCase().includes(q)
);
searchInput.addEventListener('input', renderContacts);
```

#### ز) المفضلة Favorites (المطلب 3)
زرار النجمة بيقلب القيمة `isFavorite` (true/false) ويحفظ ويرسم. كل contact مفضل بيظهر تلقائي في قايمة Favorites الجانبية، ولما تدوس النجمة تاني بيتشال منها:
```js
function toggleFlag(id, flag){
  const c = findContact(id);
  c[flag] = !c[flag];
  saveContacts(); renderAll();
}
```
نفس الدالة بتشتغل مع زرار القلب (Emergency).

#### ح) أزرار الاتصال والإيميل (المطلب 4)
لينكات `<a>` عادية:
```html
<a class="act call" href="tel:01012345678"><i class="fa-solid fa-phone"></i></a>
<a class="act mail" href="mailto:ahmed@example.com"><i class="fa-solid fa-envelope"></i></a>
```
زرار الإيميل بيظهر بس لو الـ contact ليه إيميل.

#### ط) الـ Validation (المطلب 5)
قبل أي حفظ بنتأكد بالترتيب، ولو في مشكلة بنوقف ونعرض SweetAlert أحمر:
1. الاسم مش فاضي → 2. الاسم حروف ومسافات بس (2 لـ 50) → 3. التليفون مش فاضي → 4. رقم مصري صحيح → 5. الإيميل (لو اتكتب) صحيح → 6. الرقم مش متكرر.

وكمان في **رسالة حمرا تحت الخانة** وانت بتكتب (Live Validation):
```js
$('contactPhone').addEventListener('input', () => validateField('contactPhone','phoneError',phoneRegex));
```

#### ي) الرسم Rendering
دالة `renderAll()` بتنادي 3 دوال: الكروت، السايدبار، الإحصائيات. بنستخدم دالة `esc()` عشان نمنع حقن HTML من اللي المستخدم بيكتبه:
```js
function renderAll(){ renderContacts(); renderSidebar(); renderStats(); }
```

#### ك) صورة الـ Contact (إضافة بسيطة)
زرار **Change Photo**: بنقرا الصورة بـ `FileReader` ونصغرها 200×200 بـ `canvas` ونخزنها Base64، عشان تتحفظ في LocalStorage من غير ما تتقل.

#### ل) Event Delegation
بدل ما نربط listener على كل زرار، ربطنا واحد بس على الـ grid وعرفنا الزرار من `data-action`:
```js
$('contactsGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  ...
});
```

---

## ✅ مراجعة المتطلبات (Requirements Check)

| # | المطلب | الحالة | ازاي اتنفذ / اتجرب |
|---|---|:-:|---|
| 1 | Add Contact | ✅ | زرار Add Contact → مودال → Save |
| 1 | Update Contact | ✅ | زرار القلم يفتح المودال ببيانات الـ contact |
| 1 | Delete Contact | ✅ | زرار الزبالة + SweetAlert تأكيد |
| 2 | بحث بالاسم | ✅ | جربت `mona` → نتيجة واحدة |
| 2 | بحث بالتليفون | ✅ | جربت `0155` → نتيجة واحدة |
| 2 | بحث بالإيميل | ✅ | جربت `clinic.com` → نتيجة واحدة |
| 3 | إضافة للمفضلة | ✅ | النجمة → يظهر في Favorites والعداد يزيد |
| 3 | حذف من المفضلة | ✅ | النجمة تاني → يختفي والعداد ينقص |
| 4 | أيقونة 📞 `href="tel:..."` | ✅ | تأكدت إن اللينك `tel:01012345678` |
| 4 | أيقونة ✉️ `href="mailto:..."` | ✅ | تأكدت إن اللينك `mailto:ahmed@example.com` |
| 5 | Validation قبل الإضافة | ✅ | اسم غلط، رقم غلط، إيميل غلط، رقم متكرر: كلهم اتمنعوا |
| 6 | LocalStorage | ✅ | عملت Reload والداتا فضلت زي ما هي |
| Hint | Modal للإضافة والتعديل | ✅ | HTML عادي + `hidden` |
| Hint | SweetAlert للإضافة والتعديل والحذف | ✅ | Added! / Updated! / Deleted! + تأكيد الحذف |
| Design | مطابق للديزاين (ألوان، كروت، سايدبار، Emergency) | ✅ | قارنته بالـ Prototype بتاع Route |
| إضافي | Responsive على الموبايل | ✅ | جربته على عرض 390px |

## 🧪 اللي اتجرب فعلاً
فتحت التطبيق في متصفح حقيقي (Chrome) وجربت بالضغط الفعلي: إضافة 4 contacts، تعديل، حذف (إلغاء الأول ثم تأكيد)، بحث بالـ 3 أنواع، مفضلة، Validation، ثم Reload. كل الاختبارات نجحت ومفيش Errors في الـ Console. الصور في فولدر `screenshots/`.

## 💡 ملاحظات
- لو عايز تفضي الداتا: افتح Console واكتب `localStorage.clear()` وبعدين Reload.
- زرار الاتصال `tel:` بيفتح تطبيق الاتصال على الموبايل. على الكمبيوتر ممكن ميعملش حاجة لو مفيش تطبيق اتصال، ده طبيعي.
- زرار الإيميل `mailto:` بيفتح تطبيق الإيميل الافتراضي عندك.
