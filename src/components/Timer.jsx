import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer as TimerIcon,
} from 'lucide-react'

import { useLanguage } from '../Context/LanguageContext'

import '../styles/timer.css'

// ======================================
// TIMER CONSTANTS
// ======================================

const MIN_MINUTES = 1
const MAX_MINUTES = 90
const DEFAULT_MINUTES = 5
const TICK_MS = 250

const RING_RADIUS = 54
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

// ======================================
// ARABIC TRANSLATIONS
// ======================================

const TIMER_AR = {
  'Cooking timer': 'مؤقت الطهي',
  'Set your own pace': 'اضبط الوقت حسب رغبتك',
  Ready: 'جاهز',
  "Time's up": 'انتهى الوقت',
  Cooking: 'جارٍ الطهي',
  Paused: 'متوقف مؤقتًا',
  Start: 'ابدأ',
  Pause: 'إيقاف مؤقت',
  Reset: 'إعادة ضبط',
  'One minute less': 'تقليل دقيقة واحدة',
  'One minute more': 'زيادة دقيقة واحدة',
  'Cooking timer': 'مؤقت الطهي',
}

// ======================================
// TRANSLATION HELPER
// ======================================

function translateStaticText(value, isArabic) {
  if (!isArabic || !value) return value

  return TIMER_AR[value] || value
}

// ======================================
// MINUTES FORMATTER
// ======================================

function formatMinutes(minutes, isArabic) {
  if (!isArabic) {
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
  }

  if (minutes === 1) return 'دقيقة واحدة'
  if (minutes === 2) return 'دقيقتان'

  if (minutes >= 3 && minutes <= 10) {
    return `${minutes} دقائق`
  }

  return `${minutes} دقيقة`
}

// ======================================
// CLAMP DURATION
// ======================================

function clampMinutes(value) {
  if (!Number.isFinite(value)) return DEFAULT_MINUTES

  return Math.min(
    MAX_MINUTES,
    Math.max(MIN_MINUTES, Math.round(value))
  )
}

// ======================================
// NORMALIZE ARABIC NUMERALS
// ======================================

function normalizeNumerals(text) {
  const arabicNumerals = '٠١٢٣٤٥٦٧٨٩'
  const persianNumerals = '۰۱۲۳۴۵۶۷۸۹'

  return String(text).replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabicIndex = arabicNumerals.indexOf(digit)

    if (arabicIndex !== -1) {
      return String(arabicIndex)
    }

    const persianIndex = persianNumerals.indexOf(digit)

    if (persianIndex !== -1) {
      return String(persianIndex)
    }

    return digit
  })
}

// ======================================
// EXTRACT DURATION FROM COOKING STEP
// ======================================

/**
 * Supports examples such as:
 *
 * English:
 * - cook for 10 minutes
 * - simmer for 1-2 hours
 * - rest 30 mins
 *
 * Arabic:
 * - اتركها لمدة 10 دقائق
 * - اطبخ لمدة ساعتين
 * - اترك الخليط لمدة 30 دقيقة
 *
 * Returns minutes (1 .. 90) or null.
 */

export function suggestMinutesFromText(text) {
  if (!text) return null

  const normalizedText = normalizeNumerals(text)

  const unitPattern =
    '(hours?|hrs?|minutes?|mins?|ساعة|ساعات|ساعتين|دقيقة|دقائق|دقايق|دقيقتين)'

  const durationRegex = new RegExp(
    `(\\d{1,3})(?:\\s*(?:-|–|to|إلى)\\s*(\\d{1,3}))?\\s*${unitPattern}`,
    'i'
  )

  const match = durationRegex.exec(normalizedText)

  if (!match) return null

  const amount = Number(match[2] || match[1])

  if (!Number.isFinite(amount) || amount <= 0) {
    return null
  }

  const unit = match[3].toLowerCase()

  const isHours =
    /^(h|ساعة|ساعات|ساعتين)/i.test(unit)

  const minutes = isHours ? amount * 60 : amount

  return minutes >= MIN_MINUTES
    ? clampMinutes(minutes)
    : null
}

