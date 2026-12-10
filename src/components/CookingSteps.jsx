import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  ChefHat,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import { useLanguage } from '../Context/LanguageContext'

import '../styles/cooking-steps.css'

// ======================================
// ARABIC TRANSLATIONS
// ======================================

const COOKING_STEPS_AR = {
  'Cooking Steps': 'خطوات الطهي',
  'No preparation steps yet': 'لا توجد خطوات تحضير حتى الآن',
  'No preparation instructions are available for this recipe.':
    'لا توجد تعليمات تحضير متاحة لهذه الوصفة.',
  'go at your own pace': 'اتبع سرعتك الخاصة',
  Previous: 'السابق',
  Next: 'التالي',
  'Go to the previous step': 'الانتقال إلى الخطوة السابقة',
  'Go to the next step': 'الانتقال إلى الخطوة التالية',
  'Cooking progress': 'تقدم الطهي',
  'Cooking steps': 'خطوات الطهي',
}

// ======================================
// TRANSLATION HELPER
// ======================================

function translateStaticText(value, isArabic) {
  if (!isArabic || !value) return value

  return COOKING_STEPS_AR[value] || value
}

// ======================================
// COOKING STEPS
// ======================================

export default function CookingSteps({
  steps = [],
  title = 'Cooking Steps',
  subtitle,
  renderAside,
}) {
  const { isArabic } = useLanguage()

  const total = Array.isArray(steps) ? steps.length : 0

  const tx = (value) => translateStaticText(value, isArabic)

  // --------------------------------------
  // STABLE STEPS SIGNATURE
  // --------------------------------------

  const signature = useMemo(
    () => steps.join('\u0000'),
    [steps]
  )

  const [selectedIndex, setSelectedIndex] = useState(0)

  const index =
    total === 0
      ? 0
      : Math.min(selectedIndex, total - 1)

  const stepRefs = useRef([])
  const shouldScrollRef = useRef(false)

  // --------------------------------------
  // RESET WHEN A DIFFERENT RECIPE IS LOADED
  // --------------------------------------

  useEffect(() => {
    setSelectedIndex(0)
    shouldScrollRef.current = false
  }, [signature])

  // --------------------------------------
  // SCROLL TO CURRENT STEP
  // --------------------------------------

  useEffect(() => {
    if (!shouldScrollRef.current) return

    const node = stepRefs.current[index]

    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      })
    }
  }, [index])

  // --------------------------------------
  // STEP NAVIGATION
  // --------------------------------------

  const goTo = useCallback(
    (target) => {
      if (total === 0) return

      shouldScrollRef.current = true

      setSelectedIndex(
        Math.min(Math.max(target, 0), total - 1)
      )
    },
    [total]
  )

  const handlePrevious = () => goTo(index - 1)
  const handleNext = () => goTo(index + 1)

  // --------------------------------------
  // KEYBOARD NAVIGATION
  // --------------------------------------

  const handleKeyDown = (event) => {
    if (!isArabic) {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goTo(index + 1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goTo(index - 1)
      }

      return
    }

    // In RTL, the visual direction is reversed.
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(index + 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(index - 1)
    }
  }

  // --------------------------------------
  // CURRENT STEP DATA
  // --------------------------------------

  const currentStep = total === 0 ? '' : steps[index]

  const progress =
    total === 0
      ? 0
      : ((index + 1) / total) * 100

  const aside =
    typeof renderAside === 'function' && total > 0
      ? renderAside({
          step: currentStep,
          index,
          total,
        })
      : null

  const displayedSubtitle =
    subtitle ||
    (total > 0
      ? isArabic
        ? `${total} ${total === 1 ? 'خطوة' : 'خطوات'} · اتبع سرعتك الخاصة`
        : `${total} ${total === 1 ? 'step' : 'steps'} · go at your own pace`
      : tx('No preparation steps yet'))

  // ======================================
  // PAGE UI
  // ======================================

  return (
    <section
      className="cooking-steps"
      aria-labelledby="cooking-steps-title"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      {/* HEADING */}

      <div className="cooking-steps-heading">
        <span className="cooking-steps-heading-icon">
          <ChefHat size={21} aria-hidden="true" />
        </span>

        <div>
          <h2 id="cooking-steps-title">
            {tx(title)}
          </h2>

          <p>{displayedSubtitle}</p>
        </div>
      </div>

      {/* EMPTY STATE */}

      {total === 0 ? (
        <p className="cooking-steps-empty">
          {tx(
            'No preparation instructions are available for this recipe.'
          )}
        </p>
      ) : (
        <>
          {/* PROGRESS */}

          <div className="cooking-steps-progress">
            <div
              className="cooking-steps-progress-track"
              role="progressbar"
              aria-label={tx('Cooking progress')}
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={index + 1}
            >
              <div
                className="cooking-steps-progress-fill"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>

            <span className="cooking-steps-progress-label">
              {isArabic
                ? `الخطوة ${index + 1} من ${total}`
                : `Step ${index + 1} of ${total}`}
            </span>
          </div>

          {/* OPTIONAL ASIDE / TIMER */}

          {aside}

          {/* PREVIOUS / NEXT */}

          <div className="cooking-steps-controls">
            <button
              type="button"
              className="cooking-steps-btn"
              onClick={handlePrevious}
              disabled={index === 0}
              aria-label={tx('Go to the previous step')}
            >
              {isArabic ? (
                <ChevronRight size={18} aria-hidden="true" />
              ) : (
                <ChevronLeft size={18} aria-hidden="true" />
              )}

              {tx('Previous')}
            </button>

            <button
              type="button"
              className="cooking-steps-btn cooking-steps-btn-primary"
              onClick={handleNext}
              disabled={index === total - 1}
              aria-label={tx('Go to the next step')}
            >
              {tx('Next')}

              {isArabic ? (
                <ChevronLeft size={18} aria-hidden="true" />
              ) : (
                <ChevronRight size={18} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* STEPS LIST */}

          <div
            className="cooking-steps-list"
            aria-label={
              isArabic
                ? `خطوات الطهي، الخطوة ${index + 1} من ${total}`
                : `Cooking steps, step ${index + 1} of ${total}`
            }
            onKeyDown={handleKeyDown}
          >
            {steps.map((step, stepIndex) => {
              const isActive = stepIndex === index
              const isDone = stepIndex < index

              const className = [
                'cooking-step',
                isActive ? 'is-active' : '',
                isDone ? 'is-done' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <button
                  key={stepIndex}
                  type="button"
                  ref={(node) => {
                    stepRefs.current[stepIndex] = node
                  }}
                  className={className}
                  onClick={() => goTo(stepIndex)}
                  aria-current={
                    isActive ? 'step' : undefined
                  }
                  aria-label={
                    isArabic
                      ? `الخطوة ${stepIndex + 1}: ${step}`
                      : `Step ${stepIndex + 1}: ${step}`
                  }
                >
                  <span className="cooking-step-number">
                    {stepIndex + 1}
                  </span>

                  <span
                    className="cooking-step-text"
                    dir="auto"
                  >
                    {step}
                  </span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}