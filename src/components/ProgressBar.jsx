export default function ProgressBar({ value, label }) {
  const percent = Math.max(0, Math.min(100, value))

  return (
    <div
      className="progress-bar"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-label={label}
    >
      <div className="progress-bar__fill" style={{ width: `${percent}%` }} />
    </div>
  )
}
