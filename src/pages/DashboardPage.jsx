import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiTarget,
  FiUsers,
  FiShield,
  FiAward,
  FiPlus,
  FiBarChart2,
} from 'react-icons/fi';
import { StatsAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';

export default function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    StatsAPI.dashboard().then(setData).catch(() => setData({}));
  }, []);

  if (!data) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Your league at a glance."
        action={
          <Link to="/matches/new" className="btn-primary">
            <FiPlus /> New Match
          </Link>
        }
      />

      {data.liveMatches > 0 && (
        <Link to="/matches" className="mb-5 flex items-center gap-3 rounded-xl bg-ball-red px-4 py-3 text-white shadow">
          <span className="flex h-3 w-3 animate-pulse rounded-full bg-white" />
          <span className="font-semibold">{data.liveMatches} live match{data.liveMatches > 1 ? 'es' : ''} in progress — tap to view</span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Matches Played" value={data.totalMatches ?? 0} icon={FiTarget} />
        <StatCard label="Players" value={data.totalPlayers ?? 0} icon={FiUsers} accent="blue" />
        <StatCard label="Teams" value={data.totalTeams ?? 0} icon={FiShield} accent="amber" />
        <StatCard label="Total Centuries" value={data.totalCenturies ?? 0} icon={FiAward} accent="felt" />
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <QuickAction to="/matches" icon={FiTarget} label="Matches" />
        <QuickAction to="/players" icon={FiUsers} label="Players" />
        <QuickAction to="/leaderboard" icon={FiAward} label="Leaderboard" />
        <QuickAction to="/statistics" icon={FiBarChart2} label="Statistics" />
      </div>

      {/* Recent matches */}
      <div className="mt-6">
        <h2 className="mb-3 text-lg font-bold text-felt-dark">Recent Matches</h2>
        {data.recentMatches?.length ? (
          <div className="space-y-2">
            {data.recentMatches.map((m) => (
              <div key={m._id} className="card flex items-center justify-between">
                <div>
                  <p className="font-semibold text-felt-dark">{m.name}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(m.date).toLocaleDateString()} · {m.mode === 'solo' ? 'Solo' : 'Team'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-felt">{m.winner?.label || '—'}</p>
                  <p className="text-xs text-gray-500">{m.finalScore}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center text-gray-500">No completed matches yet.</div>
        )}
      </div>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label }) {
  return (
    <Link to={to} className="card flex items-center gap-3 transition hover:shadow-md">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-felt/10 text-felt">
        <Icon size={20} />
      </div>
      <span className="font-semibold text-felt-dark">{label}</span>
    </Link>
  );
}
