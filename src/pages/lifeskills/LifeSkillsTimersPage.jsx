import { useEffect, useState } from 'react'
import Feedback from '../../components/Feedback.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import { timers } from '../../data/timers.js'
import { useCountdown } from '../../hooks/useCountdown.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

function formatTime(totalSeconds) {
  const safe = Math.max(0, totalSeconds)
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function getPromptIndex(prompts, elapsed) {
  let current = 0
  prompts.forEach((prompt, index) => {
    if (elapsed >= prompt.at) current = index
  })
  return current
}

function TimerRunner({ timer }) {
  const { remaining, running, finished, start, pause, reset } = useCountdown(
    timer.seconds,
  )
  const speechSupported = isSpeechSupported()
  const elapsed = timer.seconds - remaining
  const promptIndex = getPromptIndex(timer.prompts, elapsed)
  const prompt = timer.prompts[promptIndex]

  useEffect(() => {
    if (!running || !speechSupported) return undefined
    speak(prompt.text)
    return () => stopSpeaking()
  }, [running, promptIndex, prompt, speechSupported])

  useEffect(() => {
    if (!finished || !speechSupported) return undefined
    speak(timer.finishMessage)
    return () => stopSpeaking()
  }, [finished, timer, speechSupported])

  useEffect(() => stopSpeaking, [])

  const handleStart = () => {
    start()
  }

  const handlePause = () => {
    stopSpeaking()
    pause()
  }

  const handleReset = () => {
    stopSpeaking()
    reset()
  }

  const percent = (elapsed / timer.seconds) * 100

  return (
    <section className="lesson-card timer-card" aria-label={`${timer.title} timer`}>
      <div className="timer-header">
        <span className="timer-header__emoji" aria-hidden="true">
          {timer.emoji}
        </span>
        <h3>{timer.title} Timer</h3>
      </div>

      <p className="timer-clock" aria-live="off">
        {formatTime(remaining)}
      </p>

      <ProgressBar value={percent} label={`${timer.title} timer progress`} />

      <p className="timer-prompt" aria-live="polite">
        {finished ? timer.finishMessage : prompt.text}
      </p>

      <Feedback tone={finished ? 'success' : 'neutral'}>
        {finished
          ? `Well done! ${timer.finishMessage}`
          : running
            ? 'Follow the steps as the timer counts down.'
            : 'Press Start when you are ready.'}
      </Feedback>

      <div className="lesson-actions">
        {!running && !finished && (
          <button type="button" className="btn" onClick={handleStart}>
            ▶️ Start
          </button>
        )}
        {running && (
          <button type="button" className="btn btn--secondary" onClick={handlePause}>
            ⏸️ Pause
          </button>
        )}
        <button type="button" className="btn btn--secondary" onClick={handleReset}>
          🔄 Reset
        </button>
      </div>
    </section>
  )
}

export default function LifeSkillsTimersPage() {
  const [selectedId, setSelectedId] = useState(timers[0].id)
  const selected = timers.find((timer) => timer.id === selectedId) ?? timers[0]

  useEffect(() => stopSpeaking, [])

  return (
    <>
      <div className="chip-row" role="group" aria-label="Choose a timer">
        {timers.map((timer) => (
          <button
            key={timer.id}
            type="button"
            className="chip"
            aria-pressed={timer.id === selectedId}
            onClick={() => setSelectedId(timer.id)}
          >
            <span aria-hidden="true">{timer.emoji}</span> {timer.title}
          </button>
        ))}
      </div>

      <TimerRunner key={selected.id} timer={selected} />
    </>
  )
}
