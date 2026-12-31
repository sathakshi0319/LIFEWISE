import { useEffect, useRef, useState } from 'react'
import CompletionPanel from '../../components/CompletionPanel.jsx'
import Feedback from '../../components/Feedback.jsx'
import GameShell from '../../components/GameShell.jsx'
import LessonProgress from '../../components/LessonProgress.jsx'
import { memoryPairs } from '../../data/games.js'
import { useProgress } from '../../hooks/useProgress.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'
import { shuffled } from '../../utils/shuffle.js'

const INITIAL_FEEDBACK = {
  text: 'Find two cards that match.',
  tone: 'neutral',
}

function buildDeck() {
  const cards = memoryPairs.flatMap((pair, pairIndex) => [
    { uid: `${pairIndex}-a`, pairIndex, ...pair },
    { uid: `${pairIndex}-b`, pairIndex, ...pair },
  ])
  return shuffled(cards)
}

export default function MemoryGamePage() {
  const { completeGame } = useProgress()
  const [deck, setDeck] = useState(buildDeck)
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [feedback, setFeedback] = useState(INITIAL_FEEDBACK)
  const [finished, setFinished] = useState(false)
  const timeoutRef = useRef(null)
  const speechSupported = isSpeechSupported()

  useEffect(() => stopSpeaking, [])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const handleFlip = (card) => {
    if (finished) return
    if (flipped.includes(card.uid)) return
    if (matched.includes(card.pairIndex)) return
    if (flipped.length >= 2) return

    const nextFlipped = [...flipped, card.uid]
    setFlipped(nextFlipped)

    if (nextFlipped.length === 1) {
      if (speechSupported) speak(card.name, { rate: 0.9 })
      return
    }

    setMoves((prev) => prev + 1)
    const firstCard = deck.find((entry) => entry.uid === nextFlipped[0])

    if (firstCard && firstCard.pairIndex === card.pairIndex) {
      const nextMatched = [...matched, card.pairIndex]
      setMatched(nextMatched)
      setFlipped([])
      setFeedback({
        text: `Great job! You found ${card.name} ${card.emoji}`,
        tone: 'success',
      })
      if (speechSupported) speak(`Great job! ${card.name}`, { rate: 0.9 })

      if (nextMatched.length === memoryPairs.length) {
        completeGame('memory')
        setFinished(true)
      }
    } else {
      setFeedback({ text: 'Not a match. Try again!', tone: 'hint' })
      timeoutRef.current = setTimeout(() => {
        setFlipped([])
        setFeedback(INITIAL_FEEDBACK)
      }, 900)
    }
  }

  const handleRestart = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    stopSpeaking()
    setDeck(buildDeck())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setFeedback(INITIAL_FEEDBACK)
    setFinished(false)
  }

  const shell = (children) => (
    <GameShell
      title="Memory Match"
      emoji="🃏"
      subtitle="Flip the cards and find the matching pairs."
    >
      {children}
    </GameShell>
  )

  if (finished) {
    return shell(
      <CompletionPanel
        title="You matched them all! 🎉"
        message={`Great memory! You found all ${memoryPairs.length} pairs in ${moves} moves.`}
        onRestart={handleRestart}
        restartLabel="Play Again"
      />,
    )
  }

  return shell(
    <section className="lesson-card" aria-label="Memory match game">
      <p className="moves-count">
        Moves: {moves} · Pairs found: {matched.length} of {memoryPairs.length}
      </p>

      <div className="memory-board" role="group" aria-label="Memory cards">
        {deck.map((card) => {
          const faceUp =
            flipped.includes(card.uid) || matched.includes(card.pairIndex)
          const isMatched = matched.includes(card.pairIndex)
          return (
            <button
              key={card.uid}
              type="button"
              className={`memory-card${faceUp ? ' is-face-up' : ''}${
                isMatched ? ' is-matched' : ''
              }`}
              onClick={() => handleFlip(card)}
              disabled={isMatched || faceUp || flipped.length === 2}
              aria-label={faceUp ? card.name : 'Hidden card'}
            >
              <span aria-hidden="true">{faceUp ? card.emoji : '❓'}</span>
            </button>
          )
        })}
      </div>

      <Feedback tone={feedback.tone}>{feedback.text}</Feedback>

      <div className="lesson-actions">
        <button type="button" className="btn btn--secondary" onClick={handleRestart}>
          Start Over
        </button>
      </div>

      <LessonProgress
        label={`Pairs found: ${matched.length} of ${memoryPairs.length}`}
        current={matched.length}
        total={memoryPairs.length}
      />
    </section>,
  )
}
