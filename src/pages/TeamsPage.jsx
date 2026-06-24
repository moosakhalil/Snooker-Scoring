import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { TeamAPI, PlayerAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function TeamsPage() {
  const [teams, setTeams] = useState(null);
  const [allPlayers, setAllPlayers] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', members: [] });
  const [toDelete, setToDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = (q = '') => TeamAPI.list(q ? { search: q } : {}).then(setTeams);

  useEffect(() => {
    load();
    PlayerAPI.list().then(setAllPlayers);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', members: [] });
    setModal(true);
  };
  const openEdit = (t) => {
    setEditing(t);
    setForm({ name: t.name, members: t.members.map((m) => m._id) });
    setModal(true);
  };

  const toggleMember = (id) =>
    setForm((f) => ({
      ...f,
      members: f.members.includes(id) ? f.members.filter((x) => x !== id) : [...f.members, id],
    }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, members: form.members };
      if (editing) {
        await TeamAPI.update(editing._id, payload);
        toast.success('Team updated');
      } else {
        await TeamAPI.create(payload);
        toast.success('Team created');
      }
      setModal(false);
      load(search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await TeamAPI.remove(toDelete._id);
      toast.success('Team deleted');
      setToDelete(null);
      load(search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (!teams) return <Spinner />;

  // A player may only belong to one team — hide players already on another team
  // (but always keep the team currently being edited's own members visible).
  const takenIds = new Set();
  teams.forEach((t) => {
    if (editing && t._id === editing._id) return;
    t.members.forEach((m) => takenIds.add(m._id));
  });
  const availablePlayers = allPlayers.filter(
    (p) => !takenIds.has(p._id) || form.members.includes(p._id)
  );

  return (
    <div>
      <PageHeader
        title="Teams"
        subtitle={`${teams.length} team${teams.length !== 1 ? 's' : ''}`}
        action={<button onClick={openCreate} className="btn-primary"><FiPlus /> Add Team</button>}
      />

      <div className="relative mb-4">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input pl-9" placeholder="Search teams…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {teams.length === 0 ? (
        <div className="card text-center text-gray-500">No teams found.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <div key={t._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-ball-blue/10 text-lg font-bold text-ball-blue">
                    {t.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-felt-dark">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.members.length} members</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(t)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><FiEdit2 /></button>
                  <button onClick={() => setToDelete(t)} className="rounded-lg p-2 text-red-500 hover:bg-red-50"><FiTrash2 /></button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {t.members.map((m) => (
                  <span key={m._id} className="badge bg-gray-100 text-gray-600">{m.name}</span>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <Mini label="Matches" value={t.stats.totalMatches} />
                <Mini label="Wins" value={t.stats.wins} />
                <Mini label="Losses" value={t.stats.losses} />
                <Mini label="Score" value={t.stats.totalTeamScore} />
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? 'Edit Team' : 'Add Team'}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn-primary" form="team-form" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </>
        }
      >
        <form id="team-form" onSubmit={save} className="space-y-3">
          <div>
            <label className="label">Team Name *</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Members ({form.members.length} selected)</label>
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-gray-200 p-2">
              {allPlayers.length === 0 && <p className="p-2 text-sm text-gray-400">No players yet — add players first.</p>}
              {allPlayers.length > 0 && availablePlayers.length === 0 && (
                <p className="p-2 text-sm text-gray-400">All players are already assigned to other teams.</p>
              )}
              {availablePlayers.map((p) => (
                <label key={p._id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-50">
                  <input type="checkbox" checked={form.members.includes(p._id)} onChange={() => toggleMember(p._id)} className="h-4 w-4 accent-felt" />
                  <span className="text-sm">{p.name}{p.nickname ? ` (${p.nickname})` : ''}</span>
                </label>
              ))}
            </div>
            <p className="mt-1 text-xs text-gray-400">Players already on another team are hidden.</p>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
        title="Delete Team"
        message={`Remove ${toDelete?.name}?`}
      />
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 py-1.5">
      <p className="text-sm font-bold text-felt-dark">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-gray-400">{label}</p>
    </div>
  );
}
