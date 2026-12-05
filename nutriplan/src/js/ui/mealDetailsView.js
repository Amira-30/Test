import { Components } from './components.js';
import { Toast } from './toast.js';

// Details page: ingredients, steps, video, nutrition and the Log This Meal button.
export class MealDetailsView {
  constructor({ state, meals, nutrition, foodLog, onBack }) {
    this.state = state;
    this.meals = meals;
    this.nutrition = nutrition;
    this.foodLog = foodLog;
    this.onBack = onBack;
    this.root = document.getElementById('meal-details');
    this.token = 0;
    this.root.addEventListener('click', (ev) => {
      if (ev.target.closest('#back-to-meals-btn')) this.onBack();
      if (ev.target.closest('#log-meal-btn')) this.logMeal();
      if (ev.target.closest('[data-retry="meal"]')) this.show(this.currentId);
    });
  }

  async show(id) {
    const token = ++this.token;
    this.currentId = id;
    this.state.currentMeal = null;
    this.state.currentNutrition = null;
    this.root.innerHTML = `<div class="max-w-7xl mx-auto">${Components.loading('Loading recipe...')}</div>`;
    let meal;
    try {
      meal = await this.meals.getById(id);
    } catch (error) {
      console.error(error);
      if (token !== this.token) return;
      this.root.innerHTML = `<div class="max-w-7xl mx-auto"><button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6"><i class="fa-solid fa-arrow-left"></i><span>Back to Recipes</span></button>${Components.error(error.status === 404 ? 'This recipe was not found.' : error.message, 'meal')}</div>`;
      return;
    }
    if (token !== this.token) return;
    if (!meal) {
      this.root.innerHTML = `<div class="max-w-7xl mx-auto">${Components.empty('Recipe not found', 'Go back and pick another recipe.')}</div>`;
      return;
    }
    this.state.currentMeal = meal;
    const steps = (meal.instructions || []).length;
    this.root.innerHTML = Components.mealDetails(meal, 10 + steps * 5);
    window.scrollTo({ top: 0 });
    // Nutrition comes from a separate (slower) request: fill it in when ready.
    this.nutritionPromise = this.nutrition.analyzeMeal(meal);
    const n = await this.nutritionPromise;
    if (token !== this.token) return;
    this.state.currentNutrition = n;
    document.getElementById('nutrition-facts-container').innerHTML = Components.nutritionFacts(n);
    document.getElementById('hero-servings').textContent = `${n.servings} servings`;
    document.getElementById('hero-calories').textContent = `${Math.round(n.perServing.calories)} cal/serving`;
  }

  async logMeal() {
    const btn = document.getElementById('log-meal-btn');
    const meal = this.state.currentMeal;
    if (!meal || !this.nutritionPromise) return;
    btn.disabled = true;
    const n = await this.nutritionPromise;
    const p = n.perServing;
    this.foodLog.add({
      type: 'meal', refId: meal.id, name: meal.name, image: meal.thumbnail,
      calories: Math.max(0, p.calories), protein: Math.max(0, p.protein),
      carbs: Math.max(0, p.carbs), fat: Math.max(0, p.fat), servings: 1,
    });
    btn.disabled = false;
    Toast.show(`${meal.name} added to your Food Log`);
  }
}
