import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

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

import { useLanguage } from '../Context/LanguageContext'
import {
  translateTextsToArabic,
} from '../services/translationAPI'

import './ExploreRecipes.css'

const EXPLORE_STORAGE_KEY = 'chefbook_explore_state'
const EXPLORE_SCROLL_KEY = 'chefbook_explore_scroll'

const AREAS_CACHE_VERSION = 2
const AREAS_CACHE_DURATION = 24 * 60 * 60 * 1000
const FAILED_CACHE_DURATION = 5 * 60 * 1000
const AREAS_CHECK_BATCH_SIZE = 4

// ======================================
// EXPLORE UI TRANSLATIONS
// ======================================

const exploreArabic = {
  'DISCOVER SOMETHING DELICIOUS':
    'اكتشف شيئًا شهيًا',

  'Explore the world':
    'اكتشف عالم',

  'of recipes':
    'الوصفات',

  'Find inspiration for your next meal. Search recipes, explore different cuisines, and discover new favorites.':
    'اعثر على إلهام لوجبتك القادمة. ابحث عن الوصفات، واستكشف المطابخ المختلفة، واكتشف أطباقًا جديدة.',

  'Search for a recipe...':
    'ابحث عن وصفة...',

  'Search recipes by name':
    'البحث عن وصفة بالاسم',

  'Clear search input':
    'مسح البحث',

  Searching: 'جارٍ البحث...',
  Search: 'بحث',
  'Surprise Me': 'فاجئني',

  'FIND YOUR FAVORITE':
    'اعثر على ما تحب',

  'Browse Categories':
    'تصفح التصنيفات',

  'Explore recipes by food type.':
    'اكتشف الوصفات حسب نوع الطعام.',

  'Loading categories...':
    'جارٍ تحميل التصنيفات...',

  'Categories are not available right now.':
    'التصنيفات غير متاحة حاليًا.',

  'TASTE THE WORLD':
    'تذوق من حول العالم',

  'Explore by Cuisine':
    'استكشف المطابخ العالمية',

  'Discover dishes from different countries.':
    'اكتشف أطباقًا من مختلف البلدان.',

  'Checking available cuisines...':
    'جارٍ التحقق من المطابخ المتاحة...',

  'No cuisines with confirmed recipes were found.':
    'لم يتم العثور على مطابخ تتوفر لها وصفات مؤكدة.',

  'Some cuisines could not be verified because of connection problems. They are temporarily hidden and will be checked again.':
    'تعذر التحقق من بعض المطابخ بسبب مشكلات الاتصال. تم إخفاؤها مؤقتًا وسيتم التحقق منها مرة أخرى.',

  'Could not load categories and cuisines. Please refresh the page and try again.':
    'تعذر تحميل التصنيفات والمطابخ. حدّث الصفحة وحاول مرة أخرى.',

  'Could not load recipes. Please try again.':
    'تعذر تحميل الوصفات. حاول مرة أخرى.',

  'Choose a category, cuisine, or search term to refresh.':
    'اختر تصنيفًا أو مطبخًا أو اكتب كلمة بحث لتحديث النتائج.',

  'No random recipe was found. Please try again.':
    'لم يتم العثور على وصفة عشوائية. حاول مرة أخرى.',

  'Could not load a random recipe. Please try again.':
    'تعذر تحميل وصفة عشوائية. حاول مرة أخرى.',

  'YOUR DISCOVERY':
    'نتائج اكتشافك',

  Recipes: 'الوصفات',

  Refresh: 'تحديث',
  Reset: 'إعادة تعيين',

  'Finding delicious recipes...':
    'جارٍ البحث عن وصفات شهية...',

  recipe: 'وصفة',
  recipes: 'وصفات',
  found: 'تم العثور عليها',

  'No recipes found':
    'لم يتم العثور على وصفات',

  'Try another name, category, or cuisine.':
    'جرّب اسمًا آخر أو تصنيفًا أو مطبخًا مختلفًا.',

  'View Recipe':
    'عرض الوصفة',

  'Dismiss error':
    'إغلاق رسالة الخطأ',

  'Results for':
    'نتائج البحث عن',

  Cuisine: 'المطبخ',

  'Translating recipe names...':
    'جارٍ ترجمة أسماء الوصفات...',
}

