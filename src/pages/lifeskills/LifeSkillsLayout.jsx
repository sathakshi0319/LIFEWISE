import { Outlet } from 'react-router-dom'
import SubNav from '../../components/SubNav.jsx'

const NAV_ITEMS = [
  { to: '/lifeskills', end: true, label: 'Learn Steps', emoji: '📖' },
  { to: '/lifeskills/timers', label: 'Timed Practice', emoji: '⏱️' },
  { to: '/lifeskills/schedule', label: 'My Day', emoji: '🗓️' },
]

export default function LifeSkillsLayout() {
  return (
    <div className="page lifeskills-page">
      <div className="page__intro">
        <h2>Daily Life Skills</h2>
        <p>Learn everyday routines, practise with timers, and plan your day.</p>
      </div>

      <SubNav items={NAV_ITEMS} label="Life skills sections" />

      <Outlet />
    </div>
  )
}
