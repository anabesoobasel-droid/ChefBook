
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Monitor,
  MonitorOff,
  RotateCcw,
} from 'lucide-react'

import { getRecipeDetails } from '../services/recipeAPI'
import { translateTextsToArabic } from '../services/translationAPI'
import { useLanguage } from '../Context/LanguageContext'
import Timer from '../components/Timer'

import './CookMode.css'

const PROGRESS_KEY = 'chefbook_cook_mode_progress_v1'

const TEXT = {
  'Loading your recipe...': 'جارٍ تحميل الوصفة...',
  'Back to Recipe': 'العودة إلى الوصفة',
  'Cook Mode': 'وضع الطهي',
  'Step': 'الخطوة',
  'of': 'من',
  'Previous': 'السابق',
  'Next': 'التالي',
  'Finish Cooking': 'إنهاء الطهي',
  'Keep Screen On': 'إبقاء الشاشة مفتوحة',
  'Screen Is Awake': 'الشاشة مفتوحة',
  'Screen wake lock is not supported by this browser.':
    'المتصفح لا يدعم إبقاء الشاشة مفتوحة.',
  "Couldn't keep the screen awake. Please try again.":
    'تعذر إبقاء الشاشة مفتوحة. حاول مرة أخرى.',
  'You have completed this recipe!': 'أكملت تحضير هذه الوصفة!',
  'No preparation instructions are available for this recipe.':
    'لا توجد تعليمات تحضير متاحة لهذه الوصفة.',
  'Start Again': 'ابدأ من جديد',
  'Cooking progress': 'تقدم الطهي',
}

function tx(value, isArabic) {
  return isArabic ? TEXT[value] || value : value
}

function formatInstructions(rawInstructions) {
  if (!rawInstructions?.trim()) return []

  const text = rawInstructions
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<(p|div|li|h[1-6])[^>]*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim()

  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^\d+[.)]?$/.test(line))
    .map((line) =>
      line.replace(/^\s*(?:step\s*)?\d+[.)\-:]\s*/i, '').trim()
    )
    .filter(Boolean)

  return lines.length ? lines : [text]
}

function getSavedStep(recipeId) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(PROGRESS_KEY) || '{}'
    )

    return Number(saved[String(recipeId)] || 0)
  } catch {
    return 0
  }
}

