import { useEffect, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import GameShell from '../../components/GameShell.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import OptionButton from '../../components/OptionButton.jsx'
import { questions } from '../../data/brainGames.js'
import { useProgress } from '../../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

const INITIAL_FEEDBACK = {
  text: 'Choose the picture that completes the pattern.',
  tone: 'neutral',
}

export default function PatternGamePage() {
  const { completeGame } = useProgress()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [wrongChoices, setWrongChoices] = useState([])
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const speechSupported = isSpeechSupported()

  const item = questions[index]
  const answered = selected !== null

  useEffect(() => stopSpeaking, [])

  const resetQuestion = () => {
    setSelected(null)
    setWrongChoices([])
    setFeedback(INITIAL_FEEDBACK)
  }

  const handleListen = () => {
    if (!speak(`Look at the pattern. ${item.spokenPattern}`)) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
    }
  }

  const handleAnswer = (choice) => {
    if (answered) return

    if (choice === item.answer) {
      setSelected(choice)
      setFeedback({
        text: `Correct! ${item.explanation} ⭐`,
        tone: 'success',
      })
    } else {
      setWrongChoices((prev) =>
        prev.includes(choice) ? prev : [...prev, choice],
      )
      setFeedback({
        text: 'Good try! Look at the pattern again. 😊',
        tone: 'hint',
      })
    }
  }

  const handleNext = () => {
    stopSpeaking()
    if (index < questions.length - 1) {
      setIndex(index + 1)
      resetQuestion()
    } else {
      completeGame('patterns')
      setFinished(true)
    }
  }

  const handleRestart = () => {
    stopSpeaking()
    setIndex(0)
    setFinished(false)
    resetQuestion()
  }

  const shell = (children) => (
    <GameShell
      title="Pattern Recognition"
      emoji="🧩"
      subtitle="Look carefully, think, and find what comes next!"
    >
      {children}
    </GameShell>
  )

  if (finished) {
    return shell(
      <CompletionPanel
        title="You completed the pattern game! 🎉"
        message="Excellent work! Keep learning — you can play this game again any time."
        onRestart={handleRestart}
        restartLabel="Play Again"
      />,
    )
  }

  const optionState = (choice) => {
    if (answered) {
      return choice === item.answer ? 'correct' : 'dimmed'
    }
    return wrongChoices.includes(choice) ? 'wrong' : 'default'
  }

  return shell(
    <section className="lesson-card" aria-label="Pattern recognition game">
      <LessonProgress
        label={`Question ${index + 1} of ${questions.length}`}
        current={index + 1}
        total={questions.length}
      />

      <div className="game-pattern" aria-label="Pattern">
        {item.pattern}
      </div>

      <h3 className="question">What comes next?</h3>

      {speechSupported && (
        <div className="lesson-actions">
          <button type="button" className="btn" onClick={handleListen}>
            🔊 Hear Question
          </button>
        </div>
      )}

      <div className="options">
        {item.choices.map((choice) => (
          <OptionButton
            key={choice}
            className="option-btn--emoji"
            ariaLabel={choice}
            state={optionState(choice)}
            disabled={answered}
            onClick={() => handleAnswer(choice)}
          >
            <span aria-hidden="true">{choice}</span>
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
          {index === questions.length - 1 ? 'Finish ⭐' : 'Next Question ➡️'}
        </button>
      </div>
    </section>,
  )
}
