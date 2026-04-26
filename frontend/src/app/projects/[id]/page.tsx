'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Edit2, Users, FileText, DollarSign, Calendar } from 'lucide-react';
import { projectsApi } from '@/lib/api';
import { formatDate, formatCurrency, getStatusColor, getStatusLabel, getPriorityColor, getInitials } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      const res = await projectsApi.getById(parseInt(id as string));
      setProject(res.data.data);
    } catch {
      toast.error('Project not found');
      router.push('/projects');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="space-y-4">
      <div className="h-8 w-48 bg-surface-200 rounded animate-pulse" />
      <div className="card p-6 h-64 animate-pulse bg-surface-100" />
    </div>;
  }

  if (!project) return null;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Edit2 },
    { id: 'members', label: `Members (${project.members?.length || 0})`, icon: Users },
    { id: 'documents', label: `Documents (${project._count?.documents || 0})`, icon: FileText },
    { id: 'finances', label: 'Finances', icon: DollarSign },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Header */}
      <div>
        <button onClick={() => router.push('/projects')}
                className="flex items-center gap-1 text-sm text-surface-500 hover:text-brand-500
                           transition-colors mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-surface-900">{project.name}</h1>
            <div className="flex items-center gap-3 mt-2">
              <span className={getStatusColor(project.status)}>{getStatusLabel(project.status)}</span>
              <span className={getPriorityColor(project.priority)}>{project.priority}</span>
              {project.customer && (
                <Link href={`/customers/${project.customer.id}`}
                      className="text-sm text-brand-500 hover:underline">
                  {project.customer.name}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-surface-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2
                               transition-colors ${activeTab === tab.id
                      ? 'border-brand-500 text-brand-500'
                      : 'border-transparent text-surface-500 hover:text-surface-700'}`}>
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card p-6">
              <h3 className="font-semibold text-surface-900 mb-3">Description</h3>
              <p className="text-surface-600 text-sm leading-relaxed whitespace-pre-wrap">
                {project.description || 'No description provided.'}
              </p>
            </div>
            <div className="card p-6 space-y-4">
              <h3 className="font-semibold text-surface-900">Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-surface-500">Start Date</span>
                  <span className="text-surface-900 font-medium">{formatDate(project.startDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Due Date</span>
                  <span className="text-surface-900 font-medium">{formatDate(project.dueDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Budget</span>
                  <span className="text-surface-900 font-medium">
                    {project.budget ? formatCurrency(Number(project.budget)) : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Created by</span>
                  <span className="text-surface-900 font-medium">
                    {project.createdBy?.firstName} {project.createdBy?.lastName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Created</span>
                  <span className="text-surface-900 font-medium">{formatDate(project.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="card overflow-hidden">
            <table className="data-table">
              <thead><tr><th>Member</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
              <tbody>
                {project.members?.map((m: any) => (
                  <tr key={m.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600
                                        flex items-center justify-center text-white text-xs font-semibold">
                          {getInitials(m.user.firstName, m.user.lastName)}
                        </div>
                        <span className="font-medium">{m.user.firstName} {m.user.lastName}</span>
                      </div>
                    </td>
                    <td className="text-surface-500">{m.user.email}</td>
                    <td><span className="status-pill bg-brand-50 text-brand-600 capitalize">{m.role}</span></td>
                    <td className="text-surface-500">{formatDate(m.joinedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="card p-6">
            {project.documents?.length > 0 ? (
              <div className="space-y-3">
                {project.documents.map((doc: any) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg
                                                hover:bg-surface-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-brand-500" />
                      <div>
                        <p className="text-sm font-medium text-surface-900">{doc.name}</p>
                        <p className="text-xs text-surface-500">{doc.uploadedBy?.firstName} {doc.uploadedBy?.lastName}</p>
                      </div>
                    </div>
                    <span className="text-xs text-surface-400">{formatDate(doc.createdAt)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-surface-400 py-8">No documents uploaded yet.</p>
            )}
          </div>
        )}

        {activeTab === 'finances' && (
          <div className="card p-6">
            {project.finances?.length > 0 ? (
              <div className="space-y-3">
                {project.finances.map((f: any) => (
                  <div key={f.id} className="flex items-center justify-between p-3 rounded-lg
                                              hover:bg-surface-50 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-surface-900">{f.category}</p>
                      <p className="text-xs text-surface-500">{f.description}</p>
                    </div>
                    <span className={`text-sm font-bold ${f.type === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                      {f.type === 'INCOME' ? '+' : '-'}{formatCurrency(Number(f.amount))}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-surface-400 py-8">No finance entries yet.</p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
