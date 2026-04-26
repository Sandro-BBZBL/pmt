'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, TrendingUp, TrendingDown, DollarSign, Trash2 } from 'lucide-react';
import { financesApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function FinancesPage() {
  const [finances, setFinances] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    type: 'INCOME', category: '', amount: '', currency: 'CHF',
    description: '', date: new Date().toISOString().split('T')[0], projectId: '',
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [finRes, sumRes] = await Promise.all([
        financesApi.getAll({ pageSize: '100' }),
        financesApi.getSummary(),
      ]);
      setFinances(finRes.data.data);
      setSummary(sumRes.data.data);
    } catch {} finally { setLoading(false); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await financesApi.create(form);
      toast.success('Entry created!');
      setShowModal(false);
      setForm({ type: 'INCOME', category: '', amount: '', currency: 'CHF',
                 description: '', date: new Date().toISOString().split('T')[0], projectId: '' });
      fetchAll();
    } catch (error: any) { toast.error(error.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this entry?')) return;
    try { await financesApi.delete(id); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Failed'); }
  };

  const categories = ['Project Payment', 'Software License', 'Office Supplies', 'Equipment',
                      'Marketing', 'Salary', 'Consulting', 'Travel', 'Other'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Finances</h1>
          <p className="text-surface-500 text-sm mt-1">Track income and expenses</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Entry
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                      className="card p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <span className="text-sm font-medium text-surface-500">Total Income</span>
            </div>
            <p className="text-2xl font-bold text-success">{formatCurrency(summary.totalIncome)}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                      className="card p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-danger" />
              </div>
              <span className="text-sm font-medium text-surface-500">Total Expenses</span>
            </div>
            <p className="text-2xl font-bold text-danger">{formatCurrency(summary.totalExpenses)}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                      className="card p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-brand-500" />
              </div>
              <span className="text-sm font-medium text-surface-500">Net Profit</span>
            </div>
            <p className={`text-2xl font-bold ${summary.netProfit >= 0 ? 'text-success' : 'text-danger'}`}>
              {formatCurrency(summary.netProfit)}
            </p>
          </motion.div>
        </div>
      )}

      {/* Entries Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Project</th><th>Amount</th><th></th></tr></thead>
          <tbody>
            {finances.map((f) => (
              <tr key={f.id}>
                <td className="text-surface-600 text-sm">{formatDate(f.date)}</td>
                <td>
                  <span className={`status-pill ${f.type === 'INCOME' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    {f.type}
                  </span>
                </td>
                <td className="text-surface-900 font-medium">{f.category}</td>
                <td className="text-surface-500 text-sm max-w-xs truncate">{f.description || '—'}</td>
                <td className="text-surface-600 text-sm">{f.project?.name || '—'}</td>
                <td className={`font-bold ${f.type === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                  {f.type === 'INCOME' ? '+' : '-'}{formatCurrency(Number(f.amount))}
                </td>
                <td>
                  <button onClick={() => handleDelete(f.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-surface-400 hover:text-danger transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {finances.length === 0 && !loading && (
              <tr><td colSpan={7} className="text-center py-12 text-surface-400">No finance entries yet.</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
             onClick={() => setShowModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-2xl p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold text-surface-900 mb-6">New Finance Entry</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Type *</label>
                  <select className="input" value={form.type} onChange={(e) => setForm({...form, type: e.target.value})}>
                    <option value="INCOME">Income</option><option value="EXPENSE">Expense</option>
                  </select></div>
                <div><label className="label">Category *</label>
                  <select className="input" required value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
                    <option value="">Select...</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Amount (CHF) *</label>
                  <input type="number" step="0.01" className="input" required value={form.amount}
                         onChange={(e) => setForm({...form, amount: e.target.value})} /></div>
                <div><label className="label">Date *</label>
                  <input type="date" className="input" required value={form.date}
                         onChange={(e) => setForm({...form, date: e.target.value})} /></div>
              </div>
              <div><label className="label">Description</label>
                <textarea className="input min-h-[60px]" value={form.description}
                          onChange={(e) => setForm({...form, description: e.target.value})} /></div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Entry</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
