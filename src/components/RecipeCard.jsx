
import { Link } from 'react-router-dom'
import { Clock3, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react'
import './RecipeCard.css'

function RecipeCard({ recipe }) {
  if (!recipe) return null

  const {
    id,
    title,
    image,
    usedIngredientCount = 0,
    missedIngredientCount = 0,
  } = recipe

  return (
    <article className="recipe-card">
      <div className="recipe-card-image">
        {image ? (
          <img src={image} alt={title || 'Recipe'} />
        ) : (
          <div className="recipe-image-placeholder">
            Recipe image
          </div>
        )}

        <span className="recipe-match-badge">
          <CheckCircle2 size={14} />
          {usedIngredientCount} used
        </span>
      </div>

      <div className="recipe-card-content">
        <h3 className="recipe-card-title">
          {title || 'Untitled Recipe'}
        </h3>

        <div className="recipe-card-meta">
          <span>
            <CheckCircle2 size={15} />
            {usedIngredientCount} used ingredients
          </span>

          <span>
            <AlertCircle size={15} />
            {missedIngredientCount} missing ingredients
          </span>
        </div>

        <Link
          to={`/recipes/${id}`}
          className="recipe-card-link"
          aria-label={`View ${title || 'recipe'}`}
        >
          View Recipe
          <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  )
}

export default RecipeCard
