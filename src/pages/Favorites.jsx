import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock3,
  Flame,
  Globe,
  Heart,
  Search,
  Trash2,
  Utensils,
} from 'lucide-react'

import { useFavorites } from '../Context/FavoritesContext'
import FavoriteButton from '../components/FavoriteButton'

import './Favorites.css'

function Favorites() {
  const { favorites, favoritesCount, removeFavorite } = useFavorites()

  return (
    <main className="favorites-page">

      {/* Page Header */}
      <section className="favorites-header">
        <div className="favorites-header-content">
          <span className="favorites-header-icon">
            <Heart size={26} fill="currentColor" />
          </span>

          <div>
            <h1>Your Favorite Recipes</h1>
            <p>A collection of your most-loved recipes.</p>
          </div>
        </div>

        {favoritesCount > 0 && (
          <span className="favorites-count">
            {favoritesCount} saved {favoritesCount === 1 ? 'recipe' : 'recipes'}
          </span>
        )}
      </section>

      {favoritesCount > 0 ? (
        <div className="favorites-grid">
          {favorites.map((recipe) => (
            <article className="favorite-card" key={recipe.id}>
              <div className="favorite-card-image-wrap">
                <Link
                  to={`/recipes/${recipe.id}`}
                  className="favorite-card-image-link"
                  aria-label={`View ${recipe.title}`}
                >
                  {recipe.image ? (
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="favorite-card-image"
                    />
                  ) : (
                    <div className="favorite-card-image-placeholder">
                      <Utensils size={26} />
                      Recipe image
                    </div>
                  )}
                </Link>

                <FavoriteButton
                  recipe={recipe}
                  className="favorite-card-heart"
                />
              </div>

              <div className="favorite-card-content">
                <h3>
                  <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
                </h3>

                <div className="favorite-card-meta">
                  {recipe.readyInMinutes ? (
                    <span className="favorite-card-time">
                      <Clock3 size={15} />
                      {recipe.readyInMinutes} min
                    </span>
                  ) : (
                    <span className="favorite-card-time">
                      <Globe size={15} />
                      {recipe.area || 'International'} cuisine
                    </span>
                  )}

                  <span className="favorite-card-difficulty">
                    <Flame size={15} />
                    {recipe.difficulty || recipe.category || 'Any occasion'}
                  </span>
                </div>

                <div className="favorite-card-actions">
                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="favorite-card-link"
                  >
                    View Recipe
                    <ArrowRight size={17} />
                  </Link>

                  <button
                    type="button"
                    className="favorite-card-remove"
                    onClick={() => removeFavorite(recipe.id)}
                    aria-label={`Remove ${recipe.title} from favorites`}
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="favorites-empty-state">
          <div className="favorites-empty-icon">
            <Heart size={34} />
          </div>

          <h2>No favorites yet</h2>

          <p>
            Tap the heart on any recipe to save it here. Your favorites stay
            in this browser, even after you refresh the page.
          </p>

          <Link to="/#ingredient-search" className="favorites-empty-btn">
            <Search size={17} />
            Find recipes to save
          </Link>
        </section>
      )}
    </main>
  )
}

export default Favorites
