
import { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import {
  ChefHat,
  Search,
  ArrowLeft,
  UtensilsCrossed,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
} from 'lucide-react'
import { searchRecipesByIngredient } from '../services/recipeAPI'
import './Recipes.css'

function Recipes() {
  const location = useLocation()
  const ingredients = location.state?.ingredients || []
  const ingredientKey = JSON.stringify(ingredients)

  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isActive = true

    async function fetchRecipes() {
      const selectedIngredients = JSON.parse(ingredientKey)
        .map((ingredient) => ingredient.trim())
        .filter(Boolean)

      if (selectedIngredients.length === 0) {
        setRecipes([])
        setError('')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')
      setRecipes([])

      try {
        // Search separately for each ingredient
        const results = await Promise.all(
          selectedIngredients.map((ingredient) =>
            searchRecipesByIngredient(ingredient)
          )
        )

        if (!isActive) return

        // Keep recipes that appeared in every ingredient search
        const firstResults = results[0] || []

        const matchingRecipes = firstResults.filter((recipe) =>
          results.every((ingredientResults) =>
            ingredientResults.some(
              (item) => item.idMeal === recipe.idMeal
            )
          )
        )

        setRecipes(matchingRecipes)
      } catch (err) {
        if (isActive) {
          setError(
            err.message || 'Something went wrong while loading recipes.'
          )
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    fetchRecipes()

    return () => {
      isActive = false
    }
  }, [ingredientKey])

  return (
    <main className="recipes-page">

      {/* Page Header */}
      <section className="recipes-header">
        <div className="recipes-header-content">
          <span className="recipes-eyebrow">
            <ChefHat size={16} />
            CHEFBOOK DISCOVERY
          </span>

          <h1>
            Discover your <span>recipes.</span>
          </h1>

          <p>
            Delicious ideas are waiting for you.
            Find something wonderful to cook with what you have.
          </p>
        </div>

        <div className="recipes-header-icon">
          <UtensilsCrossed size={38} />
        </div>
      </section>

      {/* Search Ingredients */}
      <section className="recipes-search-summary">
        <div className="recipes-summary-heading">
          <div className="recipes-summary-icon">
            <Search size={20} />
          </div>

          <div>
            <h2>Your ingredients</h2>
            <p>
              {ingredients.length > 0
                ? `${ingredients.length} ingredients selected`
                : 'No ingredients selected yet'}
            </p>
          </div>
        </div>

        {ingredients.length > 0 ? (
          <div className="recipes-ingredients-list">
            {ingredients.map((ingredient, index) => (
              <span
                className="recipes-ingredient-tag"
                key={`${ingredient}-${index}`}
              >
                {ingredient}
              </span>
            ))}
          </div>
        ) : (
          <p className="recipes-no-ingredients">
            Add ingredients to discover matching recipes.
          </p>
        )}

        <Link to="/#ingredient-search" className="recipes-edit-link">
          <ArrowLeft size={16} />
          Edit ingredients
        </Link>
      </section>

      {/* Results Section */}
      <section className="recipes-results-section">
        <div className="recipes-results-heading">
          <div>
            <span className="recipes-section-eyebrow">
              YOUR NEXT MEAL
            </span>
            <h2>Matching recipes</h2>
            <p>
              {loading
                ? 'Finding recipes for your ingredients...'
                : `${recipes.length} matching recipes found`}
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="recipes-status-state">
            <LoaderCircle className="recipes-spinner" size={38} />
            <h3>Finding delicious recipes...</h3>
            <p>Please wait while we search for your ingredients.</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="recipes-status-state recipes-error-state">
            <AlertCircle size={38} />
            <h3>Couldn't load recipes</h3>
            <p>{error}</p>
            <button
              type="button"
              className="recipes-back-btn"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        )}

        {/* No ingredients */}
        {!loading && !error && ingredients.length === 0 && (
          <div className="recipes-empty-state">
            <div className="recipes-empty-icon">
              <ChefHat size={38} />
            </div>

            <h3>No ingredients selected</h3>
            <p>Add ingredients first to discover matching recipes.</p>

            <Link to="/#ingredient-search" className="recipes-back-btn">
              <Search size={17} />
              Search with ingredients
            </Link>
          </div>
        )}

        {/* No results */}
        {!loading && !error && ingredients.length > 0 && recipes.length === 0 && (
          <div className="recipes-empty-state">
            <div className="recipes-empty-icon">
              <ChefHat size={38} />
            </div>

            <h3>No matching recipes found</h3>
            <p>
              Try using fewer ingredients or different ingredient names.
            </p>

            <Link to="/#ingredient-search" className="recipes-back-btn">
              <Search size={17} />
              Edit ingredients
            </Link>
          </div>
        )}

        {/* Recipe Results */}
        {!loading && !error && recipes.length > 0 && (
          <div className="recipes-grid">
            {recipes.map((recipe) => (
              <article className="meal-card" key={recipe.idMeal}>
                <Link
                  to={`/recipes/${recipe.idMeal}`}
                  className="meal-card-image-link"
                >
                  <img
                    src={recipe.strMealThumb}
                    alt={recipe.strMeal}
                    className="meal-card-image"
                  />
                </Link>

                <div className="meal-card-content">
                  <h3>{recipe.strMeal}</h3>

                  <p className="meal-card-area">
                    {recipe.strArea || 'International'} cuisine
                  </p>

                  <Link
                    to={`/recipes/${recipe.idMeal}`}
                    className="meal-card-link"
                  >
                    View Recipe
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

    </main>
  )
}

export default Recipes
