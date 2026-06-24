import { NavLink, Outlet } from 'react-router-dom';
import {
  FiGrid,
  FiUsers,
  FiShield,
  FiTarget,
  FiBarChart2,
  FiAward,
  FiClock,
  FiSettings,
} from 'react-icons/fi';
import Branding from './Branding';

const NAV = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/players', label: 'Players', icon: FiUsers },
  { to: '/teams', label: 'Teams', icon: FiShield },
  { to: '/matches', label: 'Matches', icon: FiTarget },
  { to: '/statistics', label: 'Stats', icon: FiBarChart2 },
  { to: '/leaderboard', label: 'Ranks', icon: FiAward },
  { to: '/history', label: 'History', icon: FiClock },
];

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src="/snooker-logo.png" alt="Snooker Century Scoring" className="h-10 w-10 object-contain" />
      <span className="text-lg font-extrabold leading-tight text-felt-dark">
        Century<span className="text-felt-light">Scoring</span>
      </span>
    </div>
  );
}

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-gray-200 bg-white p-4 md:flex">
        <div className="px-2 py-3">
          <Logo />
        </div>
        <nav className="mt-4 flex-1 space-y-1">
          {[...NAV, { to: '/settings', label: 'Settings', icon: FiSettings }].map(
            ({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    isActive ? 'bg-felt text-white' : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <Icon size={18} /> {label}
              </NavLink>
            )
          )}
        </nav>
        <div className="border-t border-gray-100 pt-3">
          <Branding />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:hidden">
        <Logo />
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `rounded-full p-2 ${isActive ? 'text-felt' : 'text-gray-500'} hover:bg-gray-100`
          }
        >
          <FiSettings size={20} />
        </NavLink>
      </header>

      {/* Main content */}
      <main className="px-4 pb-24 pt-4 md:ml-60 md:px-8 md:pb-8">
        <Outlet />
        {/* App-wide footer credit (shown on mobile where there's no sidebar) */}
        <Branding className="mt-10 md:hidden" />
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-7 border-t border-gray-200 bg-white md:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ${
                isActive ? 'text-felt' : 'text-gray-400'
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
