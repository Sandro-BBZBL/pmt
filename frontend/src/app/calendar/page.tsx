'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, Flag } from 'lucide-react';
import { dashboardApi } from '@/lib/api';
import { getStatusColor, getStatusLabel } from '@/lib/utils';
import Link from 'next/link';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await dashboardApi.getCalendar({ month: month + 1, year });
        setEvents(res.data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchEvents();
  }, [month, year]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // Monday start

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const today = new Date();

  const getEventsForDay = (day: number) => {
    return events.filter((e) => {
      const eventDate = new Date(e.date);
      return eventDate.getDate() === day && eventDate.getMonth() === month && eventDate.getFullYear() === year;
    });
  };

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Calendar</h1>
        <p className="text-surface-500 text-sm mt-1">Project deadlines and milestones</p>
      </div>

      <div className="card p-6">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-surface-100 text-surface-500 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold text-surface-900">
            {monthNames[month]} {year}
          </h2>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-surface-100 text-surface-500 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-px bg-surface-200 rounded-xl overflow-hidden">
          {/* Day Headers */}
          {weekDays.map((day) => (
            <div key={day} className="bg-surface-50 p-3 text-center">
              <span className="text-xs font-semibold text-surface-500 uppercase">{day}</span>
            </div>
          ))}

          {/* Empty cells before first day */}
          {Array.from({ length: adjustedFirstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="bg-white p-2 min-h-[100px]" />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayEvents = getEventsForDay(day);
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

            return (
              <div key={day} className={`bg-white p-2 min-h-[100px] ${isToday ? 'ring-2 ring-inset ring-brand-500' : ''}`}>
                <div className={`text-sm font-medium mb-1 w-7 h-7 flex items-center justify-center rounded-full
                                 ${isToday ? 'bg-brand-500 text-white' : 'text-surface-700'}`}>
                  {day}
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event: any) => (
                    <Link key={event.id} href={`/projects/${event.project.id}`}>
                      <div className={`text-xs px-1.5 py-0.5 rounded truncate cursor-pointer
                                       transition-opacity hover:opacity-80 ${
                        event.type === 'deadline' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {event.type === 'deadline' ? '🔴' : '🟢'} {event.project.name}
                      </div>
                    </Link>
                  ))}
                  {dayEvents.length > 3 && (
                    <p className="text-xs text-surface-400 pl-1">+{dayEvents.length - 3} more</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Events Legend */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-surface-900 mb-4">This Month&apos;s Events</h3>
        {events.length > 0 ? (
          <div className="space-y-3">
            {events.map((event: any) => (
              <Link key={event.id} href={`/projects/${event.project.id}`}>
                <div className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50
                                transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    {event.type === 'deadline' ? (
                      <Flag className="w-4 h-4 text-danger" />
                    ) : (
                      <Clock className="w-4 h-4 text-info" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-surface-900">{event.title}</p>
                      <p className="text-xs text-surface-500">{event.project.customer?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-surface-700">
                      {new Date(event.date).toLocaleDateString('de-CH', { day: '2-digit', month: 'short' })}
                    </p>
                    <span className={getStatusColor(event.project.status)}>
                      {getStatusLabel(event.project.status)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-surface-400 py-4">No events this month.</p>
        )}
      </div>
    </div>
  );
}
