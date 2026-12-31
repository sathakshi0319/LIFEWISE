import { useEffect, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import { greetings } from '../../data/greetings.js'
import { useProgress } from '../../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

const SECTION = 'Communication Skills'
const INITIAL_FEEDBACK = {
  text: "Let's learn our first greeting!",
  tone: 'neutral',
}

export default function CommunicationGreetingsPage() {
  const { markComplete } = useProgress()
  const [index, setIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const speechSupported = isSpeechSupported()

  const greeting = greetings[index]

  useEffect(() => stopSpeaking, [])

  const showGreeting = (nextIndex) => {
    stopSpeaking()
    setIndex(nextIndex)
    setFeedback({
      text: 'Take your time and learn this greeting.',
      tone: 'neutral',
    })
  }

  const handleStop = () => {
    stopSpeaking()
    setFeedback({
      text: 'Audio stopped. You can listen again whenever you are ready.',
      tone: 'neutral',
    })
  }

  const handleSpeakWord = () => {
    if (!speak(greeting.word)) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
      return
    }
    setFeedback({ text: 'Playing greeting...', tone: 'neutral' })
  }

  const handleSpeakReason = () => {
    if (!speak(greeting.reason)) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
      return
    }
    setFeedback({ text: 'Playing explanation...', tone: 'neutral' })
  }

  const handleNext = () => {
    stopSpeaking()
    if (index < greetings.length - 1) {
      showGreeting(index + 1)
    } else {
      markComplete(SECTION)
      setFinished(true)
    }
  }

  const handlePrevious = () => {
    if (index > 0) {
      showGreeting(index - 1)
    }
  }

  const handleRestart = () => {
    stopSpeaking()
    setIndex(0)
    setFinished(false)
    setFeedback(INITIAL_FEEDBACK)
  }

  if (finished) {
    return (
      <CompletionPanel
        title="Great Learning! 🌟"
        message="You have learned all five greetings. Well done! You can practise these greetings again."
        onRestart={handleRestart}
        restartLabel="Practise Again"
      />
    )
  }

  return (
    <section className="lesson-card" aria-label="Communication skills practice">
      <h3>Greeting Practice</h3>

      <LessonProgress
        label={`Greeting ${index + 1} of ${greetings.length}`}
        current={index + 1}
        total={greetings.length}
      />

      <div className="greeting-emoji" aria-hidden="true">
        {greeting.emoji}
      </div>

      <h2 className="greeting-word">{greeting.word}</h2>

      <div className="explanation">
        <h3>Why do we say this?</h3>
        <p>{greeting.reason}</p>
      </div>

      <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

      {speechSupported && (
        <div className="lesson-actions">
          <button type="button" className="btn" onClick={handleSpeakWord}>
            🔊 Hear Greeting
          </button>
          <button type="button" className="btn" onClick={handleSpeakReason}>
            📖 Hear Explanation
          </button>
          <button type="button" className="btn btn--danger" onClick={handleStop}>
            ⏹ Stop Audio
          </button>
        </div>
      )}

      <div className="lesson-actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={handlePrevious}
          disabled={index === 0}
        >
          Previous
        </button>
        <button type="button" className="btn" onClick={handleNext}>
          {index === greetings.length - 1 ? 'Finish' : 'Next'}
        </button>
      </div>
    </section>
  )
}
