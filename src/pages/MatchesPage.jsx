import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiPlus, FiPlay, FiTrash2, FiDownload, FiEye, FiSearch } from 'react-icons/fi';
import { MatchAPI, ReportAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import ConfirmDialog from '../components/ConfirmDialog';

const STATUS = [
  { value: '', label: 'All' },
  { value: 'live', label: 'Live' },
  { value: 'setup', label: 'Setup' },
  { value: 'completed', label: 'Completed' },
];

const statusBadge = {
  live: 'bg-ball-red text-white',
  setup: 'bg-amber-100 text-amber-700',
  completed: 'bg-felt/10 text-felt',
};

export default function MatchesPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const highlight = params.get('highlight');

  const [matches, setMatches] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = () => {
    const q = {};
    if (status) q.status = status;
    if (search) q.search = search;
    return MatchAPI.list(q).then(setMatches);
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search]);

  const start = async (m) => {
    try {
      await MatchAPI.start(m._id);
      navigate(`/matches/${m._id}/live`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start match');
    }
  };

  const remove = async () => {
    try {
      await MatchAPI.remove(toDelete._id);
      toast.success('Match deleted');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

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

  if (!matches) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Matches"
        subtitle={`${matches.length} match${matches.length !== 1 ? 'es' : ''}`}
        action={<Link to="/matches/new" className="btn-primary"><FiPlus /> New Match</Link>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search matches…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1 rounded-lg bg-white p-1 shadow-sm">
          {STATUS.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatus(s.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold ${status === s.value ? 'bg-felt text-white' : 'text-gray-500'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="card text-center text-gray-500">No matches found.</div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => (
            <div key={m._id} className={`card ${highlight === m._id ? 'ring-2 ring-felt' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-felt-dark">{m.name}</p>
                    <span className={`badge capitalize ${statusBadge[m.status]}`}>{m.status}</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(m.date).toLocaleDateString()} · {m.mode === 'solo' ? 'Solo' : 'Team'} · {m.participants.length} players
                    {m.location ? ` · ${m.location}` : ''}
                  </p>
                  {m.status === 'completed' && (
                    <p className="mt-1 text-sm font-semibold text-felt">🏆 {m.winner?.label} ({m.finalScore})</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {m.status === 'setup' && (
                    <button onClick={() => start(m)} className="btn-primary"><FiPlay /> Start</button>
                  )}
                  {m.status === 'live' && (
                    <Link to={`/matches/${m._id}/live`} className="btn-primary"><FiPlay /> Continue</Link>
                  )}
                  {m.status === 'completed' && (
                    <>
                      <Link to={`/matches/${m._id}/live`} className="btn-secondary"><FiEye /> View</Link>
                      <button onClick={() => downloadPdf(m)} className="btn-secondary"><FiDownload /> PDF</button>
                    </>
                  )}
                  <button onClick={() => setToDelete(m)} className="rounded-lg p-2 text-red-500 hover:bg-red-50"><FiTrash2 /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
        title="Delete Match"
        message={`Delete "${toDelete?.name}"? ${toDelete?.status === 'completed' ? 'Player & team stats will be rolled back.' : ''}`}
      />
    </div>
  );
}
