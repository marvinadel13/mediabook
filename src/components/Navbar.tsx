import {
  Bell,
  CalendarDays,
  Home,
  Search,
  Stethoscope,
  User,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { AppView, Language } from '../types';

export function MediBookMark({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center w-9 h-9 rounded-2xl shrink-0 ${
        dark
          ? 'bg-gradient-to-br from-[#6EE4F0]/35 to-[#1698B5]/45 border border-white/50 text-white brand-aura'
          : 'bg-gradient-to-br from-[#35C6D8] to-[#0E7096] border border-white/60 text-white shadow-sm'
      }`}
    >
      <Stethoscope className="w-4.5 h-4.5" strokeWidth={2.2} />
    </span>
  );
}

export function MediBookWordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="font-bold tracking-tight whitespace-nowrap shrink-0">
      <span className={dark ? 'text-white' : 'text-[#0C2340]'}>Medi</span>
      <span className={dark ? 'text-[#5CE0EE]' : 'text-[#18A8C0]'}>Book</span>
    </span>
  );
}

interface NavbarProps {
  language: Language;
  activeView: AppView;
  unreadCount: number;
  isClinicMode: boolean;
  onNavigate: (view: AppView) => void;
  onToggleLanguage: () => void;
  onQuickBook: () => void;
}

export function Navbar({
  language,
  activeView,
  unreadCount,
  isClinicMode,
  onNavigate,
  onToggleLanguage,
  onQuickBook,
}: NavbarProps) {
  const t = COPY[language];

  if (isClinicMode) {
    return null;
  }

  const desktopLinks: Array<{ view: AppView; label: string }> = [
    { view: 'home', label: t.nav.home },
    { view: 'specialties', label: t.nav.specialties },
    { view: 'doctors', label: t.nav.doctors },
    { view: 'appointments', label: t.nav.appointments },
    { view: 'profile', label: t.nav.profile },
  ];

  const isNavActive = (v: AppView) => {
    if (v === 'doctors' && (activeView === 'doctors' || activeView === 'doctor_details')) {
      return true;
    }
    return activeView === v;
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 glass-nav border-b">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Split-tone glass wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EC4D6] rounded-xl"
          >
            <MediBookMark />
            <MediBookWordmark />
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-semibold"
          >
            {desktopLinks.map((link) => {
              const active = isNavActive(link.view);
              return (
                <button
                  key={link.view}
                  type="button"
                  onClick={() => onNavigate(link.view)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0E7F9C]'
                      : 'text-[#3B5978] hover:text-[#0C2340]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[2.5px] rounded-full bg-gradient-to-r from-[#35C6D8] to-[#0E7096]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language + Notifications + Capsule Aqua CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="h-9 px-3 rounded-full glass-chip text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Switch language"
            >
              {t.nav.langSwitch}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                activeView === 'notifications'
                  ? 'slot-aqua-active'
                  : 'glass-chip text-[#0C2340]'
              }`}
              aria-label={t.nav.notifications}
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-br from-[#35C6D8] to-[#0E7096] border border-white text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onQuickBook}
              className="hidden sm:inline-flex items-center justify-center h-10 px-5 rounded-full btn-aqua text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.bookNow}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Frosted Floating Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 h-16 glass-surface-strong rounded-[26px]"
      >
        <div className="grid grid-cols-4 h-full px-1.5">
          {(
            [
              { view: 'home', label: t.nav.home, icon: Home },
              { view: 'doctors', label: t.nav.doctors, icon: Search },
              { view: 'appointments', label: t.nav.appointments, icon: CalendarDays },
              { view: 'profile', label: t.nav.profile, icon: User },
            ] as const
          ).map(({ view, label, icon: Icon }) => {
            const active = isNavActive(view);
            return (
              <button
                key={view}
                type="button"
                onClick={() => onNavigate(view)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] my-1.5 rounded-2xl transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#35C6D8]/20 to-[#0E89A6]/12 text-[#0E7F9C]'
                    : 'text-[#4D6885] hover:text-[#0C2340]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10.5px] font-semibold leading-none whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
