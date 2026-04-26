'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Building2, Mail, Phone } from 'lucide-react';
import { customersApi } from '@/lib/api';
import { getStatusLabel, formatDate } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', company: '', address: '', notes: '', status: 'ACTIVE',
  });

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const fetchCustomers = async () => {
    try {
      const params: any = { pageSize: '100' };
      if (search) params.search = search;
      const res = await customersApi.getAll(params);
      setCustomers(res.data.data);
    } catch { } finally { setLoading(false); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await customersApi.create(form);
      toast.success('Customer created!');
      setShowModal(false);
      setForm({ name: '', email: '', phone: '', company: '', address: '', notes: '', status: 'ACTIVE' });
      fetchCustomers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create customer');
    }
  };

  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-emerald-50 text-emerald-700',
    INACTIVE: 'bg-gray-100 text-gray-600',
    LEAD: 'bg-amber-50 text-amber-700',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Customers</h1>
          <p className="text-surface-500 text-sm mt-1">{customers.length} customers</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Customer
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input type="text" placeholder="Search customers..." className="input pl-10"
               value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr><th>Customer</th><th>Company</th><th>Contact</th><th>Status</th><th>Projects</th><th>Created</th></tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>
                  <Link href={`/customers/${c.id}`} className="font-medium text-surface-900 hover:text-brand-500 transition-colors">
                    {c.name}
                  </Link>
                </td>
                <td className="text-surface-600">{c.company || '—'}</td>
                <td>
                  <div className="flex items-center gap-3 text-surface-500 text-xs">
                    {c.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{c.email}</span>}
                    {c.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{c.phone}</span>}
                  </div>
                </td>
                <td>
                  <span className={`status-pill ${statusColors[c.status] || ''}`}>
                    {getStatusLabel(c.status)}
                  </span>
                </td>
                <td className="text-surface-600 font-medium">{c._count?.projects || 0}</td>
                <td className="text-surface-500 text-sm">{formatDate(c.createdAt)}</td>
              </tr>
            ))}
            {customers.length === 0 && !loading && (
              <tr><td colSpan={6} className="text-center py-12 text-surface-400">No customers found.</td></tr>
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
            <h2 className="text-xl font-semibold text-surface-900 mb-6">Create New Customer</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="label">Name *</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Email</label>
                  <input type="email" className="input" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} /></div>
                <div><label className="label">Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} /></div>
              </div>
              <div><label className="label">Company</label>
                <input className="input" value={form.company} onChange={(e) => setForm({...form, company: e.target.value})} /></div>
              <div><label className="label">Address</label>
                <textarea className="input min-h-[60px]" value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} /></div>
              <div><label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({...form, status: e.target.value})}>
                  <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="LEAD">Lead</option>
                </select></div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Customer</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
