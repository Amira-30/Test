import { CONFIG } from '../config.js';

// Base HTTP client: timeout, retries, JSON parsing and a small
// localStorage cache that is used ONLY when the network request fails.
export class ApiClient {
  constructor(baseUrl = CONFIG.API_BASE) {
    this.baseUrl = baseUrl;
    this.memory = new Map();
  }

  async request(path, { method = 'GET', headers = {}, body, cacheKey = null, retries = CONFIG.RETRIES } = {}) {
    const url = `${this.baseUrl}${path}`;
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(url, {
          method,
          headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });
        clearTimeout(timer);
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          if (cacheKey) this.writeCache(cacheKey, data);
          return data;
        }
        const err = new Error(data.error || `Request failed (${res.status})`);
        err.status = res.status;
        // 4xx (not found, bad key) will not be fixed by retrying.
        if (res.status >= 400 && res.status < 500) throw err;
        lastError = err;
      } catch (error) {
        clearTimeout(timer);
        if (error.status && error.status < 500) throw error;
        lastError = error;
      }
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
    // All attempts failed: fall back to the last good copy if we have one.
    if (cacheKey) {
      const cached = this.readCache(cacheKey);
      if (cached) {
        cached.__fromCache = true;
        return cached;
      }
    }
    throw lastError || new Error('Network error');
  }

  readCache(key) {
    try {
      const all = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.API_CACHE) || '{}');
      return all[key] || null;
    } catch {
      return null;
    }
  }

  writeCache(key, data) {
    try {
      const all = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.API_CACHE) || '{}');
      all[key] = data;
      // keep the cache small: remember the 40 newest keys only
      const keys = Object.keys(all);
      if (keys.length > 40) delete all[keys[0]];
      localStorage.setItem(CONFIG.STORAGE_KEYS.API_CACHE, JSON.stringify(all));
    } catch {
      /* storage full or blocked: caching is optional */
    }
  }
}
