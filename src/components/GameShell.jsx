import { Link } from 'react-router-dom'

export default function GameShell({ title, emoji, subtitle, children }) {
  return (
    <div className="page game-page">
      <div className="game-topbar">
        <Link to="/brain-games" className="btn btn--small btn--secondary">
          ← All Games
        </Link>
      </div>
      <div className="page__intro">
        <h2>
          {emoji && <span aria-hidden="true">{emoji}</span>} {title}
        </h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
