import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  Clock,
  Plus,
  Send,
  Users,
  X,
} from 'lucide-react';
import { SPECIALTIES } from '../data/seedData';
import { COPY, formatDateDisplay, formatMoney } from '../i18n/translations';
import {
  Appointment,
  AppointmentStatus,
  Doctor,
  Language,
  NotificationType,
} from '../types';
import { MediBookMark, MediBookWordmark } from './Navbar';

interface ClinicDashboardViewProps {
  language: Language;
  doctors: Doctor[];
  appointments: Appointment[];
  onToggleLanguage: () => void;
  onExit: () => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onToggleDay: (doctorId: string, dayKey: Doctor['schedule'][number]['dayKey']) => void;
  onAddSlot: (
    doctorId: string,
    dayKey: Doctor['schedule'][number]['dayKey'],
    slot: string
  ) => boolean;
  onRemoveSlot: (
    doctorId: string,
    dayKey: Doctor['schedule'][number]['dayKey'],
    slot: string
  ) => void;
  onSendNotification: (
    type: NotificationType,
    title: { ar: string; en: string },
    message: { ar: string; en: string },
    meta?: { doctorId?: string }
  ) => void;
}

export function ClinicDashboardView({
  language,
  doctors,
  appointments,
  onToggleLanguage,
  onExit,
  onUpdateStatus,
  onToggleDay,
  onAddSlot,
  onRemoveSlot,
  onSendNotification,
}: ClinicDashboardViewProps) {
  const t = COPY[language];
  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;

  const [tab, setTab] = useState<
    'bookings' | 'schedule' | 'patients' | 'notifications' | 'reports'
  >('bookings');
  const [doctorFilter, setDoctorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [scheduleDoctorId, setScheduleDoctorId] = useState<string>(doctors[0]?.id || '');
  const [newSlotsByDay, setNewSlotsByDay] = useState<Record<string, string>>({});
  const [slotError, setSlotError] = useState('');

  const [alertTitle, setAlertTitle] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [alertSent, setAlertSent] = useState(false);

  const scopedAppointments = useMemo(() => {
    return doctorFilter === 'all'
      ? appointments
      : appointments.filter((a) => a.doctorId === doctorFilter);
  }, [appointments, doctorFilter]);

  const tableRows = useMemo(() => {
    return scopedAppointments
      .filter((a) => (statusFilter === 'all' ? true : a.status === statusFilter))
      .sort((a, b) => `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`));
  }, [scopedAppointments, statusFilter]);

  const kpis = useMemo(() => {
    const total = scopedAppointments.length;
    const pending = scopedAppointments.filter((a) => a.status === 'pending').length;
    const confirmed = scopedAppointments.filter((a) => a.status === 'confirmed').length;
    const cancelled = scopedAppointments.filter(
      (a) => a.status === 'cancelled' || a.status === 'rejected'
    ).length;
    const revenue = scopedAppointments
      .filter((a) => a.status === 'confirmed' || a.status === 'completed')
      .reduce((acc, a) => acc + a.fee, 0);
    return { total, pending, confirmed, cancelled, revenue };
  }, [scopedAppointments]);

  const patients = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        phone: string;
        email: string;
        visits: number;
        lastDate: string;
      }
    >();
    scopedAppointments.forEach((a) => {
      const key = `${a.patientName}|${a.patientPhone}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          name: a.patientName,
          phone: a.patientPhone,
          email: a.patientEmail,
          visits: 1,
          lastDate: a.date,
        });
      } else {
        existing.visits += 1;
        if (a.date > existing.lastDate) existing.lastDate = a.date;
      }
    });
    return Array.from(map.values());
  }, [scopedAppointments]);

  const reportBySpecialty = useMemo(() => {
    return SPECIALTIES.map((sp) => {
      const count = scopedAppointments.filter((a) => {
        const doc = doctors.find((d) => d.id === a.doctorId);
        return doc?.specialtyId === sp.id;
      }).length;
      return { id: sp.id, label: sp.name[language], count };
    }).sort((a, b) => b.count - a.count);
  }, [doctors, language, scopedAppointments]);

  const maxSpecialtyCount = Math.max(1, ...reportBySpecialty.map((r) => r.count));
  const scheduleDoctor =
    doctors.find((d) => d.id === scheduleDoctorId) || doctors[0];

  const handleAddSlot = (dayKey: Doctor['schedule'][number]['dayKey']) => {
    if (!scheduleDoctor) return;
    setSlotError('');
    const val = (newSlotsByDay[dayKey] || '').trim();
    const ok = onAddSlot(scheduleDoctor.id, dayKey, val);
    if (!ok) {
      setSlotError(
        language === 'ar'
          ? 'يرجى إدخال الوقت بصيغة HH:MM مثل 19:30'
          : 'Please enter time in HH:MM format, e.g. 19:30'
      );
      return;
    }
    setNewSlotsByDay((prev) => ({ ...prev, [dayKey]: '' }));
  };

  const handleSendAlert = (e: FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim() || !alertMsg.trim()) return;
    onSendNotification(
      'clinic_message',
      { ar: alertTitle.trim(), en: alertTitle.trim() },
      { ar: alertMsg.trim(), en: alertMsg.trim() },
      doctorFilter !== 'all' ? { doctorId: doctorFilter } : undefined
    );
    setAlertTitle('');
    setAlertMsg('');
    setAlertSent(true);
    setTimeout(() => setAlertSent(false), 3500);
  };

  const navItems: Array<{
    id: typeof tab;
    label: string;
    icon: typeof CalendarDays;
  }> = [
    { id: 'bookings', label: t.dashboard.tabs.bookings, icon: CalendarDays },
    { id: 'schedule', label: t.dashboard.tabs.schedule, icon: Clock },
    { id: 'patients', label: t.dashboard.tabs.patients, icon: Users },
    { id: 'notifications', label: t.dashboard.tabs.notifications, icon: Bell },
    { id: 'reports', label: t.dashboard.tabs.reports, icon: BarChart3 },
  ];

  const statusTone = (status: AppointmentStatus) => {
    switch (status) {
      case 'confirmed':
      case 'completed':
        return 'text-[#0E7F9C]';
      case 'pending':
        return 'text-amber-700';
      default:
        return 'text-rose-700';
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Frosted Ocean Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 flex-col glass-hero-deep text-white p-5 gap-6">
        <div className="flex items-center gap-2.5 text-xl">
          <MediBookMark dark />
          <MediBookWordmark dark />
        </div>

        <nav className="flex-1 space-y-1.5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`w-full h-11 px-4 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#43D3E2]/35 to-[#1698B5]/40 border border-white/40 text-white shadow-sm'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onExit}
          className="w-full h-11 px-4 rounded-full btn-ice text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.dashboard.backToPatient}</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 glass-nav border-b px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#0C2340] truncate">
              {t.dashboard.title}
            </h1>
            <p className="text-xs text-[#45607C] hidden sm:block">
              {t.dashboard.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="h-9 px-3.5 rounded-full glass-input text-xs font-semibold max-w-[180px]"
              aria-label={t.dashboard.selectDoctorContext}
            >
              <option value="all">{t.dashboard.allClinicDoctors}</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[language]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="h-9 px-3 rounded-full glass-chip text-xs font-semibold cursor-pointer"
            >
              {t.nav.langSwitch}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="lg:hidden h-9 px-4 rounded-full btn-aqua text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {t.dashboard.backToPatient}
            </button>
          </div>
        </header>

        {/* Mobile Tabs */}
        <div className="lg:hidden flex gap-1.5 overflow-x-auto no-scrollbar px-4 py-2.5 glass-nav border-b">
          {navItems.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`h-9 px-4 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id ? 'slot-aqua-active' : 'glass-chip'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl w-full mx-auto">
          {/* KPI Glass Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {[
              { label: t.dashboard.kpis.total, value: kpis.total },
              { label: t.dashboard.kpis.pending, value: kpis.pending },
              { label: t.dashboard.kpis.confirmed, value: kpis.confirmed },
              { label: t.dashboard.kpis.cancelled, value: kpis.cancelled },
              {
                label: t.dashboard.kpis.revenue,
                value: formatMoney(kpis.revenue, language),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="glass-surface rounded-[24px] p-4 space-y-1"
              >
                <p className="text-xs text-[#45607C] font-medium">{item.label}</p>
                <p className="text-xl sm:text-2xl font-bold text-[#0C2340] tabular-nums">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {tab === 'bookings' && (
            <section className="glass-surface rounded-[28px] overflow-hidden">
              <div className="p-4 border-b border-white/60 flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: t.dashboard.filterAll },
                    { id: 'pending', label: t.appointments.status.pending },
                    { id: 'confirmed', label: t.appointments.status.confirmed },
                    { id: 'completed', label: t.appointments.status.completed },
                    { id: 'cancelled', label: t.appointments.status.cancelled },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      statusFilter === f.id
                        ? 'slot-aqua-active'
                        : 'text-[#3B5978] hover:bg-white/40'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {tableRows.length === 0 ? (
                <p className="p-10 text-center text-sm text-[#45607C]">
                  {t.dashboard.noBookings}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-start border-collapse">
                    <thead className="bg-white/35 text-xs font-semibold text-[#45607C] border-b border-white/60">
                      <tr>
                        <th className="py-3 px-4 text-start whitespace-nowrap">
                          {t.dashboard.colPatient}
                        </th>
                        <th className="py-3 px-4 text-start whitespace-nowrap">
                          {t.dashboard.colDoctor}
                        </th>
                        <th className="py-3 px-4 text-start whitespace-nowrap">
                          {t.dashboard.colDate}
                        </th>
                        <th className="py-3 px-4 text-start whitespace-nowrap">
                          {t.dashboard.colType}
                        </th>
                        <th className="py-3 px-4 text-start whitespace-nowrap">
                          {t.dashboard.colFee}
                        </th>
                        <th className="py-3 px-4 text-start whitespace-nowrap">
                          {t.dashboard.colStatus}
                        </th>
                        <th className="py-3 px-4 text-end whitespace-nowrap">
                          {t.dashboard.colActions}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/50">
                      {tableRows.map((apt) => {
                        const doc = doctors.find((d) => d.id === apt.doctorId);
                        return (
                          <tr key={apt.id} className="hover:bg-white/30">
                            <td className="py-3 px-4">
                              <p className="font-bold text-[#0C2340] whitespace-nowrap">
                                {apt.patientName}
                              </p>
                              <p className="text-xs text-[#54718E] tabular-nums whitespace-nowrap">
                                {apt.bookingCode} · {apt.patientPhone}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-[#2F4E6E] whitespace-nowrap">
                              {doc?.name[language]}
                            </td>
                            <td className="py-3 px-4 text-[#2F4E6E] tabular-nums whitespace-nowrap">
                              {formatDateDisplay(apt.date, language)} · {apt.timeSlot}
                            </td>
                            <td className="py-3 px-4 text-[#45607C] whitespace-nowrap">
                              {apt.visitType === 'online'
                                ? t.doctors.online
                                : t.doctors.inPerson}
                            </td>
                            <td className="py-3 px-4 font-bold text-[#0C2340] tabular-nums whitespace-nowrap">
                              {formatMoney(apt.fee, language)}
                            </td>
                            <td className={`py-3 px-4 font-bold whitespace-nowrap ${statusTone(apt.status)}`}>
                              {t.appointments.status[apt.status]}
                            </td>
                            <td className="py-3 px-4 text-end whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {apt.status === 'pending' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateStatus(apt.id, 'confirmed')}
                                      className="h-8 px-3 rounded-full btn-aqua text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      {t.dashboard.accept}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateStatus(apt.id, 'rejected')}
                                      className="h-8 px-3 rounded-full bg-rose-50/90 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      {t.dashboard.reject}
                                    </button>
                                  </>
                                )}
                                {apt.status === 'confirmed' && (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateStatus(apt.id, 'completed')}
                                    className="h-8 px-3.5 rounded-full glass-chip text-xs font-semibold cursor-pointer"
                                  >
                                    {t.dashboard.complete}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'schedule' && scheduleDoctor && (
            <section className="glass-surface rounded-[28px] p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#0C2340]">
                    {t.dashboard.scheduleTitle}
                  </h2>
                  <p className="text-sm text-[#45607C]">{t.dashboard.scheduleSub}</p>
                </div>
                <select
                  value={scheduleDoctorId}
                  onChange={(e) => setScheduleDoctorId(e.target.value)}
                  className="h-10 px-4 rounded-full glass-input text-sm font-semibold"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name[language]}
                    </option>
                  ))}
                </select>
              </div>

              {slotError && (
                <p className="text-xs font-semibold text-rose-900 bg-rose-100/90 rounded-2xl px-4 py-2">
                  {slotError}
                </p>
              )}

              <div className="divide-y divide-white/60">
                {scheduleDoctor.schedule.map((day) => (
                  <div key={day.dayKey} className="py-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-[#0C2340] w-24">
                          {day.label[language]}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleDay(scheduleDoctor.id, day.dayKey)}
                          className={`h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                            day.enabled ? 'slot-aqua-active' : 'glass-chip opacity-70'
                          }`}
                        >
                          {day.enabled
                            ? t.dashboard.dayEnabled
                            : t.dashboard.dayDisabled}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newSlotsByDay[day.dayKey] || ''}
                          onChange={(e) =>
                            setNewSlotsByDay((prev) => ({
                              ...prev,
                              [day.dayKey]: e.target.value,
                            }))
                          }
                          placeholder={t.dashboard.addSlotPlaceholder}
                          className="w-28 h-8 px-3 rounded-full glass-input text-xs tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSlot(day.dayKey)}
                          className="h-8 px-3.5 rounded-full btn-aqua text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {t.dashboard.addSlotBtn}
                        </button>
                      </div>
                    </div>

                    {day.enabled && day.slots.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {day.slots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              onRemoveSlot(scheduleDoctor.id, day.dayKey, slot)
                            }
                            className="h-8 px-3 rounded-full glass-chip hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold tabular-nums inline-flex items-center gap-1.5 cursor-pointer"
                            title={t.dashboard.removeSlot}
                          >
                            <span>{slot}</span>
                            <X className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'patients' && (
            <section className="glass-surface rounded-[28px] overflow-hidden">
              <div className="p-5 border-b border-white/60 space-y-1">
                <h2 className="text-lg font-bold text-[#0C2340]">
                  {t.dashboard.patientsTitle}
                </h2>
                <p className="text-sm text-[#45607C]">{t.dashboard.patientsSub}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-start border-collapse">
                  <thead className="bg-white/35 text-xs font-semibold text-[#45607C] border-b border-white/60">
                    <tr>
                      <th className="py-3 px-4 text-start">{t.dashboard.colPatient}</th>
                      <th className="py-3 px-4 text-start">{t.booking.phone}</th>
                      <th className="py-3 px-4 text-start">{t.booking.email}</th>
                      <th className="py-3 px-4 text-start">{t.dashboard.visitsCount}</th>
                      <th className="py-3 px-4 text-start">{t.dashboard.lastVisit}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/50">
                    {patients.map((p) => (
                      <tr key={`${p.name}-${p.phone}`} className="hover:bg-white/30">
                        <td className="py-3 px-4 font-bold text-[#0C2340]">
                          {p.name}
                        </td>
                        <td className="py-3 px-4 text-[#2F4E6E] tabular-nums">
                          {p.phone}
                        </td>
                        <td className="py-3 px-4 text-[#45607C]">{p.email}</td>
                        <td className="py-3 px-4 font-bold text-[#0C2340] tabular-nums">
                          {p.visits}
                        </td>
                        <td className="py-3 px-4 text-[#45607C] tabular-nums">
                          {p.lastDate}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'notifications' && (
            <form
              onSubmit={handleSendAlert}
              className="max-w-2xl glass-surface rounded-[28px] p-6 space-y-4"
            >
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#0C2340]">
                  {t.dashboard.notifyTitle}
                </h2>
                <p className="text-sm text-[#45607C]">{t.dashboard.notifySub}</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2F4E6E] block">
                  {t.dashboard.notifyTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  className="w-full h-11 px-4 rounded-full glass-input text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2F4E6E] block">
                  {t.dashboard.notifyMsgLabel}
                </label>
                <textarea
                  rows={4}
                  required
                  value={alertMsg}
                  onChange={(e) => setAlertMsg(e.target.value)}
                  className="w-full p-4 rounded-2xl glass-input text-sm"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="h-10 px-6 rounded-full btn-aqua text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {t.dashboard.notifySend}
                </button>
                {alertSent && (
                  <span className="text-sm font-semibold text-[#0E7F9C]">
                    {t.dashboard.notifySent}
                  </span>
                )}
              </div>
            </form>
          )}

          {tab === 'reports' && (
            <div className="grid lg:grid-cols-12 gap-6">
              <section className="lg:col-span-7 glass-surface rounded-[28px] p-6 space-y-5">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#0C2340]">
                    {t.dashboard.reportsBySpecialty}
                  </h2>
                  <p className="text-xs text-[#54718E]">
                    {t.dashboard.exportNote}
                  </p>
                </div>
                <div className="space-y-3.5">
                  {reportBySpecialty.map((row) => (
                    <div key={row.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-[#0C2340]">
                          {row.label}
                        </span>
                        <span className="font-bold text-[#0C2340] tabular-nums">
                          {row.count}
                        </span>
                      </div>
                      <div className="h-3 bg-white/55 border border-white/75 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#35C6D8] to-[#0E7096] rounded-full transition-all duration-300"
                          style={{
                            width: `${(row.count / maxSpecialtyCount) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-5 glass-surface rounded-[28px] p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#0C2340]">
                  {t.dashboard.reportsByStatus}
                </h2>
                <div className="divide-y divide-white/60 text-sm">
                  {(
                    [
                      'confirmed',
                      'pending',
                      'completed',
                      'cancelled',
                      'rejected',
                    ] as const
                  ).map((st) => {
                    const count = scopedAppointments.filter(
                      (a) => a.status === st
                    ).length;
                    return (
                      <div
                        key={st}
                        className="py-3 flex items-center justify-between"
                      >
                        <span className={`font-bold ${statusTone(st)}`}>
                          {t.appointments.status[st]}
                        </span>
                        <span className="font-bold text-[#0C2340] tabular-nums">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
