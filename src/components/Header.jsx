import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { NAV_LINKS } from '../data/sections.js'
import { isSpeechSupported, speak } from '../utils/speech.js'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const speechSupported = isSpeechSupported()
  const current = NAV_LINKS.find((link) => link.path === location.pathname)

  const closeMenu = () => setMenuOpen(false)

  const handleListen = () => {
    speak(current ? current.announcement : 'Welcome to Life Wise')
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          <span className="logo__mark" aria-hidden="true">
            🌱
          </span>
          LIFEWISE
        </Link>

        <nav
          id="primary-nav"
          className={`primary-nav${menuOpen ? ' is-open' : ''}`}
          aria-label="Primary"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                `nav-link${isActive ? ' is-active' : ''}`
              }
              onClick={closeMenu}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          {speechSupported && (
            <button
              type="button"
              className="btn btn--secondary btn--small"
              onClick={handleListen}
            >
              <span aria-hidden="true">🔊</span> Listen
            </button>
          )}
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
