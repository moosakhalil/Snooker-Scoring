import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiPlay, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { MatchAPI, PlayerAPI, TeamAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';

const LIMIT_TYPES = [
  { value: 'unlimited', label: 'Unlimited' },
  { value: 'target', label: 'Target Score' },
  { value: 'frames', label: 'Fixed Frames' },
  { value: 'innings', label: 'Fixed Innings' },
];

export default function MatchSetupPage() {
  const navigate = useNavigate();
  const [players, setPlayers] = useState(null);
  const [teams, setTeams] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    date: new Date().toISOString().slice(0, 10),
    location: '',
    notes: '',
    mode: 'solo',
    limitType: 'unlimited',
    limitValue: 0,
    settings: { missTracking: true, foulTracking: true, breakTracking: true, statsTracking: true },
  });

  const [soloPlayers, setSoloPlayers] = useState([]);
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [membersA, setMembersA] = useState([]);
  const [membersB, setMembersB] = useState([]);
  const [turnAllocation, setTurnAllocation] = useState('auto'); // 'auto' | 'manual'

  useEffect(() => {
    PlayerAPI.list().then(setPlayers);
    TeamAPI.list().then(setTeams);
  }, []);

  const teamById = (id) => teams.find((t) => t._id === id);

  // Default-select all members when a team is chosen
  useEffect(() => {
    const t = teamById(teamA);
    setMembersA(t ? t.members.map((m) => m._id) : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamA]);
  useEffect(() => {
    const t = teamById(teamB);
    setMembersB(t ? t.members.map((m) => m._id) : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamB]);

  const toggle = (arr, setArr, id) =>
    setArr(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);

  // Reorder a member within its team's turn sequence (manual allocation)
  const moveMember = (arr, setArr, index, dir) => {
    const j = index + dir;
    if (j < 0 || j >= arr.length) return;
    const next = [...arr];
    [next[index], next[j]] = [next[j], next[index]];
    setArr(next);
  };

  const setSetting = (k) =>
    setForm((f) => ({ ...f, settings: { ...f.settings, [k]: !f.settings[k] } }));

  // Switching limit type; pre-fill a recommended target (20) when choosing Target Score.
  const selectLimit = (value) =>
    setForm((f) => ({
      ...f,
      limitType: value,
      limitValue: value === 'target' && !Number(f.limitValue) ? 20 : f.limitValue,
    }));

  const submit = async (e) => {
    e.preventDefault();

    const payload = { ...form, limitValue: Number(form.limitValue) || 0 };
    if (form.mode === 'solo') {
      if (soloPlayers.length < 2) return toast.error('Select at least 2 players');
      payload.players = soloPlayers;
    } else {
      if (!teamA || !teamB) return toast.error('Select both teams');
      if (teamA === teamB) return toast.error('Teams must be different');
      if (membersA.length === 0 || membersB.length === 0) return toast.error('Each team needs at least one member');
      payload.teams = [
        { team: teamA, side: 'A', members: membersA },
        { team: teamB, side: 'B', members: membersB },
      ];
      payload.turnAllocation = turnAllocation;
    }

    setSaving(true);
    try {
      const match = await MatchAPI.create(payload);
      toast.success('Match created');
      navigate(`/matches?highlight=${match._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create match');
    } finally {
      setSaving(false);
    }
  };

  if (!players) return <Spinner />;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="New Match"
        subtitle="Configure your match before starting."
        action={<button onClick={() => navigate(-1)} className="btn-secondary"><FiArrowLeft /> Back</button>}
      />

      <form onSubmit={submit} className="space-y-5">
        {/* Match details */}
        <section className="card space-y-3">
          <h2 className="font-bold text-felt-dark">Match Details</h2>
          <div>
            <label className="label">Match Name *</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Date</label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </section>

        {/* Game mode */}
        <section className="card space-y-3">
          <h2 className="font-bold text-felt-dark">Game Mode</h2>
          <div className="grid grid-cols-2 gap-2">
            {['solo', 'team'].map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setForm({ ...form, mode: m })}
                className={`rounded-lg border-2 px-4 py-3 font-semibold capitalize transition ${
                  form.mode === m ? 'border-felt bg-felt/10 text-felt' : 'border-gray-200 text-gray-500'
                }`}
              >
                {m} Mode
              </button>
            ))}
          </div>
        </section>

        {/* Limit type */}
        <section className="card space-y-3">
          <h2 className="font-bold text-felt-dark">Match Limit</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LIMIT_TYPES.map((lt) => (
              <button
                type="button"
                key={lt.value}
                onClick={() => selectLimit(lt.value)}
                className={`rounded-lg border-2 px-2 py-2 text-sm font-semibold transition ${
                  form.limitType === lt.value ? 'border-felt bg-felt/10 text-felt' : 'border-gray-200 text-gray-500'
                }`}
              >
                {lt.label}
              </button>
            ))}
          </div>

          {form.limitType === 'target' && (
            <div className="rounded-lg bg-felt/5 p-3">
              <label className="label">Winning Target Score</label>
              <input
                type="number"
                min={1}
                className="input"
                value={form.limitValue}
                onChange={(e) => setForm({ ...form, limitValue: e.target.value })}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[20, 30, 50, 100, 147].map((v) => (
                  <button
                    type="button"
                    key={v}
                    onClick={() => setForm({ ...form, limitValue: v })}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${Number(form.limitValue) === v ? 'bg-felt text-white' : 'bg-white text-felt-dark border border-gray-200'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-500">
                First {form.mode === 'team' ? 'team' : 'player'} to reach this score wins — the match ends automatically. Recommended: <strong>20</strong>.
              </p>
              <p className="mt-1 text-[11px] text-gray-400">
                Ball values — Red 1 · Yellow 2 · Green 3 · Brown 4 · Blue 5 · Pink 6 · Black 7.
              </p>
            </div>
          )}

          {(form.limitType === 'frames' || form.limitType === 'innings') && (
            <div>
              <label className="label">{form.limitType === 'frames' ? 'Number of Frames' : 'Number of Innings'}</label>
              <input type="number" min={1} className="input" value={form.limitValue} onChange={(e) => setForm({ ...form, limitValue: e.target.value })} />
            </div>
          )}
        </section>

        {/* Settings */}
        <section className="card space-y-2">
          <h2 className="font-bold text-felt-dark">Tracking Settings</h2>
          {[
            ['missTracking', 'Miss Tracking'],
            ['foulTracking', 'Foul Tracking'],
            ['breakTracking', 'Break / Century Tracking'],
            ['statsTracking', 'Statistics Tracking'],
          ].map(([k, label]) => (
            <label key={k} className="flex cursor-pointer items-center justify-between rounded-lg px-1 py-1.5">
              <span className="text-sm text-gray-700">{label}</span>
              <input type="checkbox" checked={form.settings[k]} onChange={() => setSetting(k)} className="h-5 w-5 accent-felt" />
            </label>
          ))}
        </section>

        {/* Participants */}
        <section className="card space-y-3">
          <h2 className="font-bold text-felt-dark">Participants</h2>
          {form.mode === 'solo' ? (
            <div>
              <label className="label">Select Players ({soloPlayers.length} selected, turn order = selection order)</label>
              <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-gray-200 p-2">
                {players.length === 0 && <p className="p-2 text-sm text-gray-400">No players yet.</p>}
                {players.map((p) => {
                  const idx = soloPlayers.indexOf(p._id);
                  return (
                    <label key={p._id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-50">
                      <input type="checkbox" checked={idx > -1} onChange={() => toggle(soloPlayers, setSoloPlayers, p._id)} className="h-4 w-4 accent-felt" />
                      <span className="text-sm">{p.name}{p.nickname ? ` (${p.nickname})` : ''}</span>
                      {idx > -1 && <span className="badge ml-auto bg-felt text-white">#{idx + 1}</span>}
                    </label>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              {/* Turn allocation */}
              <div>
                <label className="label">Turn Allocation</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['auto', 'Automatic', 'System alternates A → B'],
                    ['manual', 'Manual', 'You set the order'],
                  ].map(([val, title, desc]) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setTurnAllocation(val)}
                      className={`rounded-lg border-2 px-3 py-2 text-left transition ${
                        turnAllocation === val ? 'border-felt bg-felt/10' : 'border-gray-200'
                      }`}
                    >
                      <span className={`block text-sm font-bold ${turnAllocation === val ? 'text-felt' : 'text-gray-600'}`}>{title}</span>
                      <span className="block text-xs text-gray-500">{desc}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 rounded-lg bg-felt/5 px-3 py-2 text-xs text-gray-600">
                  🔄 Either way, turns always alternate <strong>one player from Team A, then one from Team B</strong>.
                  {turnAllocation === 'manual' && ' Use the arrows to set each side’s order below.'}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <TeamPicker side="A" teams={teams} value={teamA} setValue={setTeamA} members={membersA} toggle={(id) => toggle(membersA, setMembersA, id)} teamById={teamById} exclude={teamB} excludeMembers={membersB} manual={turnAllocation === 'manual'} onMove={(i, d) => moveMember(membersA, setMembersA, i, d)} />
                <TeamPicker side="B" teams={teams} value={teamB} setValue={setTeamB} members={membersB} toggle={(id) => toggle(membersB, setMembersB, id)} teamById={teamById} exclude={teamA} excludeMembers={membersA} manual={turnAllocation === 'manual'} onMove={(i, d) => moveMember(membersB, setMembersB, i, d)} />
              </div>

              {/* Turn sequence preview */}
              {teamA && teamB && (membersA.length > 0 || membersB.length > 0) && (
                <div className="rounded-lg border border-gray-200 p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Turn Sequence</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {buildSequence(membersA, membersB).map((s, i) => {
                      const name = players.find((p) => p._id === s.id)?.name || '—';
                      return (
                        <span key={i} className="flex items-center gap-1">
                          {i > 0 && <span className="text-gray-300">→</span>}
                          <span className={`badge ${s.side === 'A' ? 'bg-felt text-white' : 'bg-ball-blue text-white'}`}>
                            {name}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        <button className="btn-primary w-full py-3 text-lg" disabled={saving}>
          <FiPlay /> {saving ? 'Creating…' : 'Create Match'}
        </button>
      </form>
    </div>
  );
}

// Interleave two ordered member lists into the alternating A,B,A,B turn sequence.
function buildSequence(a, b) {
  const seq = [];
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) {
    if (a[i]) seq.push({ side: 'A', id: a[i] });
    if (b[i]) seq.push({ side: 'B', id: b[i] });
  }
  return seq;
}

function TeamPicker({ side, teams, value, setValue, members, toggle, teamById, exclude, excludeMembers = [], manual = false, onMove }) {
  const team = teamById(value);
  // A player already chosen for the other side can't also play this side.
  const selectable = team ? team.members.filter((m) => !excludeMembers.includes(m._id)) : [];
  const nameOf = (id) => team?.members.find((m) => m._id === id)?.name || '—';
  return (
    <div>
      <label className="label">Team {side}</label>
      <select className="input mb-2" value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="">Select team…</option>
        {teams.filter((t) => t._id !== exclude).map((t) => (
          <option key={t._id} value={t._id}>{t.name}</option>
        ))}
      </select>
      {team && (
        <div className="space-y-1 rounded-lg border border-gray-200 p-2">
          {selectable.length === 0 && <p className="p-1 text-xs text-gray-400">No available members in this team.</p>}
          {selectable.map((m) => (
            <label key={m._id} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-gray-50">
              <input type="checkbox" checked={members.includes(m._id)} onChange={() => toggle(m._id)} className="h-4 w-4 accent-felt" />
              {m.name}
            </label>
          ))}
        </div>
      )}

      {/* Manual ordering of this team's selected members */}
      {manual && members.length > 0 && (
        <div className="mt-2 rounded-lg bg-gray-50 p-2">
          <p className="mb-1 text-xs font-semibold text-gray-500">Order for Team {side}</p>
          {members.map((id, idx) => (
            <div key={id} className="flex items-center justify-between rounded px-1 py-1 text-sm">
              <span className="flex items-center gap-2">
                <span className="badge bg-felt text-white">{idx + 1}</span>
                {nameOf(id)}
              </span>
              <span className="flex gap-1">
                <button type="button" onClick={() => onMove(idx, -1)} disabled={idx === 0} className="rounded p-1 text-gray-500 hover:bg-gray-200 disabled:opacity-30">
                  <FiChevronUp />
                </button>
                <button type="button" onClick={() => onMove(idx, 1)} disabled={idx === members.length - 1} className="rounded p-1 text-gray-500 hover:bg-gray-200 disabled:opacity-30">
                  <FiChevronDown />
                </button>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
