// Holds what the user is currently looking at. Views read from here,
// the App writes to it.
export class AppState {
  constructor() {
    this.page = 'home';          // home | meal | scanner | foodlog
    this.category = '';          // selected meal category ('' = all)
    this.area = '';              // selected cuisine ('' = all)
    this.searchTerm = '';        // text in the meal search box
    this.viewMode = 'grid';      // grid | list
    this.showAllCategories = false;
    this.meals = [];             // meals currently displayed
    this.currentMeal = null;     // meal open in the details page
    this.currentNutrition = null;
    this.products = [];          // products from the last scanner result
    this.nutriGrade = '';        // selected Nutri-Score filter
  }
}