// ======================================
// AUDIO CONTEXT
// ======================================

function getAudioContext(ref) {
  if (typeof window === 'undefined') return null

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext

  if (!AudioContextClass) return null

  if (!ref.current) {
    ref.current = new AudioContextClass()
  }

  return ref.current
}

// ======================================
// TIMER FINISHED SOUND
// ======================================

function playChime(ref) {
  try {
    const context = getAudioContext(ref)

    if (!context) return

    if (context.state === 'suspended') {
      context.resume()
    }

    const now = context.currentTime
    const notes = [0, 0.26, 0.52]

    notes.forEach((offset, position) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()

      oscillator.type = 'sine'

      oscillator.frequency.value =
        position === notes.length - 1 ? 1046.5 : 880

      gain.gain.setValueAtTime(0.0001, now + offset)

      gain.gain.exponentialRampToValueAtTime(
        0.2,
        now + offset + 0.03
      )

      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + offset + 0.24
      )

      oscillator.connect(gain)
      gain.connect(context.destination)

      oscillator.start(now + offset)
      oscillator.stop(now + offset + 0.28)
    })
  } catch {
    // Timer still works if the browser blocks audio.
  }
}

// ======================================
// TIMER COMPONENT
// ======================================

export default function Timer({
  stepNumber,
  totalSteps,
  stepText = '',
  defaultMinutes = DEFAULT_MINUTES,
  onTimeUp,
}) {
  const { isArabic } = useLanguage()

  const tx = (value) => translateStaticText(value, isArabic)

  const initialMinutes = clampMinutes(defaultMinutes)

  // --------------------------------------
  // TIMER STATE
  // --------------------------------------

  const [durationMinutes, setDurationMinutes] =
    useState(initialMinutes)

  const [remainingSeconds, setRemainingSeconds] =
    useState(initialMinutes * 60)

  const [isRunning, setIsRunning] = useState(false)
  const [isFinished, setIsFinished] = useState(false)

  // --------------------------------------
  // TIMER REFERENCES
  // --------------------------------------

  const endAtRef = useRef(0)
  const intervalRef = useRef(null)
  const audioRef = useRef(null)
  const hasFiredRef = useRef(false)

  // --------------------------------------
  // TIME SUGGESTION
  // --------------------------------------

  const suggestedMinutes = useMemo(
    () => suggestMinutesFromText(stepText),
    [stepText]
  )

  // --------------------------------------
  // STOP TIMER INTERVAL
  // --------------------------------------

  const stopTicking = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // --------------------------------------
  // START COUNTDOWN
  // --------------------------------------

  const startTicking = useCallback(() => {
    stopTicking()

    intervalRef.current = window.setInterval(() => {
      const secondsLeft = Math.max(
        0,
        Math.ceil(
          (endAtRef.current - Date.now()) / 1000
        )
      )

      setRemainingSeconds(secondsLeft)

      if (secondsLeft === 0) {
        stopTicking()
        setIsRunning(false)
        setIsFinished(true)

        playChime(audioRef)
      }
    }, TICK_MS)
  }, [stopTicking])

  // --------------------------------------
  // CLEANUP
  // --------------------------------------

  useEffect(() => {
    return () => {
      stopTicking()

      if (audioRef.current) {
        try {
          audioRef.current.close()
        } catch {
          // Already closed.
        }

        audioRef.current = null
      }
    }
  }, [stopTicking])

  // --------------------------------------
  // TIMER FINISHED CALLBACK
  // --------------------------------------

  useEffect(() => {
    if (!isFinished || hasFiredRef.current) return

    hasFiredRef.current = true

    if (typeof onTimeUp === 'function') {
      onTimeUp()
    }
  }, [isFinished, onTimeUp])

  // ======================================
  // TIMER ACTIONS
  // ======================================

  // --------------------------------------
  // START
  // --------------------------------------

  const handleStart = () => {
    if (isRunning) return

    const secondsToRun =
      isFinished || remainingSeconds <= 0
        ? durationMinutes * 60
        : remainingSeconds

    // Unlock audio on the click itself.
    getAudioContext(audioRef)

    endAtRef.current =
      Date.now() + secondsToRun * 1000

    setRemainingSeconds(secondsToRun)
    setIsFinished(false)
    setIsRunning(true)

    hasFiredRef.current = false

    startTicking()
  }

  // --------------------------------------
  // PAUSE
  // --------------------------------------

  const handlePause = () => {
    if (!isRunning) return

    stopTicking()

    setRemainingSeconds(
      Math.max(
        0,
        Math.ceil(
          (endAtRef.current - Date.now()) / 1000
        )
      )
    )

    setIsRunning(false)
  }

  // --------------------------------------
  // RESET
  // --------------------------------------

  const handleReset = () => {
    stopTicking()

    setRemainingSeconds(durationMinutes * 60)
    setIsRunning(false)
    setIsFinished(false)

    hasFiredRef.current = false
  }

  // --------------------------------------
  // CHANGE DURATION
  // --------------------------------------

  const changeDuration = (delta) => {
    const nextMinutes = clampMinutes(
      durationMinutes + delta
    )

    if (nextMinutes === durationMinutes) return

    const deltaSeconds =
      (nextMinutes - durationMinutes) * 60

    setDurationMinutes(nextMinutes)

    setRemainingSeconds((secondsLeft) =>
      Math.max(
        0,
        Math.min(
          nextMinutes * 60,
          secondsLeft + deltaSeconds
        )
      )
    )

    if (isRunning) {
      endAtRef.current += deltaSeconds * 1000
    }
  }

  // --------------------------------------
  // USE SUGGESTED DURATION
  // --------------------------------------

  const handleUseSuggestion = () => {
    if (!suggestedMinutes) return

    const nextSeconds = suggestedMinutes * 60

    setDurationMinutes(suggestedMinutes)
    setRemainingSeconds(nextSeconds)
    setIsFinished(false)

    hasFiredRef.current = false

    if (isRunning) {
      endAtRef.current = Date.now() + nextSeconds * 1000
    }
  }

  // ======================================
  // TIMER DISPLAY CALCULATIONS
  // ======================================

  const totalSeconds = durationMinutes * 60

  const fractionLeft =
    totalSeconds === 0
      ? 0
      : Math.min(1, remainingSeconds / totalSeconds)

  const ringOffset =
    RING_CIRCUMFERENCE * (1 - fractionLeft)

  const minutes = String(
    Math.floor(remainingSeconds / 60)
  ).padStart(2, '0')

  const seconds = String(
    remainingSeconds % 60
  ).padStart(2, '0')

  const timeLabel = `${minutes}:${seconds}`

  // --------------------------------------
  // CAPTION
  // --------------------------------------

  const hasStepCaption =
    Number.isFinite(stepNumber) &&
    Number.isFinite(totalSteps) &&
    totalSteps > 0

  const caption = hasStepCaption
    ? isArabic
      ? `للخطوة ${stepNumber} من ${totalSteps}`
      : `For step ${stepNumber} of ${totalSteps}`
    : tx('Set your own pace')

  // --------------------------------------
  // TIMER STATE LABEL
  // --------------------------------------

  const isUntouched =
    !isRunning &&
    !isFinished &&
    remainingSeconds === durationMinutes * 60

  let stateLabel = tx('Ready')

  if (isFinished) {
    stateLabel = tx("Time's up")
  } else if (isRunning) {
    stateLabel = tx('Cooking')
  } else if (!isUntouched) {
    stateLabel = tx('Paused')
  }

  // --------------------------------------
  // STATUS MESSAGE
  // --------------------------------------

  let statusMessage = isArabic
    ? `تم ضبط المؤقت على ${formatMinutes(durationMinutes, true)}.`
    : `Set for ${formatMinutes(durationMinutes, false)}.`

  if (isFinished) {
    statusMessage = isArabic
      ? 'انتهى الوقت. ارفع القدر عن النار.'
      : "Time's up. Take the pot off the heat."
  } else if (isRunning) {
    statusMessage = isArabic
      ? `جارٍ الطهي، متبقي ${timeLabel}.`
      : `Running, ${timeLabel} left.`
  } else if (!isUntouched) {
    statusMessage = isArabic
      ? `المؤقت متوقف عند ${timeLabel}.`
      : `Paused at ${timeLabel}.`
  }

  // ======================================
  // PAGE UI
  // ======================================

  return (
    <section
      className={`timer${isFinished ? ' is-finished' : ''}`}
      aria-label={isArabic ? 'مؤقت الطهي' : 'Cooking timer'}
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
    >
      {/* HEADING */}

      <div className="timer-heading">
        <span className="timer-heading-icon">
          <TimerIcon size={18} aria-hidden="true" />
        </span>

        <div>
          <h3>{tx('Cooking timer')}</h3>
          <p>{caption}</p>
        </div>
      </div>

      {/* TIMER CLOCK */}

      <div className="timer-clock">
        <svg
          className="timer-ring"
          viewBox="0 0 120 120"
          aria-hidden="true"
        >
          <circle
            className="timer-ring-track"
            cx="60"
            cy="60"
            r={RING_RADIUS}
          />

          <circle
            className="timer-ring-progress"
            cx="60"
            cy="60"
            r={RING_RADIUS}
            style={{
              strokeDasharray: RING_CIRCUMFERENCE,
              strokeDashoffset: ringOffset,
            }}
          />
        </svg>

        <div className="timer-readout">
          <span
            className="timer-time"
            role="timer"
            aria-label={
              isArabic
                ? `متبقي ${timeLabel}`
                : `${timeLabel} remaining`
            }
          >
            {timeLabel}
          </span>

          <span className="timer-state">
            {stateLabel}
          </span>
        </div>
      </div>

      {/* STATUS */}

      <p className="timer-status" aria-live="polite">
        {statusMessage}
      </p>

      {/* DURATION CONTROLS */}

      <div className="timer-duration">
        <button
          type="button"
          className="timer-step-btn"
          onClick={() => changeDuration(-1)}
          disabled={durationMinutes <= MIN_MINUTES}
          aria-label={tx('One minute less')}
          title={tx('One minute less')}
        >
          <Minus size={15} aria-hidden="true" />
        </button>

        <span className="timer-duration-value">
          {formatMinutes(durationMinutes, isArabic)}
        </span>

        <button
          type="button"
          className="timer-step-btn"
          onClick={() => changeDuration(1)}
          disabled={durationMinutes >= MAX_MINUTES}
          aria-label={tx('One minute more')}
          title={tx('One minute more')}
        >
          <Plus size={15} aria-hidden="true" />
        </button>
      </div>

      {/* SUGGESTED DURATION */}

      {suggestedMinutes &&
        suggestedMinutes !== durationMinutes && (
          <button
            type="button"
            className="timer-suggestion"
            onClick={handleUseSuggestion}
          >
            {isArabic
              ? `هذه الخطوة تقترح ${formatMinutes(
                  suggestedMinutes,
                  true
                )}، استخدم هذا الوقت`
              : `This step says ${suggestedMinutes} min, use it`}
          </button>
        )}

      {/* TIMER ACTIONS */}

      <div className="timer-actions">
        <button
          type="button"
          className="timer-btn timer-btn-primary"
          onClick={handleStart}
          disabled={isRunning}
        >
          <Play size={17} aria-hidden="true" />
          {tx('Start')}
        </button>

        <button
          type="button"
          className="timer-btn timer-btn-soft"
          onClick={handlePause}
          disabled={!isRunning}
        >
          <Pause size={17} aria-hidden="true" />
          {tx('Pause')}
        </button>

        <button
          type="button"
          className="timer-btn"
          onClick={handleReset}
        >
          <RotateCcw size={17} aria-hidden="true" />
          {tx('Reset')}
        </button>
      </div>
    </section>
  )
}