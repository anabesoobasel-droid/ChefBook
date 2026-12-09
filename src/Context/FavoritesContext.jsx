import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

// One agreed key for every favorite in the app.
export const FAVORITES_STORAGE_KEY = 'chefbook_favorites'

const FavoritesContext = createContext(null)

function firstValue(...values) {
  return values.find(
    (value) =>
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ''
  )
}

function toText(value) {
  const text = firstValue(value)
  return text === undefined ? null : String(text).trim()
}

function toPositiveNumber(value) {
  const number = Number(firstValue(value))
  return Number.isFinite(number) && number > 0 ? number : null
}

// Accepts the normalized Recipe shape or a raw TheMealDB meal.
function normalizeIngredients(recipe) {
  if (Array.isArray(recipe.ingredients)) {
    return recipe.ingredients
      .map((item) => {
        if (typeof item === 'string') {
          const name = toText(item)
          return name ? { name, measure: null } : null
        }

        const name = toText(item?.name ?? item?.ingredient)
        if (!name) return null

        return { name, measure: toText(item?.measure ?? item?.amount) }
      })
      .filter(Boolean)
  }

  const list = []

  for (let index = 1; index <= 20; index += 1) {
    const name = toText(recipe[`strIngredient${index}`])
    if (!name) continue

    list.push({
      name,
      measure: toText(recipe[`strMeasure${index}`]),
    })
  }

  return list
}

function normalizeInstructions(recipe) {
  const source = firstValue(
    recipe.instructions,
    recipe.strInstructions
  )

  if (Array.isArray(source)) {
    return source
      .map((step) => {
        if (typeof step === 'string') return toText(step)
        return toText(step?.step ?? step?.text)
      })
      .filter(Boolean)
  }

  if (typeof source === 'string') {
    return source
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
  }

  return []
}

/**
 * Turns any recipe the team passes in into the shared Recipe shape.
 * Returns null when the recipe has no usable id.
 */
export function normalizeRecipe(recipe) {
  if (!recipe || typeof recipe !== 'object') return null

  const rawId = firstValue(recipe.id, recipe.idMeal, recipe.recipeId)
  if (rawId === undefined) return null

  const id = String(rawId).trim()
  if (!id) return null

  return {
    id,
    title: toText(recipe.title ?? recipe.strMeal ?? recipe.name) || 'Untitled Recipe',
    image: toText(recipe.image ?? recipe.strMealThumb ?? recipe.thumbnail),
    readyInMinutes: toPositiveNumber(
      recipe.readyInMinutes ?? recipe.strReadyInMinutes
    ),
    servings: toPositiveNumber(recipe.servings ?? recipe.strServings),
    difficulty: toText(recipe.difficulty),
    ingredients: normalizeIngredients(recipe),
    instructions: normalizeInstructions(recipe),
    // Extra optional fields the existing cards already show.
    area: toText(recipe.area ?? recipe.strArea),
    category: toText(recipe.category ?? recipe.strCategory),
  }
}

function parseFavorites(rawValue) {
  if (!rawValue) return []

  try {
    const parsed = JSON.parse(rawValue)
    if (!Array.isArray(parsed)) return []

    const seen = new Set()

    return parsed
      .map((item) => normalizeRecipe(item))
      .filter((item) => {
        if (!item || seen.has(item.id)) return false
        seen.add(item.id)
        return true
      })
  } catch (error) {
    // Corrupt or hand-edited storage should never break the app.
    console.warn('ChefBook ignored invalid favorites data:', error)
    return []
  }
}

function readStoredFavorites() {
  if (typeof window === 'undefined') return []

  try {
    return parseFavorites(window.localStorage.getItem(FAVORITES_STORAGE_KEY))
  } catch (error) {
    // Private mode or blocked storage: favorites still work for this session.
    console.warn('ChefBook could not read LocalStorage:', error)
    return []
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(readStoredFavorites)

  // Single source of truth: every change is written back to LocalStorage.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify(favorites)
      )
    } catch (error) {
      console.warn('ChefBook could not save favorites:', error)
    }
  }, [favorites])

  // Keep other tabs of the same browser in sync.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== FAVORITES_STORAGE_KEY) return
      setFavorites(parseFavorites(event.newValue))
    }

    window.addEventListener('storage', handleStorage)

    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const addFavorite = useCallback((recipe) => {
    const favorite = normalizeRecipe(recipe)
    if (!favorite) return

    setFavorites((current) => {
      // Duplicate prevention is by recipe id.
      if (current.some((item) => item.id === favorite.id)) {
        return current
      }

      return [favorite, ...current]
    })
  }, [])

  const removeFavorite = useCallback((id) => {
    const targetId = String(id ?? '').trim()
    if (!targetId) return

    setFavorites((current) =>
      current.filter((item) => item.id !== targetId)
    )
  }, [])

  const isFavorite = useCallback(
    (id) => {
      const targetId = String(id ?? '').trim()
      if (!targetId) return false

      return favorites.some((item) => item.id === targetId)
    },
    [favorites]
  )

  const toggleFavorite = useCallback((recipe) => {
    const favorite = normalizeRecipe(recipe)
    if (!favorite) return

    setFavorites((current) =>
      current.some((item) => item.id === favorite.id)
        ? current.filter((item) => item.id !== favorite.id)
        : [favorite, ...current]
    )
  }, [])

  const value = useMemo(
    () => ({
      favorites,
      favoritesCount: favorites.length,
      addFavorite,
      removeFavorite,
      isFavorite,
      toggleFavorite,
    }),
    [favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite]
  )

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const context = useContext(FavoritesContext)

  if (!context) {
    throw new Error('useFavorites must be used inside a FavoritesProvider')
  }

  return context
}

export default FavoritesContext
