import { useEffect, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import GameShell from '../../components/GameShell.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import { routines } from '../../data/routines.js'
import { useProgress } from '../../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'
import { shuffled } from '../../utils/shuffle.js'

const SEQUENCE_ROUNDS = [
  { key: 'hands', title: 'Handwashing', emoji: '🧼' },
  { key: 'teeth', title: 'Brushing Teeth', emoji: '🪥' },
  { key: 'morning', title: 'Morning Routine', emoji: '🌞' },
]

const INITIAL_FEEDBACK = {
  text: 'Tap the steps in the right order.',
  tone: 'neutral',
}

function getSteps(roundKey) {
  return routines[roundKey].map((step, index) => ({
    index,
    picture: step.picture,
    label: step.title.replace(/^Step \d+:\s*/, ''),
  }))
}

export default function SequencingGamePage() {
  const { completeGame } = useProgress()
  const [roundIndex, setRoundIndex] = useState(0)
  const [pool, setPool] = useState(() =>
    shuffled(getSteps(SEQUENCE_ROUNDS[0].key)),
  )
  const [placed, setPlaced] = useState([])
  const [roundDone, setRoundDone] = useState(false)
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const speechSupported = isSpeechSupported()

  useEffect(() => stopSpeaking, [])

  const round = SEQUENCE_ROUNDS[roundIndex]
  const originalSteps = getSteps(round.key)

  const startRound = (nextRoundIndex) => {
    stopSpeaking()
    setRoundIndex(nextRoundIndex)
    setPool(shuffled(getSteps(SEQUENCE_ROUNDS[nextRoundIndex].key)))
    setPlaced([])
    setRoundDone(false)
    setFeedback(INITIAL_FEEDBACK)
  }

  const handlePick = (step) => {
    if (roundDone || finished) return

    const expected = originalSteps[placed.length]
    if (step.index !== expected.index) {
      setFeedback({
        text: 'Not yet. Think about what happens first.',
        tone: 'hint',
      })
      if (speechSupported) speak('Not yet. Try another step.')
      return
    }

    const nextPlaced = [...placed, step]
    setPlaced(nextPlaced)
    setPool((prev) => prev.filter((entry) => entry.index !== step.index))

    if (nextPlaced.length === originalSteps.length) {
      if (roundIndex === SEQUENCE_ROUNDS.length - 1) {
        completeGame('sequencing')
        setFinished(true)
      } else {
        setRoundDone(true)
        setFeedback({
          text: `${round.title} is in the right order! Great job.`,
          tone: 'success',
        })
        if (speechSupported) {
          speak(`Great job! ${round.title} is in the right order.`)
        }
      }
    } else {
      setFeedback({ text: "That's the right step! What comes next?", tone: 'success' })
      if (speechSupported) speak("That's right. What comes next?")
    }
  }

  const handleRestart = () => {
    stopSpeaking()
    setFinished(false)
    startRound(0)
  }

  if (finished) {
    return (
      <GameShell
        title="Step Sequencing"
        emoji="📋"
        subtitle="Put everyday steps in the right order."
      >
        <CompletionPanel
          title="You put every routine in order! 🎉"
          message="Great job! You remembered the steps for all three routines."
          onRestart={handleRestart}
          restartLabel="Play Again"
        />
      </GameShell>
    )
  }

  if (roundDone) {
    return (
      <GameShell
        title="Step Sequencing"
        emoji="📋"
        subtitle="Put everyday steps in the right order."
      >
        <section className="lesson-card completion">
          <div className="completion__emoji" aria-hidden="true">
            🌟
          </div>
          <h2 className="completion__title">{round.title} is in the right order!</h2>
          <p className="completion__message">Well done! Ready for the next routine?</p>
          <div className="lesson-actions">
            <button
              type="button"
              className="btn"
              onClick={() => startRound(roundIndex + 1)}
            >
              Next Routine ➡️
            </button>
          </div>
          <Feedback tone="success">
            {feedback.text}
          </Feedback>
        </section>
      </GameShell>
    )
  }

  return (
    <GameShell
      title="Step Sequencing"
      emoji="📋"
      subtitle="Put everyday steps in the right order."
    >
      <section className="lesson-card" aria-label="Step sequencing game">
        <p className="game-status">
          Routine {roundIndex + 1} of {SEQUENCE_ROUNDS.length} · {round.emoji} {round.title}
        </p>

        <h3 className="question">Tap the steps in the right order.</h3>

        <div className="sequence-timeline" aria-label="Steps in order">
          {originalSteps.map((step, index) => {
            const placedStep = placed[index]
            return (
              <div
                key={step.index}
                className={`sequence-slot${placedStep ? ' is-filled' : ''}`}
              >
                <span className="sequence-slot__num" aria-hidden="true">
                  {index + 1}
                </span>
                {placedStep ? (
                  <>
                    <span className="sequence-slot__emoji" aria-hidden="true">
                      {placedStep.picture}
                    </span>
                    <span>{placedStep.label}</span>
                  </>
                ) : (
                  <span>Next step</span>
                )}
              </div>
            )
          })}
        </div>

        <div className="sequence-pool">
          {pool.map((step) => (
            <button
              key={step.index}
              type="button"
              className="sequence-card"
              onClick={() => handlePick(step)}
            >
              <span className="sequence-card__emoji" aria-hidden="true">
                {step.picture}
              </span>
              <span>{step.label}</span>
            </button>
          ))}
        </div>

        <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

        <LessonProgress
          label={`Step ${placed.length} of ${originalSteps.length} placed`}
          current={placed.length}
          total={originalSteps.length}
        />
      </section>
    </GameShell>
  )
}