// ======================================
// CATEGORY TRANSLATIONS
// ======================================

const categoryArabic = {
  Beef: 'لحم بقري',
  Breakfast: 'إفطار',
  Chicken: 'دجاج',
  Dessert: 'حلويات',
  Goat: 'ماعز',
  Lamb: 'لحم ضأن',
  Miscellaneous: 'متنوعات',
  Pasta: 'مكرونة',
  Pork: 'لحم خنزير',
  Seafood: 'مأكولات بحرية',
  Side: 'أطباق جانبية',
  Starter: 'مقبلات',
  Vegan: 'نباتي صرف',
  Vegetarian: 'نباتي',
}

// ======================================
// CUISINE / AREA TRANSLATIONS
// ======================================

const areaArabic = {
  American: 'أمريكي',
  British: 'بريطاني',
  Canadian: 'كندي',
  Chinese: 'صيني',
  Croatian: 'كرواتي',
  Dutch: 'هولندي',
  Egyptian: 'مصري',
  Filipino: 'فلبيني',
  French: 'فرنسي',
  Greek: 'يوناني',
  Indian: 'هندي',
  Irish: 'أيرلندي',
  Italian: 'إيطالي',
  Jamaican: 'جامايكي',
  Japanese: 'ياباني',
  Kenyan: 'كيني',
  Malaysian: 'ماليزي',
  Mexican: 'مكسيكي',
  Moroccan: 'مغربي',
  Polish: 'بولندي',
  Portuguese: 'برتغالي',
  Russian: 'روسي',
  Spanish: 'إسباني',
  Thai: 'تايلاندي',
  Tunisian: 'تونسي',
  Turkish: 'تركي',
  Vietnamese: 'فيتنامي',
  Unknown: 'غير محدد',
}

// ======================================
// TRANSLATE UI TEXT
// ======================================

function translateExploreText(text, isArabic) {
  if (!isArabic) return text

  return exploreArabic[text] || text
}

// ======================================
// TRANSLATE CATEGORY NAME
// ======================================

function translateCategory(category, isArabic) {
  if (!isArabic) return category

  return categoryArabic[category] || category
}

// ======================================
// TRANSLATE CUISINE NAME
// ======================================

function translateArea(area, isArabic) {
  if (!isArabic) return area

  return areaArabic[area] || area
}

// ======================================
// READ EXPLORE STATE
// ======================================

function readExploreState() {
  try {
    const savedState = sessionStorage.getItem(
      EXPLORE_STORAGE_KEY
    )

    return savedState
      ? JSON.parse(savedState)
      : null
  } catch {
    return null
  }
}

// ======================================
// DELAY
// ======================================

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// ======================================
// CHECK SINGLE CUISINE
// ======================================

async function checkSingleArea(area) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const results = await searchRecipesByArea(
        area.strArea
      )

      return {
        area,
        hasRecipes:
          Array.isArray(results) && results.length > 0,
        failed: false,
      }
    } catch (error) {
      console.warn(
        `Could not verify ${area.strArea}, attempt ${attempt + 1}:`,
        error
      )

      if (attempt === 0) {
        await delay(500)
      }
    }
  }

  return {
    area,
    hasRecipes: false,
    failed: true,
  }
}

// ======================================
// VERIFY CUISINES IN BATCHES
// ======================================

async function findAvailableAreas(areasToCheck) {
  const availableAreas = []
  let failedChecks = 0

  for (
    let index = 0;
    index < areasToCheck.length;
    index += AREAS_CHECK_BATCH_SIZE
  ) {
    const batch = areasToCheck.slice(
      index,
      index + AREAS_CHECK_BATCH_SIZE
    )

    const checkedBatch = await Promise.all(
      batch.map((area) => checkSingleArea(area))
    )

    checkedBatch.forEach((result) => {
      if (result.hasRecipes) {
        availableAreas.push(result.area)
      }

      if (result.failed) {
        failedChecks += 1
      }
    })

    if (
      index + AREAS_CHECK_BATCH_SIZE <
      areasToCheck.length
    ) {
      await delay(150)
    }
  }

  return {
    availableAreas,
    failedChecks,
  }
}

