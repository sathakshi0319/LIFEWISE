import { useEffect, useRef, useState } from 'react'
import Feedback from '../../components/Feedback.jsx'
import { boardCategories } from '../../data/board.js'
import { isSpeechSupported, speak, stopSpeaking } from '../../utils/speech.js'

export default function TalkBoardPage() {
  const [tokens, setTokens] = useState([])
  const nextIdRef = useRef(1)
  const speechSupported = isSpeechSupported()

  useEffect(() => stopSpeaking, [])

  const addWord = (item) => {
    const token = { uid: `token-${nextIdRef.current}`, ...item }
    nextIdRef.current += 1
    setTokens((prev) => [...prev, token])
    if (speechSupported) speak(item.label, { rate: 0.9 })
  }

  const handleSpeakSentence = () => {
    if (tokens.length === 0) return
    const sentence = tokens.map((token) => token.label).join(' ')
    if (!speak(sentence, { rate: 0.9 })) {
      // Speech is unavailable; the sentence remains visible in the strip.
    }
  }

  const handleBackspace = () => {
    stopSpeaking()
    setTokens((prev) => prev.slice(0, -1))
  }

  const handleClear = () => {
    stopSpeaking()
    setTokens([])
  }

  const sentence = tokens.map((token) => token.label).join(' ')

  return (
    <>
      <section className="lesson-card talk-strip" aria-label="My sentence">
        <h3>My sentence</h3>

        {tokens.length === 0 ? (
          <p className="talk-strip__empty">
            Tap the pictures below to build a sentence.
          </p>
        ) : (
          <div className="talk-tokens" aria-live="polite">
            {tokens.map((token) => (
              <span key={token.uid} className="talk-token">
                <span aria-hidden="true">{token.emoji}</span> {token.label}
              </span>
            ))}
          </div>
        )}

        {tokens.length > 0 && (
          <p className="talk-sentence" aria-label={`Sentence: ${sentence}`}>
            “{sentence}”
          </p>
        )}

        <div className="lesson-actions">
          {speechSupported && (
            <button
              type="button"
              className="btn"
              onClick={handleSpeakSentence}
              disabled={tokens.length === 0}
            >
              🔊 Speak Sentence
            </button>
          )}
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleBackspace}
            disabled={tokens.length === 0}
          >
            ⌫ Backspace
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleClear}
            disabled={tokens.length === 0}
          >
            🗑️ Clear
          </button>
        </div>

        {!speechSupported && (
          <Feedback tone="hint">
            Audio is not available in this browser, but you can still build a
            sentence.
          </Feedback>
        )}
      </section>

      <div className="board-categories">
        {boardCategories.map((category) => (
          <section
            key={category.id}
            className={`lesson-card board-category board-category--${category.id}`}
            aria-label={category.title}
          >
            <h3>{category.title}</h3>
            <div className="board-grid">
              {category.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="board-tile"
                  onClick={() => addWord(item)}
                  aria-label={item.label}
                >
                  <span className="board-tile__emoji" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <span className="board-tile__label">{item.label}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
