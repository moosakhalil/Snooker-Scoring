import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FiRotateCcw,
  FiSkipForward,
  FiSlash,
  FiAlertTriangle,
  FiFlag,
  FiCheckCircle,
  FiArrowLeft,
  FiEdit2,
} from 'react-icons/fi';
import { MatchAPI } from '../services/api';
import Spinner from '../components/Spinner';
import BallButton from '../components/BallButton';
import Modal from '../components/Modal';

const BALLS = [
  ['red', 1],
  ['yellow', 2],
  ['green', 3],
  ['brown', 4],
  ['blue', 5],
  ['pink', 6],
  ['black', 7],
];

// Each team gets its own colour so the two sides are easy to tell apart.
// Team A = green (felt), Team B = blue. Solo players fall back to green.
const TEAM_THEME = {
  A: { avatar: 'bg-felt/10 text-felt', badge: 'bg-felt/10 text-felt-dark', border: 'border-l-felt', ring: 'ring-felt', fill: 'bg-felt' },
  B: { avatar: 'bg-ball-blue/10 text-ball-blue', badge: 'bg-ball-blue/10 text-ball-blue', border: 'border-l-ball-blue', ring: 'ring-ball-blue', fill: 'bg-ball-blue' },
};
const themeFor = (side) => TEAM_THEME[side] || TEAM_THEME.A;

function useTimer(startTime, running) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!startTime) return;
    const calc = () => setElapsed(Math.max(0, Math.floor((Date.now() - new Date(startTime)) / 1000)));
    calc();
    if (!running) return;
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [startTime, running]);
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  const h = Math.floor(m / 60);
  return `${h ? `${h}:` : ''}${String(h ? m % 60 : m).padStart(h ? 2 : 1, '0')}:${String(s).padStart(2, '0')}`;
}

