import { useEffect, useState } from 'react';
import { StatsAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';

const PLAYER_TABS = [
  { key: 'highestBreak', label: 'Highest Break', get: (p) => p.stats.highestBreak },
  { key: 'totalScore', label: 'Total Score', get: (p) => p.stats.totalScore },
  { key: 'wins', label: 'Most Wins', get: (p) => p.stats.wins },
  { key: 'centuries', label: 'Most Centuries', get: (p) => p.stats.centuryCount },
];

const TEAM_TABS = [
  { key: 'wins', label: 'Wins', get: (t) => t.stats.wins },
  { key: 'averageScore', label: 'Avg Score', get: (t) => (t.stats.totalMatches ? Math.round((t.stats.totalTeamScore / t.stats.totalMatches) * 10) / 10 : 0) },
  { key: 'totalScore', label: 'Total Score', get: (t) => t.stats.totalTeamScore },
];

const medal = (i) => ['🥇', '🥈', '🥉'][i] || `${i + 1}`;

export default function LeaderboardPage() {
  const [scope, setScope] = useState('players');
  const [playerTab, setPlayerTab] = useState(PLAYER_TABS[0]);
  const [teamTab, setTeamTab] = useState(TEAM_TABS[0]);
  const [rows, setRows] = useState(null);

  useEffect(() => {
    setRows(null);
    if (scope === 'players') StatsAPI.playerLeaderboard(playerTab.key).then(setRows);
    else StatsAPI.teamLeaderboard(teamTab.key).then(setRows);
  }, [scope, playerTab, teamTab]);

  const tabs = scope === 'players' ? PLAYER_TABS : TEAM_TABS;
  const activeTab = scope === 'players' ? playerTab : teamTab;
  const setTab = scope === 'players' ? setPlayerTab : setTeamTab;

  // For "averageScore" the API sorts by total; re-sort client-side for correctness
  const sorted = rows
    ? [...rows].sort((a, b) => activeTab.get(b) - activeTab.get(a))
    : null;

  return (
    <div>
      <PageHeader title="Leaderboards" subtitle="Who's on top." />

      <div className="mb-4 flex gap-1 rounded-lg bg-white p-1 shadow-sm">
        {['players', 'teams'].map((s) => (
          <button
            key={s}
            onClick={() => setScope(s)}
            className={`flex-1 rounded-md py-2 text-sm font-semibold capitalize ${scope === s ? 'bg-felt text-white' : 'text-gray-500'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold ${activeTab.key === t.key ? 'bg-felt-dark text-white' : 'bg-white text-gray-500'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {!sorted ? (
        <Spinner />
      ) : sorted.length === 0 ? (
        <div className="card text-center text-gray-500">No data yet.</div>
      ) : (
        <div className="space-y-2">
          {sorted.map((r, i) => (
            <div key={r._id} className={`card flex items-center justify-between py-3 ${i < 3 ? 'border-l-4 border-felt' : ''}`}>
              <div className="flex items-center gap-3">
                <span className="w-8 text-center text-lg font-extrabold text-felt-dark">{medal(i)}</span>
                <div>
                  <p className="font-bold text-felt-dark">{r.name}</p>
                  <p className="text-xs text-gray-500">
                    {scope === 'players'
                      ? `Played ${r.stats.matchesPlayed} · W ${r.stats.wins} · L ${r.stats.losses}`
                      : `Matches ${r.stats.totalMatches} · W ${r.stats.wins} · L ${r.stats.losses}`}
                  </p>
                </div>
              </div>
              <p className="text-2xl font-extrabold text-felt">{activeTab.get(r)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
