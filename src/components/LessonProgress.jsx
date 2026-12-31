import ProgressBar from './ProgressBar.jsx'

export default function LessonProgress({ label, current, total }) {
  const percent = total > 0 ? (current / total) * 100 : 0

  return (
    <div className="lesson-progress">
      <p className="lesson-progress__label">{label}</p>
      <ProgressBar value={percent} label={label} />
    </div>
  )
}
