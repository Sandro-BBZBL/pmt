'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Eye, EyeOff, Copy, Trash2, Search, KeyRound, Globe, User } from 'lucide-react';
import { passwordsApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function PasswordsPage() {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<number, string>>({});
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: '', username: '', password: '', url: '', notes: '', category: '',
  });

  useEffect(() => { fetchEntries(); }, [search]);

  const fetchEntries = async () => {
    try {
      const params: any = {};
      if (search) params.search = search;
      const res = await passwordsApi.getAll(params);
      setEntries(res.data.data);
    } catch {} finally { setLoading(false); }
  };

  const togglePassword = async (id: number) => {
    if (visiblePasswords[id]) {
      setVisiblePasswords(prev => { const n = {...prev}; delete n[id]; return n; });
      return;
    }
    setLoadingId(id);
    try {
      const res = await passwordsApi.getById(id);
      setVisiblePasswords(prev => ({ ...prev, [id]: res.data.data.password }));
    } catch { toast.error('Failed to decrypt'); }
    finally { setLoadingId(null); }
  };

  const copyPassword = async (id: number) => {
    try {
      let pwd = visiblePasswords[id];
      if (!pwd) {
        const res = await passwordsApi.getById(id);
        pwd = res.data.data.password;
      }
      await navigator.clipboard.writeText(pwd);
      toast.success('Password copied!');
    } catch { toast.error('Failed to copy'); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await passwordsApi.create(form);
      toast.success('Entry saved!');
      setShowModal(false);
      setForm({ title: '', username: '', password: '', url: '', notes: '', category: '' });
      fetchEntries();
    } catch (error: any) { toast.error(error.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this password entry?')) return;
    try { await passwordsApi.delete(id); toast.success('Deleted'); fetchEntries(); }
    catch { toast.error('Failed'); }
  };

  const categories = ['Email', 'Social Media', 'Cloud Service', 'Banking', 'Development', 'Server', 'Other'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-brand-500" /> Password Vault
          </h1>
          <p className="text-surface-500 text-sm mt-1">Securely store and manage credentials</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Entry
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input type="text" placeholder="Search passwords..." className="input pl-10"
               value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {entries.map((entry) => (
          <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="card-hover p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-surface-900">{entry.title}</h3>
                {entry.category && (
                  <span className="status-pill bg-brand-50 text-brand-600 mt-1">{entry.category}</span>
                )}
              </div>
              <button onClick={() => handleDelete(entry.id)}
                      className="p-1 rounded hover:bg-red-50 text-surface-400 hover:text-danger transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            {entry.username && (
              <div className="flex items-center gap-2 text-sm text-surface-600 mb-2">
                <User className="w-3.5 h-3.5 text-surface-400" /> {entry.username}
              </div>
            )}
            {entry.url && (
              <div className="flex items-center gap-2 text-sm text-surface-500 mb-3">
                <Globe className="w-3.5 h-3.5 text-surface-400" />
                <a href={entry.url} target="_blank" rel="noopener noreferrer"
                   className="hover:text-brand-500 truncate transition-colors">{entry.url}</a>
              </div>
            )}
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-50 border border-surface-100">
              <span className="flex-1 font-mono text-sm text-surface-600 truncate">
                {visiblePasswords[entry.id] || '••••••••••••'}
              </span>
              <button onClick={() => togglePassword(entry.id)}
                      className="p-1 rounded hover:bg-surface-200 text-surface-400 transition-colors"
                      disabled={loadingId === entry.id}>
                {visiblePasswords[entry.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button onClick={() => copyPassword(entry.id)}
                      className="p-1 rounded hover:bg-surface-200 text-surface-400 transition-colors">
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
        {entries.length === 0 && !loading && (
          <div className="col-span-full text-center py-12 text-surface-400">
            <KeyRound className="w-12 h-12 mx-auto mb-3 text-surface-300" />
            <p>No password entries yet.</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
             onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-2xl p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold text-surface-900 mb-6">New Password Entry</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="label">Title *</label>
                <input className="input" required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} /></div>
              <div><label className="label">Username</label>
                <input className="input" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} /></div>
              <div><label className="label">Password *</label>
                <input type="password" className="input" required value={form.password}
                       onChange={(e) => setForm({...form, password: e.target.value})} /></div>
              <div><label className="label">URL</label>
                <input className="input" value={form.url} onChange={(e) => setForm({...form, url: e.target.value})} /></div>
              <div><label className="label">Category</label>
                <select className="input" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
                  <option value="">None</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select></div>
              <div><label className="label">Notes</label>
                <textarea className="input min-h-[60px]" value={form.notes}
                          onChange={(e) => setForm({...form, notes: e.target.value})} /></div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Entry</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
