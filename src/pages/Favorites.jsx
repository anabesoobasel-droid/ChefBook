import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowLeft,
  Clock3,
  Flame,
  Globe,
  Heart,
  Search,
  Trash2,
  Utensils,
} from 'lucide-react'

import { useFavorites } from '../Context/FavoritesContext'
import { useLanguage } from '../Context/LanguageContext'
import { translateTextsToArabic } from '../services/translationAPI'
import FavoriteButton from '../components/FavoriteButton'

import './Favorites.css'

// ======================================
// ARABIC UI TRANSLATIONS
// ======================================

const FAVORITES_AR = {
  'Your Favorite Recipes': 'وصفاتك المفضلة',
  'A collection of your most-loved recipes.':
    'مجموعة من الوصفات التي أحببتها.',
  recipe: 'وصفة',
  recipes: 'وصفات',
  saved: 'محفوظة',
  'Recipe image': 'صورة الوصفة',
  cuisine: 'المطبخ',
  'Any occasion': 'مناسبة لأي وقت',
  'View Recipe': 'عرض الوصفة',
  Remove: 'إزالة',
  'No favorites yet': 'لا توجد وصفات مفضلة حتى الآن',
  'Tap the heart on any recipe to save it here. Your favorites stay in this browser, even after you refresh the page.':
    'اضغط على رمز القلب في أي وصفة لحفظها هنا. ستظل وصفاتك المفضلة محفوظة في هذا المتصفح حتى بعد تحديث الصفحة.',
  'Find recipes to save': 'اكتشف وصفات لإضافتها للمفضلة',
  'Remove from favorites': 'إزالة من المفضلة',
  'min': 'دقيقة',
}

// ======================================
// STATIC TRANSLATION HELPER
// ======================================

function translateStaticText(value, isArabic) {
  if (!isArabic || !value) return value

  return FAVORITES_AR[value] || value
}

// ======================================
// TIME FORMATTER
// ======================================

function formatRecipeTime(minutes, isArabic) {
  if (!minutes) return ''

  if (!isArabic) {
    return `${minutes} min`
  }

  const value = Number(minutes)

  if (value === 1) return 'دقيقة واحدة'
  if (value === 2) return 'دقيقتان'
  if (value >= 3 && value <= 10) return `${value} دقائق`

  return `${value} دقيقة`
}

// ======================================
// FAVORITES PAGE
// ======================================

