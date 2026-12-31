import { useEffect, useRef, useState } from 'react'
import Feedback from '../../components/Feedback.jsx'
import {
  BREATHING_CYCLES,
  breathingPattern,
  feelings,
} from '../../data/feelings.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

const CYCLE_SECONDS = breathingPattern.reduce(
  (sum, step) => sum + step.seconds,
  0,
)
const TOTAL_TICKS = CYCLE_SECONDS * BREATHING_CYCLES

function phaseInfoAt(tick) {
  const position = tick % CYCLE_SECONDS
  let elapsed = 0
  for (const step of breathingPattern) {
    if (position < elapsed + step.seconds) {
      return {
        phase: step.phase,
        label: step.label,
        secondsLeft: elapsed + step.seconds - position,
      }
    }
    elapsed += step.seconds
  }
  const last = breathingPattern[breathingPattern.length - 1]
  return { phase: last.phase, label: last.label, secondsLeft: 1 }
}

export default function CalmCornerPage() {
  const [activeFeeling, setActiveFeeling] = useState(null)
  const [breathing, setBreathing] = useState(false)
  const [tick, setTick] = useState(0)
  const [breathDone, setBreathDone] = useState(false)
  const lastCueRef = useRef(null)
  const speechSupported = isSpeechSupported()

  useEffect(() => stopSpeaking, [])

  useEffect(() => {
    if (!breathing) return undefined
    if (tick >= TOTAL_TICKS) {
      setBreathing(false)
      setBreathDone(true)
      if (speechSupported) {
        speak('Well done! Notice how calm your body feels.')
      }
      return undefined
    }
    const timeoutId = setTimeout(() => {
      setTick((prev) => prev + 1)
    }, 1000)
    return () => clearTimeout(timeoutId)
  }, [breathing, tick, speechSupported])

  useEffect(() => {
    if (!breathing || tick >= TOTAL_TICKS || !speechSupported) return
    const cycle = Math.floor(tick / CYCLE_SECONDS)
    const info = phaseInfoAt(tick)
    const cueKey = `${cycle}-${info.phase}`
    if (lastCueRef.current !== cueKey) {
      lastCueRef.current = cueKey
      speak(info.label)
    }
  }, [breathing, tick, speechSupported])

  const handleFeeling = (feeling) => {
    stopSpeaking()
    setActiveFeeling(feeling)
    if (speechSupported) speak(feeling.message)
  }

  const handleStartBreathing = () => {
    stopSpeaking()
    lastCueRef.current = null
    setBreathDone(false)
    setTick(0)
    setBreathing(true)
  }

  const handleStopBreathing = () => {
    stopSpeaking()
    lastCueRef.current = null
    setBreathing(false)
    setTick(0)
  }

  const info = phaseInfoAt(tick)
  const cycleNumber = Math.min(
    BREATHING_CYCLES,
    Math.floor(tick / CYCLE_SECONDS) + 1,
  )
  const circlePhase = breathing ? info.phase : 'idle'

  return (
    <>
      <section className="lesson-card calm-feelings" aria-label="How I feel">
        <h3>How do you feel right now?</h3>
        <p className="calm-hint">Tap a feeling to hear a kind message.</p>

        <div className="feelings-grid">
          {feelings.map((feeling) => (
            <button
              key={feeling.id}
              type="button"
              className={`feeling-btn${
                activeFeeling && activeFeeling.id === feeling.id
                  ? ' is-active'
                  : ''
              }`}
              aria-pressed={
                activeFeeling ? activeFeeling.id === feeling.id : false
              }
              onClick={() => handleFeeling(feeling)}
            >
              <span className="feeling-btn__emoji" aria-hidden="true">
                {feeling.emoji}
              </span>
              <span>{feeling.label}</span>
            </button>
          ))}
        </div>

        {activeFeeling && (
          <Feedback tone="success">
            {activeFeeling.emoji} {activeFeeling.message}
          </Feedback>
        )}
      </section>

      <section className="lesson-card calm-breathing" aria-label="Calm breathing">
        <h3>Breathe with me</h3>
        <p className="calm-hint">
          Breathe in for 4, hold for 2, breathe out for 4. Three slow breaths.
        </p>

        <div className="breath-stage">
          <div
            className={`breath-circle breath-circle--${circlePhase}`}
            aria-hidden="true"
          />
          <div className="breath-text" aria-live="polite">
            {breathing ? (
              <>
                <p className="breath-phase">{info.label}</p>
                <p className="breath-count">{info.secondsLeft}</p>
                <p className="breath-cycle">
                  Breath {cycleNumber} of {BREATHING_CYCLES}
                </p>
              </>
            ) : breathDone ? (
              <p className="breath-phase">Great job! 🌿</p>
            ) : (
              <p className="breath-phase">Ready when you are</p>
            )}
          </div>
        </div>

        <div className="lesson-actions">
          {!breathing ? (
            <button type="button" className="btn" onClick={handleStartBreathing}>
              🌬️ Start Breathing
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleStopBreathing}
            >
              ⏹ Stop
            </button>
          )}
        </div>

        {breathDone && (
          <Feedback tone="success">
            Well done! Notice how calm your body feels. 🌿
          </Feedback>
        )}
      </section>
    </>
  )
}
