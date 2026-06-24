import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiDownload, FiSearch } from 'react-icons/fi';
import { MatchAPI, ReportAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';

const FILTERS = ['All', 'Today', 'This Week', 'This Month'];

function rangeFor(filter) {
  const now = new Date();
  const start = new Date(now);
  if (filter === 'Today') start.setHours(0, 0, 0, 0);
  else if (filter === 'This Week') {
    start.setDate(now.getDate() - now.getDay());
    start.setHours(0, 0, 0, 0);
  } else if (filter === 'This Month') {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else return {};
  return { from: start.toISOString() };
}

export default function HistoryPage() {
  const [matches, setMatches] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const load = () => {
    const q = { status: 'completed', ...rangeFor(filter) };
    if (search) q.search = search;
    return MatchAPI.list(q).then(setMatches);
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filter]);

  const downloadPdf = async (m) => {
    try {
      const blob = await ReportAPI.matchPdf(m._id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${m.name.replace(/[^a-z0-9]/gi, '_')}_report.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Could not generate report');
    }
  };

  const participantNames = (m) =>
    m.mode === 'team'
      ? m.teams.map((t) => t.team?.name).filter(Boolean).join(' vs ')
      : m.participants.map((p) => p.player?.name).filter(Boolean).join(', ');

  return (
    <div>
      <PageHeader title="Match History" subtitle="All completed matches." />

      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by match name…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-lg bg-white p-1 shadow-sm">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold ${filter === f ? 'bg-felt text-white' : 'text-gray-500'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {!matches ? (
        <Spinner />
      ) : matches.length === 0 ? (
        <div className="card text-center text-gray-500">No matches in this period.</div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => (
            <div key={m._id} className="card flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-felt-dark">{m.name}</p>
                <p className="truncate text-xs text-gray-500">
                  {new Date(m.date).toLocaleDateString()} · {m.mode === 'solo' ? 'Solo' : 'Team'} · {participantNames(m)}
                </p>
                <p className="mt-1 text-sm font-semibold text-felt">🏆 {m.winner?.label} · {m.finalScore}</p>
              </div>
              <button onClick={() => downloadPdf(m)} className="btn-secondary"><FiDownload /> PDF</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
