'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Shield, UserPlus, RefreshCw, Copy, Check, Mail, Ban } from 'lucide-react';
import { usersApi } from '@/lib/api';
import { formatDate, getInitials } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    email: '', firstName: '', lastName: '', role: 'USER',
  });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await usersApi.getAll();
      setUsers(res.data.data);
    } catch {} finally { setLoading(false); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await usersApi.create(form);
      const data = res.data.data;
      toast.success(res.data.message);

      if (data.inviteUrl) {
        setInviteUrl(data.inviteUrl);
      }

      setForm({ email: '', firstName: '', lastName: '', role: 'USER' });
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create user');
    }
  };

  const handleResendInvite = async (id: number) => {
    try {
      const res = await usersApi.resendInvite(id);
      const data = res.data.data;
      toast.success(res.data.message);
      if (data.inviteUrl) {
        setInviteUrl(data.inviteUrl);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed');
    }
  };

  const handleToggleActive = async (id: number, currentlyActive: boolean) => {
    try {
      await usersApi.update(id, { isActive: !currentlyActive });
      toast.success(currentlyActive ? 'User deactivated' : 'User activated');
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Invite link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch { toast.error('Failed to copy'); }
  };

  if (!isAdmin) {
    return (
      <div className="card p-12 text-center">
        <Shield className="w-12 h-12 mx-auto text-surface-300 mb-3" />
        <p className="text-surface-500">You do not have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-brand-500" /> User Management
          </h1>
          <p className="text-surface-500 text-sm mt-1">{users.length} users total</p>
        </div>
        <button onClick={() => { setShowCreateModal(true); setInviteUrl(null); }} className="btn-primary">
          <UserPlus className="w-4 h-4" /> Create User
        </button>
      </div>

      {/* Users Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Projects</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center
                                     text-white text-xs font-semibold ${u.isActive
                      ? 'bg-gradient-to-br from-brand-400 to-brand-600'
                      : 'bg-surface-300'}`}>
                      {getInitials(u.firstName, u.lastName)}
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">{u.firstName} {u.lastName}</p>
                      {u.id === currentUser?.id && (
                        <span className="text-xs text-brand-500">(You)</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="text-surface-600">{u.email}</td>
                <td>
                  <span className={`status-pill ${u.role === 'ADMIN'
                    ? 'bg-purple-50 text-purple-700' : 'bg-surface-100 text-surface-600'}`}>
                    {u.role}
                  </span>
                </td>
                <td>
                  <span className={`status-pill ${u.isActive
                    ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="text-surface-500 text-sm">{formatDate(u.lastLogin)}</td>
                <td className="text-surface-600 font-medium">{u._count?.projectMembers || 0}</td>
                <td>
                  <div className="flex items-center gap-1">
                    {!u.isActive && !u.password && (
                      <button onClick={() => handleResendInvite(u.id)}
                              className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-500
                                         hover:text-brand-500 transition-colors" title="Resend invite">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                    {u.id !== currentUser?.id && (
                      <button onClick={() => handleToggleActive(u.id, u.isActive)}
                              className={`p-1.5 rounded-lg transition-colors ${u.isActive
                                ? 'hover:bg-red-50 text-surface-500 hover:text-danger'
                                : 'hover:bg-emerald-50 text-surface-500 hover:text-success'}`}
                              title={u.isActive ? 'Deactivate' : 'Activate'}>
                        <Ban className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
             onClick={() => setShowCreateModal(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-2xl p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            {!inviteUrl ? (
              <>
                <h2 className="text-xl font-semibold text-surface-900 mb-2">Create New User</h2>
                <p className="text-sm text-surface-500 mb-6">
                  The user will receive an invite link to set their password.
                </p>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">First Name *</label>
                      <input className="input" required value={form.firstName}
                             onChange={(e) => setForm({...form, firstName: e.target.value})} />
                    </div>
                    <div>
                      <label className="label">Last Name *</label>
                      <input className="input" required value={form.lastName}
                             onChange={(e) => setForm({...form, lastName: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="label">Email *</label>
                    <input type="email" className="input" required value={form.email}
                           onChange={(e) => setForm({...form, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="label">Role</label>
                    <select className="input" value={form.role}
                            onChange={(e) => setForm({...form, role: e.target.value})}>
                      <option value="USER">User</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <UserPlus className="w-4 h-4" /> Create & Send Invite
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-success" />
                  </div>
                  <h2 className="text-xl font-semibold text-surface-900">User Created!</h2>
                  <p className="text-sm text-surface-500 mt-1">
                    Copy the invite link below and send it to the user.
                  </p>
                </div>
                <div className="bg-surface-50 rounded-xl p-4 border border-surface-200">
                  <label className="text-xs font-semibold text-surface-500 uppercase tracking-wider">
                    Invite Link
                  </label>
                  <div className="flex items-center gap-2 mt-2">
                    <input type="text" readOnly value={inviteUrl}
                           className="input text-xs font-mono flex-1" />
                    <button onClick={() => copyToClipboard(inviteUrl)}
                            className="btn-primary btn-sm flex-shrink-0">
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <p className="text-xs text-surface-400 mt-2">
                    ⏰ This link expires in 48 hours.
                  </p>
                </div>
                <div className="flex justify-end pt-6">
                  <button onClick={() => { setShowCreateModal(false); setInviteUrl(null); }}
                          className="btn-primary">Done</button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
