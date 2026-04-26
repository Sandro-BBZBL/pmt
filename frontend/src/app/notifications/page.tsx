'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { notificationsApi } from '@/lib/api';
import { timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try {
      const res = await notificationsApi.getAll({ pageSize: '100' });
      setNotifications(res.data.data.notifications);
      setUnreadCount(res.data.data.unreadCount);
    } catch {} finally { setLoading(false); }
  };

  const markAsRead = async (id: number) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch {}
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS': return <CheckCircle className="w-5 h-5 text-success" />;
      case 'WARNING': return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'ERROR': return <XCircle className="w-5 h-5 text-danger" />;
      default: return <Info className="w-5 h-5 text-info" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-brand-500" /> Notifications
          </h1>
          <p className="text-surface-500 text-sm mt-1">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="btn-secondary btn-sm">
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.map((notif, i) => (
          <motion.div key={notif.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => !notif.isRead && markAsRead(notif.id)}
                      className={`card p-4 flex items-start gap-4 cursor-pointer transition-all
                                  ${!notif.isRead ? 'bg-brand-50/30 border-brand-100 hover:bg-brand-50/50' :
                                    'hover:bg-surface-50'}`}>
            <div className="mt-0.5">{getIcon(notif.type)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={`text-sm font-medium ${!notif.isRead ? 'text-surface-900' : 'text-surface-700'}`}>
                    {notif.title}
                  </p>
                  <p className="text-sm text-surface-500 mt-0.5">{notif.message}</p>
                </div>
                <span className="text-xs text-surface-400 whitespace-nowrap">{timeAgo(notif.createdAt)}</span>
              </div>
              {notif.link && (
                <Link href={notif.link} className="text-xs text-brand-500 hover:underline mt-1 inline-block">
                  View details →
                </Link>
              )}
            </div>
            {!notif.isRead && (
              <div className="w-2.5 h-2.5 rounded-full bg-brand-500 mt-2 flex-shrink-0" />
            )}
          </motion.div>
        ))}
        {notifications.length === 0 && !loading && (
          <div className="card p-12 text-center">
            <Bell className="w-12 h-12 mx-auto text-surface-300 mb-3" />
            <p className="text-surface-400">No notifications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
