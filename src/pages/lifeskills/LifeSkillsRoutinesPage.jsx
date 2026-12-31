import { useEffect, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import { routines } from '../../data/routines.js'
import { useProgress } from '../../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

const SECTION = 'Daily Life Skills'
const ROUTINE_META = [
  { key: 'hands', label: 'Handwashing', emoji: '🧼' },
  { key: 'teeth', label: 'Brushing Teeth', emoji: '🪥' },
  { key: 'morning', label: 'Morning Routine', emoji: '🌞' },
]

export default function LifeSkillsRoutinesPage() {
  const { markComplete } = useProgress()
  const [routineKey, setRoutineKey] = useState(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [doneRoutines, setDoneRoutines] = useState([])
  const [routineDone, setRoutineDone] = useState(false)
  const [feedback, setFeedback] = useState({ text: '', tone: 'neutral' })
  const speechSupported = isSpeechSupported()

  const routine = routineKey ? routines[routineKey] : null
  const step = routine ? routine[stepIndex] : null
  const allDone = ROUTINE_META.every((item) => doneRoutines.includes(item.key))

  useEffect(() => stopSpeaking, [])

  const startRoutine = (key) => {
    stopSpeaking()
    setRoutineKey(key)
    setStepIndex(0)
    setRoutineDone(false)
    setFeedback({ text: "Great! Let's begin together.", tone: 'success' })
  }

  const handleRead = () => {
    if (!step) return
    if (!speak(`${step.title}. ${step.description}`)) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
    }
  }

  const handleNext = () => {
    if (!routine) return

    stopSpeaking()

    if (stepIndex < routine.length - 1) {
      setStepIndex(stepIndex + 1)
      setFeedback({ text: 'Well done! Here is the next step.', tone: 'success' })
    } else {
      const nextDone = doneRoutines.includes(routineKey)
        ? doneRoutines
        : [...doneRoutines, routineKey]
      setDoneRoutines(nextDone)
      setRoutineDone(true)
      setFeedback({
        text: 'Great learning! You can choose another routine.',
        tone: 'success',
      })
      if (nextDone.length === ROUTINE_META.length) {
        markComplete(SECTION)
      }
    }
  }

  const handlePrevious = () => {
    if (!routine || stepIndex === 0) return
    stopSpeaking()
    setStepIndex(stepIndex - 1)
    setFeedback({ text: 'You can take your time.', tone: 'neutral' })
  }

  return (
    <>
      <div className="chip-row" role="group" aria-label="Choose a routine">
        {ROUTINE_META.map((item) => (
          <button
            key={item.key}
            type="button"
            className="chip"
            aria-pressed={routineKey === item.key}
            onClick={() => startRoutine(item.key)}
          >
            <span aria-hidden="true">{item.emoji}</span> {item.label}
            {doneRoutines.includes(item.key) && (
              <span className="chip__done" aria-label="completed">
                ✓
              </span>
            )}
          </button>
        ))}
      </div>

      {routine && routineDone ? (
        <CompletionPanel
          title={allDone ? 'All routines complete! 🌟' : 'You did it! ⭐'}
          message={
            allDone
              ? 'You explored every routine. Great work — choose a routine above to practise again.'
              : 'You explored all the steps in this routine. Choose another routine above, or practise this one again.'
          }
          onRestart={() => startRoutine(routineKey)}
          restartLabel="Practise Again"
        />
      ) : (
        <section className="lesson-card" aria-label="Daily life skills activity">
          {routine ? (
            <>
              <p className="step-count">
                Step {stepIndex + 1} of {routine.length}
              </p>

              <div className="step-picture" aria-hidden="true">
                {step.picture}
              </div>

              <h3 className="step-title">{step.title}</h3>

              <p className="step-description">{step.description}</p>

              <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

              <div className="lesson-actions">
                {speechSupported && (
                  <button type="button" className="btn" onClick={handleRead}>
                    🔊 Hear Step
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={handlePrevious}
                  disabled={stepIndex === 0}
                >
                  Previous
                </button>
                <button type="button" className="btn" onClick={handleNext}>
                  {stepIndex === routine.length - 1 ? 'Finish' : 'Next'}
                </button>
              </div>

              <LessonProgress
                label={`Step ${stepIndex + 1} of ${routine.length}`}
                current={stepIndex + 1}
                total={routine.length}
              />
            </>
          ) : (
            <>
              <p className="step-count">Choose a routine to begin.</p>

              <div className="step-picture" aria-hidden="true">
                🌱
              </div>

              <h3 className="step-title">Welcome!</h3>

              <p className="step-description">
                Select a routine above to explore its steps.
              </p>

              <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

              <div className="lesson-actions">
                <button type="button" className="btn" disabled>
                  🔊 Hear Step
                </button>
                <button type="button" className="btn btn--secondary" disabled>
                  Previous
                </button>
                <button type="button" className="btn" disabled>
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </>
  )
}
