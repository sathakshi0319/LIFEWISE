import { useEffect, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import OptionButton from '../../components/OptionButton.jsx'
import { socialStories } from '../../data/socialStories.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

const INITIAL_FEEDBACK = {
  text: 'Read the story and choose the best answer.',
  tone: 'neutral',
}

export default function SocialStoriesPage() {
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState(false)
  const [wrongIndices, setWrongIndices] = useState([])
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const speechSupported = isSpeechSupported()

  const story = socialStories[index]

  useEffect(() => stopSpeaking, [])

  const resetStory = () => {
    setSolved(false)
    setWrongIndices([])
    setFeedback(INITIAL_FEEDBACK)
  }

  const handleHearStory = () => {
    const choicesText = story.choices
      .map((choice, choiceIndex) => `Choice ${choiceIndex + 1}. ${choice.text}.`)
      .join(' ')
    const text = `${story.title}. ${story.text} ${choicesText}`
    if (!speak(text)) {
      setFeedback({ text: 'Audio is not available in this browser.', tone: 'hint' })
    }
  }

  const handleChoice = (choice, choiceIndex) => {
    if (solved) return

    if (choice.correct) {
      setSolved(true)
      setFeedback({ text: choice.feedback, tone: 'success' })
      if (speechSupported) speak(`Great choice! ${choice.feedback}`)
      return
    }

    setWrongIndices((prev) =>
      prev.includes(choiceIndex) ? prev : [...prev, choiceIndex],
    )
    setFeedback({ text: choice.feedback, tone: 'hint' })
    if (speechSupported) speak(choice.feedback)
  }

  const handleNext = () => {
    if (!solved) return
    stopSpeaking()
    if (index < socialStories.length - 1) {
      setIndex(index + 1)
      resetStory()
    } else {
      setFinished(true)
    }
  }

  const handlePrevious = () => {
    if (index === 0) return
    stopSpeaking()
    setIndex(index - 1)
    resetStory()
  }

  const handleRestart = () => {
    stopSpeaking()
    setIndex(0)
    resetStory()
    setFinished(false)
  }

  if (finished) {
    return (
      <CompletionPanel
        title="You finished all the stories! 🌟"
        message="Great thinking! You made kind and safe choices in every story. You can read them again any time."
        onRestart={handleRestart}
        restartLabel="Read Again"
      />
    )
  }

  const optionState = (choice, choiceIndex) => {
    if (solved) {
      return choice.correct ? 'correct' : 'dimmed'
    }
    return wrongIndices.includes(choiceIndex) ? 'wrong' : 'default'
  }

  return (
    <section className="lesson-card story-card" aria-label="Social story">
      <LessonProgress
        label={`Story ${index + 1} of ${socialStories.length}`}
        current={index + 1}
        total={socialStories.length}
      />

      <div className="story-emoji" aria-hidden="true">
        {story.emoji}
      </div>

      <h3 className="story-title">{story.title}</h3>
      <p className="story-text">{story.text}</p>

      {speechSupported && (
        <div className="lesson-actions">
          <button type="button" className="btn" onClick={handleHearStory}>
            🔊 Hear Story
          </button>
        </div>
      )}

      <div className="options story-choices">
        {story.choices.map((choice, choiceIndex) => (
          <OptionButton
            key={choice.text}
            className="option-btn--text"
            state={optionState(choice, choiceIndex)}
            disabled={solved}
            onClick={() => handleChoice(choice, choiceIndex)}
          >
            {choice.text}
          </OptionButton>
        ))}
      </div>

      <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

      <div className="lesson-actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={handlePrevious}
          disabled={index === 0}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn"
          onClick={handleNext}
          disabled={!solved}
        >
          {index === socialStories.length - 1 ? 'Finish ⭐' : 'Next Story ➡️'}
        </button>
      </div>
    </section>
  )
}
