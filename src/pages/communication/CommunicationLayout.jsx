import { Outlet } from 'react-router-dom'
import SubNav from '../../components/SubNav.jsx'

const NAV_ITEMS = [
  { to: '/communication', end: true, label: 'Greetings', emoji: '👋' },
  { to: '/communication/board', label: 'Talk Board', emoji: '🗣️' },
  { to: '/communication/stories', label: 'Social Stories', emoji: '📚' },
  { to: '/communication/calm', label: 'Feelings & Calm', emoji: '🌿' },
]

export default function CommunicationLayout() {
  return (
    <div className="page communication-page">
      <div className="page__intro">
        <h2>Communication Skills</h2>
        <p>Learn greetings, build sentences, read stories and explore feelings.</p>
      </div>

      <SubNav items={NAV_ITEMS} label="Communication sections" />

      <Outlet />
    </div>
  )
}
