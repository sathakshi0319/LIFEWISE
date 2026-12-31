import { useEffect, useState } from 'react'
import CompletionPanel from '../components/CompletionPanel.jsx'
import Feedback from '../components/Feedback.jsx'
import LessonProgress from '../components/LessonProgress.jsx'
import OptionButton from '../components/OptionButton.jsx'
import { objectData } from '../data/objects.js'
import { useProgress } from '../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../utils/speech.js'

const SECTION = 'Daily Objects'
const CATEGORIES = Object.keys(objectData)
const CATEGORY_EMOJI = {
  Fruits: '🍎',
  Vegetables: '🥕',
  Animals: '🐶',
  Household: '🏠',
}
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

export default function ObjectsPage() {
  const { markComplete } = useProgress()
  const [category, setCategory] = useState('Fruits')
  const [index, setIndex] = useState(0)
  const [choices, setChoices] = useState(() => shuffled(objectData.Fruits))
  const [selected, setSelected] = useState(null)
  const [wrongChoices, setWrongChoices] = useState([])
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [doneCategories, setDoneCategories] = useState([])
  const [categoryDone, setCategoryDone] = useState(false)
  const speechSupported = isSpeechSupported()

  const items = objectData[category]
  const item = items[index]
  const answered = selected !== null
  const allDone = CATEGORIES.every((name) => doneCategories.includes(name))

  useEffect(() => stopSpeaking, [])

  const startCategory = (nextCategory) => {
    stopSpeaking()
    setCategory(nextCategory)
    setIndex(0)
    setChoices(shuffled(objectData[nextCategory]))
    setSelected(null)
    setWrongChoices([])
    setFeedback(INITIAL_FEEDBACK)
    setCategoryDone(false)
    speak(`You selected ${nextCategory}`)
  }

  const handleListen = () => {
    if (!speak(`This is a ${item.name}`)) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
    }
  }

  const handleAnswer = (choice) => {
    if (answered) return

    if (choice.name === item.name) {
      setSelected(choice.name)
      setFeedback({
        text: '🌟 Excellent! You found the correct object!',
        tone: 'success',
      })
      speak('Excellent! Correct answer!')
    } else {
      setWrongChoices((prev) =>
        prev.includes(choice.name) ? prev : [...prev, choice.name],
      )
      setFeedback({
        text: 'Good try! Listen again and try once more.',
        tone: 'hint',
      })
      speak("Good try. Let's try again.")
    }
  }

  const handleNext = () => {
    if (!answered) {
      setFeedback({
        text: 'Complete this question first. You can do it!',
        tone: 'hint',
      })
      return
    }

    stopSpeaking()

    if (index < items.length - 1) {
      const nextIndex = index + 1
      setIndex(nextIndex)
      setSelected(null)
      setWrongChoices([])
      setFeedback(INITIAL_FEEDBACK)
      setChoices(shuffled(items))
    } else {
      const nextDone = doneCategories.includes(category)
        ? doneCategories
        : [...doneCategories, category]
      setDoneCategories(nextDone)
      setCategoryDone(true)
      setFeedback({
        text: `🎉 Amazing! You completed ${category}!`,
        tone: 'success',
      })
      if (nextDone.length === CATEGORIES.length) {
        markComplete(SECTION)
      }
    }
  }

  const optionState = (choice) => {
    if (answered) {
      return choice.name === item.name ? 'correct' : 'dimmed'
    }
    return wrongChoices.includes(choice.name) ? 'wrong' : 'default'
  }

  return (
    <div className="page objects-page">
      <div className="page__intro">
        <h2>🍎 Let&apos;s Learn Daily Objects!</h2>
        <p>Discover the things around us.</p>
      </div>

      <div className="chip-row" role="group" aria-label="Choose a category">
        {CATEGORIES.map((name) => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={category === name}
            onClick={() => startCategory(name)}
          >
            <span aria-hidden="true">{CATEGORY_EMOJI[name]}</span> {name}
            {doneCategories.includes(name) && (
              <span className="chip__done" aria-label="completed">
                ✓
              </span>
            )}
          </button>
        ))}
      </div>

      {categoryDone ? (
        <CompletionPanel
          title={allDone ? 'All categories complete! 🌟' : `Amazing! ${category} complete!`}
          message={
            allDone
              ? 'You finished every category. Great work — choose a category above to practise again.'
              : `You completed ${category}. Choose another category above to keep learning.`
          }
          onRestart={() => startCategory(category)}
          restartLabel="Practise Again"
        />
      ) : (
        <section className="lesson-card" aria-label="Daily objects activity">
          <h3>{category}</h3>

          <div className="object-picture" aria-hidden="true">
            {item.emoji}
          </div>

          <h3 className="object-name">{item.name}</h3>

          {speechSupported && (
            <div className="lesson-actions">
              <button type="button" className="btn" onClick={handleListen}>
                🔊 Listen and Learn
              </button>
            </div>
          )}

          <hr className="divider" />

          <h3 className="question">Find the correct picture!</h3>

          <div className="object-options">
            {choices.map((choice) => (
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
            <button type="button" className="btn" onClick={handleNext}>
              Next Object ➡️
            </button>
          </div>

          <LessonProgress
            label={`Object ${index + 1} of ${items.length}`}
            current={index + 1}
            total={items.length}
          />
        </section>
      )}
    </div>
  )
}
