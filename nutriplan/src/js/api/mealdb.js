import { ApiClient } from './apiClient.js';
import { CONFIG, FALLBACK_AREAS, FALLBACK_CATEGORIES } from '../config.js';

// Everything about meals: /meals/search, /meals/filter, /meals/{id},
// /meals/categories, /meals/areas.
export class MealService {
  constructor(client = new ApiClient()) {
    this.client = client;
  }

  async getCategories() {
    try {
      const data = await this.client.request('/meals/categories', { cacheKey: 'categories' });
      if (data.results?.length) return data.results;
    } catch (e) { console.warn('categories failed, using fallback', e); }
    return FALLBACK_CATEGORIES;
  }

  async getAreas() {
    try {
      const data = await this.client.request('/meals/areas', { cacheKey: 'areas' });
      if (data.results?.length) return data.results;
    } catch (e) { console.warn('areas failed, using fallback', e); }
    return FALLBACK_AREAS;
  }

  // The first 25 meals for the home page (empty query = all meals, API limit 25).
  async getHomeMeals() {
    const data = await this.client.request(`/meals/search?q=&limit=${CONFIG.MEALS_LIMIT}`, { cacheKey: 'home' });
    return data.results || [];
  }

  async search(query) {
    const q = encodeURIComponent(query.trim());
    const data = await this.client.request(`/meals/search?q=${q}`, { cacheKey: `search:${query.trim().toLowerCase()}` });
    return data.results || [];
  }

  async byCategory(category) {
    const data = await this.client.request(`/meals/filter?category=${encodeURIComponent(category)}&limit=100`, { cacheKey: `cat:${category}` });
    return data.results || [];
  }

  async byArea(area) {
    const data = await this.client.request(`/meals/filter?area=${encodeURIComponent(area)}&limit=100`, { cacheKey: `area:${area}` });
    return data.results || [];
  }

  // The API ignores `area` when `category` is sent too, so combine the
  // two filters on our side: keep only the meals that are in BOTH lists.
  async byCategoryAndArea(category, area) {
    const [cat, ar] = await Promise.all([this.byCategory(category), this.byArea(area)]);
    const areaIds = new Set(ar.map((m) => String(m.id)));
    return cat.filter((m) => areaIds.has(String(m.id)))
      .map((m) => ({ ...m, area: m.area || area }));
  }

  async getById(id) {
    const data = await this.client.request(`/meals/${encodeURIComponent(id)}`, { cacheKey: `meal:${id}` });
    return data.result || null;
  }
}
