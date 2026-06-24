import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  FiTrash2,
  FiBarChart2,
  FiAward,
  FiDownload,
  FiUpload,
  FiSliders,
  FiMoon,
  FiClock,
  FiBell,
  FiRotateCcw,
} from 'react-icons/fi';
import { StatsAPI, ConfigAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import ConfirmDialog from '../components/ConfirmDialog';

const BALLS = [
  ['red', 'Red', 1],
  ['yellow', 'Yellow', 2],
  ['green', 'Green', 3],
  ['brown', 'Brown', 4],
  ['blue', 'Blue', 5],
  ['pink', 'Pink', 6],
  ['black', 'Black', 7],
];
const BALL_BG = {
  red: 'bg-ball-red text-white',
  yellow: 'bg-ball-yellow text-black',
  green: 'bg-ball-green text-white',
  brown: 'bg-ball-brown text-white',
  blue: 'bg-ball-blue text-white',
  pink: 'bg-ball-pink text-white',
  black: 'bg-ball-black text-white',
};

// Ideas for future settings — shown so the page communicates what's planned.
const RECOMMENDED = [
  { icon: FiDownload, title: 'Export data (backup)', desc: 'Download all players, teams & matches as a JSON file (URS §22).' },
  { icon: FiUpload, title: 'Import / restore backup', desc: 'Upload a previously exported JSON file to restore data.' },
  { icon: FiClock, title: 'Clear match history', desc: 'Delete all completed matches while keeping players & teams.' },
  { icon: FiSliders, title: 'Default match settings', desc: 'Pre-select mode, limit type, target score & tracking toggles for new matches.' },
  { icon: FiBell, title: 'Notification preferences', desc: 'Toggle century / record-broken / match-complete alerts.' },
  { icon: FiMoon, title: 'Appearance (dark mode)', desc: 'Switch between light and dark themes for low-light snooker halls.' },
];

export default function SettingsPage() {
  const [confirm, setConfirm] = useState(null); // 'stats' | null
  const [busy, setBusy] = useState(false);

  const [ballValues, setBallValues] = useState(null);
  const [savingBalls, setSavingBalls] = useState(false);

  useEffect(() => {
    ConfigAPI.get().then((c) => setBallValues(c.ballValues)).catch(() => {});
  }, []);

  const setBall = (name, v) => setBallValues((b) => ({ ...b, [name]: v }));

  const saveBalls = async () => {
    setSavingBalls(true);
    try {
      const payload = {};
      BALLS.forEach(([name]) => (payload[name] = Number(ballValues[name]) || 0));
      const cfg = await ConfigAPI.update({ ballValues: payload });
      setBallValues(cfg.ballValues);
      toast.success('Ball point values saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save ball values');
    } finally {
      setSavingBalls(false);
    }
  };

  const resetBalls = () => {
    const defaults = {};
    BALLS.forEach(([name, , val]) => (defaults[name] = val));
    setBallValues(defaults);
  };

  const clearStats = async () => {
    setBusy(true);
    try {
      const res = await StatsAPI.resetStats();
      toast.success(`Cleared — ${res.playersReset} players & ${res.teamsReset} teams reset to zero`);
      setConfirm(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not clear data');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" subtitle="Manage your app data and preferences." />

      {/* Ball point values */}
      <section className="card mb-5">
        <h2 className="mb-1 font-bold text-felt-dark">Ball Point Values</h2>
        <p className="mb-4 text-sm text-gray-500">
          Customize how many points each ball is worth. New matches use these values; matches already
          created keep the values they started with.
        </p>
        {!ballValues ? (
          <p className="py-4 text-center text-sm text-gray-400">Loading…</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {BALLS.map(([name, label]) => (
                <div key={name} className="flex flex-col items-center gap-1">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold shadow ${BALL_BG[name]}`}>
                    {ballValues[name]}
                  </div>
                  <label className="text-xs font-semibold text-gray-600">{label}</label>
                  <input
                    type="number"
                    min={0}
                    className="input py-1.5 text-center"
                    value={ballValues[name]}
                    onChange={(e) => setBall(name, e.target.value)}
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={resetBalls} className="btn-secondary"><FiRotateCcw /> Defaults</button>
              <button onClick={saveBalls} className="btn-primary" disabled={savingBalls}>
                {savingBalls ? 'Saving…' : 'Save Values'}
              </button>
            </div>
          </>
        )}
      </section>

      {/* Data management */}
      <section className="card mb-5">
        <h2 className="mb-1 font-bold text-felt-dark">Data Management</h2>
        <p className="mb-4 text-sm text-gray-500">
          Rankings and statistics are both built from the same career totals on each player and team,
          so clearing them empties the <strong>Leaderboard</strong> and <strong>Statistics</strong> pages at once.
        </p>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50/50 p-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
              <FiBarChart2 />
            </div>
            <div>
              <p className="font-semibold text-felt-dark">Clear Rankings &amp; Statistics</p>
              <p className="text-xs text-gray-500">
                Resets matches played, wins/losses, highest break, centuries, fouls and misses for every player and team.
                Match history is kept.
              </p>
            </div>
          </div>
          <button onClick={() => setConfirm('stats')} className="btn-danger shrink-0">
            <FiTrash2 /> Clear
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
          <FiAward /> This affects the Leaderboard and Statistics pages.
        </div>
      </section>

      {/* Recommended additions */}
      <section className="card">
        <h2 className="mb-1 font-bold text-felt-dark">Recommended Additions</h2>
        <p className="mb-4 text-sm text-gray-500">
          Options that fit well on this page — tell me which to enable and I'll build them.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {RECOMMENDED.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3 rounded-lg border border-gray-100 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-felt/10 text-felt">
                <Icon />
              </div>
              <div>
                <p className="text-sm font-semibold text-felt-dark">{title}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-gray-400">Coming soon</p>
      </section>

      {/* About / Credits */}
      <section className="card mt-5 text-center">
        <h2 className="mb-3 font-bold text-felt-dark">About</h2>
        <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-black shadow-md">
          <img
            src="/alphide-developers.png"
            alt="Alphide Developers"
            className="h-full w-full object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
        <p className="text-sm text-gray-500">Snooker Century Scoring System</p>
        <p className="font-bold text-felt-dark">Developed by Alphide Developers</p>
        <p className="mt-1 text-xs text-gray-400">© {new Date().getFullYear()} Alphide Developers. All rights reserved.</p>
      </section>

      <ConfirmDialog
        open={confirm === 'stats'}
        onClose={() => !busy && setConfirm(null)}
        onConfirm={clearStats}
        title="Clear Rankings & Statistics?"
        message="This permanently resets all player and team career stats to zero. Match history is preserved. This cannot be undone."
        confirmLabel={busy ? 'Clearing…' : 'Clear Data'}
      />
    </div>
  );
}
