import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import ingredientTranslations from '../data/ingredientTranslations.json'

const LanguageContext = createContext(null)

// ======================================
// UI TRANSLATIONS
// ======================================

const translations = {
  ar: {
    // NAVBAR
    Home: 'الرئيسية',
    Recipes: 'الوصفات',
    Explore: 'استكشف',
    Favorites: 'المفضلة',
    'Shopping List': 'قائمة التسوق',

    'Switch to Arabic': 'التبديل إلى العربية',
    'Switch to English': 'التبديل إلى الإنجليزية',
    'Light Mode': 'الوضع الفاتح',
    'Dark Mode': 'الوضع الداكن',

    // HOME - HERO
    'YOUR KITCHEN, YOUR INSPIRATION': 'مطبخك، مصدر إلهامك',
    'Good food starts': 'الطعام اللذيذ يبدأ',
    'with what you have.': 'بما تملكه من مكونات.',
    'Turn the ingredients in your kitchen into something extraordinary. Discover recipes, explore new flavors, and make every meal memorable.':
      'حوّل المكونات الموجودة في مطبخك إلى أطباق استثنائية. اكتشف وصفات جديدة ونكهات مختلفة، واجعل كل وجبة تجربة لا تُنسى.',
    'Find your recipe': 'اعثر على وصفتك',
    'Your favorites': 'وصفاتك المفضلة',
    'A little inspiration. A lot of flavor.':
      'قليل من الإلهام، والكثير من النكهة.',
    'Made with inspiration': 'صُنعت بإلهام',
    'Fresh ideas, every day': 'أفكار جديدة كل يوم',
    'Less searching': 'بحث أقل',
    'More cooking': 'طهي أكثر',

    // HOME - INGREDIENT SECTION
    "LET'S GET COOKING": 'هيا نبدأ الطهي',
    "What's in your kitchen?": 'ماذا يوجد في مطبخك؟',
    'Your next favorite meal might already be in your fridge. Start with the ingredients you have.':
      'قد تكون وجبتك المفضلة القادمة موجودة بالفعل في ثلاجتك. ابدأ بالمكونات المتوفرة لديك.',

    // HOME - HOW IT WORKS
    'SIMPLE AS THAT': 'الأمر بهذه البساطة',
    'From ingredients to inspiration.': 'من المكونات إلى الإلهام.',
    'A simpler way to decide what’s cooking today.':
      'طريقة أسهل لتقرر ماذا ستحضّر اليوم.',
    'Add your ingredients': 'أضف مكوناتك',
    'Tell us what you already have in your kitchen.':
      'أخبرنا بالمكونات الموجودة في مطبخك.',
    'Discover your recipes': 'اكتشف وصفاتك',
    'Find delicious ideas that match your ingredients.':
      'اعثر على أفكار شهية تناسب مكوناتك.',
    'Cook something amazing': 'حضّر طبقًا رائعًا',
    'Follow the instructions and enjoy your creation.':
      'اتبع خطوات التحضير واستمتع بما أعددته.',

    // HOME - DISCOVER
    'A WORLD OF FLAVORS': 'عالم من النكهات',
    'Make room for': 'افسح المجال',
    'something delicious.': 'لطبق شهي.',
    'Save the recipes you love, come back to your favorites, and find inspiration for your next kitchen adventure.':
      'احفظ الوصفات التي تحبها، وعد إليها وقتما تشاء، واكتشف إلهامًا لمغامرتك القادمة في المطبخ.',
    'Explore your favorites': 'تصفح وصفاتك المفضلة',

    // IMAGE ALT TEXT
    'Fresh homemade pasta with tomatoes and basil':
      'مكرونة منزلية طازجة بالطماطم والريحان',
    'Colorful fresh meal ready to enjoy':
      'وجبة طازجة ملوّنة جاهزة للاستمتاع.',

    // FOOTER
    'Discover delicious recipes and make every meal special.':
      'اكتشف وصفات شهية واجعل كل وجبة مميزة.',
    'All rights reserved.': 'جميع الحقوق محفوظة.',

    // INGREDIENT INPUT
    'Enter ingredients (e.g. chicken, tomato...)':
      'أدخل المكونات (مثل الدجاج والطماطم...)',
    'Add an ingredient (e.g. garlic, spinach, pasta...)':
      'أضف مكونًا (مثل الثوم والسبانخ والمكرونة...)',
    'Enter an ingredient': 'أدخل مكونًا',
    Add: 'إضافة',
    'Please enter an ingredient.': 'من فضلك أدخل اسم مكوّن.',
    'Add at least one ingredient to continue.':
      'أضف مكونًا واحدًا على الأقل للمتابعة.',
    'Clear search': 'مسح البحث',

    'This name is not an exact verified match. Choose one of the suggested ingredients.':
      'هذا الاسم لا يطابق مكونًا معتمدًا بشكل دقيق. اختر أحد المكونات المقترحة.',
    'This ingredient could not be found in our verified ingredient list. Check its spelling.':
      'لم نتمكن من العثور على هذا المكون في قائمتنا المعتمدة. تأكد من كتابته بشكل صحيح.',
    '{{ingredient}} is already in your pantry.':
      '{{ingredient}} موجود بالفعل في مكوناتك.',
    'Checking whether {{ingredient}} has available recipes...':
      'جارٍ التحقق من وجود وصفات باستخدام {{ingredient}}...',
    'No recipes were found for {{ingredient}}. It was not added to your pantry.':
      'لم يتم العثور على وصفات تستخدم {{ingredient}}، لذلك لم تتم إضافته إلى مكوناتك.',
    'The ingredient "{{ingredient}}" was checked, but no recipes are currently available for it. It was not added.':
      'تم التحقق من {{ingredient}}، ولكن لا توجد وصفات متاحة له حاليًا، لذلك لم تتم إضافته.',
    '{{ingredient}} was verified and added to your pantry.':
      'تم التحقق من {{ingredient}} وإضافته إلى مكوناتك.',
    'We couldn\'t verify {{ingredient}} because of a connection or API problem. The ingredient has not been marked as invalid. Please retry.':
      'تعذر التحقق من {{ingredient}} بسبب مشكلة في الاتصال أو الخدمة. لم يتم اعتبار المكون غير صالح. حاول مرة أخرى.',
    'This ingredient has not been added. Please try again.':
      'لم تتم إضافة هذا المكون. حاول مرة أخرى.',
    'Verified ingredient suggestions': 'اقتراحات المكونات المعتمدة',
    '{{count}} found': 'تم العثور على {{count}}',
    Verified: 'معتمد',
    'No verified matches found. Try checking the spelling.':
      'لم يتم العثور على مكونات معتمدة مطابقة. تحقق من الإملاء.',
    'Your pantry ingredients': 'المكونات الموجودة في مطبخك',
    'Your ingredients': 'مكوناتك',
    'Browse Ingredients': 'تصفح المكونات',
    'Clear all': 'مسح الكل',
    'Your ingredients will appear here.':
      'ستظهر مكوناتك هنا.',
    'Find matching recipes': 'اعثر على وصفات مناسبة',
    'Find Recipes': 'اعثر على وصفات',
    'Checking again': 'تحقق مرة أخرى',
    'Check again': 'تحقق مرة أخرى',
    Retry: 'إعادة المحاولة',

    // BROWSE INGREDIENTS MODAL
    'Close ingredient browser': 'إغلاق نافذة المكونات',
    'Choose from ingredients with available recipes.':
      'اختر من المكونات التي تتوفر لها وصفات.',
    'Search ingredients...': 'ابحث عن المكونات...',
    'Search available ingredients': 'البحث عن المكونات المتاحة',
    '{{count}} verified ingredients available':
      '{{count}} مكون معتمد متاح',
    '{{count}} selected': '{{count}} تم اختيارها',
    'No matching ingredients found.':
      'لم يتم العثور على مكونات مطابقة.',
    'Try another search term.': 'جرّب كلمة بحث أخرى.',
    Cancel: 'إلغاء',
    'Add selected ({{count}})': 'إضافة المحدد ({{count}})',
    '{{count}} verified ingredient(s) added to your pantry.':
      'تمت إضافة {{count}} مكون معتمد إلى مكوناتك.',
    'All selected ingredients are already in your pantry.':
      'كل المكونات المحددة موجودة بالفعل في قائمتك.',
  },
}

