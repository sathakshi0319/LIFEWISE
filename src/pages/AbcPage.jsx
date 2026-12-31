import { useEffect, useState } from 'react'
import CompletionPanel from '../components/CompletionPanel.jsx'
import Feedback from '../components/Feedback.jsx'
import LessonProgress from '../components/LessonProgress.jsx'
import OptionButton from '../components/OptionButton.jsx'
import { alphabetLessons } from '../data/alphabet.js'
import { useProgress } from '../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../utils/speech.js'

const SECTION = 'ABC Learning'
const INITIAL_FEEDBACK = {
  text: 'Choose the correct answer!',
  tone: 'neutral',
}

export default function AbcPage() {
  const { markComplete } = useProgress()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [wrongChoices, setWrongChoices] = useState([])
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const speechSupported = isSpeechSupported()

  const lesson = alphabetLessons[index]
  const answered = selected !== null

  useEffect(() => stopSpeaking, [])

  const resetQuestion = () => {
    setSelected(null)
    setWrongChoices([])
    setFeedback(INITIAL_FEEDBACK)
  }

  const handleListen = () => {
    if (!speak(`${lesson.letter} for ${lesson.word}`)) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
    }
  }

  const handleAnswer = (choice) => {
    if (answered) return

    if (choice === lesson.word) {
      setSelected(choice)
      setFeedback({
        text: `Correct! ${lesson.letter} for ${lesson.word}! ⭐`,
        tone: 'success',
      })
    } else {
      setWrongChoices((prev) =>
        prev.includes(choice) ? prev : [...prev, choice],
      )
      setFeedback({ text: 'Try again! You can do it. 😊', tone: 'hint' })
    }
  }

  const handleNext = () => {
    stopSpeaking()
    if (index < alphabetLessons.length - 1) {
      setIndex(index + 1)
      resetQuestion()
    } else {
      markComplete(SECTION)
      setFinished(true)
    }
  }

  const handleRestart = () => {
    stopSpeaking()
    setIndex(0)
    setFinished(false)
    resetQuestion()
  }

  if (finished) {
    return (
      <div className="page">
        <CompletionPanel
          title="Great Learning! 🎉"
          message="You completed all 26 letters! Excellent work — keep practising."
          onRestart={handleRestart}
          restartLabel="Practise Again"
        />
      </div>
    )
  }

  const optionState = (choice) => {
    if (answered) {
      return choice === lesson.word ? 'correct' : 'dimmed'
    }
    return wrongChoices.includes(choice) ? 'wrong' : 'default'
  }

  return (
    <div className="page abc-page">
      <div className="page__intro">
        <h2>ABC Learning</h2>
        <p>Explore alphabets and words.</p>
      </div>

      <section className="lesson-card" aria-label="ABC learning activity">
        <div className="abc-letter" id="letter">
          {lesson.letter}
        </div>
        <div className="abc-picture" aria-hidden="true">
          {lesson.emoji}
        </div>
        <h3 className="abc-word">{lesson.letter} for {lesson.word}</h3>

        {speechSupported && (
          <div className="lesson-actions">
            <button type="button" className="btn" onClick={handleListen}>
              🔊 Listen and Learn
            </button>
          </div>
        )}

        <hr className="divider" />

        <h3 className="question">Which word begins with {lesson.letter}?</h3>

        <div className="options">
          {lesson.choices.map((choice) => (
            <OptionButton
              key={choice}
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
          <button
            type="button"
            className="btn"
            onClick={handleNext}
            disabled={!answered}
          >
            {index === alphabetLessons.length - 1 ? 'Finish ⭐' : 'Next Letter ➡️'}
          </button>
        </div>

        <LessonProgress
          label={`Letter ${index + 1} of ${alphabetLessons.length}`}
          current={index + 1}
          total={alphabetLessons.length}
        />
      </section>
    </div>
  )
}
