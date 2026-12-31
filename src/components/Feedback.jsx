export default function Feedback({ children, tone = 'neutral' }) {
  return (
    <p className={`feedback feedback--${tone}`} role="status" aria-live="polite">
      {children}
    </p>
  )
}
