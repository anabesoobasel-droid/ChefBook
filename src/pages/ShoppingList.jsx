import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ShoppingCart,
  CheckCircle2,
  Circle,
  Trash2,
  Search,
  ClipboardList,
  ChefHat,
  PackageCheck,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  X,
} from 'lucide-react'

import {
  getShoppingList,
  setShoppingListItemPurchased,
  removeShoppingListItem,
  clearShoppingList,
} from '../utils/shoppingList'

import { useLanguage } from '../Context/LanguageContext'
import { translateTextsToArabic } from '../services/translationAPI'

import './ShoppingList.css'

// ======================================
// FILTERS
// ======================================

const FILTERS = [
  { value: 'all', label: 'All Items' },
  { value: 'todo', label: 'To Buy' },
  { value: 'purchased', label: 'Purchased' },
]

// ======================================
// ARABIC UI TRANSLATIONS
// ======================================

const SHOPPING_AR = {
  'CHEFBOOK SHOPPING': 'تسوق مع ChefBook',
  'Your shopping': 'قائمة',
  'list.': 'مشترياتك.',
  'Everything you need to complete your favorite recipes, all in one place.':
    'كل ما تحتاجه لإكمال وصفاتك المفضلة، في مكان واحد.',
  'Total Items': 'إجمالي المكونات',
  'Still To Buy': 'متبقي للشراء',
  Purchased: 'تم شراؤه',
  'Shopping Progress': 'تقدم التسوق',
  'Your shopping progress will appear here.':
    'سيظهر تقدم التسوق الخاص بك هنا.',
  'YOUR INGREDIENTS': 'مكوناتك',
  'Shopping List': 'قائمة التسوق',
  'Keep track of everything you need to buy.':
    'تابع كل ما تحتاج إلى شرائه.',
  'Clear All': 'مسح الكل',
  'All Items': 'كل المكونات',
  'To Buy': 'لشراء',
  'Search ingredients or recipes...':
    'ابحث عن مكون أو وصفة...',
  'Search shopping list': 'البحث في قائمة التسوق',
  'Clear search': 'مسح البحث',
  'Your shopping list is empty': 'قائمة التسوق فارغة',
  'When you find a recipe, add its missing ingredients here and they will be saved automatically.':
    'عندما تجد وصفة، أضف مكوناتها الناقصة هنا وسيتم حفظها تلقائيًا.',
  'Find Recipes': 'ابحث عن وصفات',
  'Explore Recipes': 'استكشف الوصفات',
  'No ingredients found': 'لم يتم العثور على مكونات',
  'Try another search term or select a different filter.':
    'جرّب كلمة بحث أخرى أو اختر تصنيفًا مختلفًا.',
  'Show All Items': 'عرض كل المكونات',
  'Mark as not purchased': 'تحديد كغير مشترى',
  'Mark as purchased': 'تحديد كمشترى',
  'Remove ingredient': 'حذف المكون',
  'Your Shopping List is saved automatically on this device.':
    'يتم حفظ قائمة التسوق تلقائيًا على هذا الجهاز.',
  'Are you sure you want to clear your entire Shopping List?':
    'هل أنت متأكد أنك تريد مسح قائمة التسوق بالكامل؟',
}

// ======================================
// TRANSLATION HELPER
// ======================================

function translateStaticText(value, isArabic) {
  if (!isArabic || !value) return value

  return SHOPPING_AR[value] || value
}

// ======================================
// SHOPPING LIST PAGE
// ======================================

