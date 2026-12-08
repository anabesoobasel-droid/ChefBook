
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  Compass,
  Shuffle,
  LoaderCircle,
  AlertCircle,
  UtensilsCrossed,
  Globe,
  ArrowRight,
  ChefHat,
  X,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'

import {
  searchRecipesByName,
  getCategories,
  getAreas,
  searchRecipesByCategory,
  searchRecipesByArea,
  getRandomRecipe,
} from '../services/recipeAPI'

import './ExploreRecipes.css'

const EXPLORE_STORAGE_KEY = 'chefbook_explore_state'
const EXPLORE_SCROLL_KEY = 'chefbook_explore_scroll'

function readExploreState() {
  try {
    const savedState = sessionStorage.getItem(EXPLORE_STORAGE_KEY)
    return savedState ? JSON.parse(savedState) : null
  } catch {
    return null
  }
}

function ExploreRecipes() {
  const navigate = useNavigate()
  const requestId = useRef(0)

  const [initialState] = useState(readExploreState)

  const [categories, setCategories] = useState(
    Array.isArray(initialState?.categories)
      ? initialState.categories
      : []
  )

  const [areas, setAreas] = useState(
    Array.isArray(initialState?.areas)
      ? initialState.areas
      : []
  )

  const [recipes, setRecipes] = useState(
    Array.isArray(initialState?.recipes)
      ? initialState.recipes
      : []
  )

  const [searchTerm, setSearchTerm] = useState(
    initialState?.searchTerm || ''
  )

  const [selectedCategory, setSelectedCategory] = useState(
    initialState?.selectedCategory || ''
  )

  const [selectedArea, setSelectedArea] = useState(
    initialState?.selectedArea || ''
  )

  const [resultTitle, setResultTitle] = useState(
    initialState?.resultTitle || ''
  )

  const [loading, setLoading] = useState(
    !(initialState?.categories?.length && initialState?.areas?.length)
  )

  const [searching, setSearching] = useState(false)

  const [hasSearched, setHasSearched] = useState(
    Boolean(initialState?.hasSearched)
  )

  const [error, setError] = useState('')

  const hasCachedBrowseData = Boolean(
    initialState?.categories?.length &&
    initialState?.areas?.length
  )

  // Save Explore state
  useEffect(() => {
    try {
      sessionStorage.setItem(
        EXPLORE_STORAGE_KEY,
        JSON.stringify({
          categories,
          areas,
          recipes,
          searchTerm,
          selectedCategory,
          selectedArea,
          resultTitle,
          hasSearched,
        })
      )
    } catch (err) {
      console.error('Could not save Explore state:', err)
    }
  }, [
    categories,
    areas,
    recipes,
    searchTerm,
    selectedCategory,
    selectedArea,
    resultTitle,
    hasSearched,
  ])

  // Load categories and cuisines
  useEffect(() => {
    let isMounted = true

    if (hasCachedBrowseData) {
      setLoading(false)

      return () => {
        isMounted = false
      }
    }

    async function loadExploreData() {
      try {
        setLoading(true)
        setError('')

        const [categoriesData, areasData] = await Promise.all([
          getCategories(),
          getAreas(),
        ])

        if (!isMounted) return

        setCategories(categoriesData)
        setAreas(areasData)
      } catch (err) {
        if (isMounted) {
          setError(
            'Could not load categories and cuisines. Please refresh the page and try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadExploreData()

    return () => {
      isMounted = false
    }
  }, [hasCachedBrowseData])

  // Restore previous scroll position
  useEffect(() => {
    if (loading) return

    try {
      const savedScroll = sessionStorage.getItem(EXPLORE_SCROLL_KEY)

      if (savedScroll !== null) {
        window.requestAnimationFrame(() => {
          window.scrollTo(0, Number(savedScroll))
        })

        sessionStorage.removeItem(EXPLORE_SCROLL_KEY)
      }
    } catch (err) {
      console.error('Could not restore Explore scroll:', err)
    }
  }, [loading])

  function saveExploreScroll() {
    try {
      sessionStorage.setItem(
        EXPLORE_SCROLL_KEY,
        String(window.scrollY)
      )
    } catch (err) {
      console.error('Could not save Explore scroll:', err)
    }
  }

  async function runRecipeSearch(searchFunction, title) {
    const currentRequest = ++requestId.current

    try {
      setSearching(true)
      setError('')
      setRecipes([])
      setHasSearched(true)
      setResultTitle(title)

      const results = await searchFunction()

      if (currentRequest !== requestId.current) return

      setRecipes(Array.isArray(results) ? results : [])
    } catch (err) {
      if (currentRequest !== requestId.current) return

      setRecipes([])
      setError('Could not load recipes. Please try again.')
    } finally {
      if (currentRequest === requestId.current) {
        setSearching(false)
      }
    }
  }

  async function handleNameSearch(event) {
    event.preventDefault()

    const cleanSearchTerm = searchTerm.trim()
    if (!cleanSearchTerm || searching) return

    setSelectedCategory('')
    setSelectedArea('')

    await runRecipeSearch(
      () => searchRecipesByName(cleanSearchTerm),
      `Results for "${cleanSearchTerm}"`
    )
  }

  async function handleCategoryClick(category) {
    if (searching) return

    setSearchTerm('')
    setSelectedCategory(category)
    setSelectedArea('')

    await runRecipeSearch(
      () => searchRecipesByCategory(category),
      category
    )
  }

  async function handleAreaClick(area) {
    if (searching) return

    setSearchTerm('')
    setSelectedArea(area)
    setSelectedCategory('')

    await runRecipeSearch(
      () => searchRecipesByArea(area),
      `${area} Cuisine`
    )
  }

  // Refresh the currently selected search
  async function handleRefresh() {
    if (searching || !hasSearched) return

    if (selectedCategory) {
      await runRecipeSearch(
        () => searchRecipesByCategory(selectedCategory),
        selectedCategory
      )
      return
    }

    if (selectedArea) {
      await runRecipeSearch(
        () => searchRecipesByArea(selectedArea),
        `${selectedArea} Cuisine`
      )
      return
    }

    const cleanSearchTerm = searchTerm.trim()

    if (cleanSearchTerm) {
      await runRecipeSearch(
        () => searchRecipesByName(cleanSearchTerm),
        `Results for "${cleanSearchTerm}"`
      )
      return
    }

    setError('Choose a category, cuisine, or search term to refresh.')
  }

  // Reset all Explore filters and results
  function handleReset() {
    requestId.current += 1

    setRecipes([])
    setSearchTerm('')
    setSelectedCategory('')
    setSelectedArea('')
    setResultTitle('')
    setHasSearched(false)
    setSearching(false)
    setError('')

    try {
      sessionStorage.removeItem(EXPLORE_SCROLL_KEY)
    } catch {
      // Ignore storage errors
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  async function handleRandomRecipe() {
    if (searching) return

    const currentRequest = ++requestId.current

    try {
      setSearching(true)
      setError('')

      const recipe = await getRandomRecipe()

      if (currentRequest !== requestId.current) return

      if (recipe?.idMeal) {
        saveExploreScroll()
        navigate(`/recipes/${recipe.idMeal}`)
      } else {
        setError('No random recipe was found. Please try again.')
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setError('Could not load a random recipe. Please try again.')
      }
    } finally {
      if (currentRequest === requestId.current) {
        setSearching(false)
      }
    }
  }

  const hasResults = recipes.length > 0

  return (
    <div className="explore-page">
      <section className="explore-hero">
        <div className="explore-hero-content">
          <span className="explore-eyebrow">
            <Compass size={16} />
            DISCOVER SOMETHING DELICIOUS
          </span>

          <h1>
            Explore the world
            <br />
            of <span>recipes</span>
          </h1>

          <p>
            Find inspiration for your next meal. Search recipes,
            explore different cuisines, and discover new favorites.
          </p>

          <form
            className="explore-search-form ingredient-input-wrapper"
            onSubmit={handleNameSearch}
          >
            <Search size={21} className="ingredient-search-icon" />

            <input
              type="text"
              className="ingredient-input"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search for a recipe..."
              aria-label="Search recipes by name"
              disabled={searching}
            />

            {searchTerm && (
              <button
                type="button"
                className="explore-input-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search input"
                disabled={searching}
              >
                <X size={17} />
              </button>
            )}

            <button
              type="submit"
              className="explore-search-btn ingredient-search-btn"
              disabled={searching || !searchTerm.trim()}
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>

          <button
            type="button"
            className="explore-random-btn"
            onClick={handleRandomRecipe}
            disabled={searching}
          >
            {searching ? (
              <LoaderCircle
                className="explore-button-spinner"
                size={17}
              />
            ) : (
              <Shuffle size={17} />
            )}
            Surprise Me
          </button>
        </div>

        <div className="explore-hero-decoration">
          <div className="explore-decoration-circle">
            <ChefHat size={100} strokeWidth={1.1} />
          </div>
        </div>
      </section>

      {error && (
        <div className="explore-error" role="alert">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className="explore-section">
        <div className="explore-section-heading">
          <div>
            <span className="explore-section-label">
              FIND YOUR FAVORITE
            </span>
            <h2>Browse Categories</h2>
            <p>Explore recipes by food type.</p>
          </div>

          <UtensilsCrossed size={30} />
        </div>

        {loading ? (
          <div className="explore-loading">
            <LoaderCircle className="explore-spinner" size={30} />
            <span>Loading categories...</span>
          </div>
        ) : categories.length > 0 ? (
          <div className="explore-category-grid">
            {categories.map((category) => (
              <button
                type="button"
                className={`explore-category-card ${
                  selectedCategory === category.strCategory
                    ? 'active'
                    : ''
                }`}
                key={category.idCategory}
                onClick={() =>
                  handleCategoryClick(category.strCategory)
                }
                disabled={searching}
                aria-pressed={
                  selectedCategory === category.strCategory
                }
              >
                <img
                  src={category.strCategoryThumb}
                  alt={category.strCategory}
                  loading="lazy"
                />

                <span>{category.strCategory}</span>
                <ArrowRight size={17} />
              </button>
            ))}
          </div>
        ) : (
          <div className="explore-empty explore-small-empty">
            <UtensilsCrossed size={30} />
            <p>Categories are not available right now.</p>
          </div>
        )}
      </section>

      <section className="explore-section explore-cuisines-section">
        <div className="explore-section-heading">
          <div>
            <span className="explore-section-label">
              TASTE THE WORLD
            </span>
            <h2>Explore by Cuisine</h2>
            <p>Discover dishes from different countries.</p>
          </div>

          <Globe size={30} />
        </div>

        {loading ? (
          <div className="explore-loading">
            <LoaderCircle className="explore-spinner" size={30} />
            <span>Loading cuisines...</span>
          </div>
        ) : areas.length > 0 ? (
          <div className="explore-area-list">
            {areas.map((area) => (
              <button
                type="button"
                key={area.strArea}
                className={`explore-area-chip ${
                  selectedArea === area.strArea ? 'active' : ''
                }`}
                onClick={() => handleAreaClick(area.strArea)}
                disabled={searching}
                aria-pressed={selectedArea === area.strArea}
              >
                {area.strArea}
              </button>
            ))}
          </div>
        ) : (
          <div className="explore-empty explore-small-empty">
            <Globe size={30} />
            <p>Cuisines are not available right now.</p>
          </div>
        )}
      </section>

      {(searching || hasSearched) && (
        <section className="explore-results-section">
          <div className="explore-results-heading">
            <div>
              <span className="explore-section-label">
                YOUR DISCOVERY
              </span>
              <h2>{resultTitle || 'Recipes'}</h2>
            </div>

            <div className="explore-results-actions">
              <button
                type="button"
                className="explore-refresh-btn"
                onClick={handleRefresh}
                disabled={searching || !hasSearched}
              >
                {searching ? (
                  <LoaderCircle
                    size={17}
                    className="explore-button-spinner"
                  />
                ) : (
                  <RefreshCw size={17} />
                )}
                Refresh
              </button>

              <button
                type="button"
                className="explore-reset-btn"
                onClick={handleReset}
              >
                <RotateCcw size={17} />
                Reset
              </button>
            </div>
          </div>

          {searching ? (
            <div className="explore-loading">
              <LoaderCircle className="explore-spinner" size={30} />
              <span>Finding delicious recipes...</span>
            </div>
          ) : hasResults ? (
            <>
              <p className="explore-results-count">
                {recipes.length}{' '}
                {recipes.length === 1 ? 'recipe' : 'recipes'} found
              </p>

              <div className="explore-recipe-grid">
                {recipes.map((recipe) => (
                  <article
                    className="explore-recipe-card"
                    key={recipe.idMeal}
                  >
                    <Link
                      to={`/recipes/${recipe.idMeal}`}
                      className="explore-recipe-image"
                      aria-label={`View ${recipe.strMeal}`}
                      onClick={saveExploreScroll}
                    >
                      <img
                        src={recipe.strMealThumb}
                        alt={recipe.strMeal}
                        loading="lazy"
                      />
                    </Link>

                    <div className="explore-recipe-info">
                      <h3>{recipe.strMeal}</h3>

                      <Link
                        to={`/recipes/${recipe.idMeal}`}
                        className="explore-view-recipe"
                        onClick={saveExploreScroll}
                      >
                        View Recipe
                        <ArrowRight size={17} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="explore-empty">
              <UtensilsCrossed size={38} />
              <h3>No recipes found</h3>
              <p>Try another name, category, or cuisine.</p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default ExploreRecipes
