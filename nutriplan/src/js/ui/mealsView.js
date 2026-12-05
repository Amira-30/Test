import { CONFIG } from '../config.js';
import { Components } from './components.js';
import { debounce } from '../utils/helpers.js';

// Home page: search box, cuisine (area) chips, meal-type (category) cards, recipes grid.
export class MealsView {
  constructor({ state, meals, onOpenMeal }) {
    this.state = state;
    this.meals = meals;
    this.onOpenMeal = onOpenMeal;
    this.el = {
      areas: document.getElementById('area-filters'),
      categories: document.getElementById('categories-grid'),
      grid: document.getElementById('recipes-grid'),
      count: document.getElementById('recipes-count'),
      search: document.getElementById('search-input'),
      viewAll: document.getElementById('view-all-categories-btn'),
      gridBtn: document.getElementById('grid-view-btn'),
      listBtn: document.getElementById('list-view-btn'),
    };
    this.categoryList = [];
    this.areaList = [];
    this.requestId = 0;
    this.bind();
  }

  bind() {
    this.el.areas.addEventListener('click', (ev) => {
      const chip = ev.target.closest('[data-area]');
      if (!chip) return;
      this.state.area = chip.dataset.area;
      this.renderAreas();
      this.loadMeals();
    });
    this.el.categories.addEventListener('click', (ev) => {
      const card = ev.target.closest('[data-category]');
      if (!card) return;
      // clicking the active category again clears it
      this.state.category = this.state.category === card.dataset.category ? '' : card.dataset.category;
      this.renderCategories();
      this.loadMeals();
    });
    this.el.grid.addEventListener('click', (ev) => {
      const retry = ev.target.closest('[data-retry="meals"]');
      if (retry) { this.loadMeals(); return; }
      const card = ev.target.closest('[data-meal-id]');
      if (card) this.onOpenMeal(card.dataset.mealId);
    });
    this.el.search.addEventListener('input', debounce(() => {
      this.state.searchTerm = this.el.search.value;
      this.loadMeals();
    }, 400));
    this.el.viewAll.addEventListener('click', () => {
      this.state.showAllCategories = !this.state.showAllCategories;
      this.renderCategories();
    });
    this.el.gridBtn.addEventListener('click', () => this.setView('grid'));
    this.el.listBtn.addEventListener('click', () => this.setView('list'));
  }

  setView(mode) {
    this.state.viewMode = mode;
    this.el.gridBtn.className = `px-3 py-1.5 ${mode === 'grid' ? 'bg-white rounded-md shadow-sm' : ''}`;
    this.el.listBtn.className = `px-3 py-1.5 ${mode === 'list' ? 'bg-white rounded-md shadow-sm' : ''}`;
    this.renderMeals();
  }

  async init() {
    this.el.categories.innerHTML = Components.loading('Loading categories...');
    this.el.areas.innerHTML = '';
    const [cats, areas] = await Promise.all([this.meals.getCategories(), this.meals.getAreas()]);
    this.categoryList = cats;
    this.areaList = areas;
    this.renderCategories();
    this.renderAreas();
    await this.loadMeals();
  }

  renderCategories() {
    const list = this.state.showAllCategories ? this.categoryList : this.categoryList.slice(0, 12);
    this.el.categories.innerHTML = list.map((c) => Components.categoryCard(c, c.name === this.state.category)).join('');
    this.el.viewAll.innerHTML = this.state.showAllCategories
      ? 'Show less <i class="fa-solid fa-chevron-up text-xs"></i>'
      : 'View All <i class="fa-solid fa-chevron-right text-xs"></i>';
    this.el.viewAll.style.display = this.categoryList.length > 12 ? '' : 'none';
  }

  renderAreas() {
    const all = [{ name: '' }, ...this.areaList];
    this.el.areas.innerHTML = all.map((a) => Components.areaChip(a.name, a.name === this.state.area)).join('');
    const active = this.el.areas.querySelector('.bg-emerald-600');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  async fetchMeals() {
    const { category, area, searchTerm } = this.state;
    const term = searchTerm.trim();
    if (term) {
      let list = await this.meals.search(term);
      if (category) list = list.filter((m) => m.category === category);
      if (area) list = list.filter((m) => m.area === area);
      return list;
    }
    if (category && area) return this.meals.byCategoryAndArea(category, area);
    if (category) return this.meals.byCategory(category);
    if (area) return (await this.meals.byArea(area)).map((m) => ({ ...m, area: m.area || area }));
    return this.meals.getHomeMeals();
  }

  async loadMeals() {
    const id = ++this.requestId; // ignore answers of older, slower requests
    this.el.grid.innerHTML = Components.loading('Loading recipes...');
    try {
      const list = await this.fetchMeals();
      if (id !== this.requestId) return;
      this.total = list.length;
      this.state.meals = list.slice(0, CONFIG.MEALS_LIMIT);
      this.renderMeals();
    } catch (error) {
      if (id !== this.requestId) return;
      console.error(error);
      this.el.count.textContent = 'Could not load recipes';
      this.el.grid.innerHTML = Components.error(error.message, 'meals');
    }
  }

  renderMeals() {
    const list = this.state.meals;
    const listMode = this.state.viewMode === 'list';
    this.el.grid.className = listMode ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-4 gap-5';
    if (!list.length) {
      this.el.count.textContent = 'Showing 0 recipes';
      this.el.grid.innerHTML = Components.empty('No recipes found', 'Try another category, cuisine or search word.');
      return;
    }
    const extra = this.total > list.length ? ` of ${this.total}` : '';
    const filters = [this.state.category, this.state.area].filter(Boolean).join(' - ');
    this.el.count.textContent = `Showing ${list.length}${extra} recipes${filters ? ` (${filters})` : ''}`;
    this.el.grid.innerHTML = list.map((m) => Components.recipeCard(m, listMode)).join('');
  }
}
