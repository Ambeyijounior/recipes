// TheMealDB API Configuration
const MEAL_API_BASE = 'https://www.themealdb.com/api/json/v1/1';

// Initialize recipes array and filters
let recipes = [];
let categories = [];
let areas = [];
let ingredients = [];

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const recipesContainer = document.getElementById('recipesContainer');
const noResults = document.getElementById('noResults');
const recipeModal = document.getElementById('recipeModal');
const modalClose = document.querySelector('.modal-close');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadAllFilters();
    loadFeaturedMeals();
    addEventListeners();
});

// Load all filter data (categories, areas, ingredients)
async function loadAllFilters() {
    try {
        // Load categories
        const categoriesRes = await fetch(`${MEAL_API_BASE}/list.php?c=list`);
        const categoriesData = await categoriesRes.json();
        categories = categoriesData.meals.map(cat => cat.strCategory);

        // Load areas
        const areasRes = await fetch(`${MEAL_API_BASE}/list.php?a=list`);
        const areasData = await areasRes.json();
        areas = areasData.meals.map(area => area.strArea);

        // Load ingredients
        const ingredientsRes = await fetch(`${MEAL_API_BASE}/list.php?i=list`);
        const ingredientsData = await ingredientsRes.json();
        ingredients = ingredientsData.meals.map(ing => ing.strIngredient);

        populateFilterDropdowns();
    } catch (error) {
        console.error('Error loading filters:', error);
    }
}

// Populate filter dropdowns
function populateFilterDropdowns() {
    // Create filter section if it doesn't exist
    const filterSection = document.querySelector('.filters-section');
    if (!filterSection) {
        const recipesSection = document.querySelector('.recipes-section');
        const newFilterSection = document.createElement('div');
        newFilterSection.className = 'filters-section';
        newFilterSection.innerHTML = `
            <div class="filters-container">
                <div class="filter-group">
                    <label for="categoryFilter">Category:</label>
                    <select id="categoryFilter" class="filter-select">
                        <option value="">All Categories</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label for="areaFilter">Cuisine:</label>
                    <select id="areaFilter" class="filter-select">
                        <option value="">All Cuisines</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label for="ingredientFilter">Main Ingredient:</label>
                    <select id="ingredientFilter" class="filter-select">
                        <option value="">All Ingredients</option>
                    </select>
                </div>
                <button id="resetFilters" class="reset-btn">Reset Filters</button>
            </div>
        `;
        recipesSection.insertBefore(newFilterSection, recipesSection.firstChild);
    }

    // Populate category dropdown
    const categoryFilter = document.getElementById('categoryFilter');
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });

    // Populate area dropdown
    const areaFilter = document.getElementById('areaFilter');
    areas.forEach(area => {
        const option = document.createElement('option');
        option.value = area;
        option.textContent = area;
        areaFilter.appendChild(option);
    });

    // Populate ingredient dropdown
    const ingredientFilter = document.getElementById('ingredientFilter');
    ingredients.forEach(ing => {
        const option = document.createElement('option');
        option.value = ing;
        option.textContent = ing;
        ingredientFilter.appendChild(option);
    });

    // Add event listeners to filters
    categoryFilter.addEventListener('change', applyFilters);
    areaFilter.addEventListener('change', applyFilters);
    ingredientFilter.addEventListener('change', applyFilters);
    document.getElementById('resetFilters').addEventListener('click', resetAllFilters);
}

// Load featured meals on page load
async function loadFeaturedMeals() {
    try {
        const ingredients = ['chicken', 'pasta', 'tomato', 'beef', 'fish', 'vegetable', 'shrimp', 'lemon'];
        const allMeals = [];
        
        // Load a few meals from different ingredients
        for (let ingredient of ingredients.slice(0, 3)) {
            const response = await fetch(`${MEAL_API_BASE}/filter.php?i=${ingredient}`);
            const data = await response.json();
            if (data.meals) {
                allMeals.push(...data.meals.slice(0, 2));
            }
        }
        
        recipes = allMeals.map(meal => ({
            idMeal: meal.idMeal,
            name: meal.strMeal,
            image: meal.strMealThumb,
            ingredients: [],
            instructions: '',
            prepTime: '30 mins',
            servings: '2-4'
        }));
        
        displayRecipes(recipes);
    } catch (error) {
        console.error('Error loading featured meals:', error);
        noResults.style.display = 'block';
        noResults.innerHTML = '<p>Error loading meals. Please try again later.</p>';
    }
}

// Fetch detailed meal information
async function getMealDetails(mealId) {
    try {
        const response = await fetch(`${MEAL_API_BASE}/lookup.php?i=${mealId}`);
        const data = await response.json();
        return data.meals ? data.meals[0] : null;
    } catch (error) {
        console.error('Error fetching meal details:', error);
        return null;
    }
}

