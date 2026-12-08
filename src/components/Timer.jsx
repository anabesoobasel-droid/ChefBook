import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer as TimerIcon,
} from 'lucide-react'
import '../styles/timer.css'

/**
 * Timer
 *
 * Cooking timer for the Recipe Details page (SRS FR-26 .. FR-29).
 *
 * TheMealDB returns no per-step or per-recipe durations, so this timer does not
 * pretend to know how long a step takes:
 *  - it starts at DEFAULT_MINUTES (5) and the cook can move it by 1 minute,
 *    1 .. 90 minutes,
 *  - when the current step mentions a time ("simmer for 10 minutes"), a one-click
 *    suggestion sets exactly that number,
 *  - Start / Pause / Reset, a readable mm:ss readout, and a countdown that stops
 *    at 00:00 and never goes negative or keeps running.
 *
 * Props
 *  - stepNumber:     number      current step, used in the caption (optional)
 *  - totalSteps:     number      total steps, used in the caption (optional)
 *  - stepText:       string      current step text, used for the duration suggestion
 *  - defaultMinutes: number      initial duration in minutes (default 5)
 *  - onTimeUp:       () => void  optional callback, fired once when it hits zero
 */
const MIN_MINUTES = 1
const MAX_MINUTES = 90
const DEFAULT_MINUTES = 5
const TICK_MS = 250
const RING_RADIUS = 54
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function clampMinutes(value) {
  if (!Number.isFinite(value)) return DEFAULT_MINUTES
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Math.round(value)))
}

/**
 * Reads a duration out of a step text: "cook for 10 minutes", "1-2 hours",
 * "rest 30 mins". Returns minutes (1 .. 90) or null when the step says nothing.
 */
export function suggestMinutesFromText(text) {
  if (!text) return null

  const match = /(\d{1,3})(?:\s*(?:-|–|to)\s*(\d{1,3}))?\s*(hours?|hrs?|minutes?|mins?)/i.exec(
    text
  )
  if (!match) return null

  const amount = Number(match[2] || match[1])
  if (!Number.isFinite(amount) || amount <= 0) return null

  const unit = match[3].toLowerCase()
  const minutes = unit.startsWith('h') ? amount * 60 : amount

  return minutes >= MIN_MINUTES ? clampMinutes(minutes) : null
}

function getAudioContext(ref) {
  if (typeof window === 'undefined') return null

  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null

  if (!ref.current) ref.current = new AudioContextClass()
  return ref.current
}

// Three short soft notes when the timer hits zero. The chime is a bonus: if the
// browser blocks audio the countdown still works, so failures stay silent.
function playChime(ref) {
  try {
    const context = getAudioContext(ref)
    if (!context) return

    if (context.state === 'suspended') context.resume()

    const now = context.currentTime
    const notes = [0, 0.26, 0.52]

    notes.forEach((offset, position) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.value = position === notes.length - 1 ? 1046.5 : 880

      gain.gain.setValueAtTime(0.0001, now + offset)
      gain.gain.exponentialRampToValueAtTime(0.2, now + offset + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.24)

      oscillator.connect(gain)
      gain.connect(context.destination)

      oscillator.start(now + offset)
      oscillator.stop(now + offset + 0.28)
    })
  } catch (error) {
    // A silent chime is not worth an error for the cook.
  }
}

