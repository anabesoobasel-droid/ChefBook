
import { Fragment, useEffect, useRef, useState } from 'react'
import {
  useParams,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import {
  ChefHat,
  Globe,
  Utensils,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ShoppingCart,
  Copy,
  Monitor,
  Play,
} from 'lucide-react'

import { getRecipeDetails } from '../services/recipeAPI'
import { translateTextsToArabic } from '../services/translationAPI'

import { useLanguage } from '../Context/LanguageContext'

import CookingSteps from '../components/CookingSteps'
import FavoriteButton from '../components/FavoriteButton'
import RecipeNotes from '../components/RecipeNotes'
import IngredientSwap from '../components/IngredientSwap'
import Timer from '../components/Timer'

import {
  addIngredientsToShoppingList,
} from '../utils/shoppingList'

import './RecipeDetails.css'

const RECIPES_STORAGE_KEY =
  'chefbook_smart_recipes_state_v1'

const RECIPE_RESUME_KEY =
  'chefbook_active_recipe_resume_v1'

const RECIPE_SCROLL_PREFIX =
  'chefbook_recipe_detail_scroll_'

const PANTRY_STORAGE_KEY =
  'chefbook_pantry_ingredients_v1'

// ======================================
// RECIPE DETAILS UI TRANSLATIONS
// ======================================

const recipeDetailsArabic = {
    'Ready to start cooking?': 'هل أنت مستعد لبدء الطهي؟',
    'Start Cooking': 'ابدأ الطهي',
  'Back to Explore': 'العودة إلى الاستكشاف',
  'Back to Recipes': 'العودة إلى الوصفات',

  'Recipe not found.': 'لم يتم العثور على الوصفة.',
  'Loading recipe...': 'جارٍ تحميل الوصفة...',
  'Getting everything ready for you.':
    'جارٍ تجهيز كل شيء من أجلك.',
  "Couldn't load this recipe":
    'تعذر تحميل هذه الوصفة',
  'Failed to load recipe details.':
    'فشل تحميل تفاصيل الوصفة.',

  'CHEFBOOK RECIPE': 'وصفة من شيف بوك',
  'Discover the ingredients and follow the preparation instructions to make this delicious meal.':
    'اكتشف المكونات واتبع خطوات التحضير لإعداد هذه الوجبة الشهية.',

  'Ingredients You Have': 'المكونات المتوفرة لديك',
  'Ingredients You Need': 'المكونات التي تحتاج إليها',
  Ingredients: 'المكونات',

  'None of the recipe ingredients are currently marked as available.':
    'لا يوجد أي من مكونات الوصفة ضمن المكونات المتوفرة لديك حاليًا.',

  "You're ready to cook! You already have all the ingredients for this recipe.":
    'أنت جاهز للطهي! جميع مكونات هذه الوصفة متوفرة لديك.',

  'Add Missing Ingredients to Shopping List':
    'أضف المكونات الناقصة إلى قائمة التسوق',

  'Could not save your shopping list. Please try again.':
    'تعذر حفظ قائمة التسوق. حاول مرة أخرى.',

  'These ingredients are already in your Shopping List.':
    'هذه المكونات موجودة بالفعل في قائمة التسوق.',

  'There are no ingredients to add.':
    'لا توجد مكونات لإضافتها.',

  'Watch the Recipe': 'شاهد طريقة تحضير الوصفة',
  'Watch on YouTube': 'شاهد على يوتيوب',

  'No ingredients are available for this recipe.':
    'لا توجد مكونات متاحة لهذه الوصفة.',

  'To taste': 'حسب الرغبة',

  'Translating recipe...': 'جارٍ ترجمة الوصفة...',
  'Some recipe text could not be translated.':
    'تعذرت ترجمة بعض أجزاء الوصفة، وتم عرض النص الأصلي بدلًا منها.',

  'Copy Ingredients': 'نسخ المكونات',
  'Copied to clipboard!': 'تم نسخ المكونات بنجاح!',
  "Couldn't copy ingredients. Please try again.":
    'تعذر نسخ المكونات. حاول مرة أخرى.',

  'Keep Screen On': 'إبقاء الشاشة مفتوحة',
  'Screen Is Awake': 'الشاشة مفتوحة',
  'Screen wake lock is not supported by this browser.':
    'المتصفح لا يدعم إبقاء الشاشة مفتوحة.',
  "Couldn't keep the screen awake. Please try again.":
    'تعذر إبقاء الشاشة مفتوحة. حاول مرة أخرى.',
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
// AREA TRANSLATIONS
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
// RECIPE MEASURE TRANSLATIONS
// ======================================

const measureArabic = [
  ['to taste', 'حسب الرغبة'],
  ['as needed', 'حسب الحاجة'],
  ['for garnish', 'للتزيين'],
  ['for serving', 'للتقديم'],

  ['tablespoons', 'ملاعق كبيرة'],
  ['tablespoon', 'ملعقة كبيرة'],
  ['teaspoons', 'ملاعق صغيرة'],
  ['teaspoon', 'ملعقة صغيرة'],

  ['tbsp', 'ملعقة كبيرة'],
  ['tsp', 'ملعقة صغيرة'],

  ['cups', 'أكواب'],
  ['cup', 'كوب'],

  ['pounds', 'أرطال'],
  ['pound', 'رطل'],

  ['ounces', 'أونصات'],
  ['ounce', 'أونصة'],

  ['kilograms', 'كيلوجرام'],
  ['kilogram', 'كيلوجرام'],

  ['grams', 'جرام'],
  ['gram', 'جرام'],

  ['litres', 'لترات'],
  ['litre', 'لتر'],
  ['liters', 'لترات'],
  ['liter', 'لتر'],

  ['millilitres', 'ملليلتر'],
  ['milliliters', 'ملليلتر'],

  ['ml', 'مل'],
  ['kg', 'كجم'],

  ['large', 'كبير'],
  ['medium', 'متوسط'],
  ['small', 'صغير'],

  ['fresh', 'طازج'],
  ['dried', 'مجفف'],
  ['chopped', 'مفروم'],
  ['sliced', 'مقطع شرائح'],
  ['minced', 'مفروم ناعمًا'],
  ['crushed', 'مهروس'],
  ['whole', 'كامل'],

  ['leaves', 'أوراق'],
  ['leaf', 'ورقة'],

  ['cloves', 'فصوص'],
  ['clove', 'فص'],

  ['slices', 'شرائح'],
  ['slice', 'شريحة'],

  ['pieces', 'قطع'],
  ['piece', 'قطعة'],

  ['sprigs', 'أغصان'],
  ['sprig', 'غصن'],

  ['handful', 'حفنة'],
  ['pinch', 'رشة'],
  ['pinches', 'رَشّات'],

  ['packets', 'عبوات'],
  ['packet', 'عبوة'],

  ['cans', 'علب'],
  ['can', 'علبة'],

  ['bunches', 'حزم'],
  ['bunch', 'حزمة'],
]

// ======================================
// TRANSLATE PAGE LABEL
// ======================================

function getPageText(key, t, isArabic) {
  if (!isArabic) {
    return key
  }

  return recipeDetailsArabic[key] || t(key)
}

// ======================================
// TRANSLATE RECIPE MEASURE
// ======================================

function translateMeasure(value, isArabic) {
  const original = String(value ?? '').trim()

  if (!original) {
    return isArabic ? 'حسب الرغبة' : 'To taste'
  }

  if (!isArabic) {
    return original
  }

  let translated = original

  measureArabic.forEach(([english, arabic]) => {
    const escaped = english.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    )

    const expression = new RegExp(
      `\\b${escaped}\\b`,
      'gi'
    )

    translated = translated.replace(
      expression,
      arabic
    )
  })

  return translated
}

// ======================================
// NORMALIZE INGREDIENT NAME
// ======================================

function normalizeIngredientName(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

// ======================================
// GET PANTRY INGREDIENT NAME
// ======================================

function getPantryIngredientName(item) {
  if (typeof item === 'string') {
    return item.trim()
  }

  if (item && typeof item === 'object') {
    return String(
      item.ingredient ||
      item.name ||
      item.value ||
      item.originalName ||
      ''
    ).trim()
  }

  return ''
}

// ======================================
// GET PANTRY INGREDIENTS FOR SMART SWAP
// ======================================

function getSubstitutionPantryIngredients(
  matchPantryIngredients = []
) {
  let savedPantryIngredients = []

  try {
    const savedPantry = sessionStorage.getItem(
      PANTRY_STORAGE_KEY
    )

    if (savedPantry) {
      const parsedPantry = JSON.parse(savedPantry)

      if (Array.isArray(parsedPantry)) {
        savedPantryIngredients = parsedPantry
      }
    }
  } catch (error) {
    console.error(
      'Could not read pantry ingredients for Smart Swap:',
      error
    )
  }

  const combinedIngredients = [
    ...(Array.isArray(matchPantryIngredients)
      ? matchPantryIngredients
      : []),
    ...savedPantryIngredients,
  ]

  const uniqueIngredients = new Map()

  combinedIngredients.forEach((item) => {
    const ingredientName = getPantryIngredientName(item)
    const normalizedName =
      normalizeIngredientName(ingredientName)

    if (normalizedName && !uniqueIngredients.has(normalizedName)) {
      uniqueIngredients.set(
        normalizedName,
        ingredientName
      )
    }
  })

  return [...uniqueIngredients.values()]
}

// ======================================
// FORMAT RECIPE INSTRUCTIONS
// ======================================

function formatInstructions(rawInstructions) {
  if (!rawInstructions?.trim()) {
    return []
  }

  const text = rawInstructions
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

  lines = lines.filter(
    (line) =>
      !/^\d+[.)]?$/.test(line) &&
      !/^[▢□☐☑✓✔]+$/.test(line)
  )

  lines = lines
    .map((line) =>
      line
        .replace(/^\s*(?:step\s*)?\d+[.)\-:]\s*/i, '')
        .trim()
    )
    .filter(Boolean)

  if (lines.length === 0 && text) {
    return [text]
  }

  return lines
}

