# Favorites (Person 5) - usage guide for Person 3 and Person 4

Everything favorites-related goes through one provider and one hook. No page or card should read
`localStorage` on its own.

## 1. Provider

`src/App.jsx` already wraps the app:

```jsx
<BrowserRouter>
  <FavoritesProvider>
    <div className="app-layout">...</div>
  </FavoritesProvider>
</BrowserRouter>
```

If you rewrite `App.jsx`, keep that wrapper. The provider has to sit above every route, but it does
not have to be inside `BrowserRouter`.

## 2. The hook

```jsx
import { useFavorites } from '../Context/FavoritesContext'

const {
  favorites,        // normalized Recipe[] (newest first)
  favoritesCount,   // number
  addFavorite,      // (recipe) => void, ignores a recipe whose id is already saved
  removeFavorite,   // (id) => void
  isFavorite,       // (id) => boolean
  toggleFavorite,   // (recipe) => void, add or remove in one call
} = useFavorites()
```

Storage key: `chefbook_favorites` (array of normalized recipes, duplicate ids collapsed on load).
Invalid JSON, blocked storage and duplicate entries are handled inside the context.

## 3. What you can pass in

`addFavorite` / `toggleFavorite` accept either shape and normalize it:

- a TheMealDB meal as returned by `src/services/recipeAPI.js`
  (`idMeal`, `strMeal`, `strMealThumb`, `strArea`, `strCategory`, `strInstructions`,
  `strIngredient1..20`, `strMeasure1..20`), or
- the normalized SRS Recipe shape
  `{ id, title, image, readyInMinutes, servings, difficulty, ingredients, instructions }`.

`normalizeRecipe(recipe)` is exported from the same module if you want the normalized object
yourself. The stored recipe keeps `area` and `category` too, so the cards can show cuisine and
category when the API has no time or difficulty.

## 4. Person 3 - recipe cards

The results grid in `src/pages/Recipes.jsx` already renders the control:

```jsx
import FavoriteButton from '../components/FavoriteButton'

<FavoriteButton recipe={recipe} className="meal-card-fav" />
```

If you move the card markup into `RecipeCard.jsx`, put the same line inside the card and keep
`className="meal-card-fav"` (it positions the button over the image; the placement CSS lives in
`src/pages/Favorites.css`, which `App.jsx` loads through the Favorites page).

`recipe` can be the raw meal from the API - no need to normalize it first.

## 5. Person 4 - details page

`src/pages/RecipeDetails.jsx` uses the labelled variant:

```jsx
<FavoriteButton recipe={recipe} variant="inline" className="recipe-details-favorite" />
```

`variant="inline"` renders a pill with the text "Add to favorites" / "Remove from favorites" and
sets `aria-pressed`. `variant="icon"` (default) is the round heart used over card images.

Both variants stop click propagation, so the button is safe inside a card that is wrapped in a
`<Link>`.

## 6. Favorites page

`src/pages/Favorites.jsx` lists saved recipes, links each card to `/recipes/:id`, and offers a
Remove button plus the heart toggle. It shows an empty state when nothing is saved. The route
`/favorites` already exists in `App.jsx` and the navbar link is in place.
