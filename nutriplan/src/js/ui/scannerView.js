import { Components } from './components.js';
import { Toast } from './toast.js';

// Product Scanner: search by name, look up by barcode, filter by Nutri-Score, browse categories.
export class ScannerView {
  constructor({ state, products, foodLog }) {
    this.state = state;
    this.products = products;
    this.foodLog = foodLog;
    this.el = {
      nameInput: document.getElementById('product-search-input'),
      barcodeInput: document.getElementById('barcode-input'),
      searchBtn: document.getElementById('search-product-btn'),
      lookupBtn: document.getElementById('lookup-barcode-btn'),
      grid: document.getElementById('products-grid'),
      count: document.getElementById('products-count'),
      cats: document.getElementById('product-categories'),
      filters: document.querySelectorAll('.nutri-score-filter'),
    };
    this.categories = [];
    this.lastRetry = null;
    this.requestId = 0;
    this.bind();
    this.renderIdle();
  }

  bind() {
    this.el.searchBtn.addEventListener('click', () => this.searchByName());
    this.el.nameInput.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') this.searchByName(); });
    this.el.lookupBtn.addEventListener('click', () => this.lookupBarcode());
    this.el.barcodeInput.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') this.lookupBarcode(); });
    this.el.filters.forEach((btn) => btn.addEventListener('click', () => {
      this.state.nutriGrade = btn.dataset.grade;
      this.markFilter();
      this.renderProducts();
    }));
    this.el.cats.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-cat-id]');
      if (btn) this.loadCategory(this.categories.find((c) => c.id === btn.dataset.catId));
    });
    this.el.grid.addEventListener('click', (ev) => {
      const retry = ev.target.closest('[data-retry="products"]');
      if (retry && this.lastRetry) { this.lastRetry(); return; }
      const add = ev.target.closest('.log-product-btn');
      if (add) this.logProduct(add.dataset.barcode);
    });
  }

  async init() {
    this.categories = await this.products.getCategories();
    const palette = [
      ['bg-emerald-100 text-emerald-700 hover:bg-emerald-200', 'fa-cookie'], ['bg-blue-100 text-blue-700 hover:bg-blue-200', 'fa-glass-water'],
      ['bg-amber-100 text-amber-700 hover:bg-amber-200', 'fa-bread-slice'], ['bg-purple-100 text-purple-700 hover:bg-purple-200', 'fa-ice-cream'],
      ['bg-rose-100 text-rose-700 hover:bg-rose-200', 'fa-cheese'],
    ];
    this.el.cats.innerHTML = this.categories.map((c, i) => {
      const [cls, icon] = palette[i % palette.length];
      return `<button data-cat-id="${c.id}" class="product-category-btn px-4 py-2 ${cls} rounded-lg text-sm font-medium whitespace-nowrap transition-all"><i class="fa-solid ${icon} mr-1.5"></i>${c.name}</button>`;
    }).join('');
  }

  renderIdle() {
    this.el.count.textContent = 'Search for products to see results';
    this.el.grid.innerHTML = Components.empty('Search for a product', 'Type a name (Pepsi, Nutella...) or a barcode, then press Search or Lookup.', 'fa-barcode');
  }

  markFilter() {
    const colors = { '': 'bg-emerald-600 text-white', a: 'bg-green-100 text-green-700 hover:bg-green-200', b: 'bg-lime-100 text-lime-700 hover:bg-lime-200', c: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200', d: 'bg-orange-100 text-orange-700 hover:bg-orange-200', e: 'bg-red-100 text-red-700 hover:bg-red-200' };
    const strong = { a: 'bg-green-600 text-white', b: 'bg-lime-600 text-white', c: 'bg-yellow-500 text-white', d: 'bg-orange-500 text-white', e: 'bg-red-600 text-white', '': 'bg-emerald-600 text-white' };
    this.el.filters.forEach((btn) => {
      const g = btn.dataset.grade;
      const active = g === this.state.nutriGrade;
      btn.className = `nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all ${active ? strong[g] : (g === '' ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : colors[g])}`;
    });
  }

  async run(promiseFactory, label) {
    const id = ++this.requestId;
    this.lastRetry = () => this.run(promiseFactory, label);
    this.el.count.textContent = 'Loading...';
    this.el.grid.innerHTML = Components.loading(label);
    try {
      const list = await promiseFactory();
      if (id !== this.requestId) return;
      this.state.products = list;
      this.renderProducts();
    } catch (error) {
      if (id !== this.requestId) return;
      console.error(error);
      this.el.count.textContent = 'Could not load products';
      this.el.grid.innerHTML = Components.error(error.message, 'products');
    }
  }

  searchByName() {
    const q = this.el.nameInput.value.trim();
    if (!q) { Toast.show('Type a product name first', 'warning'); return; }
    this.run(() => this.products.search(q), 'Searching products...');
  }

  lookupBarcode() {
    const code = this.el.barcodeInput.value.replace(/\s+/g, '');
    if (!/^\d{4,14}$/.test(code)) { Toast.show('Enter a valid barcode (digits only)', 'warning'); return; }
    this.run(async () => {
      const p = await this.products.byBarcode(code);
      return p ? [p] : [];
    }, 'Looking up barcode...');
  }

  loadCategory(category) {
    if (!category) return;
    this.run(() => this.products.byCategory(category), `Loading ${category.name}...`);
  }

  renderProducts() {
    this.markFilter();
    const all = this.state.products;
    const grade = this.state.nutriGrade;
    const list = grade ? all.filter((p) => String(p.nutritionGrade).toLowerCase() === grade) : all;
    if (!all.length) {
      this.el.count.textContent = '0 products found';
      this.el.grid.innerHTML = Components.empty('No products found', 'Check the spelling or the barcode and try again.', 'fa-box-open');
      return;
    }
    this.el.count.textContent = `${list.length} product${list.length === 1 ? '' : 's'}${grade ? ` (Nutri-Score ${grade.toUpperCase()})` : ''}`;
    this.el.grid.innerHTML = list.length
      ? list.map((p) => Components.productCard(p)).join('')
      : Components.empty('No products with this Nutri-Score', 'Choose "All" to see every result.', 'fa-filter');
  }

  logProduct(barcode) {
    const p = this.state.products.find((x) => String(x.barcode) === String(barcode));
    if (!p) return;
    const n = p.nutrients || {};
    this.foodLog.add({
      type: 'product', refId: p.barcode, name: p.name || 'Product', image: p.image || '', unit: '100g',
      calories: n.calories, protein: n.protein, carbs: n.carbs, fat: n.fat, servings: 1,
    });
    Toast.show(`${p.name || 'Product'} added to your Food Log`);
  }
}