// ======================================
// EXTRACT RECIPE INGREDIENTS
// ======================================

function extractRecipeIngredients(recipe) {
  if (!recipe) return []

  return Array.from({ length: 20 }, (_, index) => {
    const number = index + 1

    const ingredient =
      recipe[`strIngredient${number}`]?.trim()

    const measure =
      recipe[`strMeasure${number}`]?.trim()

    return ingredient
      ? { ingredient, measure }
      : null
  }).filter(Boolean)
}

// ======================================
// CHECK MATCH DATA
// ======================================

function hasValidMatchData(data) {
  return (
    Array.isArray(data?.availableIngredients) &&
    Array.isArray(data?.missingIngredients)
  )
}

// ======================================
// GET RECIPE MATCH CONTEXT
// ======================================

function getRecipeMatchContext(recipeId, routeState) {
  if (routeState?.returnTo?.pathname === '/explore') {
    return {
      matchData: null,
      pantryIngredients: [],
    }
  }

  let savedState = null

  try {
    const saved = sessionStorage.getItem(
      RECIPES_STORAGE_KEY
    )

    if (saved) {
      savedState = JSON.parse(saved)
    }
  } catch (error) {
    console.error(
      'Could not read saved recipe matching data:',
      error
    )
  }

  const routeRecipeId = routeState?.recipe?.idMeal

  const routeMatchesCurrentRecipe =
    !routeRecipeId ||
    String(routeRecipeId) === String(recipeId)

  const savedRecipe = Array.isArray(savedState?.recipes)
    ? savedState.recipes.find(
        (item) => String(item.idMeal) === String(recipeId)
      )
    : null

  const routeMatchData = routeMatchesCurrentRecipe
    ? routeState?.matchData || routeState?.recipe
    : null

  const matchData = hasValidMatchData(routeMatchData)
    ? routeMatchData
    : hasValidMatchData(savedRecipe)
      ? savedRecipe
      : null

  const routeIngredients =
    routeMatchesCurrentRecipe &&
    Array.isArray(routeState?.ingredients)
      ? routeState.ingredients
      : null

  const pantryIngredients =
    routeIngredients ??
    (Array.isArray(savedState?.ingredients)
      ? savedState.ingredients
      : [])

  return {
    matchData,
    pantryIngredients,
  }
}

