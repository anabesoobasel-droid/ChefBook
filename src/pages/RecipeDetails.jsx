
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChefHat,
  Globe,
  Utensils,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { getRecipeDetails } from '../services/recipeAPI'
import './RecipeDetails.css'

// Format and clean recipe preparation instructions
function formatInstructions(rawInstructions) {
  if (!rawInstructions?.trim()) {
    return []
  }

  let text = rawInstructions
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<(p|div|li|h[1-6])[^>]*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&aelig;/gi, 'æ')
    .replace(/&oslash;/gi, 'ø')
    .replace(/&aring;/gi, 'å')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim()

  let lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)

  // Remove standalone numbering and checkbox symbols
  lines = lines.filter(
    (line) =>
      !/^\d+[.)]?$/.test(line) &&
      !/^[▢□☐☑✓✔]+$/.test(line)
  )

  // Remove numbering at the beginning of each step
  lines = lines
    .map((line) =>
      line.replace(/^\s*(?:step\s*)?\d+[.)\-:]\s*/i, '').trim()
    )
    .filter(Boolean)

  if (lines.length === 0 && text) {
    return [text]
  }

  return lines
}

function RecipeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Return to the previous page
  function handleBackToRecipes() {
    if (window.history.state?.idx > 0) {
      navigate(-1)
    } else {
      navigate('/recipes', { replace: true })
    }
  }

  useEffect(() => {
    let isActive = true

    async function fetchRecipe() {
      setLoading(true)
      setError('')
      setRecipe(null)

      try {
        const data = await getRecipeDetails(id)

        if (!isActive) return

        if (!data) {
          setError('Recipe not found.')
          return
        }

        setRecipe(data)
      } catch (err) {
        if (isActive) {
          setError(err.message || 'Failed to load recipe details.')
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    fetchRecipe()

    return () => {
      isActive = false
    }
  }, [id])

  // Extract ingredients and measurements
  const ingredients = recipe
    ? Array.from({ length: 20 }, (_, index) => {
        const number = index + 1
        const ingredient = recipe[`strIngredient${number}`]?.trim()
        const measure = recipe[`strMeasure${number}`]?.trim()

        return ingredient
          ? { ingredient, measure }
          : null
      }).filter(Boolean)
    : []

  // Format preparation instructions
  const instructionSteps = recipe
    ? formatInstructions(recipe.strInstructions)
    : []

  // Loading state
  if (loading) {
    return (
      <main className="recipe-details-page">
        <div className="recipe-details-status">
          <LoaderCircle className="recipe-details-spinner" size={42} />
          <h2>Loading recipe...</h2>
          <p>Getting everything ready for you.</p>
        </div>
      </main>
    )
  }

  // Error state
  if (error || !recipe) {
    return (
      <main className="recipe-details-page">
        <div className="recipe-details-status recipe-details-error">
          <AlertCircle size={42} />
          <h2>Couldn't load this recipe</h2>
          <p>{error || 'Recipe not found.'}</p>

          <button
            type="button"
            onClick={handleBackToRecipes}
            className="recipe-details-back"
          >
            <ArrowLeft size={17} />
            Back to Recipes
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="recipe-details-page">
      <button
        type="button"
        onClick={handleBackToRecipes}
        className="recipe-details-back"
      >
        <ArrowLeft size={17} />
        Back to Recipes
      </button>

      {/* Recipe Hero */}
      <section className="recipe-details-hero">
        <div className="recipe-details-image-wrapper">
          <img
            src={recipe.strMealThumb}
            alt={recipe.strMeal}
            className="recipe-details-image"
          />
        </div>

        <div className="recipe-details-intro">
          <span className="recipe-details-eyebrow">
            <ChefHat size={16} />
            CHEFBOOK RECIPE
          </span>

          <h1>{recipe.strMeal}</h1>

          <p className="recipe-details-description">
            Discover the ingredients and follow the preparation instructions
            to make this delicious meal.
          </p>

          <div className="recipe-details-meta">
            {recipe.strArea && (
              <span>
                <Globe size={17} />
                {recipe.strArea}
              </span>
            )}

            {recipe.strCategory && (
              <span>
                <Utensils size={17} />
                {recipe.strCategory}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Recipe Content */}
      <section className="recipe-details-content">

        {/* Ingredients */}
        <div className="recipe-ingredients-section">
          <div className="recipe-details-section-heading">
            <span className="recipe-details-section-icon">
              <Utensils size={21} />
            </span>

            <div>
              <h2>Ingredients</h2>
              <p>{ingredients.length} ingredients needed</p>
            </div>
          </div>

          <div className="recipe-ingredients-list">
            {ingredients.map((item, index) => (
              <div className="recipe-ingredient-item" key={index}>
                <span className="recipe-ingredient-number">
                  {index + 1}
                </span>

                <span className="recipe-ingredient-name">
                  {item.ingredient}
                </span>

                <span className="recipe-ingredient-measure">
                  {item.measure || 'To taste'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Preparation Instructions */}
        <div className="recipe-instructions-section">
          <div className="recipe-details-section-heading">
            <span className="recipe-details-section-icon">
              <ChefHat size={21} />
            </span>

            <div>
              <h2>Preparation</h2>
              <p>
                {instructionSteps.length > 0
                  ? `${instructionSteps.length} preparation steps`
                  : 'Preparation instructions'}
              </p>
            </div>
          </div>

          <div className="recipe-instructions-content">
            {instructionSteps.length > 0 ? (
              instructionSteps.map((step, index) => (
                <div className="recipe-instruction-step" key={index}>
                  <span className="recipe-step-number">
                    {index + 1}
                  </span>

                  <p>{step}</p>
                </div>
              ))
            ) : (
              <p className="recipe-no-instructions">
                No preparation instructions are available for this recipe.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* YouTube Video */}
      {recipe.strYoutube && (
        <section className="recipe-video-section">
          <h2>Watch the Recipe</h2>

          <a
            href={recipe.strYoutube}
            target="_blank"
            rel="noreferrer"
            className="recipe-video-link"
          >
            Watch on YouTube
          </a>
        </section>
      )}
    </main>
  )
}

export default RecipeDetails
