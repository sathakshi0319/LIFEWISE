import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import AbcPage from './pages/AbcPage.jsx'
import NumbersPage from './pages/NumbersPage.jsx'
import ObjectsPage from './pages/ObjectsPage.jsx'
import ProgressPage from './pages/ProgressPage.jsx'
import BrainGamesHubPage from './pages/brain-games/BrainGamesHubPage.jsx'
import PatternGamePage from './pages/brain-games/PatternGamePage.jsx'
import MemoryGamePage from './pages/brain-games/MemoryGamePage.jsx'
import SortingGamePage from './pages/brain-games/SortingGamePage.jsx'
import SequencingGamePage from './pages/brain-games/SequencingGamePage.jsx'
import TracingGamePage from './pages/brain-games/TracingGamePage.jsx'
import ListenFindGamePage from './pages/brain-games/ListenFindGamePage.jsx'
import LifeSkillsLayout from './pages/lifeskills/LifeSkillsLayout.jsx'
import LifeSkillsRoutinesPage from './pages/lifeskills/LifeSkillsRoutinesPage.jsx'
import LifeSkillsTimersPage from './pages/lifeskills/LifeSkillsTimersPage.jsx'
import LifeSkillsSchedulePage from './pages/lifeskills/LifeSkillsSchedulePage.jsx'
import CommunicationLayout from './pages/communication/CommunicationLayout.jsx'
import CommunicationGreetingsPage from './pages/communication/CommunicationGreetingsPage.jsx'
import TalkBoardPage from './pages/communication/TalkBoardPage.jsx'
import SocialStoriesPage from './pages/communication/SocialStoriesPage.jsx'
import CalmCornerPage from './pages/communication/CalmCornerPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="abc" element={<AbcPage />} />
        <Route path="numbers" element={<NumbersPage />} />
        <Route path="objects" element={<ObjectsPage />} />

        <Route path="brain-games">
          <Route index element={<BrainGamesHubPage />} />
          <Route path="patterns" element={<PatternGamePage />} />
          <Route path="memory" element={<MemoryGamePage />} />
          <Route path="sorting" element={<SortingGamePage />} />
          <Route path="sequencing" element={<SequencingGamePage />} />
          <Route path="tracing" element={<TracingGamePage />} />
          <Route path="listen-find" element={<ListenFindGamePage />} />
        </Route>

        <Route path="lifeskills" element={<LifeSkillsLayout />}>
          <Route index element={<LifeSkillsRoutinesPage />} />
          <Route path="timers" element={<LifeSkillsTimersPage />} />
          <Route path="schedule" element={<LifeSkillsSchedulePage />} />
        </Route>

        <Route path="communication" element={<CommunicationLayout />}>
          <Route index element={<CommunicationGreetingsPage />} />
          <Route path="board" element={<TalkBoardPage />} />
          <Route path="stories" element={<SocialStoriesPage />} />
          <Route path="calm" element={<CalmCornerPage />} />
        </Route>

        <Route path="progress" element={<ProgressPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
