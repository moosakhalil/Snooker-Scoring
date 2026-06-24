import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

import DashboardPage from './pages/DashboardPage';
import PlayersPage from './pages/PlayersPage';
import TeamsPage from './pages/TeamsPage';
import MatchSetupPage from './pages/MatchSetupPage';
import MatchesPage from './pages/MatchesPage';
import LiveScoringPage from './pages/LiveScoringPage';
import StatisticsPage from './pages/StatisticsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/players" element={<PlayersPage />} />
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/matches/new" element={<MatchSetupPage />} />
        <Route path="/matches/:id/live" element={<LiveScoringPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