// Apply filters based on dropdown selections
async function applyFilters() {
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    const areaFilter = document.getElementById('areaFilter')?.value || '';
    const ingredientFilter = document.getElementById('ingredientFilter')?.value || '';

    try {
        recipesContainer.style.opacity = '0';
        recipesContainer.style.transform = 'translateY(20px)';

        let mealsToShow = [];

        // Filter by ingredient (has priority)
        if (ingredientFilter) {
            const response = await fetch(`${MEAL_API_BASE}/filter.php?i=${ingredientFilter}`);
            const data = await response.json();
            mealsToShow = data.meals || [];
        }
        // Filter by category
        else if (categoryFilter) {
            const response = await fetch(`${MEAL_API_BASE}/filter.php?c=${categoryFilter}`);
            const data = await response.json();
            mealsToShow = data.meals || [];
        }
        // Filter by area
        else if (areaFilter) {
            const response = await fetch(`${MEAL_API_BASE}/filter.php?a=${areaFilter}`);
            const data = await response.json();
            mealsToShow = data.meals || [];
        }

        // Convert to recipe format
        recipes = mealsToShow.map(meal => ({
            idMeal: meal.idMeal,
            name: meal.strMeal,
            image: meal.strMealThumb,
            ingredients: [],
            instructions: '',
            prepTime: '30 mins',
            servings: '2-4'
        }));

        setTimeout(() => {
            displayRecipes(recipes);
            recipesContainer.style.opacity = '1';
            recipesContainer.style.transform = 'translateY(0)';
        }, 200);
    } catch (error) {
        console.error('Error applying filters:', error);
    }
}

// Reset all filters
async function resetAllFilters() {
    document.getElementById('categoryFilter').value = '';
    document.getElementById('areaFilter').value = '';
    document.getElementById('ingredientFilter').value = '';
    loadFeaturedMeals();
}

// Display all recipes with animation
function displayRecipes(recipesToShow) {
    recipesContainer.innerHTML = '';
    
    if (recipesToShow.length === 0) {
        noResults.style.display = 'block';
        recipesContainer.style.display = 'none';
        return;
    }
    
    noResults.style.display = 'none';
    recipesContainer.style.display = 'grid';
    
    recipesToShow.forEach((recipe, index) => {
        const card = createRecipeCard(recipe);
        recipesContainer.appendChild(card);
        
        // Trigger animation
        setTimeout(() => {
            card.style.animation = `scaleIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s both`;
        }, 10);
    });
}

// Create recipe card element
function createRecipeCard(recipe) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
        <img src="${recipe.image}" alt="${recipe.name}" class="recipe-image">
        <div class="recipe-info">
            <h3 class="recipe-name">${recipe.name}</h3>
            <p class="recipe-description">
                Ingredients: ${recipe.ingredients.join(', ')}
            </p>
        </div>
    `;
    
    card.addEventListener('click', () => openModal(recipe));
    return card;
}

// Open modal with recipe details
async function openModal(recipe) {
    document.getElementById('modalTitle').textContent = recipe.name;
    
    const imageDiv = document.getElementById('modalImage');
    imageDiv.innerHTML = `<img src="${recipe.image}" alt="${recipe.name}">`;
    
    // Show loading state
    document.getElementById('modalIngredients').innerHTML = '<li>Loading...</li>';
    document.getElementById('modalInstructions').textContent = 'Loading recipe details...';
    
    // Fetch full meal details
    const mealDetails = await getMealDetails(recipe.idMeal);
    
    if (mealDetails) {
        const ingredients = parseIngredients(mealDetails);
        const ingredientsList = document.getElementById('modalIngredients');
        ingredientsList.innerHTML = ingredients
            .map(ing => `<li>${ing}</li>`)
            .join('');
        
        document.getElementById('modalInstructions').textContent = mealDetails.strInstructions || 'No instructions available';
    } else {
        document.getElementById('modalInstructions').textContent = 'Error loading recipe details';
    }
    
    document.getElementById('modalPrepTime').textContent = `⏱️ Prep Time: ${recipe.prepTime}`;
    document.getElementById('modalServings').textContent = `🍽️ Servings: ${recipe.servings}`;
    
    recipeModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close modal with smooth animation
function closeModal() {
    recipeModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Search recipes by ingredient
async function searchRecipes() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        loadFeaturedMeals();
        return;
    }
    
    try {
        recipesContainer.style.opacity = '0';
        recipesContainer.style.transform = 'translateY(20px)';
        
        const response = await fetch(`${MEAL_API_BASE}/filter.php?i=${searchTerm}`);
        const data = await response.json();
        
        setTimeout(() => {
            if (data.meals) {
                recipes = data.meals.map(meal => ({
                    idMeal: meal.idMeal,
                    name: meal.strMeal,
                    image: meal.strMealThumb,
                    ingredients: [searchTerm],
                    instructions: '',
                    prepTime: '30 mins',
                    servings: '2-4'
                }));
                displayRecipes(recipes);
            } else {
                displayRecipes([]);
            }
            recipesContainer.style.opacity = '1';
            recipesContainer.style.transform = 'translateY(0)';
            recipesContainer.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        }, 200);
    } catch (error) {
        console.error('Error searching recipes:', error);
        noResults.style.display = 'block';
        noResults.textContent = 'Error searching recipes. Please try again.';
    }
}

// Add event listeners
function addEventListeners() {
    searchBtn.addEventListener('click', searchRecipes);
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchRecipes();
        }
    });
    
    modalClose.addEventListener('click', closeModal);
    
    // Close modal when clicking outside
    recipeModal.addEventListener('click', (e) => {
        if (e.target === recipeModal) {
            closeModal();
        }
    });
    
    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

// Parse ingredients from meal object
function parseIngredients(meal) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        if (ingredient && ingredient.trim()) {
            ingredients.push(ingredient);
        }
    }
    return ingredients;
}

// Apply transitions to recipe container
const style = document.createElement('style');
style.textContent = `
    #recipesContainer {
        transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), 
                    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
`;
document.head.appendChild(style);
