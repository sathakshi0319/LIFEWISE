import { NavLink } from 'react-router-dom'

export default function SubNav({ items, label = 'Section navigation' }) {
  return (
    <nav className="subnav" aria-label={label}>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `chip chip--link${isActive ? ' is-active' : ''}`
          }
        >
          {item.emoji && <span aria-hidden="true">{item.emoji}</span>}
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