// ======================================
// EXPLORE RECIPES PAGE
// ======================================

function ExploreRecipes() {
  const navigate = useNavigate()
  const location = useLocation()

  const { isArabic } = useLanguage()

  const requestId = useRef(0)

  const resultsSectionRef = useRef(null)
  const shouldScrollToResults = useRef(false)

  const [initialState] = useState(readExploreState)

  // --------------------------------------
  // CACHED DATA
  // --------------------------------------

  const cachedCategories = Array.isArray(
    initialState?.categories
  )
    ? initialState.categories
    : []

  const cachedAllAreas = Array.isArray(
    initialState?.allAreas
  )
    ? initialState.allAreas
    : Array.isArray(initialState?.areas)
      ? initialState.areas
      : []

  const cachedCheckedAt = Number(
    initialState?.areasCheckedAt
  )

  const cachedFailedChecks = Number(
    initialState?.areaCheckFailedCount || 0
  )

  const cacheAge = Date.now() - cachedCheckedAt

  const hasFreshAreaCache =
    initialState?.areasCacheVersion ===
      AREAS_CACHE_VERSION &&
    Array.isArray(initialState?.areas) &&
    Number.isFinite(cachedCheckedAt) &&
    (
      cachedFailedChecks === 0
        ? cacheAge < AREAS_CACHE_DURATION
        : cacheAge < FAILED_CACHE_DURATION
    )

  // --------------------------------------
  // MAIN STATES
  // --------------------------------------

  const [categories, setCategories] = useState(
    cachedCategories
  )

  const [allAreas, setAllAreas] = useState(
    cachedAllAreas
  )

  const [areas, setAreas] = useState(
    hasFreshAreaCache
      ? initialState.areas
      : []
  )

  const [areasCheckedAt, setAreasCheckedAt] = useState(
    hasFreshAreaCache
      ? cachedCheckedAt
      : null
  )

  const [areaCheckFailedCount, setAreaCheckFailedCount] =
    useState(
      hasFreshAreaCache
        ? cachedFailedChecks
        : 0
    )

  const [recipes, setRecipes] = useState(
    Array.isArray(initialState?.recipes)
      ? initialState.recipes
      : []
  )

  const [searchTerm, setSearchTerm] = useState(
    initialState?.searchTerm || ''
  )

  const [selectedCategory, setSelectedCategory] =
    useState(
      initialState?.selectedCategory || ''
    )

  const [selectedArea, setSelectedArea] = useState(
    initialState?.selectedArea || ''
  )

  const [resultTitle, setResultTitle] = useState(
    initialState?.resultTitle || ''
  )

  const [loading, setLoading] = useState(
    !(
      cachedCategories.length > 0 &&
      hasFreshAreaCache
    )
  )

  const [searching, setSearching] = useState(false)

  const [hasSearched, setHasSearched] = useState(
    Boolean(initialState?.hasSearched)
  )

  const [error, setError] = useState('')

  // --------------------------------------
  // RECIPE TRANSLATION STATES
  // --------------------------------------

  const [translatedTitles, setTranslatedTitles] =
    useState({})

  const [translatedResultTitle, setTranslatedResultTitle] =
    useState('')

  const [isTranslatingTitles, setIsTranslatingTitles] =
    useState(false)

  // ======================================
  // TRANSLATE ALL VISIBLE RECIPE TITLES
  // ======================================

  useEffect(() => {
    if (!isArabic || recipes.length === 0) {
      setTranslatedTitles({})
      setTranslatedResultTitle('')
      setIsTranslatingTitles(false)
      return
    }

    const controller = new AbortController()
    let isActive = true

    async function translateRecipeTitles() {
      const validRecipes = recipes.filter(
        (recipe) => recipe?.strMeal && recipe?.idMeal
      )

      const uniqueTitles = [
        ...new Set(
          validRecipes.map((recipe) => recipe.strMeal)
        ),
      ]

      const hasResultTitle = Boolean(resultTitle)

      const textsToTranslate = [
        ...(hasResultTitle ? [resultTitle] : []),
        ...uniqueTitles,
      ]

      if (textsToTranslate.length === 0) {
        setIsTranslatingTitles(false)
        return
      }

      setIsTranslatingTitles(true)

      try {
        const result = await translateTextsToArabic(
          textsToTranslate,
          {
            signal: controller.signal,
          }
        )

        if (!isActive) return

        const titleOffset = hasResultTitle ? 1 : 0

        const titleResults = result.texts.slice(
          titleOffset
        )

        const titleMap = {}

        validRecipes.forEach((recipe) => {
          const titleIndex = uniqueTitles.indexOf(
            recipe.strMeal
          )

          if (titleIndex !== -1) {
            titleMap[String(recipe.idMeal)] =
              titleResults[titleIndex] ||
              recipe.strMeal
          }
        })

        setTranslatedTitles(titleMap)

        if (hasResultTitle) {
          setTranslatedResultTitle(
            result.texts[0] || resultTitle
          )
        }

      } catch (translationError) {
        if (
          translationError.name !== 'AbortError' &&
          isActive
        ) {
          console.warn(
            'Could not translate Explore recipe titles:',
            translationError
          )

          // Keep original recipe titles as a fallback.
          setTranslatedTitles({})
          setTranslatedResultTitle(resultTitle)
        }
      } finally {
        if (isActive) {
          setIsTranslatingTitles(false)
        }
      }
    }

    translateRecipeTitles()

    return () => {
      isActive = false
      controller.abort()
    }
  }, [recipes, isArabic, resultTitle])

  // ======================================
  // DISPLAY HELPERS
  // ======================================

  function tx(text) {
    return translateExploreText(text, isArabic)
  }

  function getDisplayedRecipeTitle(recipe) {
    if (!recipe?.strMeal) {
      return isArabic
        ? 'وصفة'
        : 'Recipe'
    }

    if (!isArabic) {
      return recipe.strMeal
    }

    return (
      translatedTitles[String(recipe.idMeal)] ||
      recipe.strMeal
    )
  }

  function getDisplayedResultTitle() {
    if (!isArabic) {
      return resultTitle || 'Recipes'
    }

    if (selectedCategory) {
      return translateCategory(
        selectedCategory,
        true
      )
    }

    if (selectedArea) {
      return `مطبخ ${translateArea(
        selectedArea,
        true
      )}`
    }

    return (
      translatedResultTitle ||
      (isTranslatingTitles
        ? 'جارٍ ترجمة النتائج...'
        : 'نتائج الوصفات')
    )
  }

  // ======================================
  // RETURN LOCATION
  // ======================================

  function getReturnLocation() {
    return {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
    }
  }

  // ======================================
  // SAVE EXPLORE STATE
  // ======================================

  useEffect(() => {
    try {
      sessionStorage.setItem(
        EXPLORE_STORAGE_KEY,
        JSON.stringify({
          categories,
          allAreas,
          areas,
          areasCacheVersion: AREAS_CACHE_VERSION,
          areasCheckedAt,
          areaCheckFailedCount,
          recipes,
          searchTerm,
          selectedCategory,
          selectedArea,
          resultTitle,
          hasSearched,
        })
      )
    } catch (err) {
      console.error(
        'Could not save Explore state:',
        err
      )
    }
  }, [
    categories,
    allAreas,
    areas,
    areasCheckedAt,
    areaCheckFailedCount,
    recipes,
    searchTerm,
    selectedCategory,
    selectedArea,
    resultTitle,
    hasSearched,
  ])

  // ======================================
  // LOAD CATEGORIES AND CUISINES
  // ======================================

  useEffect(() => {
    let isMounted = true

    async function loadExploreData() {
      try {
        setLoading(true)
        setError('')

        const [
          categoriesData,
          areasData,
        ] = await Promise.all([
          cachedCategories.length > 0
            ? Promise.resolve(cachedCategories)
            : getCategories(),

          cachedAllAreas.length > 0
            ? Promise.resolve(cachedAllAreas)
            : getAreas(),
        ])

        if (!isMounted) return

        setCategories(categoriesData)
        setAllAreas(areasData)

        if (
          hasFreshAreaCache &&
          categoriesData.length > 0
        ) {
          return
        }

        const {
          availableAreas,
          failedChecks,
        } = await findAvailableAreas(areasData)

        if (!isMounted) return

        setAreas(availableAreas)
        setAreasCheckedAt(Date.now())
        setAreaCheckFailedCount(failedChecks)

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
  }, [])

  // ======================================
  // RESTORE EXPLORE SCROLL POSITION
  // ======================================

  useEffect(() => {
    if (loading) return

    try {
      const savedScroll = sessionStorage.getItem(
        EXPLORE_SCROLL_KEY
      )

      if (savedScroll !== null) {
        const position = Number(savedScroll)

        window.requestAnimationFrame(() => {
          window.scrollTo(
            0,
            Number.isFinite(position)
              ? position
              : 0
          )
        })

        sessionStorage.removeItem(
          EXPLORE_SCROLL_KEY
        )
      }
    } catch (err) {
      console.error(
        'Could not restore Explore scroll:',
        err
      )
    }
  }, [loading])

  // ======================================
  // SCROLL TO RESULTS
  // ======================================

  useEffect(() => {
    if (
      !shouldScrollToResults.current ||
      !hasSearched ||
      searching
    ) {
      return
    }

    const resultsElement = resultsSectionRef.current

    if (!resultsElement) return

    shouldScrollToResults.current = false

    window.requestAnimationFrame(() => {
      resultsElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
  }, [searching, hasSearched])

  // ======================================
  // SAVE EXPLORE SCROLL
  // ======================================

  function saveExploreScroll() {
    try {
      sessionStorage.setItem(
        EXPLORE_SCROLL_KEY,
        String(window.scrollY)
      )
    } catch (err) {
      console.error(
        'Could not save Explore scroll:',
        err
      )
    }
  }

  // ======================================
  // SHARED RECIPE SEARCH
  // ======================================

  async function runRecipeSearch(
    searchFunction,
    title
  ) {
    const currentRequest = ++requestId.current

    try {
      setSearching(true)
      setError('')
      setRecipes([])
      setTranslatedTitles({})
      setTranslatedResultTitle('')
      setHasSearched(true)
      setResultTitle(title)

      const results = await searchFunction()

      if (
        currentRequest !== requestId.current
      ) {
        return
      }

      setRecipes(
        Array.isArray(results)
          ? results
          : []
      )

    } catch (err) {
      if (
        currentRequest !== requestId.current
      ) {
        return
      }

      setRecipes([])
      setError(
        'Could not load recipes. Please try again.'
      )
    } finally {
      if (
        currentRequest === requestId.current
      ) {
        setSearching(false)
      }
    }
  }

  // ======================================
  // SEARCH BY RECIPE NAME
  // ======================================

  async function handleNameSearch(event) {
    event.preventDefault()

    const cleanSearchTerm = searchTerm.trim()

    if (!cleanSearchTerm || searching) return

    setSelectedCategory('')
    setSelectedArea('')

    shouldScrollToResults.current = true

    await runRecipeSearch(
      () => searchRecipesByName(cleanSearchTerm),
      `Results for "${cleanSearchTerm}"`
    )
  }

  // ======================================
  // SEARCH BY CATEGORY
  // ======================================

  async function handleCategoryClick(category) {
    if (searching) return

    setSearchTerm('')
    setSelectedCategory(category)
    setSelectedArea('')

    shouldScrollToResults.current = true

    await runRecipeSearch(
      () => searchRecipesByCategory(category),
      category
    )
  }

  // ======================================
  // SEARCH BY CUISINE
  // ======================================

  async function handleAreaClick(area) {
    if (searching) return

    setSearchTerm('')
    setSelectedArea(area)
    setSelectedCategory('')

    shouldScrollToResults.current = true

    await runRecipeSearch(
      () => searchRecipesByArea(area),
      `${area} Cuisine`
    )
  }

  // ======================================
  // REFRESH CURRENT SEARCH
  // ======================================

  async function handleRefresh() {
    if (searching || !hasSearched) return

    if (selectedCategory) {
      await runRecipeSearch(
        () =>
          searchRecipesByCategory(
            selectedCategory
          ),
        selectedCategory
      )

      return
    }

    if (selectedArea) {
      await runRecipeSearch(
        () =>
          searchRecipesByArea(selectedArea),
        `${selectedArea} Cuisine`
      )

      return
    }

    const cleanSearchTerm = searchTerm.trim()

    if (cleanSearchTerm) {
      await runRecipeSearch(
        () =>
          searchRecipesByName(cleanSearchTerm),
        `Results for "${cleanSearchTerm}"`
      )

      return
    }

    setError(
      'Choose a category, cuisine, or search term to refresh.'
    )
  }

  // ======================================
  // RESET SEARCH
  // ======================================

  function handleReset() {
    requestId.current += 1

    shouldScrollToResults.current = false

    setRecipes([])
    setTranslatedTitles({})
    setTranslatedResultTitle('')
    setSearchTerm('')
    setSelectedCategory('')
    setSelectedArea('')
    setResultTitle('')
    setHasSearched(false)
    setSearching(false)
    setError('')

    try {
      sessionStorage.removeItem(
        EXPLORE_SCROLL_KEY
      )
    } catch {
      // Ignore storage errors.
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // ======================================
  // RANDOM RECIPE
  // ======================================

  async function handleRandomRecipe() {
    if (searching) return

    const currentRequest = ++requestId.current

    try {
      setSearching(true)
      setError('')

      const recipe = await getRandomRecipe()

      if (
        currentRequest !== requestId.current
      ) {
        return
      }

      if (recipe?.idMeal) {
        saveExploreScroll()

        navigate(
          `/recipes/${recipe.idMeal}`,
          {
            state: {
              returnTo: getReturnLocation(),
            },
          }
        )
      } else {
        setError(
          'No random recipe was found. Please try again.'
        )
      }

    } catch (err) {
      if (
        currentRequest === requestId.current
      ) {
        setError(
          'Could not load a random recipe. Please try again.'
        )
      }
    } finally {
      if (
        currentRequest === requestId.current
      ) {
        setSearching(false)
      }
    }
  }

  // ======================================
  // RESULT HELPERS
  // ======================================

  const hasResults = recipes.length > 0

  const displayedResultTitle =
    getDisplayedResultTitle()

  // ======================================
  // PAGE
  // ======================================

  return (
    <div
      className="explore-page"
      dir={isArabic ? 'rtl' : 'ltr'}
    >

      {/* =================================
          HERO SECTION
      ================================= */}

      <section className="explore-hero">
        <div className="explore-hero-content">

          <span className="explore-eyebrow">
            <Compass size={16} />
            {tx('DISCOVER SOMETHING DELICIOUS')}
          </span>

          {isArabic ? (
            <h1>
              اكتشف عالم
              <br />
              <span>الوصفات</span>
            </h1>
          ) : (
            <h1>
              Explore the world
              <br />
              of <span>recipes</span>
            </h1>
          )}

          <p>
            {tx(
              'Find inspiration for your next meal. Search recipes, explore different cuisines, and discover new favorites.'
            )}
          </p>

          {/* SEARCH FORM */}

          <form
            className="explore-search-form ingredient-input-wrapper"
            onSubmit={handleNameSearch}
          >
            <Search
              size={21}
              className="ingredient-search-icon"
            />

            <input
              type="text"
              className="ingredient-input"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder={tx(
                'Search for a recipe...'
              )}
              aria-label={tx(
                'Search recipes by name'
              )}
              disabled={searching}
              dir="auto"
            />

            {searchTerm && (
              <button
                type="button"
                className="explore-input-clear"
                onClick={() =>
                  setSearchTerm('')
                }
                aria-label={tx(
                  'Clear search input'
                )}
                disabled={searching}
              >
                <X size={17} />
              </button>
            )}

            <button
              type="submit"
              className="explore-search-btn ingredient-search-btn"
              disabled={
                searching ||
                !searchTerm.trim()
              }
            >
              {searching
                ? tx('Searching')
                : tx('Search')}
            </button>
          </form>

          {/* RANDOM RECIPE */}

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

            {tx('Surprise Me')}
          </button>
        </div>

        <div className="explore-hero-decoration">
          <div className="explore-decoration-circle">
            <ChefHat
              size={100}
              strokeWidth={1.1}
            />
          </div>
        </div>
      </section>

      {/* =================================
          ERROR MESSAGE
      ================================= */}

      {error && (
        <div
          className="explore-error"
          role="alert"
        >
          <AlertCircle size={19} />

          <span>
            {tx(error)}
          </span>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label={tx('Dismiss error')}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* =================================
          CATEGORIES
      ================================= */}

      <section className="explore-section">
        <div className="explore-section-heading">
          <div>
            <span className="explore-section-label">
              {tx('FIND YOUR FAVORITE')}
            </span>

            <h2>
              {tx('Browse Categories')}
            </h2>

            <p>
              {tx(
                'Explore recipes by food type.'
              )}
            </p>
          </div>

          <UtensilsCrossed size={30} />
        </div>

        {loading && categories.length === 0 ? (
          <div className="explore-loading">
            <LoaderCircle
              className="explore-spinner"
              size={30}
            />

            <span>
              {tx('Loading categories...')}
            </span>
          </div>
        ) : categories.length > 0 ? (
          <div className="explore-category-grid">
            {categories.map((category) => (
              <button
                type="button"
                className={`explore-category-card ${
                  selectedCategory ===
                  category.strCategory
                    ? 'active'
                    : ''
                }`}
                key={category.idCategory}
                onClick={() =>
                  handleCategoryClick(
                    category.strCategory
                  )
                }
                disabled={searching}
                aria-pressed={
                  selectedCategory ===
                  category.strCategory
                }
              >
                <img
                  src={category.strCategoryThumb}
                  alt={translateCategory(
                    category.strCategory,
                    isArabic
                  )}
                  loading="lazy"
                />

                <span>
                  {translateCategory(
                    category.strCategory,
                    isArabic
                  )}
                </span>

                <ArrowRight
                  size={17}
                  style={{
                    transform: isArabic
                      ? 'rotate(180deg)'
                      : 'none',
                  }}
                />
              </button>
            ))}
          </div>
        ) : (
          <div className="explore-empty explore-small-empty">
            <UtensilsCrossed size={30} />

            <p>
              {tx(
                'Categories are not available right now.'
              )}
            </p>
          </div>
        )}
      </section>

      {/* =================================
          CUISINES
      ================================= */}

      <section className="explore-section explore-cuisines-section">
        <div className="explore-section-heading">
          <div>
            <span className="explore-section-label">
              {tx('TASTE THE WORLD')}
            </span>

            <h2>
              {tx('Explore by Cuisine')}
            </h2>

            <p>
              {tx(
                'Discover dishes from different countries.'
              )}
            </p>
          </div>

          <Globe size={30} />
        </div>

        {loading ? (
          <div className="explore-loading">
            <LoaderCircle
              className="explore-spinner"
              size={30}
            />

            <span>
              {tx('Checking available cuisines...')}
            </span>
          </div>
        ) : areas.length > 0 ? (
          <div className="explore-area-list">
            {areas.map((area) => (
              <button
                type="button"
                key={area.strArea}
                className={`explore-area-chip ${
                  selectedArea === area.strArea
                    ? 'active'
                    : ''
                }`}
                onClick={() =>
                  handleAreaClick(area.strArea)
                }
                disabled={searching}
                aria-pressed={
                  selectedArea === area.strArea
                }
              >
                {translateArea(
                  area.strArea,
                  isArabic
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="explore-empty explore-small-empty">
            <Globe size={30} />

            <p>
              {tx(
                'No cuisines with confirmed recipes were found.'
              )}
            </p>
          </div>
        )}

        {areaCheckFailedCount > 0 && !loading && (
          <p className="explore-cuisine-warning">
            {tx(
              'Some cuisines could not be verified because of connection problems. They are temporarily hidden and will be checked again.'
            )}
          </p>
        )}
      </section>

      {/* =================================
          SEARCH RESULTS
      ================================= */}

      {(searching || hasSearched) && (
        <section
          className="explore-results-section"
          ref={resultsSectionRef}
          style={{
            scrollMarginTop: '90px',
          }}
        >
          <div className="explore-results-heading">
            <div>
              <span className="explore-section-label">
                {tx('YOUR DISCOVERY')}
              </span>

              <h2 dir="auto">
                {displayedResultTitle}
              </h2>
            </div>

            <div className="explore-results-actions">

              {/* REFRESH */}

              <button
                type="button"
                className="explore-refresh-btn"
                onClick={handleRefresh}
                disabled={
                  searching || !hasSearched
                }
              >
                {searching ? (
                  <LoaderCircle
                    size={17}
                    className="explore-button-spinner"
                  />
                ) : (
                  <RefreshCw size={17} />
                )}

                {tx('Refresh')}
              </button>

              {/* RESET */}

              <button
                type="button"
                className="explore-reset-btn"
                onClick={handleReset}
              >
                <RotateCcw size={17} />

                {tx('Reset')}
              </button>
            </div>
          </div>

          {/* SEARCHING */}

          {searching ? (
            <div className="explore-loading">
              <LoaderCircle
                className="explore-spinner"
                size={30}
              />

              <span>
                {tx('Finding delicious recipes...')}
              </span>
            </div>
          ) : hasResults ? (
            <>
              {/* RESULTS COUNT */}

              <div className="explore-results-count">
                {isArabic ? (
                  <>
                    تم العثور على {recipes.length}{' '}
                    {recipes.length === 1
                      ? 'وصفة'
                      : 'وصفات'}
                  </>
                ) : (
                  <>
                    {recipes.length}{' '}
                    {recipes.length === 1
                      ? 'recipe'
                      : 'recipes'}{' '}
                    found
                  </>
                )}
              </div>

              {/* TITLE TRANSLATION STATUS */}

              {isArabic && isTranslatingTitles && (
                <p
                  className="explore-translation-status"
                  role="status"
                >
                  <LoaderCircle
                    size={15}
                    className="explore-button-spinner"
                  />

                  {tx('Translating recipe names...')}
                </p>
              )}

              {/* RECIPE GRID */}

              <div className="explore-recipe-grid">
                {recipes.map((recipe) => {
                  const displayTitle =
                    getDisplayedRecipeTitle(recipe)

                  return (
                    <article
                      className="explore-recipe-card"
                      key={recipe.idMeal}
                    >
                      <Link
                        to={`/recipes/${recipe.idMeal}`}
                        className="explore-recipe-image"
                        aria-label={
                          isArabic
                            ? `عرض وصفة ${displayTitle}`
                            : `View ${recipe.strMeal}`
                        }
                        onClick={saveExploreScroll}
                        state={{
                          returnTo: getReturnLocation(),
                        }}
                      >
                        <img
                          src={recipe.strMealThumb}
                          alt={displayTitle}
                          loading="lazy"
                        />
                      </Link>

                      <div className="explore-recipe-info">
                        <h3 dir="auto">
                          {displayTitle}
                        </h3>

                        <Link
                          to={`/recipes/${recipe.idMeal}`}
                          className="explore-view-recipe"
                          onClick={saveExploreScroll}
                          state={{
                            returnTo: getReturnLocation(),
                          }}
                        >
                          <span>
                            {tx('View Recipe')}
                          </span>

                          <ArrowRight
                            size={17}
                            style={{
                              transform: isArabic
                                ? 'rotate(180deg)'
                                : 'none',
                            }}
                          />
                        </Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="explore-empty">
              <UtensilsCrossed size={38} />

              <h3>
                {tx('No recipes found')}
              </h3>

              <p>
                {tx(
                  'Try another name, category, or cuisine.'
                )}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default ExploreRecipes