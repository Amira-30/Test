import { ApiClient } from './apiClient.js';
import { FALLBACK_PRODUCT_CATEGORIES } from '../config.js';

// /products/search, /products/barcode/{code}, /products/categories,
// /products/category/{category}
export class ProductService {
  constructor(client = new ApiClient()) {
    this.client = client;
  }

  async getCategories() {
    try {
      const data = await this.client.request('/products/categories?limit=50', { cacheKey: 'pcats' });
      if (data.results?.length) return data.results;
    } catch (e) { console.warn('product categories failed, using fallback', e); }
    return FALLBACK_PRODUCT_CATEGORIES;
  }

  async search(query) {
    const data = await this.client.request(`/products/search?q=${encodeURIComponent(query.trim())}`, { cacheKey: `psearch:${query.trim().toLowerCase()}` });
    return data.results || [];
  }

  // Returns the product or null if the barcode does not exist (404).
  async byBarcode(code) {
    try {
      const data = await this.client.request(`/products/barcode/${encodeURIComponent(code.trim())}`, { cacheKey: `barcode:${code.trim()}` });
      return data.result || null;
    } catch (e) {
      if (e.status === 404) return null;
      throw e;
    }
  }

  // The upstream category endpoint is flaky (502). If it still fails
  // after the retries we search by the category name instead.
  async byCategory(category) {
    try {
      const data = await this.client.request(`/products/category/${encodeURIComponent(category.id)}?limit=24`, { cacheKey: `pcat:${category.id}`, retries: 1 });
      if (data.results?.length) return data.results;
    } catch (e) { console.warn('category endpoint failed, searching by name', e); }
    return this.search(category.name);
  }
}
