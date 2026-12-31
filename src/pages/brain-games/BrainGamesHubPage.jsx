import { Link } from 'react-router-dom'
import { GAME_LIST } from '../../data/games.js'
import { useProgress } from '../../hooks/useProgress.js'

export default function BrainGamesHubPage() {
  const { completedGames, isGameComplete } = useProgress()
  const completedCount = GAME_LIST.filter((game) =>
    completedGames.includes(game.id),
  ).length

  return (
    <div className="page brain-games-hub">
      <div className="page__intro">
        <h2>Brain Games 🧠</h2>
        <p>Pick a game to play. Look carefully, think, and have fun!</p>
      </div>

      <p className="hub-progress">
        <span className="status-pill status-pill--done">
          Games completed: {completedCount} of {GAME_LIST.length}
        </span>
      </p>

      <div className="cards game-cards">
        {GAME_LIST.map((game) => (
          <Link
            key={game.id}
            to={game.path}
            className={`card card--${game.tone}`}
          >
            {isGameComplete(game.id) && (
              <span className="card__badge">✓ Completed</span>
            )}
            <span className="card__emoji" aria-hidden="true">
              {game.emoji}
            </span>
            <h3>{game.title}</h3>
            <p>{game.description}</p>
            <span className="card__cta">Play</span>
          </Link>
        ))}
      </div>

      <p className="hub-note">Finish any 4 games to complete the Brain Games section.</p>
    </div>
  )
}
