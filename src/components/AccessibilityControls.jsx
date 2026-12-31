import { useTextSize } from '../hooks/useTextSize.js'
import { speak } from '../utils/speech.js'

export default function AccessibilityControls() {
  const { changeTextSize, canIncrease, canDecrease } = useTextSize()

  return (
    <section className="accessibility" aria-labelledby="accessibility-title">
      <div className="accessibility__inner">
        <h2 id="accessibility-title">Learning Made Comfortable</h2>
        <div className="accessibility__actions">
          <button
            type="button"
            className="btn"
            onClick={() => changeTextSize(2)}
            disabled={!canIncrease}
          >
            A+ Bigger Text
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => changeTextSize(-2)}
            disabled={!canDecrease}
          >
            A- Smaller Text
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => speak('You are doing great!')}
          >
            🔊 Read Message
          </button>
        </div>
      </div>
    </section>
  )
}
