import {
  Bell,
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  CheckCheck,
  Clock,
  MessageSquare,
  Trash2,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { Language, NotificationItem } from '../types';

interface NotificationsViewProps {
  language: Language;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onOpenAppointment: () => void;
  onOpenDoctor: (doctorId: string) => void;
}

export function NotificationsView({
  language,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onOpenAppointment,
  onOpenDoctor,
}: NotificationsViewProps) {
  const t = COPY[language];

  const iconFor = (type: NotificationItem['type']) => {
    switch (type) {
      case 'confirmed':
        return <CalendarCheck2 className="w-5 h-5 text-[#0E89A6]" />;
      case 'reminder':
        return <Clock className="w-5 h-5 text-[#0E7F9C]" />;
      case 'rescheduled':
        return <CalendarClock className="w-5 h-5 text-amber-600" />;
      case 'cancelled':
        return <CalendarX2 className="w-5 h-5 text-rose-600" />;
      case 'new_slot':
        return <Bell className="w-5 h-5 text-[#179CB8]" />;
      default:
        return <MessageSquare className="w-5 h-5 text-[#2F4E6E]" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0C2340]">
            {t.notifications.title}
          </h1>
          <p className="text-sm sm:text-base text-[#45607C]">
            {t.notifications.subtitle}
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="h-9 px-4 rounded-full glass-chip text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              {t.notifications.markAllRead}
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="h-9 px-4 rounded-full bg-rose-50/85 border border-rose-200 hover:bg-rose-100 text-xs font-semibold text-rose-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.notifications.clearAll}
            </button>
          </div>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="glass-surface rounded-[28px] p-12 text-center space-y-2">
          <p className="text-lg font-bold text-[#0C2340]">
            {t.notifications.emptyTitle}
          </p>
          <p className="text-sm text-[#45607C]">{t.notifications.emptyBody}</p>
        </div>
      ) : (
        <div className="glass-surface rounded-[28px] divide-y divide-white/60 overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => {
                onMarkRead(n.id);
                if (n.appointmentId) {
                  onOpenAppointment();
                } else if (n.doctorId) {
                  onOpenDoctor(n.doctorId);
                }
              }}
              className={`p-5 flex items-start gap-4 transition-colors cursor-pointer ${
                n.read
                  ? 'hover:bg-white/35'
                  : 'bg-[#35C6D8]/12 hover:bg-[#35C6D8]/20'
              }`}
            >
              <div className="w-11 h-11 rounded-2xl glass-tile flex items-center justify-center shrink-0">
                {iconFor(n.type)}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#54718E]">
                    <span className="text-[#0E7F9C]">
                      {t.notifications.types[n.type]}
                    </span>
                    {!n.read && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0C2340]">
                          {language === 'ar' ? 'جديد' : 'New'}
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-xs text-[#54718E] tabular-nums">
                    {n.createdAt.slice(0, 10)}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-bold text-[#0C2340]">
                  {n.title[language]}
                </p>
                <p className="text-sm text-[#2F4E6E] leading-relaxed">
                  {n.message[language]}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
