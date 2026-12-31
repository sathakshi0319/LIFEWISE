import { useEffect, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import GameShell from '../../components/GameShell.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import { sortingRounds } from '../../data/games.js'
import { useProgress } from '../../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'
import { shuffled } from '../../utils/shuffle.js'

const INITIAL_FEEDBACK = {
  text: 'Look at the picture and choose the right group.',
  tone: 'neutral',
}

export default function SortingGamePage() {
  const { completeGame } = useProgress()
  const [roundIndex, setRoundIndex] = useState(0)
  const [orderedItems, setOrderedItems] = useState(() =>
    shuffled(sortingRounds[0].items),
  )
  const [itemIndex, setItemIndex] = useState(0)
  const [wrongBins, setWrongBins] = useState([])
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const speechSupported = isSpeechSupported()

  useEffect(() => stopSpeaking, [])

  if (finished) {
    return (
      <GameShell
        title="Sorting"
        emoji="🧺"
        subtitle="Put each picture into the right group."
      >
        <CompletionPanel
          title="Great sorting! 🎉"
          message="You sorted every picture into the right group."
          onRestart={() => {
            stopSpeaking()
            setRoundIndex(0)
            setOrderedItems(shuffled(sortingRounds[0].items))
            setItemIndex(0)
            setWrongBins([])
            setFeedback(INITIAL_FEEDBACK)
            setFinished(false)
          }}
          restartLabel="Play Again"
        />
      </GameShell>
    )
  }

  const round = sortingRounds[roundIndex]
  const item = orderedItems[itemIndex]

  const handleBin = (bin) => {
    if (bin.id === item.bin) {
      if (speechSupported) speak(`Yes! ${item.name} goes in ${bin.label}.`)

      const nextItemIndex = itemIndex + 1
      if (nextItemIndex < orderedItems.length) {
        setItemIndex(nextItemIndex)
        setWrongBins([])
        setFeedback({ text: "That's right!", tone: 'success' })
        return
      }

      const nextRound = roundIndex + 1
      if (nextRound < sortingRounds.length) {
        setRoundIndex(nextRound)
        setOrderedItems(shuffled(sortingRounds[nextRound].items))
        setItemIndex(0)
        setWrongBins([])
        setFeedback({
          text: `Round complete! Now try: ${sortingRounds[nextRound].title}`,
          tone: 'success',
        })
      } else {
        completeGame('sorting')
        setFinished(true)
      }
    } else {
      setWrongBins((prev) =>
        prev.includes(bin.id) ? prev : [...prev, bin.id],
      )
      setFeedback({
        text: `${item.name} does not belong with ${bin.label}. Try again!`,
        tone: 'hint',
      })
      if (speechSupported) speak("Let's try again.")
    }
  }

  return (
    <GameShell
      title="Sorting"
      emoji="🧺"
      subtitle="Put each picture into the right group."
    >
      <section className="lesson-card" aria-label="Sorting game">
        <p className="game-status">
          Round {roundIndex + 1} of {sortingRounds.length} · {round.title}
        </p>

        <div className="sort-item" aria-live="polite">
          <span className="sort-item__emoji" aria-hidden="true">
            {item.emoji}
          </span>
          <span className="sort-item__name">{item.name}</span>
        </div>

        <h3 className="question">Put {item.name} in the right group.</h3>

        <div className="sort-bins">
          {round.bins.map((bin) => (
            <button
              key={bin.id}
              type="button"
              className={`sort-bin${
                wrongBins.includes(bin.id) ? ' sort-bin--wrong' : ''
              }`}
              onClick={() => handleBin(bin)}
            >
              <span className="sort-bin__emoji" aria-hidden="true">
                {bin.emoji}
              </span>
              <span>{bin.label}</span>
            </button>
          ))}
        </div>

        <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

        <LessonProgress
          label={`Item ${itemIndex + 1} of ${orderedItems.length}`}
          current={itemIndex + 1}
          total={orderedItems.length}
        />
      </section>
    </GameShell>
  )
}