export default function LiveScoringPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [busy, setBusy] = useState(false);
  const [foulOpen, setFoulOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const prevBreak = useRef(0);
  const prevAch = useRef(0);

  const load = () => MatchAPI.get(id).then(setMatch).catch(() => toast.error('Match not found'));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const timer = useTimer(match?.startTime, match?.status === 'live');

  if (!match) return <Spinner full />;

  const activeId = match.turnOrder?.[match.currentTurnIndex];
  const active = match.participants.find((p) => String(p.player._id) === String(activeId));
  const teamTotals = { A: 0, B: 0 };
  match.participants.forEach((p) => p.teamSide && (teamTotals[p.teamSide] += p.score));
  const teamName = (side) => match.teams.find((t) => t.side === side)?.team?.name || `Team ${side}`;
  const canControl = match.status === 'live';

  // Order players by their position in the turn rotation (alternating A → B → A → B…).
  // Falls back to score order before the match has started / has no turn order.
  const turnPos = (p) => {
    const i = match.turnOrder?.findIndex((id) => String(id) === String(p.player._id));
    return i === -1 || i === undefined ? 999 : i;
  };
  const scoreboard =
    match.turnOrder?.length
      ? [...match.participants].sort((a, b) => turnPos(a) - turnPos(b))
      : [...match.participants].sort((a, b) => b.score - a.score);

  const ballValue = (color) =>
    match.ballValues && match.ballValues[color] != null ? match.ballValues[color] : color;

  const detectAchievements = (updated) => {
    // milestone toast on break crossing
    const cb = updated.currentBreak;
    if (cb >= 100 && prevBreak.current < 100) toast.success('💯 Century break!');
    else if (cb >= 50 && prevBreak.current < 50) toast.info('🔥 Half-century (50+) break!');
    prevBreak.current = cb;
    // recorded achievement (on break end)
    if (updated.achievements.length > prevAch.current) {
      const a = updated.achievements[updated.achievements.length - 1];
      const name = updated.participants.find((p) => String(p.player._id) === String(a.player))?.player?.name;
      toast.success(`🏆 ${name} recorded a ${a.type === 'century' ? 'Century' : 'Half-Century'} (${a.breakValue})!`);
    }
    prevAch.current = updated.achievements.length;
  };

  const act = async (body) => {
    if (busy) return;
    setBusy(true);
    try {
      const updated = await MatchAPI.action(id, body);
      detectAchievements(updated);
      // Target-score reached → backend auto-completes the match
      if (updated.status === 'completed' && match.status === 'live') {
        toast.success(`🎯 Target reached! Winner: ${updated.winner?.label}`);
      }
      setMatch(updated);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  const endMatch = async () => {
    setBusy(true);
    try {
      const done = await MatchAPI.end(id);
      setMatch(done);
      setEndOpen(false);
      toast.success(`Match ended — ${done.winner?.label}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not end match');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <button onClick={() => navigate('/matches')} className="btn-secondary"><FiArrowLeft /> Matches</button>
        <div className="text-center">
          <p className="font-bold text-felt-dark">{match.name}</p>
          <p className="text-xs text-gray-500">
            {match.status === 'live' ? '🔴 Live' : match.status === 'completed' ? 'Completed' : 'Setup'} · ⏱ {timer}
          </p>
        </div>
        {canControl ? (
          <button onClick={() => setEndOpen(true)} className="btn-danger"><FiFlag /> End</button>
        ) : (
          <span className="w-20" />
        )}
      </div>

      {/* Completed banner */}
      {match.status === 'completed' && (
        <div className="mb-4 rounded-2xl bg-gradient-to-br from-felt-dark to-felt-light p-5 text-center text-white shadow-md">
          <p className="text-sm uppercase tracking-wide opacity-80">Winner</p>
          <p className="text-3xl font-extrabold">🏆 {match.winner?.label}</p>
          <p className="mt-1 opacity-90">Final Score: {match.finalScore}</p>
        </div>
      )}

      {/* Team totals (team mode) */}
      {match.mode === 'team' && (
        <div className="mb-4 grid grid-cols-2 gap-3">
          {['A', 'B'].map((side) => {
            const isActiveSide = active?.teamSide === side && match.status === 'live';
            const theme = themeFor(side);
            return (
              <div
                key={side}
                className={`rounded-2xl border-l-4 p-4 text-center shadow-sm transition ${theme.border} ${
                  isActiveSide ? `${theme.fill} text-white` : 'bg-white'
                }`}
              >
                <p className={`text-xs font-semibold uppercase tracking-wide ${isActiveSide ? 'text-white/70' : 'text-gray-500'}`}>
                  {teamName(side)}
                </p>
                <p className={`text-4xl font-extrabold ${isActiveSide ? 'text-white' : 'text-felt-dark'}`}>
                  {teamTotals[side]}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Active player + current break */}
      {match.status === 'live' && active && (
        <div className="mb-4 rounded-2xl bg-gradient-to-br from-[#063d21] to-felt p-5 text-white shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-white/60">Now Playing</p>
              <p className="text-2xl font-extrabold">
                {active.player.name}
                {active.teamSide ? <span className="ml-2 text-sm font-semibold text-white/70">[{teamName(active.teamSide)}]</span> : null}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-white/60">Break</p>
              <p className={`text-5xl font-extrabold leading-none ${match.currentBreak >= 100 ? 'text-ball-yellow' : match.currentBreak >= 50 ? 'text-ball-pink' : ''}`}>
                {match.currentBreak}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Scoreboard — shown in turn order (alternating sides) during play */}
      {match.status === 'live' && (
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Turn order</p>
      )}
      <div className="mb-4 space-y-2">
        {scoreboard.map((p, i) => {
          const isActive = String(p.player._id) === String(activeId) && match.status === 'live';
          const theme = themeFor(p.teamSide);
          return (
            <div
              key={p.player._id}
              className={`card flex items-center justify-between py-3 ${p.teamSide ? `border-l-4 ${theme.border}` : ''} ${
                isActive ? `ring-2 ${theme.ring}` : ''
              }`}
            >
              <div className="flex items-center gap-3">
                {match.status === 'live' && (
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${isActive ? `${theme.fill} text-white` : 'bg-gray-100 text-gray-500'}`}>
                    {i + 1}
                  </span>
                )}
                <div className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${theme.avatar}`}>
                  {p.player.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-felt-dark">
                    {p.player.name}{' '}
                    {p.teamSide && <span className={`badge ${theme.badge}`}>{teamName(p.teamSide)}</span>}
                  </p>
                  <p className="text-xs text-gray-500">
                    HB {p.highestBreak} · 100s {p.centuryCount} · 50s {p.halfCenturyCount}
                    {match.settings.foulTracking ? ` · Fouls ${p.foulCount}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-3xl font-extrabold text-felt-dark">{p.score}</p>
                {canControl && (
                  <button onClick={() => { setEditOpen(p); }} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"><FiEdit2 size={16} /></button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      {canControl ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">
            Tap a ball to pot
          </p>
          <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-7 md:gap-2.5">
            {BALLS.map(([color]) => (
              <BallButton key={color} color={color} value={ballValue(color)} disabled={busy} onClick={() => act({ type: 'pot', ball: color })} />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {match.settings.missTracking && (
              <button onClick={() => act({ type: 'miss' })} disabled={busy} className="btn-secondary py-3 text-base"><FiSlash /> Miss</button>
            )}
            {match.settings.foulTracking && (
              <button onClick={() => setFoulOpen(true)} disabled={busy} className="btn py-3 text-base bg-amber-100 text-amber-700 hover:bg-amber-200"><FiAlertTriangle /> Foul</button>
            )}
            <button onClick={() => act({ type: 'endBreak' })} disabled={busy} className="btn-secondary py-3 text-base"><FiCheckCircle /> End Break</button>
            <button onClick={() => act({ type: 'nextPlayer' })} disabled={busy} className="btn-secondary py-3 text-base"><FiSkipForward /> Next</button>
            <button onClick={() => act({ type: 'undo' })} disabled={busy} className="btn-danger col-span-2 py-3 text-base sm:col-span-4"><FiRotateCcw /> Undo Last Action</button>
          </div>
        </div>
      ) : null}

      {/* Foul modal */}
      <Modal open={foulOpen} onClose={() => setFoulOpen(false)} title="Foul — Select Value" size="sm">
        <div className="grid grid-cols-4 gap-3">
          {[4, 5, 6, 7].map((v) => (
            <button
              key={v}
              onClick={() => { setFoulOpen(false); act({ type: 'foul', foulValue: v }); }}
              className="rounded-xl bg-amber-100 py-6 text-2xl font-extrabold text-amber-700 hover:bg-amber-200"
            >
              {v}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-gray-500">Foul points are awarded to the next player.</p>
      </Modal>

      {/* Edit score modal */}
      <EditScoreModal match={match} participant={editOpen} onClose={() => setEditOpen(false)} onSaved={setMatch} />

      {/* End confirm */}
      <Modal
        open={endOpen}
        onClose={() => setEndOpen(false)}
        title="End Match?"
        size="sm"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setEndOpen(false)}>Cancel</button>
            <button className="btn-danger" onClick={endMatch} disabled={busy}>{busy ? 'Ending…' : 'End Match'}</button>
          </>
        }
      >
        <p className="text-gray-600">This finalizes scores, determines the winner, and updates all statistics.</p>
      </Modal>
    </div>
  );
}

function EditScoreModal({ match, participant, onClose, onSaved }) {
  const [fields, setFields] = useState(null);
  useEffect(() => {
    if (participant)
      setFields({
        score: participant.score,
        highestBreak: participant.highestBreak,
        centuryCount: participant.centuryCount,
        halfCenturyCount: participant.halfCenturyCount,
        missCount: participant.missCount,
        foulCount: participant.foulCount,
      });
  }, [participant]);

  if (!participant || !fields) return null;

  const save = async () => {
    try {
      const updated = await MatchAPI.editScore(match._id, { playerId: participant.player._id, fields });
      onSaved(updated);
      toast.success('Score corrected');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Edit failed');
    }
  };

  const F = ([key, label]) => (
    <div key={key}>
      <label className="label">{label}</label>
      <input type="number" className="input" value={fields[key]} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} />
    </div>
  );

  return (
    <Modal
      open={!!participant}
      onClose={onClose}
      title={`Edit — ${participant.player.name}`}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save}>Save</button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {[
          ['score', 'Score'],
          ['highestBreak', 'Highest Break'],
          ['centuryCount', 'Centuries'],
          ['halfCenturyCount', 'Half-Centuries'],
          ['missCount', 'Misses'],
          ['foulCount', 'Fouls'],
        ].map(F)}
      </div>
    </Modal>
  );
}
