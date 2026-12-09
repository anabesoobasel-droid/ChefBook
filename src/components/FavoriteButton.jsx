import { Heart } from 'lucide-react'
import { useFavorites } from '../Context/FavoritesContext'

/**
 * Shared favorite control for recipe cards and the details page.
 *
 * variant="icon"   round button that sits over a card image (default)
 * variant="inline" pill button with a text label
 */
function FavoriteButton({
  recipe,
  variant = 'icon',
  size,
  className = '',
}) {
  const { isFavorite, toggleFavorite } = useFavorites()

  const recipeId = recipe?.id ?? recipe?.idMeal

  if (recipeId === undefined || recipeId === null || recipeId === '') {
    return null
  }

  const active = isFavorite(recipeId)
  const text = active ? 'Remove from favorites' : 'Add to favorites'

  function handleClick(event) {
    // Cards wrap the image and title in links, so keep the click local.
    event.preventDefault()
    event.stopPropagation()
    toggleFavorite(recipe)
  }

  return (
    <button
      type="button"
      className={`favorite-btn favorite-btn--${variant}${
        active ? ' is-active' : ''
      }${className ? ` ${className}` : ''}`}
      onClick={handleClick}
      aria-pressed={active}
      aria-label={text}
      title={text}
    >
      <Heart
        size={size ?? (variant === 'icon' ? 18 : 17)}
        fill={active ? 'currentColor' : 'none'}
      />

      {variant === 'inline' && <span>{text}</span>}
    </button>
  )
}

export default FavoriteButton
