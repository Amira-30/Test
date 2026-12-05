// كل وجبة = Object، وكل التفاصيل جواها (ingredients/instructions/tips = Arrays، nutrition = Object)
const meals = [
  {
    name: "Creamy Spaghetti Carbonara", nameAr: "سباغيتي كاربونارا",
    description: "A classic Italian pasta dish with eggs, cheese, and crispy beef bacon",
    image: "images/creamy-spaghetti-carbonara.jpg",
    prepTime: "15 min", cookTime: "20 min", totalTime: 35, servings: "4 people",
    difficulty: "Easy", category: "Italian", ratingsAverage: 4.8, ratingsQuantity: 234,
    ingredients: ["400g spaghetti pasta", "200g beef bacon (halal), diced", "4 large eggs", "100g Pecorino Romano cheese, grated", "50g Parmesan cheese, grated", "Freshly ground black pepper", "Salt for pasta water"],
    instructions: [
      "Bring a large pot of salted water to boil. Cook the spaghetti until al dente.",
      "While the pasta cooks, fry the diced beef bacon in a skillet over medium heat until crispy, about 5-7 minutes.",
      "Whisk the eggs with the grated cheeses and plenty of black pepper in a bowl.",
      "Reserve 1 cup of pasta water, then drain the pasta and add it to the skillet.",
      "Remove the skillet from the heat, pour in the egg mixture and toss fast. Add pasta water until creamy.",
      "Serve right away with extra cheese and pepper."
    ],
    nutrition: { calories: "520 kcal", protein: "28g", carbs: "62g", fat: "18g", fiber: "3g", sodium: "680mg" },
    tips: ["Use room temperature eggs for a smoother sauce", "Work quickly so the eggs do not scramble", "Save extra pasta water, it makes the sauce creamy", "Never add cream, real carbonara uses eggs only"]
  },
  {
    name: "Thai Red Curry", nameAr: "كاري تايلاندي أحمر",
    description: "Fragrant coconut curry with chicken, basil and chili",
    image: "images/thai-green-curry.jpg",
    prepTime: "20 min", cookTime: "25 min", totalTime: 45, servings: "4 people",
    difficulty: "Medium", category: "Asian", ratingsAverage: 4.7, ratingsQuantity: 156,
    ingredients: [
      "500g chicken breast, sliced",
      "3 tbsp red curry paste",
      "400ml coconut milk",
      "1 red bell pepper, sliced",
      "1 tbsp fish sauce",
      "1 tsp sugar",
      "Fresh basil leaves",
      "Jasmine rice to serve"
    ],
    instructions: [
      "Fry the curry paste in a little coconut cream for 2 minutes.",
      "Add the chicken and stir until it changes color.",
      "Pour in the rest of the coconut milk and simmer for 10 minutes.",
      "Add the pepper, fish sauce and sugar and cook 8 more minutes.",
      "Stir in the basil and serve over rice."
    ],
    nutrition: { calories: "480 kcal", protein: "34g", carbs: "22g", fat: "28g", fiber: "4g", sodium: "850mg" },
    tips: [
      "Use full-fat coconut milk for a richer curry",
      "Add basil off the heat to keep its aroma"
    ]
  },
  {
    name: "Classic Beef Burger", nameAr: "برجر لحم كلاسيك",
    description: "Juicy homemade beef patty with cheese and fresh toppings",
    image: "images/classic-beef-burger.jpg",
    prepTime: "15 min", cookTime: "10 min", totalTime: 25, servings: "4 people",
    difficulty: "Easy", category: "American", ratingsAverage: 4.6, ratingsQuantity: 312,
    ingredients: ["600g ground beef (20% fat)", "4 burger buns", "4 slices cheddar cheese", "1 tomato, sliced", "Lettuce leaves", "1 onion, sliced", "Pickles", "Salt and black pepper", "Ketchup and mustard"],
    instructions: [
      "Divide the beef into 4 balls and press them into patties slightly wider than the buns.",
      "Season both sides generously with salt and pepper.",
      "Cook on a hot grill pan 4 minutes per side. Add the cheese in the last minute.",
      "Toast the buns on the pan for 1 minute.",
      "Build the burgers with sauce, lettuce, tomato, onion and pickles."
    ],
    nutrition: { calories: "650 kcal", protein: "38g", carbs: "42g", fat: "34g", fiber: "3g", sodium: "910mg" },
    tips: ["Do not overwork the meat or the patty gets tough", "Press a small dent in the center so it stays flat", "Let the patty rest 2 minutes before serving"]
  },
  {
    name: "Mediterranean Quinoa Bowl", nameAr: "بول الكينوا المتوسطي",
    description: "A light and healthy bowl with quinoa, veggies and feta",
    image: "images/mediterranean-quinoa-bowl.jpg",
    prepTime: "15 min", cookTime: "15 min", totalTime: 30, servings: "2 people",
    difficulty: "Easy", category: "Mediterranean", ratingsAverage: 4.5, ratingsQuantity: 98,
    ingredients: ["1 cup quinoa", "1 cucumber, diced", "1 cup cherry tomatoes, halved", "1/2 cup kalamata olives", "100g feta cheese", "1 can chickpeas, drained", "3 tbsp olive oil", "Juice of 1 lemon", "1 tsp dried oregano"],
    instructions: [
      "Rinse the quinoa and cook it in 2 cups of water for 15 minutes. Let it cool a little.",
      "Whisk the olive oil, lemon juice, oregano, salt and pepper.",
      "Mix the quinoa with the vegetables, olives and chickpeas.",
      "Pour the dressing over the bowl, toss, and top with crumbled feta."
    ],
    nutrition: { calories: "430 kcal", protein: "16g", carbs: "52g", fat: "18g", fiber: "9g", sodium: "560mg" },
    tips: ["Rinse the quinoa well to remove the bitter taste", "It keeps in the fridge for 3 days, great for meal prep"]
  },
  {
    name: "Chicken Tikka Masala", nameAr: "تيكا ماسالا بالدجاج",
    description: "Tender grilled chicken in a creamy spiced tomato sauce",
    image: "images/chicken-tikka-masala.jpg",
    prepTime: "30 min", cookTime: "40 min", totalTime: 70, servings: "4 people",
    difficulty: "Medium", category: "Asian", ratingsAverage: 4.9, ratingsQuantity: 421,
    ingredients: ["700g chicken thighs, cubed", "1 cup plain yogurt", "2 tbsp tikka masala spice mix", "1 onion, finely chopped", "4 cloves garlic, minced", "1 tbsp grated ginger", "400g crushed tomatoes", "1/2 cup heavy cream", "Fresh cilantro", "Basmati rice or naan to serve"],
    instructions: [
      "Marinate the chicken in yogurt and half the spice mix for at least 30 minutes.",
      "Sear the chicken in a hot pan until browned on all sides, then set it aside.",
      "In the same pan, cook the onion until soft, then add garlic, ginger and the rest of the spices.",
      "Add the crushed tomatoes and simmer 15 minutes.",
      "Return the chicken, stir in the cream and cook 10 more minutes.",
      "Top with cilantro and serve with rice or naan."
    ],
    nutrition: { calories: "540 kcal", protein: "40g", carbs: "20g", fat: "32g", fiber: "3g", sodium: "890mg" },
    tips: ["Marinate overnight for the best flavor", "Chicken thighs stay juicier than breast", "A pinch of sugar balances the tomato acidity"]
  },
  {
    name: "Margherita Pizza", nameAr: "بيتزا مارجريتا",
    description: "Simple Neapolitan pizza with tomato, mozzarella and basil",
    image: "images/margherita-pizza.jpg",
    prepTime: "90 min", cookTime: "12 min", totalTime: 102, servings: "2 people",
    difficulty: "Medium", category: "Italian", ratingsAverage: 4.8, ratingsQuantity: 275,
    ingredients: ["300g bread flour", "200ml warm water", "1 tsp instant yeast", "1 tsp salt", "200g crushed tomatoes", "200g fresh mozzarella", "Fresh basil leaves", "2 tbsp olive oil"],
    instructions: [
      "Mix flour, yeast, salt and water and knead for 10 minutes until smooth.",
      "Cover the dough and let it rise for 1 hour.",
      "Heat the oven to its highest temperature with a baking tray inside.",
      "Stretch the dough, spread the tomatoes and add torn mozzarella.",
      "Bake 10-12 minutes until the crust is golden. Top with basil and olive oil."
    ],
    nutrition: { calories: "720 kcal", protein: "30g", carbs: "98g", fat: "22g", fiber: "5g", sodium: "1100mg" },
    tips: ["A very hot oven is the secret to a crisp crust", "Drain the mozzarella so the pizza is not soggy"]
  },
  {
    name: "Chickpea Veggie Tacos", nameAr: "تاكو الحمص بالخضار",
    description: "Soft tacos with roasted chickpeas, avocado and lime",
    image: "images/beef-tacos.jpg",
    prepTime: "15 min", cookTime: "20 min", totalTime: 35, servings: "4 people",
    difficulty: "Easy", category: "American", ratingsAverage: 4.5, ratingsQuantity: 143,
    ingredients: [
      "8 small tortillas",
      "1 can chickpeas, drained",
      "1 tsp smoked paprika",
      "1 tsp cumin",
      "2 avocados, sliced",
      "1 cup shredded cabbage",
      "1/2 cup sour cream or yogurt",
      "2 limes",
      "Fresh cilantro"
    ],
    instructions: [
      "Toss the chickpeas with paprika, cumin, oil and salt, and roast at 200C for 20 minutes.",
      "Warm the tortillas in a dry pan.",
      "Fill each tortilla with chickpeas, cabbage and avocado.",
      "Top with yogurt, cilantro and a squeeze of lime."
    ],
    nutrition: { calories: "420 kcal", protein: "13g", carbs: "48g", fat: "20g", fiber: "12g", sodium: "540mg" },
    tips: [
      "Roast the chickpeas until crispy",
      "Add pickled onions for extra crunch"
    ]
  },
  {
    name: "Caesar Salad", nameAr: "سلطة سيزر",
    description: "Crisp romaine with parmesan, croutons and creamy dressing",
    image: "images/caesar-salad.jpg",
    prepTime: "15 min", cookTime: "10 min", totalTime: 25, servings: "2 people",
    difficulty: "Easy", category: "Mediterranean", ratingsAverage: 4.4, ratingsQuantity: 89,
    ingredients: ["1 large romaine lettuce", "2 grilled chicken breasts, sliced", "1/2 cup parmesan shavings", "1 cup croutons", "1/3 cup mayonnaise", "1 tbsp lemon juice", "1 tsp Dijon mustard", "1 clove garlic, grated"],
    instructions: [
      "Whisk the mayonnaise, lemon juice, mustard, garlic and half of the parmesan into a dressing.",
      "Tear the romaine into bite-size pieces and put it in a large bowl.",
      "Toss the leaves with the dressing until coated.",
      "Top with chicken, croutons and the remaining parmesan."
    ],
    nutrition: { calories: "390 kcal", protein: "32g", carbs: "16g", fat: "22g", fiber: "3g", sodium: "740mg" },
    tips: ["Wash and dry the lettuce well so the dressing sticks", "Add the croutons last to keep them crunchy"]
  },
  {
    name: "Pad Thai", nameAr: "باد تاي",
    description: "Stir-fried rice noodles with shrimp, egg and peanuts",
    image: "images/pad-thai.jpg",
    prepTime: "20 min", cookTime: "15 min", totalTime: 35, servings: "3 people",
    difficulty: "Medium", category: "Asian", ratingsAverage: 4.7, ratingsQuantity: 201,
    ingredients: ["250g flat rice noodles", "300g shrimp, peeled", "2 eggs", "3 tbsp tamarind paste", "2 tbsp fish sauce", "2 tbsp brown sugar", "1 cup bean sprouts", "3 spring onions", "1/4 cup crushed peanuts", "1 lime"],
    instructions: [
      "Soak the noodles in warm water for 20 minutes, then drain.",
      "Mix the tamarind, fish sauce and sugar to make the sauce.",
      "Stir-fry the shrimp in a hot wok for 2 minutes and push them aside.",
      "Scramble the eggs in the wok, then add the noodles and the sauce.",
      "Toss in the bean sprouts and spring onions for 1 minute.",
      "Serve with peanuts and a lime wedge."
    ],
    nutrition: { calories: "560 kcal", protein: "27g", carbs: "78g", fat: "16g", fiber: "4g", sodium: "1020mg" },
    tips: ["Do not oversoak the noodles, they cook more in the wok", "Use a very hot wok and cook in small batches"]
  },
  {
    name: "Creamy Tomato Soup", nameAr: "شوربة الطماطم الكريمي",
    description: "Smooth roasted tomato soup finished with a swirl of cream",
    image: "images/french-onion-soup.jpg",
    prepTime: "10 min", cookTime: "30 min", totalTime: 40, servings: "4 people",
    difficulty: "Easy", category: "Mediterranean", ratingsAverage: 4.6, ratingsQuantity: 118,
    ingredients: [
      "1kg ripe tomatoes, halved",
      "1 onion, chopped",
      "3 cloves garlic",
      "500ml vegetable broth",
      "1/2 cup cream",
      "2 tbsp olive oil",
      "Fresh basil or parsley",
      "Salt and pepper"
    ],
    instructions: [
      "Roast the tomatoes, onion and garlic with olive oil at 200C for 25 minutes.",
      "Transfer to a pot, add the broth and simmer for 10 minutes.",
      "Blend until smooth.",
      "Stir in the cream, season, and serve with basil on top."
    ],
    nutrition: { calories: "210 kcal", protein: "5g", carbs: "20g", fat: "13g", fiber: "4g", sodium: "610mg" },
    tips: [
      "Roasting the tomatoes gives a deeper flavor",
      "Serve with toasted bread"
    ]
  },
  {
    name: "Lasagna Bolognese", nameAr: "لازانيا بولونيز",
    description: "Layers of pasta, rich meat sauce and creamy bechamel",
    image: "images/lasagna-bolognese.jpg",
    prepTime: "40 min", cookTime: "50 min", totalTime: 90, servings: "6 people",
    difficulty: "Hard", category: "Italian", ratingsAverage: 4.9, ratingsQuantity: 356,
    ingredients: ["12 lasagna sheets", "500g ground beef", "1 onion and 1 carrot, finely chopped", "700g tomato passata", "500ml bechamel sauce", "200g mozzarella, grated", "50g parmesan", "2 cloves garlic", "Olive oil, salt, pepper"],
    instructions: [
      "Cook the onion, carrot and garlic in olive oil for 5 minutes.",
      "Add the beef and brown it, then pour in the passata and simmer for 30 minutes.",
      "Spread a little sauce in a baking dish and cover it with lasagna sheets.",
      "Layer meat sauce, bechamel and mozzarella. Repeat until everything is used.",
      "Finish with bechamel and parmesan and bake at 180C for 40 minutes.",
      "Rest for 10 minutes before cutting."
    ],
    nutrition: { calories: "610 kcal", protein: "34g", carbs: "50g", fat: "29g", fiber: "4g", sodium: "930mg" },
    tips: ["Resting the lasagna makes the slices hold together", "The sauce tastes even better the next day"]
  },
  {
    name: "Shrimp Scampi", nameAr: "جمبري سكامبي",
    description: "Garlicky butter shrimp tossed with linguine and lemon",
    image: "images/shrimp-scampi.jpg",
    prepTime: "10 min", cookTime: "15 min", totalTime: 25, servings: "3 people",
    difficulty: "Easy", category: "Seafood", ratingsAverage: 4.7, ratingsQuantity: 164,
    ingredients: ["400g linguine", "500g large shrimp, peeled", "4 tbsp butter", "5 cloves garlic, minced", "Juice and zest of 1 lemon", "1/4 cup chicken broth", "Chili flakes", "Chopped parsley"],
    instructions: [
      "Cook the linguine in salted water until al dente and drain.",
      "Melt the butter in a pan and cook the garlic for 1 minute.",
      "Add the shrimp and cook 2 minutes per side until pink.",
      "Pour in the broth and lemon juice and simmer for 2 minutes.",
      "Toss the pasta in the pan, then add lemon zest, chili flakes and parsley."
    ],
    nutrition: { calories: "560 kcal", protein: "32g", carbs: "64g", fat: "19g", fiber: "3g", sodium: "710mg" },
    tips: ["Do not overcook the shrimp, they turn rubbery", "Finish with fresh lemon for brightness"]
  },
  {
    name: "Vegetable Chow Mein", nameAr: "نودلز بالخضار",
    description: "Stir-fried noodles with crunchy vegetables in a savory sauce",
    image: "images/vegetable-curry.jpg",
    prepTime: "15 min", cookTime: "10 min", totalTime: 25, servings: "3 people",
    difficulty: "Easy", category: "Asian", ratingsAverage: 4.4, ratingsQuantity: 77,
    ingredients: [
      "250g egg noodles",
      "1 carrot, julienned",
      "1 cup cabbage, shredded",
      "1 bell pepper, sliced",
      "3 cloves garlic, minced",
      "3 tbsp soy sauce",
      "1 tbsp oyster-style vegetarian sauce",
      "1 tbsp sesame oil",
      "2 spring onions"
    ],
    instructions: [
      "Boil the noodles for 3 minutes, drain and toss with a little oil.",
      "Stir-fry the garlic and vegetables in a hot wok for 3 minutes.",
      "Add the noodles, soy sauce and vegetarian sauce.",
      "Toss for 3 more minutes, then finish with sesame oil and spring onions."
    ],
    nutrition: { calories: "390 kcal", protein: "11g", carbs: "62g", fat: "10g", fiber: "5g", sodium: "960mg" },
    tips: [
      "Keep the vegetables crunchy, do not overcook",
      "Cook in small batches for the best wok flavor"
    ]
  },
  {
    name: "Grilled Ribeye Steak", nameAr: "ستيك ريب آي مشوي",
    description: "Seared ribeye with garlic butter, cooked to your liking",
    image: "images/bbq-pulled-beef.jpg",
    prepTime: "10 min", cookTime: "12 min", totalTime: 22, servings: "2 people",
    difficulty: "Medium", category: "American", ratingsAverage: 4.8, ratingsQuantity: 289,
    ingredients: [
      "2 ribeye steaks (about 300g each)",
      "2 tbsp butter",
      "3 cloves garlic, crushed",
      "2 sprigs rosemary",
      "1 tbsp olive oil",
      "Coarse salt and black pepper",
      "Roasted potatoes to serve"
    ],
    instructions: [
      "Take the steaks out of the fridge 30 minutes before cooking and season generously.",
      "Heat the oil in a cast iron pan until smoking.",
      "Sear the steaks 3-4 minutes per side for medium-rare.",
      "Add the butter, garlic and rosemary and baste for 1 minute.",
      "Rest the steaks for 5 minutes before slicing."
    ],
    nutrition: { calories: "690 kcal", protein: "52g", carbs: "2g", fat: "52g", fiber: "0g", sodium: "640mg" },
    tips: [
      "Resting the meat keeps it juicy",
      "Use a very hot pan for a good crust"
    ]
  },
  {
    name: "Vegetable Samosas", nameAr: "سمبوسة الخضار",
    description: "Crispy pastry triangles filled with spiced potatoes and peas",
    image: "images/greek-moussaka.jpg",
    prepTime: "40 min", cookTime: "20 min", totalTime: 60, servings: "6 people",
    difficulty: "Medium", category: "Asian", ratingsAverage: 4.6, ratingsQuantity: 132,
    ingredients: [
      "12 samosa pastry sheets",
      "3 potatoes, boiled and mashed",
      "1/2 cup green peas",
      "1 tsp cumin seeds",
      "1 tsp garam masala",
      "1/2 tsp turmeric",
      "1 green chili, chopped",
      "Oil for frying"
    ],
    instructions: [
      "Toast the cumin seeds in a little oil, add the chili, spices, peas and mashed potato and mix well. Let it cool.",
      "Cut each sheet in half and fold it into a cone.",
      "Fill the cone with the potato mixture and seal the edges with water.",
      "Fry in medium-hot oil for 4-5 minutes until golden and crisp.",
      "Serve hot with mint chutney."
    ],
    nutrition: { calories: "310 kcal", protein: "6g", carbs: "42g", fat: "13g", fiber: "4g", sodium: "420mg" },
    tips: [
      "Let the filling cool fully before filling the pastry",
      "Fry on medium heat so the pastry cooks through"
    ]
  },
  {
    name: "Rainbow Chicken Bowl", nameAr: "بول الدجاج الملون",
    description: "Grilled chicken over crunchy rainbow vegetables with a light dressing",
    image: "images/teriyaki-chicken-bowl.jpg",
    prepTime: "15 min", cookTime: "15 min", totalTime: 30, servings: "2 people",
    difficulty: "Easy", category: "Asian", ratingsAverage: 4.6, ratingsQuantity: 175,
    ingredients: [
      "400g chicken breast",
      "1 cup red cabbage, shredded",
      "1 carrot, grated",
      "1 cucumber, sliced",
      "1 cup cooked rice",
      "3 tbsp soy sauce",
      "1 tbsp honey",
      "1 tbsp lime juice",
      "Sesame seeds"
    ],
    instructions: [
      "Marinate the chicken in soy sauce, honey and lime juice for 10 minutes.",
      "Grill the chicken 6-7 minutes per side and slice it.",
      "Arrange the rice and vegetables in bowls.",
      "Top with chicken and drizzle with the leftover sauce. Add sesame seeds."
    ],
    nutrition: { calories: "470 kcal", protein: "40g", carbs: "52g", fat: "10g", fiber: "5g", sodium: "900mg" },
    tips: [
      "Slice the chicken against the grain",
      "Use any vegetables you have at home"
    ]
  },
  {
    name: "Caprese Sandwich", nameAr: "ساندويتش كابريزي",
    description: "Fresh mozzarella, tomato and basil on toasted ciabatta",
    image: "images/caprese-sandwich.jpg",
    prepTime: "10 min", cookTime: "5 min", totalTime: 15, servings: "2 people",
    difficulty: "Easy", category: "Italian", ratingsAverage: 4.3, ratingsQuantity: 64,
    ingredients: ["2 ciabatta rolls", "200g fresh mozzarella, sliced", "2 ripe tomatoes, sliced", "Fresh basil leaves", "2 tbsp pesto", "1 tbsp balsamic glaze", "Salt and pepper"],
    instructions: [
      "Slice the rolls and toast them lightly.",
      "Spread pesto on both halves.",
      "Layer mozzarella, tomato and basil, then season with salt and pepper.",
      "Drizzle with balsamic glaze and close the sandwich."
    ],
    nutrition: { calories: "450 kcal", protein: "21g", carbs: "40g", fat: "23g", fiber: "3g", sodium: "690mg" },
    tips: ["Use really ripe tomatoes", "Pat the mozzarella dry so the bread stays crisp"]
  },
  {
    name: "Chicken Fried Rice", nameAr: "أرز مقلي بالدجاج",
    description: "Quick wok-fried rice with chicken, egg and colorful vegetables",
    image: "images/chicken-stir-fry.jpg",
    prepTime: "15 min", cookTime: "15 min", totalTime: 30, servings: "4 people",
    difficulty: "Easy", category: "Asian", ratingsAverage: 4.5, ratingsQuantity: 324,
    ingredients: [
      "500g cooked basmati rice (cold)",
      "300g chicken breast, diced",
      "2 eggs, beaten",
      "1 cup peas and diced carrots",
      "3 tbsp soy sauce",
      "1 tbsp sesame oil",
      "2 cloves garlic, minced",
      "2 spring onions, sliced"
    ],
    instructions: [
      "Stir-fry the chicken in a hot wok with a little oil until cooked through, then set it aside.",
      "Scramble the eggs in the same wok and break them into small pieces.",
      "Add the garlic, peas and carrots and cook for 2 minutes.",
      "Add the cold rice, chicken and soy sauce and toss on high heat for 4 minutes.",
      "Finish with sesame oil and spring onions."
    ],
    nutrition: { calories: "480 kcal", protein: "30g", carbs: "58g", fat: "14g", fiber: "4g", sodium: "890mg" },
    tips: [
      "Use cold day-old rice so the grains stay separate",
      "Keep the heat high and keep stirring"
    ]
  }
];
