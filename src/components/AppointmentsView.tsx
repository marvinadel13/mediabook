import { FormEvent, useMemo, useState } from 'react';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Star,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import {
  COPY,
  formatDateDisplay,
  formatMoney,
  getDayKeyFromDate,
  getUpcomingDates,
} from '../i18n/translations';
import { Appointment, Doctor, Language } from '../types';
import { DoctorPortrait } from './DoctorPortrait';

interface AppointmentsViewProps {
  language: Language;
  appointments: Appointment[];
  doctors: Doctor[];
  onBookNew: () => void;
  onCancel: (id: string) => void;
  onReschedule: (id: string, newDate: string, newSlot: string) => void;
  onAddReview: (payload: {
    doctorId: string;
    patientName: string;
    rating: number;
    comment: string;
    appointmentId: string;
  }) => void;
}

export function AppointmentsView({
  language,
  appointments,
  doctors,
  onBookNew,
  onCancel,
  onReschedule,
  onAddReview,
}: AppointmentsViewProps) {
  const t = COPY[language];
  const [tab, setTab] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rateTarget, setRateTarget] = useState<Appointment | null>(null);
  const [onlineRoomApt, setOnlineRoomApt] = useState<Appointment | null>(null);

  const dates = useMemo(() => getUpcomingDates(10), []);
  const [newDate, setNewDate] = useState(dates[0]);
  const [newSlot, setNewSlot] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => {
        if (tab === 'upcoming') return a.status === 'confirmed' || a.status === 'pending';
        if (tab === 'past') return a.status === 'completed';
        return a.status === 'cancelled' || a.status === 'rejected';
      })
      .sort((a, b) => `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`));
  }, [appointments, tab]);

  const rescheduleSlots = useMemo(() => {
    if (!rescheduleTarget) return [];
    const doc = doctors.find((d) => d.id === rescheduleTarget.doctorId);
    if (!doc) return [];
    const dayKey = getDayKeyFromDate(newDate);
    const daySchedule = doc.schedule.find((s) => s.dayKey === dayKey);
    if (!daySchedule || !daySchedule.enabled) return [];
    const taken = new Set(
      appointments
        .filter(
          (a) =>
            a.id !== rescheduleTarget.id &&
            a.doctorId === doc.id &&
            a.date === newDate &&
            (a.status === 'pending' || a.status === 'confirmed')
        )
        .map((a) => a.timeSlot)
    );
    return daySchedule.slots.filter((s) => !taken.has(s));
  }, [appointments, doctors, newDate, rescheduleTarget]);

  const handleOpenReschedule = (apt: Appointment) => {
    setRescheduleTarget(apt);
    setNewDate(dates[0]);
    setNewSlot('');
  };

  const handleSaveReschedule = () => {
    if (!rescheduleTarget || !newSlot) return;
    onReschedule(rescheduleTarget.id, newDate, newSlot);
    setRescheduleTarget(null);
  };

  const handleRateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rateTarget || !comment.trim()) return;
    onAddReview({
      doctorId: rateTarget.doctorId,
      patientName: rateTarget.patientName,
      rating,
      comment: comment.trim(),
      appointmentId: rateTarget.id,
    });
    setRateTarget(null);
    setComment('');
    setRating(5);
  };

  const statusTextColor = (status: Appointment['status']) => {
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0C2340]">
            {t.appointments.title}
          </h1>
          <p className="text-sm sm:text-base text-[#45607C]">
            {t.appointments.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onBookNew}
          className="h-10 px-5 rounded-full btn-aqua text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.appointments.bookAction}
        </button>
      </div>

      {/* Frosted Tabs */}
      <div className="inline-flex p-1 bg-white/45 border border-white/80 rounded-full gap-1 backdrop-blur-md">
        {(
          [
            { id: 'upcoming', label: t.appointments.upcoming },
            { id: 'past', label: t.appointments.past },
            { id: 'cancelled', label: t.appointments.cancelled },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-9 px-5 rounded-full text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'slot-aqua-active'
                : 'text-[#3B5978] hover:text-[#0C2340]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-surface rounded-[28px] p-10 text-center space-y-4">
          <p className="text-sm sm:text-base text-[#45607C]">
            {tab === 'upcoming'
              ? t.appointments.emptyUpcoming
              : tab === 'past'
              ? t.appointments.emptyPast
              : t.appointments.emptyCancelled}
          </p>
          {tab === 'upcoming' && (
            <button
              type="button"
              onClick={onBookNew}
              className="h-10 px-6 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
            >
              {t.appointments.bookAction}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((apt) => {
            const doc = doctors.find((d) => d.id === apt.doctorId);
            const branch = doc?.branches.find((b) => b.id === apt.branchId);
            if (!doc) return null;
            return (
              <article
                key={apt.id}
                className="glass-surface rounded-[26px] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shrink-0 shadow-xs">
                      <DoctorPortrait
                        doctor={doc}
                        language={language}
                        aspect="avatar"
                        className="w-full h-full text-sm"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-semibold text-[#54718E] tabular-nums">
                          {apt.bookingCode}
                        </span>
                        <span aria-hidden="true" className="text-[#8DAAC4]">·</span>
                        <span className={`font-bold inline-flex items-center gap-1 ${statusTextColor(apt.status)}`}>
                          {(apt.status === 'confirmed' || apt.status === 'completed') && (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {(apt.status === 'cancelled' || apt.status === 'rejected') && (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          {t.appointments.status[apt.status]}
                        </span>
                      </div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0C2340]">
                        {doc.name[language]}
                      </h2>
                      <p className="text-xs text-[#45607C]">
                        {t.appointments.forLabel}{' '}
                        <strong className="text-[#0C2340]">{apt.patientName}</strong>
                        {apt.forFamilyRelation
                          ? ` (${t.profile.relations[apt.forFamilyRelation]})`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="text-start sm:text-end shrink-0 space-y-0.5">
                    <p className="text-lg font-bold text-[#0C2340] tabular-nums">
                      {formatMoney(apt.fee, language)}
                    </p>
                    <p className="text-xs text-[#45607C]">
                      {apt.paymentStatus === 'paid'
                        ? t.appointments.paymentPaid
                        : t.appointments.paymentClinic}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#2F4E6E] pt-3 border-t border-white/60 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-[#0E89A6]" />
                    {formatDateDisplay(apt.date, language)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#0E89A6]" />
                    {apt.timeSlot}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {apt.visitType === 'online' ? (
                      <Video className="w-4 h-4 text-[#0E7F9C]" />
                    ) : (
                      <Building2 className="w-4 h-4 text-[#54718E]" />
                    )}
                    {apt.visitType === 'online'
                      ? t.doctors.online
                      : branch?.name[language] || ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {(apt.status === 'confirmed' || apt.status === 'pending') && (
                    <>
                      {apt.visitType === 'online' && apt.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => setOnlineRoomApt(apt)}
                          className="h-9 px-4 rounded-full btn-aqua text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" />
                          {t.appointments.joinOnline}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenReschedule(apt)}
                        className="h-9 px-4 rounded-full glass-chip text-xs font-semibold cursor-pointer"
                      >
                        {t.appointments.reschedule}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(apt)}
                        className="h-9 px-4 rounded-full bg-rose-50/85 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        {t.appointments.cancel}
                      </button>
                    </>
                  )}
                  {apt.status === 'completed' && !apt.rated && (
                    <button
                      type="button"
                      onClick={() => setRateTarget(apt)}
                      className="h-9 px-4 rounded-full btn-aqua text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" />
                      {t.appointments.rateDoctor}
                    </button>
                  )}
                  {apt.status === 'completed' && apt.rated && (
                    <span className="text-xs font-bold text-[#0E7F9C]">
                      {t.appointments.ratedLabel}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Cancel Confirm Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-[#0B3459]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-surface-strong rounded-[30px] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0C2340]">
              {t.appointments.cancelConfirmTitle}
            </h2>
            <p className="text-sm text-[#45607C] leading-relaxed">
              {t.appointments.cancelConfirmBody}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="h-10 px-4 rounded-full glass-chip text-sm font-semibold cursor-pointer"
              >
                {t.appointments.keepBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancel(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="h-10 px-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                {t.appointments.confirmCancelBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-[#0B3459]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-surface-strong rounded-[30px] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0C2340]">
                {t.appointments.rescheduleTitle}
              </h2>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="w-9 h-9 rounded-full glass-chip flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#45607C] block">
                {t.booking.selectDay}
              </label>
              <select
                value={newDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  setNewSlot('');
                }}
                className="w-full h-11 px-4 rounded-full glass-input text-sm"
              >
                {dates.map((d) => (
                  <option key={d} value={d}>
                    {formatDateDisplay(d, language)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#45607C]">
                {t.booking.selectTime}
              </p>
              {rescheduleSlots.length === 0 ? (
                <p className="text-xs text-[#54718E]">{t.booking.noSlots}</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {rescheduleSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setNewSlot(slot)}
                      className={`h-10 rounded-full text-xs font-semibold tabular-nums cursor-pointer ${
                        newSlot === slot ? 'slot-aqua-active' : 'glass-chip'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="h-10 px-4 rounded-full glass-chip text-sm font-semibold cursor-pointer"
              >
                {t.appointments.close}
              </button>
              <button
                type="button"
                disabled={!newSlot}
                onClick={handleSaveReschedule}
                className="h-10 px-5 rounded-full btn-aqua disabled:opacity-50 text-sm font-semibold cursor-pointer"
              >
                {t.appointments.saveNewSlot}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rate Doctor Modal */}
      {rateTarget && (
        <div className="fixed inset-0 z-50 bg-[#0B3459]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRateSubmit}
            className="w-full max-w-md glass-surface-strong rounded-[30px] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#0C2340]">
              {t.appointments.rateDoctor}
            </h2>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      n <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[#8DAAC4]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.doctorDetails.reviewPlaceholder}
              className="w-full p-4 rounded-2xl glass-input text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRateTarget(null)}
                className="h-10 px-4 rounded-full glass-chip text-sm font-semibold cursor-pointer"
              >
                {t.appointments.close}
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
              >
                {t.doctorDetails.submitReview}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Teleconsultation Room Preview Modal */}
      {onlineRoomApt && (
        <div className="fixed inset-0 z-50 bg-[#0B3459]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-hero-deep rounded-[32px] p-7 space-y-5 text-center text-white">
            <div className="w-16 h-16 rounded-full bg-white/15 border border-white/40 mx-auto flex items-center justify-center brand-aura">
              <Video className="w-7 h-7 text-[#72EAF5]" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-bold">
                {t.appointments.teleconsultTitle}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                {t.appointments.teleconsultBody}
              </p>
              <p className="text-xs font-semibold text-[#72EAF5] tabular-nums pt-1">
                {onlineRoomApt.bookingCode} · {onlineRoomApt.date} ·{' '}
                {onlineRoomApt.timeSlot}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOnlineRoomApt(null)}
              className="w-full h-11 rounded-full btn-ice text-sm font-bold cursor-pointer"
            >
              {t.appointments.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
