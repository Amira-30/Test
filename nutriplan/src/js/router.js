// Hash router: the URL changes with each tab so a page can be shared.
//   #home          -> Meals & Recipes
//   #meal/52772    -> Meal details
//   #scanner       -> Product Scanner
//   #foodlog       -> Food Log
export class Router {
  constructor(onRoute) {
    this.onRoute = onRoute;
    window.addEventListener('hashchange', () => this.resolve());
  }

  static parse(hash = window.location.hash) {
    const clean = hash.replace(/^#\/?/, '');
    const [name, param] = clean.split('/');
    switch (name) {
      case 'meal': return param ? { page: 'meal', id: decodeURIComponent(param) } : { page: 'home' };
      case 'scanner': return { page: 'scanner' };
      case 'foodlog': return { page: 'foodlog' };
      default: return { page: 'home' };
    }
  }

  static href(page, id) {
    return page === 'meal' ? `#meal/${encodeURIComponent(id)}` : `#${page}`;
  }

  go(page, id) {
    const target = Router.href(page, id);
    if (window.location.hash === target) this.resolve();
    else window.location.hash = target;
  }

  resolve() {
    this.onRoute(Router.parse());
  }
}
