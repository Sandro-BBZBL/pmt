'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderKanban, Users, FileText, TrendingUp, TrendingDown,
  Calendar, ArrowRight, Clock
} from 'lucide-react';
import { dashboardApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatCurrency, formatDate, getStatusLabel, getStatusColor, timeAgo } from '@/lib/utils';
import Link from 'next/link';

interface DashboardData {
  totalProjects: number;
  activeProjects: number;
  totalCustomers: number;
  totalDocuments: number;
  totalIncome: number;
  totalExpenses: number;
  projectsByStatus: Record<string, number>;
  recentActivity: any[];
  upcomingDeadlines: any[];
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: 'easeOut' },
  }),
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await dashboardApi.getStats();
        setData(res.data.data);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-surface-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-6 h-32 animate-pulse bg-surface-100" />
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Projects',
      value: data?.totalProjects || 0,
      icon: FolderKanban,
      gradient: 'from-brand-500 to-brand-600',
      shadowColor: 'shadow-brand-500/20',
    },
    {
      label: 'Active Projects',
      value: data?.activeProjects || 0,
      icon: Clock,
      gradient: 'from-amber-500 to-orange-500',
      shadowColor: 'shadow-amber-500/20',
    },
    {
      label: 'Customers',
      value: data?.totalCustomers || 0,
      icon: Users,
      gradient: 'from-emerald-500 to-teal-500',
      shadowColor: 'shadow-emerald-500/20',
    },
    {
      label: 'Documents',
      value: data?.totalDocuments || 0,
      icon: FileText,
      gradient: 'from-blue-500 to-cyan-500',
      shadowColor: 'shadow-blue-500/20',
    },
  ];

  const netProfit = (data?.totalIncome || 0) - (data?.totalExpenses || 0);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900">
          Welcome back, {user?.firstName}! 👋
        </h1>
        <p className="text-surface-500 mt-1">Here&apos;s what&apos;s happening with your projects.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              className={`card p-6 relative overflow-hidden group hover:shadow-card-hover
                          transition-all duration-300 ${stat.shadowColor}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-surface-500 text-sm font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-surface-900 mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient}
                                 flex items-center justify-center shadow-lg ${stat.shadowColor}
                                 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              {/* Decorative gradient */}
              <div className={`absolute -bottom-8 -right-8 w-24 h-24 rounded-full
                               bg-gradient-to-br ${stat.gradient} opacity-5
                               group-hover:opacity-10 transition-opacity duration-300`} />
            </motion.div>
          );
        })}
      </div>

      {/* Finance Summary + Project Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Financial Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6 lg:col-span-1"
        >
          <h2 className="text-lg font-semibold text-surface-900 mb-4">Financial Overview</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-success" />
                <span className="text-sm font-medium text-surface-700">Income</span>
              </div>
              <span className="text-lg font-bold text-success">
                {formatCurrency(data?.totalIncome || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-red-50">
              <div className="flex items-center gap-3">
                <TrendingDown className="w-5 h-5 text-danger" />
                <span className="text-sm font-medium text-surface-700">Expenses</span>
              </div>
              <span className="text-lg font-bold text-danger">
                {formatCurrency(data?.totalExpenses || 0)}
              </span>
            </div>
            <div className="border-t border-surface-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-surface-700">Net Profit</span>
                <span className={`text-xl font-bold ${netProfit >= 0 ? 'text-success' : 'text-danger'}`}>
                  {formatCurrency(netProfit)}
                </span>
              </div>
            </div>
          </div>
          <Link
            href="/finances"
            className="mt-4 flex items-center gap-1 text-sm text-brand-500 hover:text-brand-600
                       font-medium transition-colors"
          >
            View all finances <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {/* Projects by Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-surface-900">Projects by Status</h2>
            <Link
              href="/projects"
              className="text-sm text-brand-500 hover:text-brand-600 font-medium
                         flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'REVIEW', 'COMPLETED', 'CANCELLED'].map(
              (status) => (
                <div
                  key={status}
                  className="p-4 rounded-xl bg-surface-50 border border-surface-100
                             hover:border-surface-200 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={getStatusColor(status)}>
                      {getStatusLabel(status)}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-surface-900">
                    {data?.projectsByStatus?.[status] || 0}
                  </p>
                </div>
              )
            )}
          </div>
        </motion.div>
      </div>

      {/* Upcoming Deadlines + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upcoming Deadlines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-surface-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-500" />
              Upcoming Deadlines
            </h2>
          </div>
          {data?.upcomingDeadlines && data.upcomingDeadlines.length > 0 ? (
            <div className="space-y-3">
              {data.upcomingDeadlines.map((project: any) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg
                                  hover:bg-surface-50 transition-colors group cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-surface-900 group-hover:text-brand-500
                                    transition-colors">
                        {project.name}
                      </p>
                      <p className="text-xs text-surface-500 mt-0.5">
                        {project.customer?.name || 'No customer'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-surface-700">
                        {formatDate(project.dueDate)}
                      </p>
                      <span className={getStatusColor(project.status)}>
                        {getStatusLabel(project.status)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-surface-400 text-sm text-center py-8">
              No upcoming deadlines in the next 30 days.
            </p>
          )}
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-surface-900">Recent Activity</h2>
            <Link
              href="/notifications"
              className="text-sm text-brand-500 hover:text-brand-600 font-medium
                         flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {data?.recentActivity && data.recentActivity.length > 0 ? (
            <div className="space-y-3">
              {data.recentActivity.slice(0, 8).map((notif: any) => (
                <div
                  key={notif.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-50
                             transition-colors"
                >
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    notif.type === 'SUCCESS' ? 'bg-success' :
                    notif.type === 'WARNING' ? 'bg-warning' :
                    notif.type === 'ERROR' ? 'bg-danger' : 'bg-info'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900">{notif.title}</p>
                    <p className="text-xs text-surface-500 mt-0.5 truncate">{notif.message}</p>
                  </div>
                  <span className="text-xs text-surface-400 whitespace-nowrap">
                    {timeAgo(notif.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-surface-400 text-sm text-center py-8">
              No recent activity yet.
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