// ======================================
// SPLIT RECIPE INGREDIENTS
// ======================================

function splitRecipeIngredients(
  recipeIngredients,
  matchContext
) {
  const { matchData, pantryIngredients } = matchContext

  const hasMatchData = hasValidMatchData(matchData)

  const hasPantryIngredients =
    Array.isArray(pantryIngredients) &&
    pantryIngredients.length > 0

  if (!hasMatchData && !hasPantryIngredients) {
    return {
      hasMatchContext: false,
      available: [],
      missing: [],
    }
  }

  const availableSet = new Set(
    (matchData?.availableIngredients || []).map(
      normalizeIngredientName
    )
  )

  const missingSet = new Set(
    (matchData?.missingIngredients || []).map(
      normalizeIngredientName
    )
  )

  const pantrySet = new Set(
    pantryIngredients.map(normalizeIngredientName)
  )

  const available = []
  const missing = []

  recipeIngredients.forEach((item) => {
    const key = normalizeIngredientName(item.ingredient)

    let isAvailable = false

    if (hasMatchData) {
      isAvailable =
        availableSet.has(key) ||
        (pantrySet.has(key) && !missingSet.has(key))
    } else {
      isAvailable = pantrySet.has(key)
    }

    if (isAvailable) {
      available.push(item)
    } else {
      missing.push(item)
    }
  })

  return {
    hasMatchContext: true,
    available,
    missing,
  }
}

// ======================================
// RECIPE DETAILS PAGE
// ======================================

function RecipeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const {
    t,
    isArabic,
    translateIngredient,
  } = useLanguage()

  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [translatedRecipe, setTranslatedRecipe] =
    useState(null)

  const [isTranslatingRecipe, setIsTranslatingRecipe] =
    useState(false)

  const [translationNotice, setTranslationNotice] =
    useState('')

  const [translatedError, setTranslatedError] =
    useState('')

  const [shoppingFeedback, setShoppingFeedback] =
    useState('')

  const [shoppingFeedbackType, setShoppingFeedbackType] =
    useState('success')

  // Copy Ingredients feedback
  const [copyFeedback, setCopyFeedback] = useState('')
  const [copyFeedbackType, setCopyFeedbackType] =
    useState('success')

  // Keep Screen On
  const wakeLockRef = useRef(null)
  const keepScreenAwakeRef = useRef(false)

  const [keepScreenAwake, setKeepScreenAwake] =
    useState(false)

  const [screenWakeLockActive, setScreenWakeLockActive] =
    useState(false)

  const [wakeLockFeedback, setWakeLockFeedback] =
    useState('')

  const [wakeLockFeedbackType, setWakeLockFeedbackType] =
    useState('error')

  const returnTo = location.state?.returnTo

  const matchContext = getRecipeMatchContext(
    id,
    location.state
  )

  const substitutionPantryIngredients =
    getSubstitutionPantryIngredients(
      matchContext.pantryIngredients
    )

  const returnPageLabel =
    returnTo?.pathname === '/explore'
      ? getPageText('Back to Explore', t, isArabic)
      : getPageText('Back to Recipes', t, isArabic)

  const detailScrollKey =
    `${RECIPE_SCROLL_PREFIX}${id}`

  // ======================================
  // REQUEST SCREEN WAKE LOCK
  // ======================================

  async function requestScreenWakeLock() {
    if (
      typeof navigator === 'undefined' ||
      !('wakeLock' in navigator)
    ) {
      keepScreenAwakeRef.current = false
      setKeepScreenAwake(false)
      setScreenWakeLockActive(false)

      setWakeLockFeedback(
        getPageText(
          'Screen wake lock is not supported by this browser.',
          t,
          isArabic
        )
      )

      setWakeLockFeedbackType('error')
      return false
    }

    try {
      const wakeLock = await navigator.wakeLock.request(
        'screen'
      )

      // The user may have turned the feature off
      // while the browser request was still pending.
      if (!keepScreenAwakeRef.current) {
        await wakeLock.release()
        return false
      }

      wakeLockRef.current = wakeLock
      setScreenWakeLockActive(true)
      setWakeLockFeedback('')

      wakeLock.addEventListener('release', () => {
        if (wakeLockRef.current === wakeLock) {
          wakeLockRef.current = null
          setScreenWakeLockActive(false)
        }
      })

      return true
    } catch (wakeLockError) {
      console.warn(
        'Could not request screen wake lock:',
        wakeLockError
      )

      keepScreenAwakeRef.current = false
      setKeepScreenAwake(false)
      setScreenWakeLockActive(false)

      setWakeLockFeedback(
        getPageText(
          "Couldn't keep the screen awake. Please try again.",
          t,
          isArabic
        )
      )

      setWakeLockFeedbackType('error')
      return false
    }
  }

  // ======================================
  // TOGGLE KEEP SCREEN ON
  // ======================================

  async function handleToggleScreenWakeLock() {
    if (keepScreenAwakeRef.current) {
      keepScreenAwakeRef.current = false
      setKeepScreenAwake(false)
      setScreenWakeLockActive(false)
      setWakeLockFeedback('')

      const currentWakeLock = wakeLockRef.current
      wakeLockRef.current = null

      if (currentWakeLock) {
        try {
          await currentWakeLock.release()
        } catch (releaseError) {
          console.warn(
            'Could not release screen wake lock:',
            releaseError
          )
        }
      }

      return
    }

    keepScreenAwakeRef.current = true
    setKeepScreenAwake(true)
    setWakeLockFeedback('')

    await requestScreenWakeLock()
  }

  // ======================================
  // REACTIVATE WAKE LOCK WHEN TAB IS VISIBLE
  // ======================================

  useEffect(() => {
    async function handleVisibilityChange() {
      if (
        document.visibilityState === 'visible' &&
        keepScreenAwakeRef.current &&
        !wakeLockRef.current
      ) {
        await requestScreenWakeLock()
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    )

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      )
    }
  }, [t, isArabic])

  // ======================================
  // RELEASE WAKE LOCK WHEN LEAVING PAGE
  // ======================================

  useEffect(() => {
    return () => {
      keepScreenAwakeRef.current = false

      const currentWakeLock = wakeLockRef.current
      wakeLockRef.current = null

      if (currentWakeLock) {
        currentWakeLock.release().catch((releaseError) => {
          console.warn(
            'Could not release screen wake lock:',
            releaseError
          )
        })
      }
    }
  }, [])

  // ======================================
  // SAVE ACTIVE RECIPE
  // ======================================

  useEffect(() => {
    const validSource =
      typeof returnTo?.pathname === 'string' &&
      returnTo.pathname.startsWith('/')

    const resumeData = {
      recipeId: String(id),
      recipePath: `/recipes/${id}`,

      sourcePath: validSource
        ? returnTo.pathname
        : '/recipes',

      sourceSearch: validSource
        ? returnTo.search || ''
        : '',

      sourceHash: validSource
        ? returnTo.hash || ''
        : '',

      sourceState: validSource
        ? returnTo.state || null
        : null,

      recipeState: location.state || null,
    }

    try {
      sessionStorage.setItem(
        RECIPE_RESUME_KEY,
        JSON.stringify(resumeData)
      )
    } catch (storageError) {
      console.error(
        'Could not save last opened recipe:',
        storageError
      )
    }
  }, [id, location.state, returnTo])

  // ======================================
  // SAVE RECIPE SCROLL POSITION
  // ======================================

  useEffect(() => {
    function saveDetailScroll() {
      try {
        sessionStorage.setItem(
          detailScrollKey,
          String(window.scrollY)
        )
      } catch {
        // Ignore storage errors.
      }
    }

    window.addEventListener(
      'scroll',
      saveDetailScroll,
      { passive: true }
    )

    return () => {
      saveDetailScroll()

      window.removeEventListener(
        'scroll',
        saveDetailScroll
      )
    }
  }, [detailScrollKey])

  // ======================================
  // RESTORE RECIPE SCROLL POSITION
  // ======================================

  useEffect(() => {
    if (loading || !recipe) return

    let savedPosition = 0

    try {
      const saved = sessionStorage.getItem(
        detailScrollKey
      )

      if (saved !== null) {
        const parsed = Number(saved)

        if (Number.isFinite(parsed)) {
          savedPosition = parsed
        }
      }
    } catch (storageError) {
      console.error(
        'Could not restore recipe scroll:',
        storageError
      )
    }

    let secondFrame = null

    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        window.scrollTo({
          top: savedPosition,
          behavior: 'auto',
        })
      })
    })

    return () => {
      window.cancelAnimationFrame(firstFrame)

      if (secondFrame !== null) {
        window.cancelAnimationFrame(secondFrame)
      }
    }
  }, [id, loading, recipe, detailScrollKey])

  // ======================================
  // FETCH RECIPE DETAILS
  // ======================================

  useEffect(() => {
    let isActive = true

    async function fetchRecipe() {
      setLoading(true)
      setError('')
      setRecipe(null)
      setShoppingFeedback('')
      setCopyFeedback('')
      setTranslatedRecipe(null)
      setTranslationNotice('')
      setTranslatedError('')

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
          setError(
            err.message ||
              'Failed to load recipe details.'
          )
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

  // ======================================
  // TRANSLATE RECIPE CONTENT
  // ======================================

  useEffect(() => {
    if (!recipe || !isArabic) {
      setTranslatedRecipe(null)
      setIsTranslatingRecipe(false)
      setTranslationNotice('')
      return
    }

    const controller = new AbortController()
    let isActive = true

    async function translateRecipeContent() {
      const originalTitle = recipe.strMeal || ''
      const originalCategory = recipe.strCategory || ''
      const originalArea = recipe.strArea || ''

      const originalSteps = formatInstructions(
        recipe.strInstructions
      )

      const originalIngredients =
        extractRecipeIngredients(recipe)

      const textsToTranslate = new Set()

      function addText(value) {
        const text = String(value ?? '').trim()

        if (text) {
          textsToTranslate.add(text)
        }
      }

      addText(originalTitle)
      addText(originalCategory)
      addText(originalArea)

      originalSteps.forEach(addText)

      originalIngredients.forEach((item) => {
        const localName = translateIngredient
          ? translateIngredient(item.ingredient)
          : item.ingredient

        if (localName === item.ingredient) {
          addText(item.ingredient)
        }

        addText(item.measure)
      })

      const uniqueTexts = [...textsToTranslate]

      setIsTranslatingRecipe(true)
      setTranslationNotice('')
      setTranslatedRecipe(null)

      try {
        const result = await translateTextsToArabic(
          uniqueTexts,
          {
            signal: controller.signal,
          }
        )

        if (!isActive || controller.signal.aborted) return

        const translatedTexts = result?.texts || uniqueTexts

        const translationMap = new Map(
          uniqueTexts.map((original, index) => [
            original,
            translatedTexts[index] || original,
          ])
        )

        const translatedIngredients = {}
        const translatedMeasures = {}

        originalIngredients.forEach((item) => {
          const ingredientKey = normalizeIngredientName(
            item.ingredient
          )

          const localName = translateIngredient
            ? translateIngredient(item.ingredient)
            : item.ingredient

          translatedIngredients[ingredientKey] =
            localName !== item.ingredient
              ? localName
              : translationMap.get(item.ingredient) ||
                item.ingredient

          const measureKey = String(
            item.measure || ''
          )
            .trim()
            .toLowerCase()

          if (measureKey) {
            translatedMeasures[measureKey] =
              translationMap.get(item.measure) ||
              item.measure
          }
        })

        setTranslatedRecipe({
          recipeId: String(id),

          title:
            translationMap.get(originalTitle) ||
            originalTitle,

          category:
            translationMap.get(originalCategory) ||
            originalCategory,

          area:
            translationMap.get(originalArea) ||
            originalArea,

          steps: originalSteps.map(
            (step) => translationMap.get(step) || step
          ),

          ingredients: translatedIngredients,
          measures: translatedMeasures,
        })

        if (result?.hadFailures) {
          setTranslationNotice(
            recipeDetailsArabic[
              'Some recipe text could not be translated.'
            ]
          )
        }
      } catch (translationError) {
        if (
          translationError.name !== 'AbortError' &&
          isActive
        ) {
          console.warn(
            'Could not translate recipe:',
            translationError
          )

          setTranslationNotice(
            recipeDetailsArabic[
              'Some recipe text could not be translated.'
            ]
          )
        }
      } finally {
        if (isActive) {
          setIsTranslatingRecipe(false)
        }
      }
    }

    translateRecipeContent()

    return () => {
      isActive = false
      controller.abort()
    }
  }, [recipe, id, isArabic])

  // ======================================
  // TRANSLATE RECIPE LOADING ERRORS
  // ======================================

  useEffect(() => {
    if (!error || !isArabic || recipeDetailsArabic[error]) {
      setTranslatedError('')
      return
    }

    const controller = new AbortController()

    async function translateError() {
      try {
        const result = await translateTextsToArabic(
          [error],
          { signal: controller.signal }
        )

        if (controller.signal.aborted) return

        setTranslatedError(
          result?.texts?.[0] || error
        )
      } catch (translationError) {
        if (
          translationError.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          setTranslatedError(error)
        }
      }
    }

    translateError()

    return () => {
      controller.abort()
    }
  }, [error, isArabic])

  // ======================================
  // EXIT RECIPE
  // ======================================

  function handleBackToRecipes() {
    try {
      sessionStorage.removeItem(RECIPE_RESUME_KEY)
    } catch (storageError) {
      console.error(
        'Could not clear recipe resume:',
        storageError
      )
    }

    if (
      returnTo &&
      typeof returnTo.pathname === 'string' &&
      returnTo.pathname.startsWith('/')
    ) {
      navigate(
        {
          pathname: returnTo.pathname,
          search: returnTo.search || '',
          hash: returnTo.hash || '',
        },
        {
          replace: true,
          state: returnTo.state || null,
        }
      )

      return
    }

    if (window.history.state?.idx > 0) {
      navigate(-1)
      return
    }

    navigate('/recipes', { replace: true })
  }
    // ======================================
  // START COOK MODE
  // ======================================

  function handleStartCooking() {
    navigate(`/recipes/${id}/cook`, {
      state: {
        recipe,
        steps: instructionSteps,
        displayTitle: displayRecipeTitle,
        recipeState: location.state || null,
      },
    })
  }

  // ======================================
  // RECIPE INGREDIENTS
  // ======================================

  const ingredients = extractRecipeIngredients(recipe)

  const ingredientGroups = splitRecipeIngredients(
    ingredients,
    matchContext
  )

  const availableIngredients =
    ingredientGroups.available

  const missingIngredients =
    ingredientGroups.missing

  // ======================================
  // CURRENT TRANSLATION CHECK
  // ======================================

  const hasCurrentTranslation =
    translatedRecipe?.recipeId === String(id)

  // ======================================
  // RECIPE TITLE
  // ======================================

  const displayRecipeTitle =
    isArabic && hasCurrentTranslation
      ? translatedRecipe.title
      : recipe?.strMeal || ''

  // ======================================
  // RECIPE INSTRUCTIONS
  // ======================================

  const originalInstructionSteps = recipe
    ? formatInstructions(recipe.strInstructions)
    : []

  const instructionSteps =
    isArabic && hasCurrentTranslation
      ? translatedRecipe.steps
      : originalInstructionSteps

  // ======================================
  // CATEGORY AND AREA
  // ======================================

  const displayCategory = isArabic
    ? categoryArabic[recipe?.strCategory] ||
      (hasCurrentTranslation
        ? translatedRecipe.category
        : recipe?.strCategory)
    : recipe?.strCategory

  const displayArea = isArabic
    ? areaArabic[recipe?.strArea] ||
      (hasCurrentTranslation
        ? translatedRecipe.area
        : recipe?.strArea)
    : recipe?.strArea

  // ======================================
  // INGREDIENT TRANSLATION
  // ======================================

  function getDisplayedIngredientName(ingredient) {
    if (!isArabic) return ingredient

    const localName = translateIngredient
      ? translateIngredient(ingredient)
      : ingredient

    if (localName !== ingredient) {
      return localName
    }

    const ingredientKey =
      normalizeIngredientName(ingredient)

    return (
      translatedRecipe?.ingredients?.[ingredientKey] ||
      ingredient
    )
  }

  // ======================================
  // MEASURE TRANSLATION
  // ======================================

  function getDisplayedMeasure(measure) {
    const localTranslation = translateMeasure(
      measure,
      isArabic
    )

    if (!isArabic || !measure) {
      return localTranslation
    }

    if (localTranslation !== measure) {
      return localTranslation
    }

    const measureKey = String(measure)
      .trim()
      .toLowerCase()

    return (
      translatedRecipe?.measures?.[measureKey] ||
      localTranslation
    )
  }

  // ======================================
  // RECIPE ERROR MESSAGE
  // ======================================

  function getDisplayedError() {
    if (!error) return ''

    if (!isArabic) return error

    return (
      recipeDetailsArabic[error] ||
      translatedError ||
      error
    )
  }

  // ======================================
  // COPY RECIPE INGREDIENTS
  // ======================================

  async function handleCopyIngredients() {
    if (!ingredients.length) return

    const ingredientsText = ingredients
      .map((item) => {
        const name = getDisplayedIngredientName(
          item.ingredient
        )

        const measure = getDisplayedMeasure(
          item.measure
        )

        return measure
          ? `• ${name} — ${measure}`
          : `• ${name}`
      })
      .join('\n')

    const heading = isArabic
      ? 'مكونات الوصفة:'
      : 'Recipe Ingredients:'

    const textToCopy = `${heading}\n\n${ingredientsText}`

    try {
      await navigator.clipboard.writeText(textToCopy)

      setCopyFeedback(
        getPageText(
          'Copied to clipboard!',
          t,
          isArabic
        )
      )

      setCopyFeedbackType('success')
    } catch (copyError) {
      console.error(
        'Could not copy recipe ingredients:',
        copyError
      )

      setCopyFeedback(
        getPageText(
          "Couldn't copy ingredients. Please try again.",
          t,
          isArabic
        )
      )

      setCopyFeedbackType('error')
    }
  }

  // ======================================
  // ADD MISSING INGREDIENTS TO SHOPPING LIST
  // ======================================

  function handleAddMissingIngredients() {
    if (!recipe || missingIngredients.length === 0) {
      return
    }

    const result = addIngredientsToShoppingList(
      missingIngredients,
      {
        recipeId: recipe.idMeal || id,
        recipeName: recipe.strMeal,
      }
    )

    if (!result.success) {
      setShoppingFeedback(
        isArabic
          ? 'تعذر حفظ قائمة التسوق. حاول مرة أخرى.'
          : 'Could not save your Shopping List. Please try again.'
      )

      setShoppingFeedbackType('error')
      return
    }

    if (result.added > 0) {
      const message = isArabic
        ? `تمت إضافة ${result.added} مكون إلى قائمة التسوق.${
            result.alreadyExists > 0
              ? ` ${result.alreadyExists} موجودة بالفعل.`
              : ''
          }`
        : `${result.added} ingredient(s) added to your Shopping List.${
            result.alreadyExists > 0
              ? ` ${result.alreadyExists} were already there.`
              : ''
          }`

      setShoppingFeedback(message)
      setShoppingFeedbackType('success')
      return
    }

    if (result.alreadyExists > 0) {
      setShoppingFeedback(
        getPageText(
          'These ingredients are already in your Shopping List.',
          t,
          isArabic
        )
      )

      setShoppingFeedbackType('info')
      return
    }

    setShoppingFeedback(
      getPageText(
        'There are no ingredients to add.',
        t,
        isArabic
      )
    )

    setShoppingFeedbackType('info')
  }

  // ======================================
  // INGREDIENT LIST RENDERER
  // ======================================

  function renderIngredientRows(
    items,
    prefix,
    showSubstitutes = false
  ) {
    if (items.length === 0) {
      return null
    }

    return items.map((item, index) => {
      const ingredientKey = normalizeIngredientName(
        item.ingredient
      )

      return (
        <Fragment
          key={`${prefix}-${ingredientKey}`}
        >
          <div className="recipe-ingredient-item">
            <span className="recipe-ingredient-number">
              {index + 1}
            </span>

            <span
              className="recipe-ingredient-name"
              dir="auto"
            >
              {getDisplayedIngredientName(item.ingredient)}
            </span>

            <span
              className="recipe-ingredient-measure"
              dir="auto"
            >
              {getDisplayedMeasure(item.measure)}
            </span>
          </div>

          {showSubstitutes && (
            <div className="recipe-ingredient-swap-container">
              <IngredientSwap
                ingredient={item.ingredient}
                recipeId={recipe?.idMeal || id}
                pantryIngredients={
                  substitutionPantryIngredients
                }
              />
            </div>
          )}
        </Fragment>
      )
    })
  }

  // ======================================
  // LOADING STATE
  // ======================================

  if (loading) {
    return (
      <main
        className="recipe-details-page"
        dir={isArabic ? 'rtl' : 'ltr'}
        lang={isArabic ? 'ar' : 'en'}
      >
        <div className="recipe-details-status">
          <LoaderCircle
            className="recipe-details-spinner"
            size={42}
          />

          <h2>
            {getPageText(
              'Loading recipe...',
              t,
              isArabic
            )}
          </h2>

          <p>
            {getPageText(
              'Getting everything ready for you.',
              t,
              isArabic
            )}
          </p>
        </div>
      </main>
    )
  }

  // ======================================
  // ERROR STATE
  // ======================================

  if (error || !recipe) {
    return (
      <main
        className="recipe-details-page"
        dir={isArabic ? 'rtl' : 'ltr'}
        lang={isArabic ? 'ar' : 'en'}
      >
        <div className="recipe-details-status recipe-details-error">
          <AlertCircle size={42} />

          <h2>
            {getPageText(
              "Couldn't load this recipe",
              t,
              isArabic
            )}
          </h2>

          <p dir="auto">
            {getDisplayedError() ||
              getPageText(
                'Recipe not found.',
                t,
                isArabic
              )}
          </p>

          <button
            type="button"
            onClick={handleBackToRecipes}
            className="recipe-details-back"
          >
            <ArrowLeft
              size={17}
              style={{
                transform: isArabic
                  ? 'rotate(180deg)'
                  : 'none',
              }}
            />

            {returnPageLabel}
          </button>
        </div>
      </main>
    )
  }

  // ======================================
  // PAGE
  // ======================================

  return (
    <main
      className="recipe-details-page"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <button
        type="button"
        onClick={handleBackToRecipes}
        className="recipe-details-back"
      >
        <ArrowLeft
          size={17}
          style={{
            transform: isArabic
              ? 'rotate(180deg)'
              : 'none',
          }}
        />

        {returnPageLabel}
      </button>

      {/* RECIPE HERO */}

      <section className="recipe-details-hero">
        <div className="recipe-details-image-wrapper">
          <img
            src={recipe.strMealThumb}
            alt={displayRecipeTitle}
            className="recipe-details-image"
          />
        </div>

        <div className="recipe-details-intro">
          <span className="recipe-details-eyebrow">
            <ChefHat size={16} />
            {getPageText(
              'CHEFBOOK RECIPE',
              t,
              isArabic
            )}
          </span>

          <h1 dir="auto">
            {displayRecipeTitle}
          </h1>

          {isArabic && isTranslatingRecipe && (
            <p
              className="recipe-translation-status"
              role="status"
            >
              <LoaderCircle
                size={15}
                className="recipe-details-spinner"
              />

              {getPageText(
                'Translating recipe...',
                t,
                true
              )}
            </p>
          )}

          {translationNotice && (
            <p
              className="recipe-translation-notice"
              role="status"
            >
              {translationNotice}
            </p>
          )}

          <p className="recipe-details-description">
            {getPageText(
              'Discover the ingredients and follow the preparation instructions to make this delicious meal.',
              t,
              isArabic
            )}
          </p>

          <div className="recipe-details-meta">
            {displayArea && (
              <span>
                <Globe size={17} />
                {displayArea}
              </span>
            )}

            {displayCategory && (
              <span>
                <Utensils size={17} />
                {displayCategory}
              </span>
            )}
          </div>

          <FavoriteButton
            recipe={recipe}
            variant="inline"
            className="recipe-details-favorite"
          />
        </div>
      </section>

          {/* COOK MODE ENTRY */}

      <section className="recipe-start-cooking-section">
        <div className="recipe-start-cooking-info">
          <ChefHat size={25} />

          <div>
            <h2>
              {getPageText(
                'Ready to start cooking?',
                t,
                isArabic
              )}
            </h2>

            <p>
              {isArabic
                ? 'انتقل إلى وضع الطهي لمتابعة الوصفة خطوة بخطوة.'
                : 'Follow your recipe in a focused cooking screen, one step at a time.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="recipe-start-cooking-btn"
          onClick={handleStartCooking}
          disabled={instructionSteps.length === 0}
        >
          <Play size={19} fill="currentColor" />

          {getPageText(
            'Start Cooking',
            t,
            isArabic
          )}
        </button>
      </section>

      {/* EXISTING COOKING STEPS AND TIMER */}

      <CookingSteps
        steps={instructionSteps}
        renderAside={({ step, index, total }) => (
          <Timer
            stepNumber={index + 1}
            totalSteps={total}
            stepText={step}
          />
        )}
      />

      {/* RECIPE INGREDIENTS */}

      <section className="recipe-details-content">

        {/* RECIPE ACTIONS */}

        <div className="recipe-copy-ingredients-row">

          {/* COPY INGREDIENTS */}

          <button
            type="button"
            className="recipe-copy-ingredients-btn"
            onClick={handleCopyIngredients}
            disabled={ingredients.length === 0}
          >
            <Copy size={17} />

            {getPageText(
              'Copy Ingredients',
              t,
              isArabic
            )}
          </button>

          {/* KEEP SCREEN ON */}

          <button
            type="button"
            className={`recipe-wake-lock-btn ${
              keepScreenAwake ? 'active' : ''
            }`}
            onClick={handleToggleScreenWakeLock}
            aria-pressed={keepScreenAwake}
            title={getPageText(
              keepScreenAwake
                ? 'Screen Is Awake'
                : 'Keep Screen On',
              t,
              isArabic
            )}
          >
            <Monitor size={17} />

            {getPageText(
              keepScreenAwake
                ? 'Screen Is Awake'
                : 'Keep Screen On',
              t,
              isArabic
            )}
          </button>

          {copyFeedback && (
            <p
              className={`recipe-copy-feedback ${copyFeedbackType}`}
              role="status"
            >
              {copyFeedback}
            </p>
          )}

          {wakeLockFeedback && (
            <p
              className={`recipe-wake-lock-feedback ${wakeLockFeedbackType}`}
              role="status"
            >
              {wakeLockFeedback}
            </p>
          )}
        </div>

        {ingredientGroups.hasMatchContext ? (
          <div className="recipe-ingredients-match-grid">

            {/* INGREDIENTS YOU HAVE */}

            <section className="recipe-ingredients-section recipe-ingredients-available">
              <div className="recipe-details-section-heading">
                <span className="recipe-details-section-icon">
                  <CheckCircle2 size={21} />
                </span>

                <div>
                  <h2>
                    {getPageText(
                      'Ingredients You Have',
                      t,
                      isArabic
                    )}
                  </h2>

                  <p>
                    {isArabic
                      ? `${availableIngredients.length} من أصل ${ingredients.length} مكون متوفر في مطبخك`
                      : `${availableIngredients.length} of ${ingredients.length} ingredients available in your kitchen`}
                  </p>
                </div>
              </div>

              <div className="recipe-ingredients-list">
                {availableIngredients.length > 0 ? (
                  renderIngredientRows(
                    availableIngredients,
                    'available'
                  )
                ) : (
                  <p className="recipe-no-instructions">
                    {getPageText(
                      'None of the recipe ingredients are currently marked as available.',
                      t,
                      isArabic
                    )}
                  </p>
                )}
              </div>
            </section>

            {/* INGREDIENTS YOU NEED */}

            <section className="recipe-ingredients-section recipe-ingredients-needed">
              <div className="recipe-details-section-heading">
                <span className="recipe-details-section-icon">
                  <AlertCircle size={21} />
                </span>

                <div>
                  <h2>
                    {getPageText(
                      'Ingredients You Need',
                      t,
                      isArabic
                    )}
                  </h2>

                  <p>
                    {isArabic
                      ? `${missingIngredients.length} مكونات إضافية مطلوبة`
                      : `${missingIngredients.length} more ingredients needed`}
                  </p>
                </div>
              </div>

              {missingIngredients.length > 0 ? (
                <>
                  <div className="recipe-ingredients-list">
                    {renderIngredientRows(
                      missingIngredients,
                      'missing',
                      true
                    )}
                  </div>

                  <button
                    type="button"
                    className="recipe-shopping-list-btn"
                    onClick={handleAddMissingIngredients}
                  >
                    <ShoppingCart size={18} />

                    {getPageText(
                      'Add Missing Ingredients to Shopping List',
                      t,
                      isArabic
                    )}
                  </button>
                </>
              ) : (
                <div className="recipe-ingredients-success">
                  <CheckCircle2 size={22} />

                  <p>
                    {getPageText(
                      "You're ready to cook! You already have all the ingredients for this recipe.",
                      t,
                      isArabic
                    )}
                  </p>
                </div>
              )}

              {shoppingFeedback && (
                <p
                  className={`recipe-shopping-feedback ${shoppingFeedbackType}`}
                  role="status"
                >
                  {shoppingFeedback}
                </p>
              )}
            </section>
          </div>
        ) : (
          <section className="recipe-ingredients-section">
            <div className="recipe-details-section-heading">
              <span className="recipe-details-section-icon">
                <Utensils size={21} />
              </span>

              <div>
                <h2>
                  {getPageText(
                    'Ingredients',
                    t,
                    isArabic
                  )}
                </h2>

                <p>
                  {isArabic
                    ? `${ingredients.length} مكونات مطلوبة`
                    : `${ingredients.length} ingredients needed`}
                </p>
              </div>
            </div>

            <div className="recipe-ingredients-list">
              {ingredients.length > 0 ? (
                renderIngredientRows(
                  ingredients,
                  'all',
                  true
                )
              ) : (
                <p className="recipe-no-instructions">
                  {getPageText(
                    'No ingredients are available for this recipe.',
                    t,
                    isArabic
                  )}
                </p>
              )}
            </div>
          </section>
        )}
      </section>

      {/* PERSONAL RECIPE NOTES */}

      <RecipeNotes
        recipeId={recipe.idMeal || id}
        recipeTitle={displayRecipeTitle}
      />

      {/* YOUTUBE VIDEO */}

      {recipe.strYoutube && (
        <section className="recipe-video-section">
          <h2>
            {getPageText(
              'Watch the Recipe',
              t,
              isArabic
            )}
          </h2>

          <a
            href={recipe.strYoutube}
            target="_blank"
            rel="noreferrer"
            className="recipe-video-link"
          >
            {getPageText(
              'Watch on YouTube',
              t,
              isArabic
            )}
          </a>
        </section>
      )}
    </main>
  )
}

export default RecipeDetails
