// ===== 1) عناصر الصفحة =====
const section = document.getElementById("recipe-display-section");
const tryBtn = document.getElementById("try-another-btn");
const tabButtons = document.querySelectorAll(".tab-button");
const tabContents = document.querySelectorAll(".tab-content");
const $ = (id) => document.getElementById(id);

// ===== 2) اختيار رقم عشوائي (من غير تكرار نفس الوجبة مرتين ورا بعض) =====
let lastIndex = -1;
function getRandomMeal() {
  if (meals.length <= 1) return meals[0];
  let index;
  do {
    index = Math.floor(Math.random() * meals.length);
  } while (index === lastIndex);
  lastIndex = index;
  return meals[index];
}

// ===== 3) عرض تفاصيل الوجبة =====
function displayMeal(meal) {
  $("recipe-name").textContent = meal.name;
  $("recipe-name-ar").textContent = meal.nameAr;
  $("recipe-description").textContent = meal.description;
  $("recipe-image").src = meal.image;
  $("recipe-image").alt = meal.name;
  $("rating-average").textContent = meal.ratingsAverage;
  $("rating-quantity").textContent = `(${meal.ratingsQuantity} reviews)`;
  $("prep-time-display").textContent = meal.prepTime;
  $("cook-time-display").textContent = meal.cookTime;
  $("servings-display").textContent = meal.servings;
  $("difficulty-badge").textContent = meal.difficulty;
  $("category-badge").textContent = meal.category;

  $("ingredients-list").innerHTML = meal.ingredients
    .map((item, i) => `<li class="ingredient"><span class="num-circle">${i + 1}</span><span>${item}</span></li>`)
    .join("");

  $("instructions-list").innerHTML = meal.instructions
    .map((step, i) => `<div class="step"><span class="num-square">${i + 1}</span><p>${step}</p></div>`)
    .join("");

  $("calories-value").textContent = meal.nutrition.calories;
  $("protein-value").textContent = meal.nutrition.protein;
  $("carbs-value").textContent = meal.nutrition.carbs;
  $("fat-value").textContent = meal.nutrition.fat;
  $("fiber-value").textContent = meal.nutrition.fiber;
  $("sodium-value").textContent = meal.nutrition.sodium;

  $("tips-list").innerHTML = meal.tips
    .map((tip) => `<div class="tip"><i class="fa-solid fa-check-circle"></i><p>${tip}</p></div>`)
    .join("");

  // تحذير لو الوقت الكلي أكتر من 45 دقيقة
  $("time-warning").classList.toggle("hidden", meal.totalTime <= 45);

  showTab("ingredients");
  section.classList.remove("hidden");
}

// ===== 4) التابس =====
function showTab(name) {
  tabButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  tabContents.forEach((c) => c.classList.toggle("hidden", c.id !== name + "-tab"));
}
tabButtons.forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));

// ===== 5) زرار الموبايل منيو =====
const menuBtn = $("mobile-menu-btn");
menuBtn.addEventListener("click", () => {
  $("mobile-menu").classList.toggle("hidden");
  const icon = menuBtn.querySelector("i");
  icon.classList.toggle("fa-bars");
  icon.classList.toggle("fa-xmark");
});

// ===== 6) الأزرار =====
tryBtn.addEventListener("click", () => displayMeal(getRandomMeal()));
displayMeal(getRandomMeal()); // وجبة عشوائية أول ما الصفحة تفتح
