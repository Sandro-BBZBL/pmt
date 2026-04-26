'use client';

import { useState, useRef, useEffect } from 'react';
import { Bell, Search, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { notificationsApi } from '@/lib/api';
import { getInitials } from '@/lib/utils';
import Link from 'next/link';

export default function Topbar() {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch unread notification count
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await notificationsApi.getAll({ unreadOnly: 'true', pageSize: '1' });
        setUnreadCount(res.data.data.unreadCount || 0);
      } catch {
        // Silently fail
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  if (!user) return null;

  return (
    <header className="h-16 bg-white border-b border-surface-200 flex items-center
                        justify-between px-6 sticky top-0 z-30">
      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input
          type="text"
          placeholder="Search projects, customers, documents..."
          className="input pl-10 py-2 bg-surface-50 border-surface-200 w-full"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3 ml-4">
        {/* Notifications Bell */}
        <Link href="/notifications">
          <button className="relative p-2 rounded-lg text-surface-500 hover:bg-surface-100
                             hover:text-surface-700 transition-colors">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger text-white
                               text-xs font-bold rounded-full flex items-center justify-center
                               animate-pulse-soft">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </Link>

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg
                       hover:bg-surface-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600
                            flex items-center justify-center text-white text-sm font-semibold">
              {getInitials(user.firstName, user.lastName)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-surface-900 leading-none">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-surface-500 mt-0.5">{user.role}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-surface-400" />
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-12 w-56 bg-white rounded-xl border
                            border-surface-200 shadow-lg py-2 animate-fade-in z-50">
              <div className="px-4 py-2 border-b border-surface-100">
                <p className="text-sm font-medium text-surface-900">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-surface-500">{user.email}</p>
              </div>
              <Link
                href="/notifications"
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-surface-700
                           hover:bg-surface-50 transition-colors"
                onClick={() => setShowDropdown(false)}
              >
                <User className="w-4 h-4" />
                <span>Notifications</span>
              </Link>
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-danger
                           hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
