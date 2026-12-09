
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import {
  ChefHat,
  Search,
  ArrowLeft,
  UtensilsCrossed,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'

import { searchRecipesByIngredient } from '../services/recipeAPI'
import FavoriteButton from '../components/FavoriteButton'
import './Recipes.css'

const RECIPES_STORAGE_KEY = 'chefbook_recipes_state'
const RECIPES_SCROLL_KEY = 'chefbook_recipes_scroll'

function cleanIngredients(values) {
  return (Array.isArray(values) ? values : [])
    .map((ingredient) => String(ingredient ?? '').trim())
    .filter(Boolean)
}

function readSavedRecipes() {
  try {
    const saved = sessionStorage.getItem(RECIPES_STORAGE_KEY)
    if (!saved) return null

    const parsed = JSON.parse(saved)

    if (
      !Array.isArray(parsed.ingredients) ||
      !Array.isArray(parsed.recipes) ||
      typeof parsed.ingredientKey !== 'string'
    ) {
      return null
    }

    return parsed
  } catch {
    return null
  }
}

function Recipes() {
  const location = useLocation()
  const navigate = useNavigate()
  const scrollRestored = useRef(false)

  const incomingIngredients = Array.isArray(
    location.state?.ingredients
  )
    ? cleanIngredients(location.state.ingredients)
    : null

  const [pageState, setPageState] = useState(() => {
    const saved = readSavedRecipes()

    if (incomingIngredients !== null) {
      const newKey = JSON.stringify(incomingIngredients)

      if (
        saved?.ingredientKey === newKey &&
        saved?.hasLoaded === true
      ) {
        return {
          ...saved,
          ingredients: incomingIngredients,
        }
      }

      return {
        ingredients: incomingIngredients,
        ingredientKey: newKey,
        recipes: [],
        hasLoaded: incomingIngredients.length === 0,
        error: '',
      }
    }

    return saved || {
      ingredients: [],
      ingredientKey: '[]',
      recipes: [],
      hasLoaded: true,
      error: '',
    }
  })

  const {
    ingredients,
    recipes,
    error,
    hasLoaded,
    ingredientKey,
  } = pageState

  const loading = !hasLoaded

  // Save the current page state
  useEffect(() => {
    try {
      sessionStorage.setItem(
        RECIPES_STORAGE_KEY,
        JSON.stringify(pageState)
      )
    } catch (err) {
      console.error('Could not save Recipes state:', err)
    }
  }, [pageState])

  // Fetch recipes when needed
  useEffect(() => {
    if (hasLoaded) return

    const selectedIngredients = cleanIngredients(ingredients)

    if (selectedIngredients.length === 0) {
      setPageState((previous) => ({
        ...previous,
        recipes: [],
        error: '',
        hasLoaded: true,
      }))
      return
    }

    let isActive = true
    const requestedKey = ingredientKey

    async function fetchRecipes() {
      try {
        const results = await Promise.all(
          selectedIngredients.map((ingredient) =>
            searchRecipesByIngredient(ingredient)
          )
        )

        if (!isActive) return

        const firstResults = results[0] || []

        const matchingRecipes = firstResults.filter((recipe) =>
          results.every((ingredientResults) =>
            ingredientResults.some(
              (item) => item.idMeal === recipe.idMeal
            )
          )
        )

        setPageState((previous) => {
          if (previous.ingredientKey !== requestedKey) {
            return previous
          }

          return {
            ...previous,
            recipes: matchingRecipes,
            error: '',
            hasLoaded: true,
          }
        })
      } catch (err) {
        if (!isActive) return

        setPageState((previous) => {
          if (previous.ingredientKey !== requestedKey) {
            return previous
          }

          return {
            ...previous,
            recipes: [],
            error:
              err.message ||
              'Something went wrong while loading recipes.',
            hasLoaded: true,
          }
        })
      }
    }

    fetchRecipes()

    return () => {
      isActive = false
    }
  }, [ingredientKey, hasLoaded])

  // Restore scroll position after the results are ready
  useEffect(() => {
    if (!hasLoaded || scrollRestored.current) return

    try {
      const savedScroll = sessionStorage.getItem(
        RECIPES_SCROLL_KEY
      )

      if (savedScroll !== null) {
        const position = Number(savedScroll)

        window.requestAnimationFrame(() => {
          window.scrollTo(
            0,
            Number.isFinite(position) ? position : 0
          )
        })
      }
    } catch (err) {
      console.error('Could not restore Recipes scroll:', err)
    }

    scrollRestored.current = true
  }, [hasLoaded])

  // Keep track of the current scroll position
  useEffect(() => {
    function saveScroll() {
      try {
        sessionStorage.setItem(
          RECIPES_SCROLL_KEY,
          String(window.scrollY)
        )
      } catch {
        // Ignore storage errors
      }
    }

    window.addEventListener('scroll', saveScroll, {
      passive: true,
    })

    return () => {
      window.removeEventListener('scroll', saveScroll)
    }
  }, [])

  function handleRecipeClick() {
    try {
      sessionStorage.setItem(
        RECIPES_SCROLL_KEY,
        String(window.scrollY)
      )
    } catch {
      // Ignore storage errors
    }
  }

  // Refresh the same ingredients from the API
  function handleRefresh() {
    if (loading || ingredients.length === 0) return

    setPageState((previous) => ({
      ...previous,
      error: '',
      hasLoaded: false,
    }))
  }

  // Reset the page and clear the saved search
  function handleReset() {
    const emptyState = {
      ingredients: [],
      ingredientKey: '[]',
      recipes: [],
      hasLoaded: true,
      error: '',
    }

    try {
      sessionStorage.removeItem(RECIPES_STORAGE_KEY)
      sessionStorage.removeItem(RECIPES_SCROLL_KEY)
    } catch {
      // Ignore storage errors
    }

    // Clear old navigation state so it doesn't restore old ingredients
    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      },
      {
        replace: true,
        state: null,
      }
    )

    setPageState(emptyState)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  function handleRetry() {
    setPageState((previous) => ({
      ...previous,
      error: '',
      hasLoaded: false,
    }))
  }

  const canReset =
    ingredients.length > 0 ||
    recipes.length > 0 ||
    Boolean(error)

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

          <div className="recipes-results-actions">
            <button
              type="button"
              className="recipes-refresh-btn"
              onClick={handleRefresh}
              disabled={loading || ingredients.length === 0}
            >
              {loading ? (
                <LoaderCircle size={17} className="recipes-button-spinner" />
              ) : (
                <RefreshCw size={17} />
              )}
              Refresh
            </button>

            <button
              type="button"
              className="recipes-reset-btn"
              onClick={handleReset}
              disabled={!canReset || loading}
            >
              <RotateCcw size={17} />
              Reset
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="recipes-status-state">
            <LoaderCircle className="recipes-spinner" size={38} />
            <h3>Finding delicious recipes...</h3>
            <p>
              Please wait while we search for your ingredients.
            </p>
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
              onClick={handleRetry}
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
            <p>
              Add ingredients first to discover matching recipes.
            </p>

            <Link
              to="/#ingredient-search"
              className="recipes-back-btn"
            >
              <Search size={17} />
              Search with ingredients
            </Link>
          </div>
        )}

        {/* No results */}
        {!loading &&
          !error &&
          ingredients.length > 0 &&
          recipes.length === 0 && (
            <div className="recipes-empty-state">
              <div className="recipes-empty-icon">
                <ChefHat size={38} />
              </div>

              <h3>No matching recipes found</h3>
              <p>
                Try using fewer ingredients or different ingredient names.
              </p>

              <Link
                to="/#ingredient-search"
                className="recipes-back-btn"
              >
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
                  onClick={handleRecipeClick}
                >
                  <img
                    src={recipe.strMealThumb}
                    alt={recipe.strMeal}
                    className="meal-card-image"
                  />
                </Link>

                <FavoriteButton recipe={recipe} className="meal-card-fav" />

                <div className="meal-card-content">
                  <h3>{recipe.strMeal}</h3>

                  <p className="meal-card-area">
                    {recipe.strArea || 'International'} cuisine
                  </p>

                  <Link
                    to={`/recipes/${recipe.idMeal}`}
                    className="meal-card-link"
                    onClick={handleRecipeClick}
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
