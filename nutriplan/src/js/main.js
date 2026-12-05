import { AppState } from './state/appState.js';
import { FoodLogStore } from './state/foodLogStore.js';
import { MealService } from './api/mealdb.js';
import { ProductService } from './api/products.js';
import { NutritionService } from './api/nutrition.js';
import { Router } from './router.js';
import { MealsView } from './ui/mealsView.js';
import { MealDetailsView } from './ui/mealDetailsView.js';
import { ScannerView } from './ui/scannerView.js';
import { FoodLogView } from './ui/foodLogView.js';

// Which sections are visible on each page, and the header text.
const PAGES = {
  home: { sections: ['search-filters-section', 'meal-categories-section', 'all-recipes-section'], title: 'Meals & Recipes', subtitle: 'Discover delicious and nutritious recipes tailored for you', nav: 'home' },
  meal: { sections: ['meal-details'], title: 'Recipe Details', subtitle: 'Ingredients, steps, video and nutrition', nav: 'home' },
  scanner: { sections: ['products-section'], title: 'Product Scanner', subtitle: 'Search packaged foods by name or barcode', nav: 'scanner' },
  foodlog: { sections: ['foodlog-section'], title: 'Food Log', subtitle: 'Track your daily calories and macros', nav: 'foodlog' },
};
const ALL_SECTIONS = [...new Set(Object.values(PAGES).flatMap((p) => p.sections))];

// The App wires services, state, views and the router together.
class App {
  constructor() {
    this.state = new AppState();
    this.foodLog = new FoodLogStore();
    this.router = new Router((route) => this.onRoute(route));

    const meals = new MealService();
    this.mealsView = new MealsView({ state: this.state, meals, onOpenMeal: (id) => this.router.go('meal', id) });
    this.detailsView = new MealDetailsView({ state: this.state, meals, nutrition: new NutritionService(), foodLog: this.foodLog, onBack: () => this.router.go('home') });
    this.scannerView = new ScannerView({ state: this.state, products: new ProductService(), foodLog: this.foodLog });
    this.foodLogView = new FoodLogView({ foodLog: this.foodLog, onNavigate: (page) => this.router.go(page) });

    this.bindShell();
  }

  bindShell() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const toggle = (open) => {
      sidebar.classList.toggle('open', open);
      overlay.classList.toggle('active', open);
    };
    document.getElementById('header-menu-btn').addEventListener('click', () => toggle(true));
    document.getElementById('sidebar-close-btn').addEventListener('click', () => toggle(false));
    overlay.addEventListener('click', () => toggle(false));
    document.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', () => toggle(false)));
  }

  async start() {
    // Preload everything the first screen needs; each part handles its own errors.
    await Promise.allSettled([this.mealsView.init(), this.scannerView.init()]);
    this.router.resolve();
    this.hideLoader();
  }

  hideLoader() {
    const overlay = document.getElementById('app-loading-overlay');
    overlay.style.opacity = '0';
    overlay.style.pointerEvents = 'none';
    setTimeout(() => { overlay.style.display = 'none'; }, 500);
  }

  onRoute(route) {
    const page = PAGES[route.page];
    this.state.page = route.page;
    ALL_SECTIONS.forEach((id) => {
      document.getElementById(id).style.display = page.sections.includes(id) ? '' : 'none';
    });
    document.getElementById('page-title').textContent = page.title;
    document.getElementById('page-subtitle').textContent = page.subtitle;
    document.title = `${page.title} | NutriPlan`;
    this.markNav(page.nav);
    if (route.page === 'meal') this.detailsView.show(route.id);
    if (route.page === 'foodlog') this.foodLogView.render();
    if (route.page !== 'meal') window.scrollTo({ top: 0 });
  }

  markNav(active) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      const on = link.dataset.page === active;
      link.className = `nav-link flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${on ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`;
      link.querySelector('span').className = on ? 'font-semibold' : 'font-medium';
    });
  }
}

new App().start();
