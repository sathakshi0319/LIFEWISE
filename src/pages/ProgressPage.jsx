import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar.jsx'
import { PROGRESS_SECTIONS } from '../data/sections.js'
import { useProgress } from '../hooks/useProgress.js'

export default function ProgressPage() {
  const { completed, resetProgress } = useProgress()

  const completedCount = PROGRESS_SECTIONS.filter((section) =>
    completed.includes(section.name),
  ).length

  const handleReset = () => {
    const confirmed = window.confirm(
      'Are you sure you want to reset your learning progress?',
    )
    if (confirmed) {
      resetProgress()
    }
  }

  return (
    <div className="page progress-page">
      <div className="page__intro">
        <h2>My Learning Progress ⭐</h2>
        <p>Every step you take is a step forward!</p>
      </div>

      <div className="total-box">
        <p className="total-box__count">
          {completedCount} of {PROGRESS_SECTIONS.length}
        </p>
        <p className="total-box__label">Learning sections completed</p>
      </div>

      <div className="progress-list">
        {PROGRESS_SECTIONS.map((section) => {
          const done = completed.includes(section.name)
          return (
            <div
              key={section.name}
              className={`progress-card${done ? ' is-complete' : ''}`}
            >
              <div className="progress-card__header">
                <h3>
                  <span aria-hidden="true">{section.emoji}</span> {section.name}
                </h3>
                <span className={`status-pill${done ? ' status-pill--done' : ''}`}>
                  {done ? 'Completed ✓' : 'Not completed yet'}
                </span>
              </div>

              <ProgressBar value={done ? 100 : 0} label={`${section.name} progress`} />

              <div className="progress-card__footer">
                <Link to={section.path} className="btn btn--small btn--secondary">
                  {done ? 'Practise Again' : 'Start'}
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      <div className="progress-footer">
        <button type="button" className="btn btn--danger" onClick={handleReset}>
          Reset Progress
        </button>
      </div>
    </div>
  )
}
