import { Link } from 'react-router-dom'
import AccessibilityControls from '../components/AccessibilityControls.jsx'
import { useProgress } from '../hooks/useProgress.js'
import { PROGRESS_SECTIONS, learningCards } from '../data/sections.js'

export default function HomePage() {
  const { completed, isComplete } = useProgress()
  const completedCount = PROGRESS_SECTIONS.filter((section) =>
    completed.includes(section.name),
  ).length

  return (
    <>
      <section className="hero">
        <div className="hero__inner">
          <p className="hero__eyebrow">Learn · Explore · Grow</p>
          <h1>Welcome to LIFEWISE! 🌈</h1>
          <p className="hero__lead">Every day is a new opportunity to learn!</p>
          <p>Explore, practise and grow at your own pace.</p>
          <a className="btn btn--large hero__cta" href="#learning">
            Start Learning 🚀
          </a>
        </div>
      </section>

      <section className="learning" id="learning" aria-labelledby="learning-title">
        <h2 id="learning-title" className="section-title">
          What Would You Like to Learn Today?
        </h2>

        <div className="cards">
          {learningCards.map((card) => {
            const done = card.section ? isComplete(card.section) : false
            return (
              <Link key={card.id} to={card.path} className={`card card--${card.tone}`}>
                {done && <span className="card__badge">✓ Completed</span>}
                {card.id === 'progress' && (
                  <span className="card__badge card__badge--info">
                    {completedCount}/{PROGRESS_SECTIONS.length}
                  </span>
                )}
                <span className="card__emoji" aria-hidden="true">
                  {card.emoji}
                </span>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <span className="card__cta">{card.cta}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <AccessibilityControls />

      <section className="about" id="about" aria-labelledby="about-title">
        <div className="about__inner">
          <h2 id="about-title">About LIFEWISE 🌱</h2>
          <p>
            LIFEWISE is an interactive computer-based learning platform designed to
            support individuals with diverse learning needs through visual lessons,
            audio guidance and interactive activities.
          </p>
        </div>
      </section>
    </>
  )
}
