import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChefHat, ChevronLeft, ChevronRight } from 'lucide-react'
import '../styles/cooking-steps.css'

/**
 * CookingSteps
 *
 * The step-by-step cooking area of the Recipe Details page (SRS FR-22 .. FR-25).
 * RecipeDetails already turns the instruction text into an array of steps, so this
 * component only has to display them, highlight the current one and walk through
 * them safely.
 *
 * Props
 *  - steps:       string[]  the cooking steps, in order
 *  - title:       string    card heading (default "Cooking Steps")
 *  - subtitle:    string    optional line under the heading
 *  - renderAside: ({ step, index, total }) => ReactNode
 *                 optional render prop; RecipeDetails uses it to put the
 *                 <Timer /> inside the cooking area for the current step.
 *
 * Behaviour
 *  - Every step is listed; the current step is highlighted (tinted card, filled
 *    number badge, aria-current="step").
 *  - "Previous" is disabled on the first step and "Next" on the last step, and
 *    both handlers clamp, so the index can never go out of range.
 *  - Clicking a step jumps to it, and the arrow keys work while the list has focus.
 */
export default function CookingSteps({
  steps = [],
  title = 'Cooking Steps',
  subtitle,
  renderAside,
}) {
  const total = steps.length

  // A stable string for the current set of steps, so a parent re-render with the
  // same steps does not reset the step the cook is on.
  const signature = useMemo(() => steps.join('\u0000'), [steps])

  const [selectedIndex, setSelectedIndex] = useState(0)
  const index = total === 0 ? 0 : Math.min(selectedIndex, total - 1)

  const stepRefs = useRef([])
  const shouldScrollRef = useRef(false)

  // A new recipe (different steps) starts again from step 1.
  useEffect(() => {
    setSelectedIndex(0)
  }, [signature])

  // Keep the current step visible, but never jump the page on first paint.
  useEffect(() => {
    if (!shouldScrollRef.current) return

    const node = stepRefs.current[index]
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [index])

  const goTo = useCallback(
    (target) => {
      if (total === 0) return
      shouldScrollRef.current = true
      setSelectedIndex(Math.min(Math.max(target, 0), total - 1))
    },
    [total]
  )

  const handlePrevious = () => goTo(index - 1)
  const handleNext = () => goTo(index + 1)

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(index - 1)
    }
  }

  const currentStep = total === 0 ? '' : steps[index]
  const progress = total === 0 ? 0 : ((index + 1) / total) * 100
  const aside =
    typeof renderAside === 'function' && total > 0
      ? renderAside({ step: currentStep, index, total })
      : null

  return (
    <section className="cooking-steps" aria-labelledby="cooking-steps-title">
      <div className="cooking-steps-heading">
        <span className="cooking-steps-heading-icon">
          <ChefHat size={21} aria-hidden="true" />
        </span>

        <div>
          <h2 id="cooking-steps-title">{title}</h2>
          <p>
            {subtitle ||
              (total > 0
                ? `${total} ${total === 1 ? 'step' : 'steps'} · go at your own pace`
                : 'No preparation steps yet')}
          </p>
        </div>
      </div>

      {total === 0 ? (
        <p className="cooking-steps-empty">
          No preparation instructions are available for this recipe.
        </p>
      ) : (
        <>
          <div className="cooking-steps-progress">
            <div
              className="cooking-steps-progress-track"
              role="progressbar"
              aria-label="Cooking progress"
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={index + 1}
            >
              <div
                className="cooking-steps-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <span className="cooking-steps-progress-label">
              Step {index + 1} of {total}
            </span>
          </div>

          {aside}

          <div className="cooking-steps-controls">
            <button
              type="button"
              className="cooking-steps-btn"
              onClick={handlePrevious}
              disabled={index === 0}
              aria-label="Go to the previous step"
            >
              <ChevronLeft size={18} aria-hidden="true" />
              Previous
            </button>

            <button
              type="button"
              className="cooking-steps-btn cooking-steps-btn-primary"
              onClick={handleNext}
              disabled={index === total - 1}
              aria-label="Go to the next step"
            >
              Next
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          <div
            className="cooking-steps-list"
            aria-label={`Cooking steps, step ${index + 1} of ${total}`}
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
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Step ${stepIndex + 1}: ${step}`}
                >
                  <span className="cooking-step-number">{stepIndex + 1}</span>
                  <span className="cooking-step-text">{step}</span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}