export default function CookMode() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const { isArabic } = useLanguage()

  const routeState = location.state || {}

  const [recipe, setRecipe] = useState(
    routeState.recipe || null
  )

  const [steps, setSteps] = useState(
    Array.isArray(routeState.steps) ? routeState.steps : []
  )

  const [recipeTitle, setRecipeTitle] = useState(
    routeState.displayTitle ||
    routeState.recipe?.strMeal ||
    ''
  )

  const [loading, setLoading] = useState(
    !(routeState.recipe && routeState.steps?.length)
  )

  const [error, setError] = useState('')

  const [currentStep, setCurrentStep] = useState(
    () => getSavedStep(id)
  )

  const [keepScreenAwake, setKeepScreenAwake] =
    useState(false)

  const [screenFeedback, setScreenFeedback] = useState('')

  const wakeLockRef = useRef(null)
  const keepAwakeRef = useRef(false)

  // ======================================
  // LOAD RECIPE IF ROUTE STATE IS MISSING
  // ======================================

  useEffect(() => {
    if (routeState.recipe && routeState.steps?.length) {
      setLoading(false)
      return
    }

    let active = true

    async function loadRecipe() {
      setLoading(true)
      setError('')

      try {
        const data = await getRecipeDetails(id)

        if (!active) return

        if (!data) {
          setError('Recipe not found.')
          return
        }

        const originalSteps = formatInstructions(
          data.strInstructions
        )

        let finalSteps = originalSteps
        let finalTitle = data.strMeal || ''

        if (isArabic) {
          try {
            const texts = [finalTitle, ...originalSteps]

            const result = await translateTextsToArabic(texts)

            if (!active) return

            const translated = result?.texts || texts

            finalTitle = translated[0] || finalTitle
            finalSteps = originalSteps.map(
              (_, index) => translated[index + 1] || originalSteps[index]
            )
          } catch (translationError) {
            console.warn(
              'Could not translate cooking instructions:',
              translationError
            )
          }
        }

        if (!active) return

        setRecipe(data)
        setRecipeTitle(finalTitle)
        setSteps(finalSteps)
      } catch (loadError) {
        if (active) {
          setError(loadError.message || 'Could not load recipe.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadRecipe()

    return () => {
      active = false
    }
  }, [id, isArabic])

  // ======================================
  // RESTORE AND SAVE PROGRESS
  // ======================================

  useEffect(() => {
    if (!steps.length) return

    setCurrentStep((previous) =>
      Math.min(previous, steps.length - 1)
    )
  }, [steps.length])

  useEffect(() => {
    if (!steps.length) return

    try {
      const saved = JSON.parse(
        localStorage.getItem(PROGRESS_KEY) || '{}'
      )

      saved[String(id)] = currentStep

      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify(saved)
      )
    } catch (storageError) {
      console.warn('Could not save cooking progress:', storageError)
    }
  }, [id, currentStep, steps.length])

  // ======================================
  // SCREEN WAKE LOCK
  // ======================================

  const releaseWakeLock = useCallback(async () => {
    const current = wakeLockRef.current
    wakeLockRef.current = null

    if (current) {
      try {
        await current.release()
      } catch (releaseError) {
        console.warn('Could not release wake lock:', releaseError)
      }
    }
  }, [])

  const requestWakeLock = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.wakeLock
    ) {
      setScreenFeedback(
        tx(
          'Screen wake lock is not supported by this browser.',
          isArabic
        )
      )
      return false
    }

    try {
      const lock = await navigator.wakeLock.request('screen')

      if (!keepAwakeRef.current) {
        await lock.release()
        return false
      }

      wakeLockRef.current = lock
      setScreenFeedback('')

      lock.addEventListener('release', () => {
        if (wakeLockRef.current === lock) {
          wakeLockRef.current = null
        }
      })

      return true
    } catch (wakeError) {
      console.warn('Wake lock failed:', wakeError)

      keepAwakeRef.current = false
      setKeepScreenAwake(false)

      setScreenFeedback(
        tx(
          "Couldn't keep the screen awake. Please try again.",
          isArabic
        )
      )

      return false
    }
  }, [isArabic])

  async function handleToggleWakeLock() {
    if (keepAwakeRef.current) {
      keepAwakeRef.current = false
      setKeepScreenAwake(false)
      setScreenFeedback('')
      await releaseWakeLock()
      return
    }

    keepAwakeRef.current = true
    setKeepScreenAwake(true)

    await requestWakeLock()
  }

  useEffect(() => {
    async function handleVisibility() {
      if (
        document.visibilityState === 'visible' &&
        keepAwakeRef.current &&
        !wakeLockRef.current
      ) {
        await requestWakeLock()
      }
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    )

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      )
    }
  }, [requestWakeLock])

  useEffect(() => {
    return () => {
      keepAwakeRef.current = false
      releaseWakeLock()
    }
  }, [releaseWakeLock])

  // ======================================
  // NAVIGATION
  // ======================================

  function handleExit() {
    navigate(`/recipes/${id}`, {
      state: routeState.recipeState || null,
    })
  }

  function handlePrevious() {
    setCurrentStep((previous) => Math.max(0, previous - 1))
  }

  function handleNext() {
    if (currentStep < steps.length - 1) {
      setCurrentStep((previous) => previous + 1)
    } else {
      handleExit()
    }
  }

  function handleRestart() {
    setCurrentStep(0)
  }

  // ======================================
  // KEYBOARD NAVIGATION
  // ======================================

  useEffect(() => {
    function handleKeyboard(event) {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        isArabic ? handlePrevious() : handleNext()
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        isArabic ? handleNext() : handlePrevious()
      }

      if (event.key === 'Escape') {
        handleExit()
      }
    }

    window.addEventListener('keydown', handleKeyboard)

    return () => {
      window.removeEventListener('keydown', handleKeyboard)
    }
  }, [currentStep, steps.length, isArabic])

  // ======================================
  // LOADING / ERROR
  // ======================================

  if (loading) {
    return (
      <main className="cook-mode-page" dir={isArabic ? 'rtl' : 'ltr'}>
        <div className="cook-mode-status">
          <LoaderCircle className="cook-mode-spinner" size={38} />
          <p>{tx('Loading your recipe...', isArabic)}</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="cook-mode-page" dir={isArabic ? 'rtl' : 'ltr'}>
        <div className="cook-mode-status">
          <p>{error}</p>
          <button type="button" onClick={handleExit}>
            {tx('Back to Recipe', isArabic)}
          </button>
        </div>
      </main>
    )
  }

  const total = steps.length
  const progress = total
    ? ((currentStep + 1) / total) * 100
    : 0

  const completed = total > 0 && currentStep === total - 1

  // ======================================
  // PAGE
  // ======================================

  return (
    <main
      className="cook-mode-page"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      <header className="cook-mode-header">
        <button
          type="button"
          className="cook-mode-back"
          onClick={handleExit}
        >
          {isArabic ? (
            <ChevronRight size={19} />
          ) : (
            <ChevronLeft size={19} />
          )}

          {tx('Back to Recipe', isArabic)}
        </button>

        <div className="cook-mode-brand">
          <ChefHat size={21} />
          <span>{tx('Cook Mode', isArabic)}</span>
        </div>

        <button
          type="button"
          className={`cook-mode-wake-btn ${
            keepScreenAwake ? 'active' : ''
          }`}
          onClick={handleToggleWakeLock}
          aria-pressed={keepScreenAwake}
          title={tx('Keep Screen On', isArabic)}
        >
          {keepScreenAwake ? (
            <Monitor size={18} />
          ) : (
            <MonitorOff size={18} />
          )}

          <span>
            {tx(
              keepScreenAwake ? 'Screen Is Awake' : 'Keep Screen On',
              isArabic
            )}
          </span>
        </button>
      </header>

      {screenFeedback && (
        <p className="cook-mode-feedback" role="status">
          {screenFeedback}
        </p>
      )}

      <section className="cook-mode-main">
        <div className="cook-mode-recipe-heading">
          <span className="cook-mode-eyebrow">
            <ChefHat size={16} />
            {tx('Cook Mode', isArabic)}
          </span>

          <h1 dir="auto">{recipeTitle}</h1>
        </div>

        {total > 0 ? (
          <>
            <div className="cook-mode-progress">
              <div className="cook-mode-progress-info">
                <span>
                  {tx('Step', isArabic)} {currentStep + 1}{' '}
                  {tx('of', isArabic)} {total}
                </span>

                <span>{Math.round(progress)}%</span>
              </div>

              <div
                className="cook-mode-progress-track"
                role="progressbar"
                aria-label={tx('Cooking progress', isArabic)}
                aria-valuemin={1}
                aria-valuemax={total}
                aria-valuenow={currentStep + 1}
              >
                <div
                  className="cook-mode-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="cook-mode-workspace">
              <section className="cook-mode-step-card">
                <div className="cook-mode-step-number">
                  <span>{String(currentStep + 1).padStart(2, '0')}</span>
                  <span>/ {String(total).padStart(2, '0')}</span>
                </div>

                <div className="cook-mode-step-label">
                  {tx('Step', isArabic)} {currentStep + 1}
                </div>

                <p className="cook-mode-step-text" dir="auto">
                  {steps[currentStep]}
                </p>

                {completed && (
                  <div className="cook-mode-complete-message">
                    <CheckCircle2 size={20} />
                    {tx(
                      'You have completed this recipe!',
                      isArabic
                    )}
                  </div>
                )}

                <div className="cook-mode-navigation">
                  <button
                    type="button"
                    className="cook-mode-nav-btn"
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                  >
                    {isArabic ? (
                      <ChevronRight size={19} />
                    ) : (
                      <ChevronLeft size={19} />
                    )}
                    {tx('Previous', isArabic)}
                  </button>

                  <button
                    type="button"
                    className="cook-mode-nav-btn primary"
                    onClick={handleNext}
                  >
                    {currentStep === total - 1
                      ? tx('Finish Cooking', isArabic)
                      : tx('Next', isArabic)}

                    {isArabic ? (
                      <ChevronLeft size={19} />
                    ) : (
                      <ChevronRight size={19} />
                    )}
                  </button>
                </div>
              </section>

              <aside className="cook-mode-timer">
                <Timer
                  key={`${id}-${currentStep}`}
                  stepNumber={currentStep + 1}
                  totalSteps={total}
                  stepText={steps[currentStep]}
                />
              </aside>
            </div>

            <div className="cook-mode-footer">
              <button
                type="button"
                className="cook-mode-restart"
                onClick={handleRestart}
              >
                <RotateCcw size={16} />
                {tx('Start Again', isArabic)}
              </button>

              <span>
                {isArabic
                  ? 'يمكنك التنقل بين الخطوات باستخدام أسهم لوحة المفاتيح'
                  : 'Use your keyboard arrow keys to navigate'}
              </span>
            </div>
          </>
        ) : (
          <div className="cook-mode-empty">
            <ChefHat size={36} />
            <p>
              {tx(
                'No preparation instructions are available for this recipe.',
                isArabic
              )}
            </p>
          </div>
        )}
      </section>
    </main>
  )
}
