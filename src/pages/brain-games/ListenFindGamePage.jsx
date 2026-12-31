import { useEffect, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import GameShell from '../../components/GameShell.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import OptionButton from '../../components/OptionButton.jsx'
import { listenFindItems } from '../../data/games.js'
import { useProgress } from '../../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'
import { shuffled } from '../../utils/shuffle.js'

const INITIAL_FEEDBACK = {
  text: 'Listen to the word and pick the right picture.',
  tone: 'neutral',
}

function buildQuestions() {
  return listenFindItems.map((target) => {
    const distractors = shuffled(
      listenFindItems.filter((item) => item.name !== target.name),
    ).slice(0, 2)
    return {
      target,
      choices: shuffled([target, ...distractors]),
    }
  })
}

export default function ListenFindGamePage() {
  const { completeGame } = useProgress()
  const [questions, setQuestions] = useState(buildQuestions)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [wrongNames, setWrongNames] = useState([])
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const speechSupported = isSpeechSupported()

  const question = questions[index]
  const answered = selected !== null

  useEffect(() => {
    if (finished || !speechSupported) return undefined
    speak(question.target.name, { rate: 0.85 })
    return () => stopSpeaking()
  }, [index, questions, finished, question, speechSupported])

  useEffect(() => stopSpeaking, [])

  const handleReplay = () => {
    if (!speak(question.target.name, { rate: 0.85 })) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
    }
  }

  const handleAnswer = (choice) => {
    if (answered) return

    if (choice.name === question.target.name) {
      setSelected(choice.name)
      setFeedback({
        text: `Correct! You found ${choice.name} ${choice.emoji} ⭐`,
        tone: 'success',
      })
      if (speechSupported) speak(`Yes! ${choice.name}`)
    } else {
      setWrongNames((prev) =>
        prev.includes(choice.name) ? prev : [...prev, choice.name],
      )
      setFeedback({ text: 'Good try! Listen again and look carefully.', tone: 'hint' })
    }
  }

  const handleNext = () => {
    stopSpeaking()
    if (index < questions.length - 1) {
      setIndex(index + 1)
      setSelected(null)
      setWrongNames([])
      setFeedback(INITIAL_FEEDBACK)
    } else {
      completeGame('listen-find')
      setFinished(true)
    }
  }

  const handleRestart = () => {
    stopSpeaking()
    setQuestions(buildQuestions())
    setIndex(0)
    setSelected(null)
    setWrongNames([])
    setFeedback(INITIAL_FEEDBACK)
    setFinished(false)
  }

  const shell = (children) => (
    <GameShell
      title="Listen and Find"
      emoji="👂"
      subtitle="Listen carefully and pick the matching picture."
    >
      {children}
    </GameShell>
  )

  if (finished) {
    return shell(
      <CompletionPanel
        title="You heard them all! 🎉"
        message="Great listening! You found every picture. Play again any time."
        onRestart={handleRestart}
        restartLabel="Play Again"
      />,
    )
  }

  const optionState = (choice) => {
    if (answered) {
      return choice.name === question.target.name ? 'correct' : 'dimmed'
    }
    return wrongNames.includes(choice.name) ? 'wrong' : 'default'
  }

  return shell(
    <section className="lesson-card" aria-label="Listen and find game">
      <LessonProgress
        label={`Question ${index + 1} of ${questions.length}`}
        current={index + 1}
        total={questions.length}
      />

      <h3 className="question">
        {speechSupported ? 'Listen and find the picture!' : 'Find the picture!'}
      </h3>

      {!speechSupported && (
        <p className="listen-fallback">
          Find: <strong>{question.target.name}</strong>
        </p>
      )}

      {speechSupported && (
        <div className="lesson-actions">
          <button type="button" className="btn" onClick={handleReplay}>
            🔊 Listen / Replay
          </button>
        </div>
      )}

      <div className="options">
        {question.choices.map((choice) => (
          <OptionButton
            key={choice.name}
            className="option-btn--emoji"
            ariaLabel={choice.name}
            state={optionState(choice)}
            disabled={answered}
            onClick={() => handleAnswer(choice)}
          >
            <span aria-hidden="true">{choice.emoji}</span>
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
