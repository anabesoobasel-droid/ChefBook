
const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

const REQUEST_TIMEOUT_MS = 15000;

async function fetchRecipes(endpoint) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/${endpoint}`, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error?.name === "TimeoutError") {
      throw new Error(
        "The recipe service took too long to answer. Please try again."
      );
    }
    throw new Error(
      "Could not reach the recipe service. Check your connection and try again."
    );
  }
  if (!response.ok) {
    throw new Error("Something went wrong. Please try again.");
  }
  return await response.json();
}

// Search recipes by ingredient
export async function searchRecipesByIngredient(ingredient) {
  if (!ingredient?.trim()) return [];

  const data = await fetchRecipes(
    `filter.php?i=${encodeURIComponent(ingredient.trim())}`
  );

  return data.meals || [];
}

// Get recipe details
export async function getRecipeDetails(recipeId) {
  if (!recipeId) throw new Error("Recipe ID is required.");

  const data = await fetchRecipes(
    `lookup.php?i=${encodeURIComponent(recipeId)}`
  );

  return data.meals?.[0] || null;
}

// Search recipes by name
export async function searchRecipesByName(name) {
  if (!name?.trim()) return [];

  const data = await fetchRecipes(
    `search.php?s=${encodeURIComponent(name.trim())}`
  );

  return data.meals || [];
}

// Get categories
export async function getCategories() {
  const data = await fetchRecipes("categories.php");
  return data.categories || [];
}

// Get areas / cuisines
export async function getAreas() {
  const data = await fetchRecipes("list.php?a=list");
  return data.meals || [];
}

// Get ingredients list
export async function getIngredients() {
  const data = await fetchRecipes("list.php?i=list");
  return data.meals || [];
}

// Search by category
export async function searchRecipesByCategory(category) {
  if (!category?.trim()) return [];

  const data = await fetchRecipes(
    `filter.php?c=${encodeURIComponent(category.trim())}`
  );

  return data.meals || [];
}

// Search by area
export async function searchRecipesByArea(area) {
  if (!area?.trim()) return [];

  const data = await fetchRecipes(
    `filter.php?a=${encodeURIComponent(area.trim())}`
  );

  return data.meals || [];
}

// Get random recipe
export async function getRandomRecipe() {
  const data = await fetchRecipes("random.php");
  return data.meals?.[0] || null;
}
