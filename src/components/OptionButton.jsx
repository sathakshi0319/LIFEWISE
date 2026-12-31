export default function OptionButton({
  children,
  state = 'default',
  disabled = false,
  onClick,
  ariaLabel,
  className = '',
}) {
  return (
    <button
      type="button"
      className={`option-btn option-btn--${state} ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}