// ======================================
// NORMALIZE INGREDIENT NAMES
// ======================================

function normalizeIngredientName(value) {
  return String(value ?? '')
    .trim()
    .toLocaleLowerCase()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ـ/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
}

// ======================================
// PREPARE INGREDIENT TRANSLATION DATA
// ======================================

function getIngredientTranslationEntries(data) {
  if (Array.isArray(data)) {
    return data
      .map((item) => [
        item?.english ?? item?.name,
        item?.arabic ?? item?.translation,
      ])
      .filter(
        ([english, arabic]) =>
          typeof english === 'string' &&
          typeof arabic === 'string'
      )
  }

  if (!data || typeof data !== 'object') {
    return []
  }

  const source =
    data.ar &&
    typeof data.ar === 'object' &&
    !Array.isArray(data.ar)
      ? data.ar
      : data

  return Object.entries(source).filter(
    ([english, arabic]) =>
      typeof english === 'string' &&
      typeof arabic === 'string'
  )
}

const ingredientEnglishToArabic = new Map()
const ingredientArabicToEnglish = new Map()

getIngredientTranslationEntries(
  ingredientTranslations
).forEach(([english, arabic]) => {
  const normalizedEnglish =
    normalizeIngredientName(english)

  const normalizedArabic =
    normalizeIngredientName(arabic)

  if (!normalizedEnglish || !normalizedArabic) {
    return
  }

  ingredientEnglishToArabic.set(
    normalizedEnglish,
    {
      english,
      arabic,
    }
  )

  ingredientArabicToEnglish.set(
    normalizedArabic,
    english
  )
})