function ShoppingList() {
  const { isArabic, translateIngredient } = useLanguage()

  const [items, setItems] = useState(() => getShoppingList())
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [translatedItems, setTranslatedItems] = useState({})

  const tx = (value) => translateStaticText(value, isArabic)

  // ======================================
  // SYNC SHOPPING LIST UPDATES
  // ======================================

  useEffect(() => {
    function handleShoppingListUpdate(event) {
      if (Array.isArray(event.detail?.items)) {
        setItems(event.detail.items)
      } else {
        setItems(getShoppingList())
      }
    }

    function handleStorageUpdate(event) {
      if (
        event.key === 'chefbook_shopping_list_v1' ||
        event.key === null
      ) {
        setItems(getShoppingList())
      }
    }

    window.addEventListener(
      'chefbook-shopping-list-updated',
      handleShoppingListUpdate
    )

    window.addEventListener('storage', handleStorageUpdate)

    return () => {
      window.removeEventListener(
        'chefbook-shopping-list-updated',
        handleShoppingListUpdate
      )

      window.removeEventListener('storage', handleStorageUpdate)
    }
  }, [])

  // ======================================
  // TRANSLATE DYNAMIC SHOPPING LIST CONTENT
  // ======================================

  useEffect(() => {
    if (!isArabic) {
      setTranslatedItems({})
      return
    }

    if (!items.length) {
      setTranslatedItems({})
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

    // Collect ingredient names that are not in the local dictionary.
    items.forEach((item) => {
      const originalName = String(item.name || '').trim()

      if (originalName) {
        const localName = translateIngredient
          ? translateIngredient(originalName)
          : originalName

        if (localName === originalName) {
          addText(originalName)
        }
      }

      addText(item.measure)

      ;(item.recipeNames || []).forEach(addText)
    })

    const originalTexts = [...uniqueTexts]

    async function translateShoppingItems() {
      try {
        let translationMap = new Map()

        if (originalTexts.length > 0) {
          const result = await translateTextsToArabic(
            originalTexts,
            { signal: controller.signal }
          )

          if (controller.signal.aborted) return

          const translatedTexts = result?.texts || originalTexts

          translationMap = new Map(
            originalTexts.map((original, index) => [
              original,
              translatedTexts[index] || original,
            ])
          )
        }

        if (controller.signal.aborted) return

        const nextTranslations = {}

        items.forEach((item) => {
          const originalName = String(item.name || '').trim()

          const localName = translateIngredient
            ? translateIngredient(originalName)
            : originalName

          const displayedName =
            localName !== originalName
              ? localName
              : translationMap.get(originalName) || originalName

          const originalMeasure = item.measure || ''

          const displayedMeasure = originalMeasure
            ? translationMap.get(originalMeasure) || originalMeasure
            : ''

          const originalRecipeNames = item.recipeNames || []

          const displayedRecipeNames = originalRecipeNames.map(
            (recipeName) =>
              translationMap.get(recipeName) || recipeName
          )

          nextTranslations[String(item.id)] = {
            name: displayedName,
            measure: displayedMeasure,
            recipeNames: displayedRecipeNames,
          }
        })

        setTranslatedItems(nextTranslations)
      } catch (error) {
        if (
          error?.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          console.warn(
            'Could not translate shopping list:',
            error
          )
        }
      }
    }

    translateShoppingItems()

    return () => {
      controller.abort()
    }

    // translateIngredient is intentionally excluded because
    // LanguageContext recreates this function on each render.
    // Including it here would repeatedly restart translation.
  }, [items, isArabic])

  // ======================================
  // DISPLAY HELPERS
  // ======================================

  function getDisplayedName(item) {
    if (!isArabic) return item.name

    const localTranslation = translateIngredient
      ? translateIngredient(item.name)
      : item.name

    return (
      translatedItems[String(item.id)]?.name ||
      localTranslation ||
      item.name
    )
  }

  function getDisplayedMeasure(item) {
    if (!isArabic) return item.measure || ''

    return (
      translatedItems[String(item.id)]?.measure ||
      item.measure ||
      ''
    )
  }

  function getDisplayedRecipeNames(item) {
    if (!isArabic) return item.recipeNames || []

    return (
      translatedItems[String(item.id)]?.recipeNames ||
      item.recipeNames ||
      []
    )
  }

  // ======================================
  // STATISTICS
  // ======================================

  const totalCount = items.length

  const purchasedCount = items.filter(
    (item) => item.purchased
  ).length

  const remainingCount = totalCount - purchasedCount

  const progress =
    totalCount > 0
      ? Math.round((purchasedCount / totalCount) * 100)
      : 0

  // ======================================
  // FILTER AND SEARCH
  // ======================================

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'todo' && !item.purchased) ||
        (activeFilter === 'purchased' && item.purchased)

      const translatedItem = translatedItems[String(item.id)]

      const searchableText = [
        item.name,
        ...(item.recipeNames || []),
        translatedItem?.name || '',
        ...(translatedItem?.recipeNames || []),
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchableText.includes(
        searchQuery.trim().toLowerCase()
      )

      return matchesFilter && matchesSearch
    })
  }, [items, activeFilter, searchQuery, translatedItems])

  // ======================================
  // SHOPPING LIST ACTIONS
  // ======================================

  function handleTogglePurchased(item) {
    const success = setShoppingListItemPurchased(
      item.id,
      !item.purchased
    )

    if (success) {
      setItems(getShoppingList())
    }
  }

  function handleRemoveItem(itemId) {
    const success = removeShoppingListItem(itemId)

    if (success) {
      setItems(getShoppingList())
    }
  }

  function handleClearAll() {
    if (items.length === 0) return

    const confirmationMessage = isArabic
      ? 'هل أنت متأكد أنك تريد مسح قائمة التسوق بالكامل؟'
      : 'Are you sure you want to clear your entire Shopping List?'

    const confirmed = window.confirm(confirmationMessage)

    if (!confirmed) return

    const success = clearShoppingList()

    if (success) {
      setItems([])
      setActiveFilter('all')
      setSearchQuery('')
    }
  }

  function handleShowAll() {
    setActiveFilter('all')
    setSearchQuery('')
  }

  function handleClearSearch() {
    setSearchQuery('')
  }

  // ======================================
  // PAGE UI
  // ======================================

  return (
    <main
      className="shopping-list-page"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >

      {/* PAGE HEADER */}

      <section className="shopping-list-header">
        <div className="shopping-list-header-content">
          <span className="shopping-list-eyebrow">
            <ShoppingCart size={16} />
            {tx('CHEFBOOK SHOPPING')}
          </span>

          <h1>
            {isArabic ? (
              <>
                {tx('Your shopping')}{' '}
                <span>{tx('list.')}</span>
              </>
            ) : (
              <>
                Your shopping <span>list.</span>
              </>
            )}
          </h1>

          <p>
            {tx(
              'Everything you need to complete your favorite recipes, all in one place.'
            )}
          </p>
        </div>

        <div className="shopping-list-header-icon">
          <ShoppingCart size={38} />
        </div>
      </section>

      {/* STATISTICS */}

      <section className="shopping-list-stats">

        <article className="shopping-stat-card">
          <div className="shopping-stat-icon total-icon">
            <ClipboardList size={22} />
          </div>

          <div>
            <span>{tx('Total Items')}</span>
            <strong>{totalCount}</strong>
          </div>
        </article>

        <article className="shopping-stat-card">
          <div className="shopping-stat-icon remaining-icon">
            <ShoppingCart size={22} />
          </div>

          <div>
            <span>{tx('Still To Buy')}</span>
            <strong>{remainingCount}</strong>
          </div>
        </article>

        <article className="shopping-stat-card">
          <div className="shopping-stat-icon purchased-icon">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>{tx('Purchased')}</span>
            <strong>{purchasedCount}</strong>
          </div>
        </article>

      </section>

      {/* SHOPPING PROGRESS */}

      <section className="shopping-list-progress-card">
        <div className="shopping-list-progress-heading">
          <div>
            <h2>
              <PackageCheck size={20} />
              {tx('Shopping Progress')}
            </h2>

            <p>
              {totalCount === 0
                ? tx('Your shopping progress will appear here.')
                : isArabic
                  ? `${purchasedCount} من ${totalCount} مكونات تم شراؤها`
                  : `${purchasedCount} of ${totalCount} items completed`}
            </p>
          </div>

          <strong>{progress}%</strong>
        </div>

        <div
          className="shopping-progress-track"
          role="progressbar"
          aria-label={isArabic ? 'تقدم التسوق' : 'Shopping progress'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="shopping-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {/* LIST SECTION */}

      <section className="shopping-list-section">

        <div className="shopping-list-section-heading">
          <div>
            <span className="shopping-list-section-eyebrow">
              {tx('YOUR INGREDIENTS')}
            </span>

            <h2>{tx('Shopping List')}</h2>

            <p>
              {tx('Keep track of everything you need to buy.')}
            </p>
          </div>

          <button
            type="button"
            className="shopping-clear-btn"
            onClick={handleClearAll}
            disabled={items.length === 0}
          >
            <Trash2 size={16} />
            {tx('Clear All')}
          </button>
        </div>

        {/* SEARCH AND FILTERS */}

        {items.length > 0 && (
          <div className="shopping-list-toolbar">

            <div className="shopping-list-search">
              <Search size={18} />

              <input
                type="text"
                placeholder={tx('Search ingredients or recipes...')}
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                aria-label={tx('Search shopping list')}
                autoComplete="off"
                dir={isArabic ? 'rtl' : 'ltr'}
              />

              {searchQuery && (
                <button
                  type="button"
                  className="shopping-list-search-clear"
                  onClick={handleClearSearch}
                  aria-label={tx('Clear search')}
                  title={tx('Clear search')}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="shopping-list-filters">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={`shopping-filter-btn ${
                    activeFilter === filter.value ? 'active' : ''
                  }`}
                  onClick={() => setActiveFilter(filter.value)}
                  aria-pressed={activeFilter === filter.value}
                >
                  {tx(filter.label)}

                  <span>
                    {filter.value === 'all'
                      ? totalCount
                      : filter.value === 'todo'
                        ? remainingCount
                        : purchasedCount}
                  </span>
                </button>
              ))}
            </div>

          </div>
        )}

        {/* EMPTY LIST */}

        {items.length === 0 && (
          <div className="shopping-list-empty">

            <div className="shopping-list-empty-icon">
              <ShoppingCart size={38} />
            </div>

            <h3>{tx('Your shopping list is empty')}</h3>

            <p>
              {tx(
                'When you find a recipe, add its missing ingredients here and they will be saved automatically.'
              )}
            </p>

            <div className="shopping-empty-actions">
              <Link to="/recipes" className="shopping-empty-primary">
                {tx('Find Recipes')}

                {isArabic ? (
                  <ArrowLeft size={17} />
                ) : (
                  <ArrowRight size={17} />
                )}
              </Link>

              <Link to="/explore" className="shopping-empty-secondary">
                <ChefHat size={17} />
                {tx('Explore Recipes')}
              </Link>
            </div>

          </div>
        )}

        {/* NO RESULTS FOR CURRENT FILTER OR SEARCH */}

        {items.length > 0 && filteredItems.length === 0 && (
          <div className="shopping-filter-empty">
            <Search size={30} />

            <h3>{tx('No ingredients found')}</h3>

            <p>
              {tx(
                'Try another search term or select a different filter.'
              )}
            </p>

            <button type="button" onClick={handleShowAll}>
              <RotateCcw size={15} />
              {tx('Show All Items')}
            </button>
          </div>
        )}

        {/* SHOPPING ITEMS */}

        {filteredItems.length > 0 && (
          <div className="shopping-items-list">
            {filteredItems.map((item) => {
              const displayedName = getDisplayedName(item)
              const displayedMeasure = getDisplayedMeasure(item)
              const displayedRecipeNames =
                getDisplayedRecipeNames(item)

              const toggleAriaLabel = item.purchased
                ? isArabic
                  ? `إلغاء تحديد ${displayedName} كمشترى`
                  : `Mark ${item.name} as not purchased`
                : isArabic
                  ? `تحديد ${displayedName} كمشترى`
                  : `Mark ${item.name} as purchased`

              return (
                <article
                  className={`shopping-item ${
                    item.purchased ? 'is-purchased' : ''
                  }`}
                  key={item.id}
                >
                  <button
                    type="button"
                    className="shopping-item-check"
                    onClick={() => handleTogglePurchased(item)}
                    aria-label={toggleAriaLabel}
                    title={
                      item.purchased
                        ? tx('Mark as not purchased')
                        : tx('Mark as purchased')
                    }
                  >
                    {item.purchased ? (
                      <CheckCircle2 size={23} />
                    ) : (
                      <Circle size={23} />
                    )}
                  </button>

                  <div className="shopping-item-content">
                    <div className="shopping-item-title-row">
                      <h3 dir="auto">{displayedName}</h3>

                      {item.purchased && (
                        <span className="shopping-purchased-badge">
                          {tx('Purchased')}
                        </span>
                      )}
                    </div>

                    {displayedMeasure && (
                      <p className="shopping-item-measure" dir="auto">
                        {isArabic ? 'المطلوب:' : 'Needed:'}{' '}
                        {displayedMeasure}
                      </p>
                    )}

                    {displayedRecipeNames.length > 0 && (
                      <p className="shopping-item-recipes">
                        <ChefHat size={14} />

                        <span dir="auto">
                          {isArabic ? 'للوصفات:' : 'For:'}{' '}
                          {displayedRecipeNames.join('، ')}
                        </span>
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="shopping-item-remove"
                    onClick={() => handleRemoveItem(item.id)}
                    aria-label={
                      isArabic
                        ? `حذف ${displayedName}`
                        : `Remove ${item.name}`
                    }
                    title={tx('Remove ingredient')}
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              )
            })}
          </div>
        )}

      </section>

      {/* FOOTER NOTE */}

      {items.length > 0 && (
        <div className="shopping-list-note">
          <CheckCircle2 size={17} />

          <p>
            {tx(
              'Your Shopping List is saved automatically on this device.'
            )}
          </p>
        </div>
      )}

    </main>
  )
}

export default ShoppingList