function Favorites() {
  const { favorites, favoritesCount, removeFavorite } = useFavorites()
  const { isArabic } = useLanguage()

  const [translatedFavorites, setTranslatedFavorites] = useState({})

  const tx = (value) => translateStaticText(value, isArabic)

  // --------------------------------------
  // TRANSLATE FAVORITE RECIPE INFORMATION
  // --------------------------------------

  useEffect(() => {
    if (!isArabic) {
      setTranslatedFavorites({})
      return
    }

    if (!favorites || favorites.length === 0) {
      setTranslatedFavorites({})
      return
    }

    const controller = new AbortController()
    const uniqueTexts = new Set()

    function addText(value) {
      const text = String(value ?? '').trim()

      if (text) {
        uniqueTexts.add(text)
      }
    }

    favorites.forEach((recipe) => {
      addText(recipe.title)
      addText(recipe.area || 'International')
      addText(
        recipe.difficulty ||
        recipe.category ||
        'Any occasion'
      )
    })

    const originalTexts = [...uniqueTexts]

    if (originalTexts.length === 0) {
      setTranslatedFavorites({})
      return () => controller.abort()
    }

    setTranslatedFavorites({})

    async function translateFavorites() {
      try {
        const result = await translateTextsToArabic(originalTexts, {
          signal: controller.signal,
        })

        if (controller.signal.aborted) return

        const translatedTexts = result?.texts || originalTexts

        const translationMap = new Map(
          originalTexts.map((original, index) => [
            original,
            translatedTexts[index] || original,
          ])
        )

        const nextTranslations = {}

        favorites.forEach((recipe) => {
          const originalTitle = recipe.title || ''
          const originalArea = recipe.area || 'International'
          const originalCategory =
            recipe.difficulty ||
            recipe.category ||
            'Any occasion'

          nextTranslations[String(recipe.id)] = {
            title:
              translationMap.get(originalTitle) || originalTitle,

            area:
              translationMap.get(originalArea) || originalArea,

            category:
              translationMap.get(originalCategory) ||
              originalCategory,
          }
        })

        setTranslatedFavorites(nextTranslations)
      } catch (error) {
        if (
          error?.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          console.warn(
            'Could not translate favorite recipes:',
            error
          )
        }
      }
    }

    translateFavorites()

    return () => {
      controller.abort()
    }
  }, [favorites, isArabic])

  // --------------------------------------
  // DISPLAY HELPERS
  // --------------------------------------

  function getFavoriteTranslation(recipe, field, fallback) {
    if (!isArabic) return fallback

    return (
      translatedFavorites[String(recipe.id)]?.[field] ||
      fallback
    )
  }

  function getRecipeTitle(recipe) {
    return getFavoriteTranslation(
      recipe,
      'title',
      recipe.title || ''
    )
  }

  function getRecipeArea(recipe) {
    return getFavoriteTranslation(
      recipe,
      'area',
      recipe.area || 'International'
    )
  }

  function getRecipeCategory(recipe) {
    const originalCategory =
      recipe.difficulty ||
      recipe.category ||
      'Any occasion'

    return getFavoriteTranslation(
      recipe,
      'category',
      originalCategory
    )
  }

  // --------------------------------------
  // PAGE UI
  // --------------------------------------

  return (
    <main
      className="favorites-page"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >

      {/* PAGE HEADER */}

      <section className="favorites-header">
        <div className="favorites-header-content">
          <span className="favorites-header-icon">
            <Heart size={26} fill="currentColor" />
          </span>

          <div>
            <h1>{tx('Your Favorite Recipes')}</h1>

            <p>
              {tx('A collection of your most-loved recipes.')}
            </p>
          </div>
        </div>

        {favoritesCount > 0 && (
          <span className="favorites-count">
            {isArabic
              ? `${favoritesCount} وصفة محفوظة`
              : `${favoritesCount} saved ${
                  favoritesCount === 1 ? 'recipe' : 'recipes'
                }`}
          </span>
        )}
      </section>

      {/* FAVORITES GRID */}

      {favoritesCount > 0 ? (
        <div className="favorites-grid">
          {favorites.map((recipe) => {
            const displayedTitle = getRecipeTitle(recipe)
            const displayedArea = getRecipeArea(recipe)
            const displayedCategory = getRecipeCategory(recipe)

            return (
              <article
                className="favorite-card"
                key={recipe.id}
              >
                <div className="favorite-card-image-wrap">
                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="favorite-card-image-link"
                    aria-label={
                      isArabic
                        ? `عرض وصفة ${displayedTitle}`
                        : `View ${displayedTitle}`
                    }
                  >
                    {recipe.image ? (
                      <img
                        src={recipe.image}
                        alt={displayedTitle}
                        className="favorite-card-image"
                      />
                    ) : (
                      <div className="favorite-card-image-placeholder">
                        <Utensils size={26} />
                        {tx('Recipe image')}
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
                    <Link
                      to={`/recipes/${recipe.id}`}
                      dir={isArabic ? 'rtl' : 'ltr'}
                    >
                      {displayedTitle}
                    </Link>
                  </h3>

                  <div className="favorite-card-meta">
                    {recipe.readyInMinutes ? (
                      <span className="favorite-card-time">
                        <Clock3 size={15} />
                        {formatRecipeTime(
                          recipe.readyInMinutes,
                          isArabic
                        )}
                      </span>
                    ) : (
                      <span className="favorite-card-time">
                        <Globe size={15} />
                        {displayedArea} {tx('cuisine')}
                      </span>
                    )}

                    <span className="favorite-card-difficulty">
                      <Flame size={15} />
                      {displayedCategory}
                    </span>
                  </div>

                  <div className="favorite-card-actions">
                    <Link
                      to={`/recipes/${recipe.id}`}
                      className="favorite-card-link"
                    >
                      {tx('View Recipe')}

                      {isArabic ? (
                        <ArrowLeft size={17} />
                      ) : (
                        <ArrowRight size={17} />
                      )}
                    </Link>

                    <button
                      type="button"
                      className="favorite-card-remove"
                      onClick={() => removeFavorite(recipe.id)}
                      aria-label={
                        isArabic
                          ? `إزالة ${displayedTitle} من المفضلة`
                          : `Remove ${recipe.title} from favorites`
                      }
                    >
                      <Trash2 size={16} />
                      {tx('Remove')}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (

        /* EMPTY STATE */

        <section className="favorites-empty-state">
          <div className="favorites-empty-icon">
            <Heart size={34} />
          </div>

          <h2>{tx('No favorites yet')}</h2>

          <p>
            {tx(
              'Tap the heart on any recipe to save it here. Your favorites stay in this browser, even after you refresh the page.'
            )}
          </p>

          <Link
            to="/#ingredient-search"
            className="favorites-empty-btn"
          >
            <Search size={17} />
            {tx('Find recipes to save')}
          </Link>
        </section>
      )}
    </main>
  )
}

export default Favorites