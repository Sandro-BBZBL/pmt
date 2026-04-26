'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, LayoutGrid, List, Filter } from 'lucide-react';
import { projectsApi, customersApi } from '@/lib/api';
import { formatDate, getStatusColor, getStatusLabel, getPriorityColor, getInitials } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'board' | 'table'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);

  // Form state
  const [form, setForm] = useState({
    name: '', description: '', status: 'PLANNING', priority: 'MEDIUM',
    startDate: '', dueDate: '', budget: '', customerId: '',
  });

  useEffect(() => {
    fetchProjects();
    fetchCustomers();
  }, [search, statusFilter]);

  const fetchProjects = async () => {
    try {
      const params: any = { pageSize: '100' };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await projectsApi.getAll(params);
      setProjects(res.data.data);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await customersApi.getAll({ pageSize: '100' });
      setCustomers(res.data.data);
    } catch {}
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await projectsApi.create({
        ...form,
        budget: form.budget ? parseFloat(form.budget) : undefined,
        customerId: form.customerId ? parseInt(form.customerId) : undefined,
      });
      toast.success('Project created!');
      setShowCreateModal(false);
      setForm({ name: '', description: '', status: 'PLANNING', priority: 'MEDIUM',
                 startDate: '', dueDate: '', budget: '', customerId: '' });
      fetchProjects();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create project');
    }
  };

  const statuses = ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'REVIEW', 'COMPLETED', 'CANCELLED'];

  // Board View - Group by status
  const boardColumns = statuses.map(status => ({
    status,
    projects: projects.filter(p => p.status === status),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Projects</h1>
          <p className="text-surface-500 text-sm mt-1">{projects.length} projects total</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search projects..."
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {statuses.map(s => (
            <option key={s} value={s}>{getStatusLabel(s)}</option>
          ))}
        </select>
        <div className="flex items-center border border-surface-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setView('table')}
            className={`p-2.5 transition-colors ${view === 'table' ? 'bg-brand-500 text-white' : 'bg-white text-surface-500 hover:bg-surface-50'}`}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('board')}
            className={`p-2.5 transition-colors ${view === 'board' ? 'bg-brand-500 text-white' : 'bg-white text-surface-500 hover:bg-surface-50'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table View */}
      {view === 'table' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Customer</th>
                <th>Due Date</th>
                <th>Members</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="cursor-pointer">
                  <td>
                    <Link href={`/projects/${project.id}`} className="block">
                      <p className="font-medium text-surface-900 hover:text-brand-500 transition-colors">
                        {project.name}
                      </p>
                      {project.description && (
                        <p className="text-xs text-surface-500 mt-0.5 truncate max-w-xs">
                          {project.description}
                        </p>
                      )}
                    </Link>
                  </td>
                  <td><span className={getStatusColor(project.status)}>{getStatusLabel(project.status)}</span></td>
                  <td><span className={getPriorityColor(project.priority)}>{project.priority}</span></td>
                  <td className="text-surface-600">{project.customer?.name || '—'}</td>
                  <td className="text-surface-600">{formatDate(project.dueDate)}</td>
                  <td>
                    <div className="flex -space-x-2">
                      {project.members?.slice(0, 3).map((m: any) => (
                        <div key={m.id} className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600
                                                    flex items-center justify-center text-white text-xs font-semibold
                                                    border-2 border-white" title={`${m.user.firstName} ${m.user.lastName}`}>
                          {getInitials(m.user.firstName, m.user.lastName)}
                        </div>
                      ))}
                      {(project.members?.length || 0) > 3 && (
                        <div className="w-7 h-7 rounded-full bg-surface-200 flex items-center justify-center
                                        text-surface-600 text-xs font-semibold border-2 border-white">
                          +{project.members.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-surface-400">
                    No projects found. Create your first project!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Board View (Kanban) */}
      {view === 'board' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex gap-4 overflow-x-auto pb-4">
          {boardColumns.map(({ status, projects: colProjects }) => (
            <div key={status} className="flex-shrink-0 w-72">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className={getStatusColor(status)}>{getStatusLabel(status)}</span>
                <span className="text-xs text-surface-400 font-medium">{colProjects.length}</span>
              </div>
              <div className="space-y-3">
                {colProjects.map((project) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <div className="card-hover p-4 cursor-pointer">
                      <p className="font-medium text-surface-900 text-sm">{project.name}</p>
                      {project.description && (
                        <p className="text-xs text-surface-500 mt-1 line-clamp-2">{project.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-3">
                        <span className={getPriorityColor(project.priority)}>{project.priority}</span>
                        <span className="text-xs text-surface-400">{formatDate(project.dueDate)}</span>
                      </div>
                      {project.customer && (
                        <p className="text-xs text-surface-500 mt-2">📋 {project.customer.name}</p>
                      )}
                    </div>
                  </Link>
                ))}
                {colProjects.length === 0 && (
                  <div className="card p-4 text-center text-surface-400 text-xs border-dashed">
                    No projects
                  </div>
                )}
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
             onClick={() => setShowCreateModal(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold text-surface-900 mb-6">Create New Project</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label">Project Name *</label>
                <input className="input" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input min-h-[80px]" value={form.description}
                          onChange={(e) => setForm({...form, description: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={(e) => setForm({...form, status: e.target.value})}>
                    {statuses.map(s => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select className="input" value={form.priority} onChange={(e) => setForm({...form, priority: e.target.value})}>
                    {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Start Date</label>
                  <input type="date" className="input" value={form.startDate}
                         onChange={(e) => setForm({...form, startDate: e.target.value})} />
                </div>
                <div>
                  <label className="label">Due Date</label>
                  <input type="date" className="input" value={form.dueDate}
                         onChange={(e) => setForm({...form, dueDate: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Budget (CHF)</label>
                  <input type="number" className="input" value={form.budget}
                         onChange={(e) => setForm({...form, budget: e.target.value})} />
                </div>
                <div>
                  <label className="label">Customer</label>
                  <select className="input" value={form.customerId}
                          onChange={(e) => setForm({...form, customerId: e.target.value})}>
                    <option value="">None</option>
                    {customers.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">Create Project</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
