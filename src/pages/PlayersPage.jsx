import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { PlayerAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const blank = { name: '', nickname: '', contactNumber: '' };

export default function PlayersPage() {
  const [players, setPlayers] = useState(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [toDelete, setToDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = (q = '') => PlayerAPI.list(q ? { search: q } : {}).then(setPlayers);

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(blank);
    setModal(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, nickname: p.nickname || '', contactNumber: p.contactNumber || '' });
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await PlayerAPI.update(editing._id, form);
        toast.success('Player updated');
      } else {
        await PlayerAPI.create(form);
        toast.success('Player created');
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
      await PlayerAPI.remove(toDelete._id);
      toast.success('Player deleted');
      setToDelete(null);
      load(search);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (!players) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Players"
        subtitle={`${players.length} player${players.length !== 1 ? 's' : ''}`}
        action={<button onClick={openCreate} className="btn-primary"><FiPlus /> Add Player</button>}
      />

      <div className="relative mb-4">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-9"
          placeholder="Search players…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {players.length === 0 ? (
        <div className="card text-center text-gray-500">No players found.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {players.map((p) => (
            <div key={p._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-felt/10 text-lg font-bold text-felt">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-felt-dark">{p.name}</p>
                    {p.nickname && <p className="text-xs text-gray-500">“{p.nickname}”</p>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(p)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
                    <FiEdit2 />
                  </button>
                  <button onClick={() => setToDelete(p)} className="rounded-lg p-2 text-red-500 hover:bg-red-50">
                    <FiTrash2 />
                  </button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <Mini label="Played" value={p.stats.matchesPlayed} />
                <Mini label="Wins" value={p.stats.wins} />
                <Mini label="Losses" value={p.stats.losses} />
                <Mini label="High Break" value={p.stats.highestBreak} />
                <Mini label="Total" value={p.stats.totalScore} />
                <Mini label="100s" value={p.stats.centuryCount} />
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? 'Edit Player' : 'Add Player'}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn-primary" form="player-form" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </>
        }
      >
        <form id="player-form" onSubmit={save} className="space-y-3">
          <div>
            <label className="label">Player Name *</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Nickname</label>
            <input className="input" value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
          </div>
          <div>
            <label className="label">Contact Number</label>
            <input className="input" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
        title="Delete Player"
        message={`Remove ${toDelete?.name}? This cannot be undone.`}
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
