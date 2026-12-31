import { useEffect, useState } from 'react'
import CompletionPanel from '../components/CompletionPanel.jsx'
import Feedback from '../components/Feedback.jsx'
import LessonProgress from '../components/LessonProgress.jsx'
import OptionButton from '../components/OptionButton.jsx'
import { numberLessons } from '../data/numbers.js'
import { useProgress } from '../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../utils/speech.js'

const SECTION = 'Numbers'
const INITIAL_FEEDBACK = { text: '', tone: 'neutral' }

function shuffled(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy
}

function buildChoices(correct) {
  const pool = shuffled(
    [correct - 2, correct - 1, correct + 1, correct + 2].filter(
      (value) => value >= 1 && value <= 10,
    ),
  )
  return shuffled([correct, ...pool.slice(0, 2)])
}

export default function NumbersPage() {
  const { markComplete } = useProgress()
  const [index, setIndex] = useState(0)
  const [choices, setChoices] = useState(() =>
    buildChoices(numberLessons[0].number),
  )
  const [selected, setSelected] = useState(null)
  const [wrongChoices, setWrongChoices] = useState([])
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const speechSupported = isSpeechSupported()

  const lesson = numberLessons[index]
  const answered = selected !== null

  useEffect(() => stopSpeaking, [])

  const handleListen = () => {
    if (!speak(lesson.word, { rate: 0.8 })) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
    }
  }

  const handleAnswer = (choice) => {
    if (answered) return

    if (choice === lesson.number) {
      setSelected(choice)
      setFeedback({
        text: '🌟 Excellent! You counted correctly!',
        tone: 'success',
      })
      speak('Excellent! Correct answer!', { rate: 0.8 })
    } else {
      setWrongChoices((prev) =>
        prev.includes(choice) ? prev : [...prev, choice],
      )
      setFeedback({ text: "Good try! Let's count again.", tone: 'hint' })
      speak("Good try. Let's count again.", { rate: 0.8 })
    }
  }

  const handleNext = () => {
    if (!answered) {
      setFeedback({
        text: 'Complete this question first. You can do it!',
        tone: 'hint',
      })
      speak("Let's complete this question first.", { rate: 0.8 })
      return
    }

    stopSpeaking()

    if (index < numberLessons.length - 1) {
      const nextIndex = index + 1
      setIndex(nextIndex)
      setSelected(null)
      setWrongChoices([])
      setFeedback(INITIAL_FEEDBACK)
      setChoices(buildChoices(numberLessons[nextIndex].number))
    } else {
      markComplete(SECTION)
      setFinished(true)
    }
  }

  const handleRestart = () => {
    stopSpeaking()
    setIndex(0)
    setSelected(null)
    setWrongChoices([])
    setFeedback(INITIAL_FEEDBACK)
    setChoices(buildChoices(numberLessons[0].number))
    setFinished(false)
  }

  if (finished) {
    return (
      <div className="page">
        <CompletionPanel
          title="Amazing! 🎉"
          message="You completed numbers 1 to 10! Congratulations — you counted them all."
          onRestart={handleRestart}
          restartLabel="Practise Again"
        />
      </div>
    )
  }

  const optionState = (choice) => {
    if (answered) {
      return choice === lesson.number ? 'correct' : 'dimmed'
    }
    return wrongChoices.includes(choice) ? 'wrong' : 'default'
  }

  return (
    <div className="page numbers-page">
      <div className="page__intro">
        <h2>🔢 Let&apos;s Learn Numbers!</h2>
        <p>Count the objects and learn numbers.</p>
      </div>

      <section className="lesson-card" aria-label="Number learning activity">
        <h3 className="number-word">Learn and Count</h3>

        <div className="big-number">{lesson.number}</div>

        <div className="counting-objects" aria-label={`${lesson.number} objects`}>
          {Array.from({ length: lesson.number }, (_, i) => (
            <span key={i} aria-hidden="true">
              {lesson.emoji}
            </span>
          ))}
        </div>

        <h3 className="number-word">{lesson.word}</h3>

        {speechSupported && (
          <div className="lesson-actions">
            <button type="button" className="btn" onClick={handleListen}>
              🔊 Listen to Number
            </button>
          </div>
        )}

        <hr className="divider" />

        <h3 className="question">How many objects do you see?</h3>

        <div className="options">
          {choices.map((choice) => (
            <OptionButton
              key={choice}
              className="option-btn--number"
              state={optionState(choice)}
              disabled={answered}
              onClick={() => handleAnswer(choice)}
            >
              {choice}
            </OptionButton>
          ))}
        </div>

        <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

        <div className="lesson-actions">
          <button type="button" className="btn" onClick={handleNext}>
            Next Number ➡️
          </button>
        </div>

        <LessonProgress
          label={`Number ${index + 1} of ${numberLessons.length}`}
          current={index + 1}
          total={numberLessons.length}
        />
      </section>
    </div>
  )
}
