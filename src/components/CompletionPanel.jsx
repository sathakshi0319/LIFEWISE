import { Link } from 'react-router-dom'

export default function CompletionPanel({
  emoji = '🎉',
  title,
  message,
  onRestart,
  restartLabel = 'Start Again',
}) {
  return (
    <section className="lesson-card completion" aria-live="polite">
      <div className="completion__emoji" aria-hidden="true">
        {emoji}
      </div>
      <h2 className="completion__title">{title}</h2>
      <p className="completion__message">{message}</p>
      <div className="lesson-actions">
        {onRestart && (
          <button type="button" className="btn" onClick={onRestart}>
            {restartLabel}
          </button>
        )}
        <Link to="/" className="btn btn--secondary">
          Back Home
        </Link>
      </div>
    </section>
  )
}
