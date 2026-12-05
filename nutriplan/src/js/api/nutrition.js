import { ApiClient } from './apiClient.js';
import { CONFIG } from '../config.js';
import { round } from '../utils/helpers.js';

// POST /nutrition/analyze  (needs the x-api-key header)
// Returns { source: 'api' | 'estimate', servings, perServing:{...} }
export class NutritionService {
  constructor(client = new ApiClient()) {
    this.client = client;
  }

  async analyzeMeal(meal) {
    const ingredients = (meal.ingredients || [])
      .map((i) => `${i.measure || ''} ${i.ingredient || ''}`.trim())
      .filter(Boolean);
    try {
      const res = await this.client.request('/nutrition/analyze', {
        method: 'POST',
        headers: { 'x-api-key': CONFIG.USDA_API_KEY },
        body: { recipeName: meal.name, ingredients },
        cacheKey: `nutrition:${meal.id}`,
        retries: 0,
      });
      const d = res.data;
      if (d?.perServing) {
        return { source: 'api', servings: d.servings || 1, perServing: d.perServing, totals: d.totals || null };
      }
    } catch (e) { console.warn('nutrition analyze failed, using estimate', e); }
    return this.estimate(meal);
  }

  // Rough numbers when the nutrition service is unavailable, so the
  // panel (and the Log button) still work. Clearly labelled as an estimate.
  estimate(meal) {
    const base = {
      Beef: [520, 38, 22, 28], Chicken: [430, 40, 20, 18], Dessert: [380, 5, 52, 16],
      Lamb: [540, 36, 18, 32], Pasta: [520, 20, 70, 16], Pork: [500, 34, 20, 28],
      Seafood: [380, 34, 18, 16], Side: [220, 6, 30, 8], Starter: [240, 9, 24, 12],
      Vegan: [330, 12, 48, 10], Vegetarian: [350, 14, 46, 12], Breakfast: [380, 16, 44, 14],
      Goat: [480, 36, 18, 26],
    }[meal.category] || [400, 18, 40, 16];
    const [calories, protein, carbs, fat] = base;
    return {
      source: 'estimate',
      servings: 4,
      perServing: {
        calories, protein, carbs, fat, fiber: 4, sugar: round(carbs * 0.2), saturatedFat: round(fat * 0.3),
        cholesterol: 60, sodium: 600,
      },
      totals: null,
    };
  }
}