// ======================================
// INTERPOLATE DYNAMIC TEXT
// ======================================

function interpolateText(value, variables = {}) {
  return String(value).replace(
    /{{\s*(\w+)\s*}}/g,
    (match, key) =>
      variables[key] !== undefined
        ? String(variables[key])
        : match
  )
}

// ======================================
// LANGUAGE PROVIDER
// ======================================

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const savedLanguage = localStorage.getItem(
        'chefbook_language'
      )

      return savedLanguage === 'ar' ? 'ar' : 'en'
    } catch {
      return 'en'
    }
  })

  const isArabic = language === 'ar'

  // --------------------------------------
  // TRANSLATE INGREDIENT FOR DISPLAY
  // --------------------------------------

  function translateIngredient(ingredient) {
    const original = String(ingredient ?? '')

    if (!isArabic) {
      return original
    }

    const normalized = normalizeIngredientName(original)

    const translation =
      ingredientEnglishToArabic.get(normalized)

    return translation?.arabic || original
  }

  // --------------------------------------
  // CONVERT ARABIC INPUT TO ENGLISH NAME
  // --------------------------------------

  function getIngredientEnglishName(ingredient) {
    const original = String(ingredient ?? '').trim()
    const normalized = normalizeIngredientName(original)

    if (!normalized) {
      return ''
    }

    const englishEntry =
      ingredientEnglishToArabic.get(normalized)

    if (englishEntry) {
      return englishEntry.english
    }

    const englishFromArabic =
      ingredientArabicToEnglish.get(normalized)

    if (englishFromArabic) {
      return englishFromArabic
    }

    return original
  }

  // --------------------------------------
  // GENERAL TRANSLATION FUNCTION
  // --------------------------------------

  function t(key, variables = {}) {
    let translated = key

    if (isArabic) {
      translated =
        translations.ar[key] ||
        translateIngredient(key) ||
        key

      if (variables.ingredient !== undefined) {
        variables = {
          ...variables,
          ingredient: translateIngredient(
            variables.ingredient
          ),
        }
      }
    }

    return interpolateText(translated, variables)
  }

  // --------------------------------------
  // TOGGLE LANGUAGE
  // --------------------------------------

  function toggleLanguage() {
    setLanguage((current) =>
      current === 'en' ? 'ar' : 'en'
    )
  }

  // --------------------------------------
  // APPLY LANGUAGE AND DIRECTION
  // --------------------------------------

  useEffect(() => {
    const arabic = language === 'ar'

    document.documentElement.setAttribute(
      'lang',
      arabic ? 'ar' : 'en'
    )

    document.documentElement.setAttribute(
      'dir',
      arabic ? 'rtl' : 'ltr'
    )

    document.documentElement.setAttribute(
      'data-language',
      language
    )

    try {
      localStorage.setItem('chefbook_language', language)
    } catch (error) {
      console.warn(
        'Could not save language preference:',
        error
      )
    }
  }, [language])

  return (
    <LanguageContext.Provider
      value={{
        language,
        isArabic,
        toggleLanguage,
        setLanguage,
        t,
        translateIngredient,
        getIngredientEnglishName,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

// ======================================
// LANGUAGE HOOK
// ======================================

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error(
      'useLanguage must be used inside LanguageProvider'
    )
  }

  return context
}