export default function Timer({
  stepNumber,
  totalSteps,
  stepText = '',
  defaultMinutes = DEFAULT_MINUTES,
  onTimeUp,
}) {
  const initialMinutes = clampMinutes(defaultMinutes)

  const [durationMinutes, setDurationMinutes] = useState(initialMinutes)
  const [remainingSeconds, setRemainingSeconds] = useState(initialMinutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [isFinished, setIsFinished] = useState(false)

  const endAtRef = useRef(0)
  const intervalRef = useRef(null)
  const audioRef = useRef(null)
  const hasFiredRef = useRef(false)

  const suggestedMinutes = useMemo(
    () => suggestMinutesFromText(stepText),
    [stepText]
  )

  const stopTicking = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // The countdown is computed from a target timestamp instead of counting ticks,
  // so it stays correct when the browser throttles a background tab.
  const startTicking = useCallback(() => {
    stopTicking()

    intervalRef.current = window.setInterval(() => {
      const secondsLeft = Math.max(
        0,
        Math.ceil((endAtRef.current - Date.now()) / 1000)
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

  useEffect(
    () => () => {
      stopTicking()

      if (audioRef.current) {
        try {
          audioRef.current.close()
        } catch (error) {
          // Already closed.
        }
        audioRef.current = null
      }
    },
    [stopTicking]
  )

  useEffect(() => {
    if (!isFinished || hasFiredRef.current) return

    hasFiredRef.current = true
    if (typeof onTimeUp === 'function') onTimeUp()
  }, [isFinished, onTimeUp])

  const handleStart = () => {
    if (isRunning) return

    const secondsToRun =
      isFinished || remainingSeconds <= 0
        ? durationMinutes * 60
        : remainingSeconds

    // Unlock audio on the click itself, so the chime is allowed later.
    getAudioContext(audioRef)

    endAtRef.current = Date.now() + secondsToRun * 1000
    setRemainingSeconds(secondsToRun)
    setIsFinished(false)
    setIsRunning(true)
    hasFiredRef.current = false
    startTicking()
  }

  const handlePause = () => {
    if (!isRunning) return

    stopTicking()
    setRemainingSeconds(
      Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000))
    )
    setIsRunning(false)
  }

  const handleReset = () => {
    stopTicking()
    setRemainingSeconds(durationMinutes * 60)
    setIsRunning(false)
    setIsFinished(false)
    hasFiredRef.current = false
  }

  const changeDuration = (delta) => {
    const nextMinutes = clampMinutes(durationMinutes + delta)
    if (nextMinutes === durationMinutes) return

    const deltaSeconds = (nextMinutes - durationMinutes) * 60

    setDurationMinutes(nextMinutes)
    setRemainingSeconds((secondsLeft) =>
      Math.max(0, Math.min(nextMinutes * 60, secondsLeft + deltaSeconds))
    )

    if (isRunning) endAtRef.current += deltaSeconds * 1000
  }

  const handleUseSuggestion = () => {
    if (!suggestedMinutes) return

    const nextSeconds = suggestedMinutes * 60

    setDurationMinutes(suggestedMinutes)
    setRemainingSeconds(nextSeconds)
    setIsFinished(false)
    hasFiredRef.current = false

    if (isRunning) endAtRef.current = Date.now() + nextSeconds * 1000
  }

  const totalSeconds = durationMinutes * 60
  const fractionLeft =
    totalSeconds === 0 ? 0 : Math.min(1, remainingSeconds / totalSeconds)
  const ringOffset = RING_CIRCUMFERENCE * (1 - fractionLeft)

  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const seconds = String(remainingSeconds % 60).padStart(2, '0')
  const timeLabel = `${minutes}:${seconds}`

  const hasStepCaption =
    Number.isFinite(stepNumber) && Number.isFinite(totalSteps) && totalSteps > 0
  const caption = hasStepCaption
    ? `For step ${stepNumber} of ${totalSteps}`
    : 'Set your own pace'

  const isUntouched =
    !isRunning && !isFinished && remainingSeconds === durationMinutes * 60

  let stateLabel = 'Ready'
  if (isFinished) stateLabel = "Time's up"
  else if (isRunning) stateLabel = 'Cooking'
  else if (!isUntouched) stateLabel = 'Paused'

  let statusMessage = `Set for ${durationMinutes} ${
    durationMinutes === 1 ? 'minute' : 'minutes'
  }.`
  if (isFinished) statusMessage = "Time's up. Take the pot off the heat."
  else if (isRunning) statusMessage = `Running, ${timeLabel} left.`
  else if (!isUntouched) statusMessage = `Paused at ${timeLabel}.`

  return (
    <section
      className={`timer${isFinished ? ' is-finished' : ''}`}
      aria-label="Cooking timer"
    >
      <div className="timer-heading">
        <span className="timer-heading-icon">
          <TimerIcon size={18} aria-hidden="true" />
        </span>

        <div>
          <h3>Cooking timer</h3>
          <p>{caption}</p>
        </div>
      </div>

      <div className="timer-clock">
        <svg className="timer-ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle className="timer-ring-track" cx="60" cy="60" r={RING_RADIUS} />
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
            aria-label={`${timeLabel} remaining`}
          >
            {timeLabel}
          </span>
          <span className="timer-state">{stateLabel}</span>
        </div>
      </div>

      <p className="timer-status" aria-live="polite">
        {statusMessage}
      </p>

      <div className="timer-duration">
        <button
          type="button"
          className="timer-step-btn"
          onClick={() => changeDuration(-1)}
          disabled={durationMinutes <= MIN_MINUTES}
          aria-label="One minute less"
        >
          <Minus size={15} aria-hidden="true" />
        </button>

        <span className="timer-duration-value">{durationMinutes} min</span>

        <button
          type="button"
          className="timer-step-btn"
          onClick={() => changeDuration(1)}
          disabled={durationMinutes >= MAX_MINUTES}
          aria-label="One minute more"
        >
          <Plus size={15} aria-hidden="true" />
        </button>
      </div>

      {suggestedMinutes && suggestedMinutes !== durationMinutes && (
        <button
          type="button"
          className="timer-suggestion"
          onClick={handleUseSuggestion}
        >
          This step says {suggestedMinutes} min, use it
        </button>
      )}

      <div className="timer-actions">
        <button
          type="button"
          className="timer-btn timer-btn-primary"
          onClick={handleStart}
          disabled={isRunning}
        >
          <Play size={17} aria-hidden="true" />
          Start
        </button>

        <button
          type="button"
          className="timer-btn timer-btn-soft"
          onClick={handlePause}
          disabled={!isRunning}
        >
          <Pause size={17} aria-hidden="true" />
          Pause
        </button>

        <button type="button" className="timer-btn" onClick={handleReset}>
          <RotateCcw size={17} aria-hidden="true" />
          Reset
        </button>
      </div>
    </section>
  )
}