
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownUp,
  ChevronDown,
  Check,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react'

import ingredientSubstitutionsData from '../data/ingredientSubstitutions.json'
import { useLanguage } from '../Context/LanguageContext'

import './IngredientSwap.css'

const SWAPS_STORAGE_PREFIX = 'chefbook_recipe_swaps_v1_'

// ======================================
// NORMALIZE INGREDIENT NAME
// ======================================

function normalizeName(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
}

// ======================================
// FIND INGREDIENT IN SUBSTITUTION DATABASE
// ======================================

function findIngredientSubstitutions(ingredient) {
  const normalizedIngredient = normalizeName(ingredient)

  if (!normalizedIngredient) return null

  const substitutions =
    ingredientSubstitutionsData?.substitutions || []

  return substitutions.find((item) => {
    const possibleNames = [
      item.ingredient?.en,
      ...(item.aliases || []),
    ]

    return possibleNames.some(
      (name) =>
        normalizeName(name) === normalizedIngredient
    )
  }) || null
}

// ======================================
// GET COMPONENTS OF AN ALTERNATIVE
// ======================================

function getAlternativeComponents(alternative) {
  return String(alternative?.name?.en || '')
    .split(/\s+\+\s+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

// ======================================
// CHECK PANTRY AVAILABILITY
// ======================================

function checkAlternativeAvailability(
  alternative,
  pantryIngredients
) {
  if (
    !Array.isArray(pantryIngredients) ||
    pantryIngredients.length === 0
  ) {
    return {
      status: 'not-checked',
      available: [],
      missing: [],
    }
  }

  const components =
    getAlternativeComponents(alternative)

  if (components.length === 0) {
    return {
      status: 'not-checked',
      available: [],
      missing: [],
    }
  }

  const pantrySet = new Set(
    pantryIngredients.map(normalizeName)
  )

  const available = components.filter((component) =>
    pantrySet.has(normalizeName(component))
  )

  const missing = components.filter(
    (component) =>
      !pantrySet.has(normalizeName(component))
  )

  if (missing.length === 0) {
    return {
      status: 'available',
      available,
      missing,
    }
  }

  if (available.length > 0) {
    return {
      status: 'partial',
      available,
      missing,
    }
  }

  return {
    status: 'missing',
    available,
    missing,
  }
}

// ======================================
// READ SAVED SUBSTITUTE
// ======================================

function readSavedSubstitute(recipeId, ingredient) {
  if (!recipeId || !ingredient) return ''

  try {
    const saved = localStorage.getItem(
      `${SWAPS_STORAGE_PREFIX}${recipeId}`
    )

    if (!saved) return ''

    const parsed = JSON.parse(saved)

    return (
      parsed?.[normalizeName(ingredient)] || ''
    )
  } catch (error) {
    console.warn(
      'Could not restore saved ingredient substitute:',
      error
    )

    return ''
  }
}

// ======================================
// SAVE SELECTED SUBSTITUTE
// ======================================

function saveSubstitute(
  recipeId,
  ingredient,
  alternativeId
) {
  if (!recipeId || !ingredient) {
    throw new Error('Missing recipe or ingredient ID.')
  }

  const storageKey =
    `${SWAPS_STORAGE_PREFIX}${recipeId}`

  const parsed = JSON.parse(
    localStorage.getItem(storageKey) || '{}'
  )

  const ingredientKey = normalizeName(ingredient)

  if (alternativeId) {
    parsed[ingredientKey] = alternativeId
  } else {
    delete parsed[ingredientKey]
  }

  localStorage.setItem(
    storageKey,
    JSON.stringify(parsed)
  )
}

// ======================================
// USAGE LABELS
// ======================================

const usageLabels = {
  baking: {
    en: 'Baking',
    ar: 'المخبوزات',
  },
  pancakes: {
    en: 'Pancakes',
    ar: 'البان كيك',
  },
  quick_breads: {
    en: 'Quick breads',
    ar: 'الخبز السريع',
  },
  marinades: {
    en: 'Marinades',
    ar: 'التتبيلات',
  },
  dressings: {
    en: 'Dressings',
    ar: 'الصلصات والتتبيلات',
  },
  dips: {
    en: 'Dips',
    ar: 'الصوصات والغمس',
  },
  sauces: {
    en: 'Sauces',
    ar: 'الصلصات',
  },
  soups: {
    en: 'Soups',
    ar: 'الشوربات',
  },
  salads: {
    en: 'Salads',
    ar: 'السلطات',
  },
  stews: {
    en: 'Stews',
    ar: 'اليخنات',
  },
  cooking: {
    en: 'Cooking',
    ar: 'الطهي',
  },
  sauteing: {
    en: 'Sautéing',
    ar: 'التشويح',
  },
  desserts: {
    en: 'Desserts',
    ar: 'الحلويات',
  },
  cookies: {
    en: 'Cookies',
    ar: 'البسكويت',
  },
  muffins: {
    en: 'Muffins',
    ar: 'المافن',
  },
  cakes: {
    en: 'Cakes',
    ar: 'الكيك',
  },
  coating: {
    en: 'Coating',
    ar: 'التغليف',
  },
  pasta: {
    en: 'Pasta',
    ar: 'المكرونة',
  },
  pasta_fillings: {
    en: 'Pasta fillings',
    ar: 'حشوات المكرونة',
  },
  risotto: {
    en: 'Risotto',
    ar: 'الريزوتو',
  },
  garnish: {
    en: 'Garnish',
    ar: 'التزيين',
  },
  roasts: {
    en: 'Roasts',
    ar: 'الشواء',
  },
  curries: {
    en: 'Curries',
    ar: 'الكاري',
  },
  stir_fry: {
    en: 'Stir-fry',
    ar: 'القلي السريع',
  },
  drinks: {
    en: 'Drinks',
    ar: 'المشروبات',
  },
}

// ======================================
// INGREDIENT SWAP COMPONENT
// ======================================

function IngredientSwap({
  ingredient,
  recipeId,
  pantryIngredients = [],
  usage,
}) {
  const { isArabic } = useLanguage()

  const [isOpen, setIsOpen] = useState(false)

  const ingredientData = useMemo(
    () => findIngredientSubstitutions(ingredient),
    [ingredient]
  )

  // ======================================
  // FILTER SUITABLE ALTERNATIVES
  // ======================================

  const alternatives = useMemo(() => {
    const allAlternatives =
      ingredientData?.alternatives || []

    if (!Array.isArray(allAlternatives)) return []

    // No usage specified: keep all verified alternatives.
    if (!usage) {
      return allAlternatives
    }

    const requestedUses = Array.isArray(usage)
      ? usage
      : [usage]

    return allAlternatives.filter((alternative) => {
      if (!Array.isArray(alternative.uses)) return false

      return alternative.uses.some((alternativeUse) =>
        requestedUses.includes(alternativeUse)
      )
    })
  }, [ingredientData, usage])

  // ======================================
  // SELECTED SUBSTITUTE STATE
  // ======================================

  const [selectedAlternativeId, setSelectedAlternativeId] =
    useState(() =>
      readSavedSubstitute(recipeId, ingredient)
    )

  // Restore saved selection when ingredient or recipe changes.
  useEffect(() => {
    setSelectedAlternativeId(
      readSavedSubstitute(recipeId, ingredient)
    )

    setIsOpen(false)
  }, [recipeId, ingredient])

  const selectedAlternative = alternatives.find(
    (alternative) =>
      alternative.id === selectedAlternativeId
  )

  // ======================================
  // HIDE COMPONENT WHEN NO SUITABLE SWAPS
  // Keep this AFTER all hooks.
  // ======================================

  if (alternatives.length === 0) {
    return null
  }

  // ======================================
  // CHOOSE / REMOVE SUBSTITUTE
  // ======================================

  function handleChooseAlternative(alternative) {
    try {
      const isAlreadySelected =
        selectedAlternativeId === alternative.id

      const nextId = isAlreadySelected
        ? ''
        : alternative.id

      saveSubstitute(
        recipeId,
        ingredient,
        nextId
      )

      setSelectedAlternativeId(nextId)
    } catch (error) {
      console.error(
        'Could not save selected substitute:',
        error
      )
    }
  }

  // ======================================
  // TEXT HELPERS
  // ======================================

  const getText = (english, arabic) =>
    isArabic ? arabic : english

  function getConfidenceLabel(confidence) {
    if (confidence === 'high') {
      return getText(
        'Well-established',
        'موثوق للاستخدام المذكور'
      )
    }

    return getText(
      'Conditional substitute',
      'بديل مشروط بالاستخدام'
    )
  }

  function getAvailabilityLabel(status) {
    const labels = {
      available: {
        en: 'You have all the ingredients for this substitute.',
        ar: 'كل مكونات هذا البديل متوفرة لديك.',
      },
      partial: {
        en: 'You have some ingredients, but others are missing.',
        ar: 'بعض مكونات البديل متوفرة لديك، والبعض الآخر ناقص.',
      },
      missing: {
        en: 'You do not currently have the ingredients for this substitute.',
        ar: 'مكونات هذا البديل غير متوفرة لديك حاليًا.',
      },
      'not-checked': {
        en: 'Add ingredients to your pantry to check availability.',
        ar: 'أضف المكونات إلى مطبخك للتحقق من توفر البديل.',
      },
    }

    return labels[status]?.[isArabic ? 'ar' : 'en'] || ''
  }

  // ======================================
  // RENDER
  // ======================================

  return (
    <div
      className="ingredient-swap"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <button
        type="button"
        className={`ingredient-swap-trigger ${
          isOpen ? 'is-open' : ''
        }`}
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
      >
        <ArrowDownUp size={16} />

        <span>
          {getText(
            'Find a Substitute',
            'ابحث عن بديل'
          )}
        </span>

        <ChevronDown
          size={15}
          className="ingredient-swap-chevron"
        />
      </button>

      {isOpen && (
        <div className="ingredient-swap-panel">
          <div className="ingredient-swap-heading">
            <div>
              <h3>
                {getText(
                  'Suggested Alternatives',
                  'البدائل المقترحة'
                )}
              </h3>

              <p dir="auto">
                {getText(
                  `Alternatives for ${ingredient}`,
                  `بدائل مكوّن ${ingredientData?.ingredient?.ar || ingredient}`
                )}
              </p>
            </div>
          </div>

          <div className="ingredient-swap-options">
            {alternatives.map((alternative) => {
              const isSelected =
                selectedAlternativeId === alternative.id

              const availability =
                checkAlternativeAvailability(
                  alternative,
                  pantryIngredients
                )

              return (
                <article
                  className={`ingredient-swap-option ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  key={alternative.id}
                >
                  <div className="ingredient-swap-option-header">
                    <div className="ingredient-swap-option-name">
                      <h4>
                        {alternative.name?.[
                          isArabic ? 'ar' : 'en'
                        ] || alternative.name?.en}
                      </h4>

                      {isSelected && (
                        <span className="ingredient-swap-selected-label">
                          <Check size={13} />
                          {getText('Selected', 'تم الاختيار')}
                        </span>
                      )}
                    </div>

                    <span
                      className={`ingredient-swap-confidence ${
                        alternative.confidence
                      }`}
                    >
                      {getConfidenceLabel(
                        alternative.confidence
                      )}
                    </span>
                  </div>

                  <div className="ingredient-swap-amount">
                    <strong>
                      {getText(
                        'Suggested amount',
                        'الكمية المقترحة'
                      )}
                    </strong>

                    <p dir="auto">
                      {alternative.amount?.[
                        isArabic ? 'ar' : 'en'
                      ] || alternative.amount?.en}
                    </p>
                  </div>

                  {alternative.note && (
                    <div className="ingredient-swap-note">
                      <Info size={15} />

                      <p dir="auto">
                        {alternative.note[
                          isArabic ? 'ar' : 'en'
                        ] || alternative.note.en}
                      </p>
                    </div>
                  )}

                  {Array.isArray(alternative.uses) &&
                    alternative.uses.length > 0 && (
                      <div className="ingredient-swap-uses">
                        {alternative.uses.map((use) => (
                          <span key={use}>
                            {usageLabels[use]?.[
                              isArabic ? 'ar' : 'en'
                            ] || use}
                          </span>
                        ))}
                      </div>
                    )}

                  <div
                    className={`ingredient-swap-availability ${
                      availability.status
                    }`}
                  >
                    {availability.status === 'available' ? (
                      <CheckCircle2 size={16} />
                    ) : availability.status === 'not-checked' ? (
                      <Info size={16} />
                    ) : (
                      <AlertCircle size={16} />
                    )}

                    <span>
                      {getAvailabilityLabel(
                        availability.status
                      )}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`ingredient-swap-select ${
                      isSelected ? 'is-selected' : ''
                    }`}
                    onClick={() =>
                      handleChooseAlternative(alternative)
                    }
                  >
                    {isSelected ? (
                      <>
                        <Check size={15} />

                        {getText(
                          'Remove selection',
                          'إلغاء الاختيار'
                        )}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={15} />

                        {getText(
                          'Choose this substitute',
                          'اختيار هذا البديل'
                        )}
                      </>
                    )}
                  </button>
                </article>
              )
            })}
          </div>

          {selectedAlternative && (
            <div className="ingredient-swap-confirmation">
              <CheckCircle2 size={17} />

              <p>
                {getText(
                  'Your substitute choice has been saved for this recipe. The original recipe is unchanged.',
                  'تم حفظ اختيارك لهذه الوصفة. بيانات الوصفة الأصلية لم تتغير.'
                )}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default IngredientSwap
