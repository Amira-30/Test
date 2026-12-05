import { CONFIG } from '../config.js';
import { round, todayKey } from '../utils/helpers.js';

// All Food Log data lives in LocalStorage (no API for it).
// Stored shape: { items: [ { uid, type, refId, name, image, servings,
//   calories, protein, carbs, fat, date, loggedAt } ] }
// calories/protein/carbs/fat are per ONE serving; totals multiply by servings.
export class FoodLogStore {
  constructor(key = CONFIG.STORAGE_KEYS.FOOD_LOG) {
    this.key = key;
    this.listeners = new Set();
    this.data = this.load();
  }

  load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(this.key) || 'null');
      if (parsed && Array.isArray(parsed.items)) return parsed;
    } catch { /* corrupted data: start fresh */ }
    return { items: [] };
  }

  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch (e) { console.warn('could not save food log', e); }
    this.listeners.forEach((fn) => fn(this));
  }

  onChange(fn) { this.listeners.add(fn); }

  add({ type, refId = null, name, image = '', calories = 0, protein = 0, carbs = 0, fat = 0, servings = 1, unit = 'serving' }) {
    const item = {
      uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type, refId, name, image, unit,
      servings: Number(servings) || 1,
      calories: round(calories, 1), protein: round(protein, 1), carbs: round(carbs, 1), fat: round(fat, 1),
      date: todayKey(),
      loggedAt: new Date().toISOString(),
    };
    this.data.items.push(item);
    this.save();
    return item;
  }

  remove(uid) {
    this.data.items = this.data.items.filter((i) => i.uid !== uid);
    this.save();
  }

  changeServings(uid, delta) {
    const item = this.data.items.find((i) => i.uid === uid);
    if (!item) return;
    item.servings = Math.max(0.5, round(item.servings + delta, 1));
    this.save();
  }

  clearToday() {
    const today = todayKey();
    this.data.items = this.data.items.filter((i) => i.date !== today);
    this.save();
  }

  itemsFor(date = todayKey()) {
    return this.data.items.filter((i) => i.date === date);
  }

  static totalsOf(items) {
    return items.reduce((t, i) => ({
      calories: t.calories + i.calories * i.servings,
      protein: t.protein + i.protein * i.servings,
      carbs: t.carbs + i.carbs * i.servings,
      fat: t.fat + i.fat * i.servings,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }

  totalsFor(date = todayKey()) {
    const t = FoodLogStore.totalsOf(this.itemsFor(date));
    return { calories: round(t.calories), protein: round(t.protein, 1), carbs: round(t.carbs, 1), fat: round(t.fat, 1) };
  }

  // Last 7 days (oldest first) for the weekly chart.
  weekly() {
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = todayKey(d);
      days.push({ key, label: d.toLocaleDateString('en-US', { weekday: 'short' }), ...this.totalsFor(key) });
    }
    return days;
  }
}
