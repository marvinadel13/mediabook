import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck2,
  Check,
  CreditCard,
  Star,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import { SPECIALTIES } from '../data/seedData';
import {
  COPY,
  formatDateDisplay,
  formatMoney,
  getDayKeyFromDate,
  getUpcomingDates,
} from '../i18n/translations';
import {
  Appointment,
  Doctor,
  FamilyMember,
  Language,
  UserProfile,
  VisitType,
} from '../types';
import { DoctorPortrait } from './DoctorPortrait';

interface BookingFlowViewProps {
  language: Language;
  doctors: Doctor[];
  appointments: Appointment[];
  familyMembers: FamilyMember[];
  currentUser: UserProfile | null;
  initialDoctorId?: string;
  initialBranchId?: string;
  onConfirm: (payload: {
    doctorId: string;
    branchId: string;
    visitType: VisitType;
    date: string;
    timeSlot: string;
    patientName: string;
    patientPhone: string;
    patientEmail: string;
    forFamilyMemberId?: string;
    forFamilyRelation?: FamilyMember['relation'];
    paymentMethod: Appointment['paymentMethod'];
    notes?: string;
  }) => { ok: boolean; appointment?: Appointment; error?: 'slot_taken' };
  onGoToAppointments: () => void;
  onGoHome: () => void;
}

export function BookingFlowView({
  language,
  doctors,
  appointments,
  familyMembers,
  currentUser,
  initialDoctorId,
  initialBranchId,
  onConfirm,
  onGoToAppointments,
  onGoHome,
}: BookingFlowViewProps) {
  const t = COPY[language];
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;
  const upcomingDates = useMemo(() => getUpcomingDates(10), []);

  const [doctorId, setDoctorId] = useState(
    initialDoctorId || doctors[0]?.id || ''
  );
  const activeDoctor = doctors.find((d) => d.id === doctorId) || doctors[0];

  const [branchId, setBranchId] = useState(
    initialBranchId || activeDoctor?.branches[0]?.id || ''
  );
  const [visitType, setVisitType] = useState<VisitType>('in_person');
  const [selectedDate, setSelectedDate] = useState(upcomingDates[0]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [forWho, setForWho] = useState<'self' | 'family'>('self');
  const [selectedFamilyId, setSelectedFamilyId] = useState(
    familyMembers[0]?.id || ''
  );
  const [patientName, setPatientName] = useState(currentUser?.fullName || '');
  const [patientPhone, setPatientPhone] = useState(currentUser?.phone || '');
  const [patientEmail, setPatientEmail] = useState(currentUser?.email || '');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<Appointment['paymentMethod']>('clinic');
  const [error, setError] = useState('');
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  const activeBranch =
    activeDoctor?.branches.find((b) => b.id === branchId) ||
    activeDoctor?.branches[0];
  const activeSpecialty = SPECIALTIES.find(
    (s) => s.id === activeDoctor?.specialtyId
  );

  const availableSlots = useMemo(() => {
    if (!activeDoctor || !selectedDate) return [];
    const dayKey = getDayKeyFromDate(selectedDate);
    const daySchedule = activeDoctor.schedule.find((s) => s.dayKey === dayKey);
    if (!daySchedule || !daySchedule.enabled) return [];
    const taken = new Set(
      appointments
        .filter(
          (a) =>
            a.doctorId === activeDoctor.id &&
            a.date === selectedDate &&
            (a.status === 'pending' || a.status === 'confirmed')
        )
        .map((a) => a.timeSlot)
    );
    return daySchedule.slots.filter((slot) => !taken.has(slot));
  }, [activeDoctor, appointments, selectedDate]);

  const handleDoctorChange = (id: string) => {
    setDoctorId(id);
    const nextDoc = doctors.find((d) => d.id === id);
    if (nextDoc) {
      setBranchId(nextDoc.branches[0]?.id || '');
      if (!nextDoc.supportsOnline && visitType === 'online') {
        setVisitType('in_person');
      }
      if (!nextDoc.supportsOnlinePayment && paymentMethod !== 'clinic') {
        setPaymentMethod('clinic');
      }
    }
    setSelectedSlot('');
  };

  const handleConfirm = () => {
    setError('');
    const familyMember =
      forWho === 'family'
        ? familyMembers.find((f) => f.id === selectedFamilyId)
        : undefined;
    const finalName = familyMember ? familyMember.fullName : patientName;

    if (
      !activeDoctor ||
      !activeBranch ||
      !selectedDate ||
      !selectedSlot ||
      !finalName.trim() ||
      !patientPhone.trim()
    ) {
      setError(t.booking.requiredError);
      return;
    }

    const res = onConfirm({
      doctorId: activeDoctor.id,
      branchId: activeBranch.id,
      visitType,
      date: selectedDate,
      timeSlot: selectedSlot,
      patientName: finalName,
      patientPhone,
      patientEmail: patientEmail || 'patient@medibook.local',
      forFamilyMemberId: familyMember?.id,
      forFamilyRelation: familyMember?.relation,
      paymentMethod,
      notes,
    });

    if (!res.ok) {
      setError(t.booking.changeSlotNotice);
      return;
    }
    if (res.appointment) {
      setConfirmedApt(res.appointment);
    }
  };

  if (confirmedApt && activeDoctor && activeBranch) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
        <div className="glass-surface-strong rounded-[34px] p-6 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-full slot-aqua-active mx-auto flex items-center justify-center">
            <CalendarCheck2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0C2340]">
              {t.booking.successTitle}
            </h1>
            <p className="text-sm text-[#45607C]">{t.booking.successSub}</p>
          </div>

          <div className="glass-tile rounded-2xl p-5 text-start space-y-3 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-white/60">
              <span className="text-[#45607C]">{t.booking.bookingCode}</span>
              <span className="font-bold text-[#0E7F9C] text-base tabular-nums">
                {confirmedApt.bookingCode}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#45607C]">{t.booking.doctorLabel}</span>
              <span className="font-bold text-[#0C2340]">
                {activeDoctor.name[language]}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#45607C]">{t.booking.branchLabel}</span>
              <span className="font-semibold text-[#0C2340]">
                {activeBranch.name[language]}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#45607C]">{t.booking.dateLabel}</span>
              <span className="font-semibold text-[#0C2340] tabular-nums">
                {formatDateDisplay(confirmedApt.date, language)} · {confirmedApt.timeSlot}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-white/60">
              <span className="text-[#45607C]">{t.booking.feeLabel}</span>
              <span className="font-bold text-[#0C2340] tabular-nums">
                {formatMoney(confirmedApt.fee, language)} ·{' '}
                {confirmedApt.paymentStatus === 'paid'
                  ? t.appointments.paymentPaid
                  : t.appointments.paymentClinic}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={onGoToAppointments}
              className="h-12 px-7 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
            >
              {t.booking.goToAppointments}
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="h-12 px-6 rounded-full glass-chip text-sm font-semibold cursor-pointer"
            >
              {t.booking.goHome}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="text-center sm:text-start space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0C2340]">
          {t.booking.title}
        </h1>
        <p className="text-sm text-[#45607C]">
          {activeSpecialty?.name[language]}
        </p>
      </div>

      {/* Screen 4 Inspired Single Flowing Frosted Booking Surface */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 glass-ocean-banner rounded-[34px] p-5 sm:p-7 space-y-6">
          {/* Selected Doctor Glass Card */}
          {activeDoctor && (
            <div className="glass-surface-strong rounded-[26px] p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shrink-0 shadow-sm">
                  <DoctorPortrait
                    doctor={activeDoctor}
                    language={language}
                    aspect="avatar"
                    className="w-full h-full text-sm"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-base font-bold text-[#0C2340] truncate">
                    {activeDoctor.name[language]}
                  </p>
                  <p className="text-xs text-[#45607C] truncate">
                    {activeDoctor.title[language]}
                  </p>
                  <p className="text-xs font-semibold text-[#0C2340] inline-flex items-center gap-1 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {activeDoctor.rating.toFixed(1)} ({activeDoctor.reviewCount})
                  </p>
                </div>
              </div>
              <select
                value={doctorId}
                onChange={(e) => handleDoctorChange(e.target.value)}
                className="h-10 px-3.5 rounded-full glass-input text-xs font-semibold max-w-full sm:max-w-[190px]"
                aria-label={t.booking.selectDoctor}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name[language]}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Select Date Glass Cards (Screen 4 exact aqua active card) */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-[#0C2340]">
              {t.booking.selectDay}
            </p>
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {upcomingDates.map((iso) => {
                const active = iso === selectedDate;
                const [y, m, d] = iso.split('-').map(Number);
                const dt = new Date(y, m - 1, d);
                const dayShort = dt.toLocaleDateString(
                  language === 'ar' ? 'ar-EG' : 'en-US',
                  { weekday: 'short' }
                );
                const dayNum = dt.toLocaleDateString(
                  language === 'ar' ? 'ar-EG' : 'en-US',
                  { day: 'numeric' }
                );
                const monthShort = dt.toLocaleDateString(
                  language === 'ar' ? 'ar-EG' : 'en-US',
                  { month: 'short' }
                );
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => {
                      setSelectedDate(iso);
                      setSelectedSlot('');
                    }}
                    className={`min-w-[68px] py-3 px-2 rounded-2xl text-center transition-all shrink-0 cursor-pointer ${
                      active ? 'slot-aqua-active' : 'glass-tile text-[#0C2340]'
                    }`}
                  >
                    <p className={`text-[11px] font-medium ${active ? 'text-white/90' : 'text-[#45607C]'}`}>
                      {dayShort}
                    </p>
                    <p className="text-lg font-bold tabular-nums leading-tight my-0.5">
                      {dayNum}
                    </p>
                    <p className={`text-[11px] font-medium ${active ? 'text-white/85' : 'text-[#54718E]'}`}>
                      {monthShort}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Select Time Rounded Pill Chips (Screen 4 exact pills) */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-[#0C2340]">
              {t.booking.selectTime}
            </p>
            {availableSlots.length === 0 ? (
              <p className="text-sm text-[#45607C] p-4 rounded-2xl glass-tile">
                {t.booking.noSlots}
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`h-11 rounded-full text-xs sm:text-sm font-semibold tabular-nums transition-all cursor-pointer ${
                      selectedSlot === slot
                        ? 'slot-aqua-active'
                        : 'glass-chip'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Appointment Type Glass Radio Rows (Screen 4 exact stacked radio cards) */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-[#0C2340]">
              {t.booking.visitType}
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setVisitType('in_person')}
                className="w-full text-start p-4 rounded-2xl glass-surface-strong flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#35C6D8]/15 text-[#0E7F9C] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0C2340]">
                      {t.doctors.inPerson}
                    </p>
                    <p className="text-xs text-[#45607C]">
                      {t.booking.inPersonDesc}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    visitType === 'in_person'
                      ? 'slot-aqua-active'
                      : 'border-2 border-[#8DAAC4] bg-white/50'
                  }`}
                >
                  {visitType === 'in_person' && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>

              <button
                type="button"
                disabled={!activeDoctor?.supportsOnline}
                onClick={() => setVisitType('online')}
                className={`w-full text-start p-4 rounded-2xl glass-surface-strong flex items-center justify-between gap-3 ${
                  !activeDoctor?.supportsOnline
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#35C6D8]/15 text-[#0E7F9C] flex items-center justify-center shrink-0">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0C2340]">
                      {t.doctors.online}
                    </p>
                    <p className="text-xs text-[#45607C]">
                      {t.booking.onlineDesc}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    visitType === 'online'
                      ? 'slot-aqua-active'
                      : 'border-2 border-[#8DAAC4] bg-white/50'
                  }`}
                >
                  {visitType === 'online' && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            </div>
          </div>

          {/* Clinic Branch Selector */}
          {activeDoctor && (
            <div className="space-y-2">
              <p className="text-sm font-bold text-[#0C2340]">
                {t.booking.selectBranch}
              </p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {activeDoctor.branches.map((branch) => {
                  const selected = branchId === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setBranchId(branch.id)}
                      className={`text-start p-3.5 rounded-2xl transition-all cursor-pointer space-y-0.5 ${
                        selected ? 'slot-aqua-active' : 'glass-tile text-[#0C2340]'
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-bold">
                        {branch.name[language]}
                      </p>
                      <p className={`text-[11px] ${selected ? 'text-white/85' : 'text-[#45607C]'}`}>
                        {branch.area[language]} — {branch.city[language]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Patient & Payment Details */}
          <div className="glass-surface-strong rounded-[26px] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#0C2340]">
                {t.booking.patientSection}
              </p>
              <div className="inline-flex p-1 rounded-full bg-white/50 border border-white/70 gap-1">
                <button
                  type="button"
                  onClick={() => setForWho('self')}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                    forWho === 'self' ? 'slot-aqua-active' : 'text-[#45607C]'
                  }`}
                >
                  {t.booking.forMyself}
                </button>
                <button
                  type="button"
                  disabled={familyMembers.length === 0}
                  onClick={() => setForWho('family')}
                  className={`inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-xs font-semibold ${
                    familyMembers.length === 0
                      ? 'opacity-45 cursor-not-allowed text-[#6B85A0]'
                      : forWho === 'family'
                      ? 'slot-aqua-active cursor-pointer'
                      : 'text-[#45607C] cursor-pointer'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  {t.booking.forFamily}
                </button>
              </div>
            </div>

            {forWho === 'family' && familyMembers.length > 0 ? (
              <select
                value={selectedFamilyId}
                onChange={(e) => setSelectedFamilyId(e.target.value)}
                className="w-full h-11 px-4 rounded-full glass-input text-sm"
              >
                {familyMembers.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.fullName} — {t.profile.relations[f.relation]} ({f.age})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder={`${t.booking.fullName} *`}
                  className="h-11 px-4 rounded-full glass-input text-sm"
                />
                <input
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder={`${t.booking.phone} *`}
                  className="h-11 px-4 rounded-full glass-input text-sm tabular-nums"
                />
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="email"
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                placeholder={t.booking.email}
                className="h-11 px-4 rounded-full glass-input text-sm"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.booking.notesPlaceholder}
                className="h-11 px-4 rounded-full glass-input text-sm"
              />
            </div>

            {/* Payment Option Chips */}
            <div className="pt-2 border-t border-white/60 space-y-2">
              <p className="text-xs font-bold text-[#0C2340]">
                {t.booking.paymentTitle}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('clinic')}
                  className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    paymentMethod === 'clinic' ? 'slot-aqua-active' : 'glass-chip'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  {t.booking.payAtClinic}
                </button>
                {activeDoctor?.supportsOnlinePayment && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('online_card')}
                      className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        paymentMethod === 'online_card' ? 'slot-aqua-active' : 'glass-chip'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      {t.booking.payOnlineCard}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('wallet')}
                      className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        paymentMethod === 'wallet' ? 'slot-aqua-active' : 'glass-chip'
                      }`}
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      {t.booking.payWallet}
                    </button>
                  </>
                )}
              </div>
              {paymentMethod !== 'clinic' && (
                <p className="text-[11px] text-[#45607C]">
                  {t.booking.paymentNotice}
                </p>
              )}
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-900 bg-rose-100/90 rounded-2xl px-4 py-2.5">
              {error}
            </p>
          )}
        </div>

        {/* Sticky Total & Confirm Panel (Screen 4 exact bottom bar aesthetic) */}
        {activeDoctor && (
          <aside className="lg:col-span-4 glass-surface-strong rounded-[30px] p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-base font-bold text-[#0C2340]">
              {t.booking.summaryTitle}
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#54718E]">{t.booking.doctorLabel}</span>
                <span className="font-bold text-[#0C2340]">
                  {activeDoctor.name[language]}
                </span>
              </div>
              {activeBranch && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#54718E]">{t.booking.branchLabel}</span>
                  <span className="font-semibold text-[#0C2340] text-end">
                    {activeBranch.name[language]}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <span className="text-[#54718E]">{t.booking.dateLabel}</span>
                <span className="font-semibold text-[#0C2340] tabular-nums">
                  {formatDateDisplay(selectedDate, language)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#54718E]">{t.booking.timeLabel}</span>
                <span className="font-bold text-[#0E7F9C] tabular-nums">
                  {selectedSlot || '—'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#54718E]">{t.booking.typeLabel}</span>
                <span className="font-semibold text-[#0C2340]">
                  {visitType === 'online' ? t.doctors.online : t.doctors.inPerson}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/75 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0C2340]">
                {t.booking.feeLabel}
              </span>
              <span className="text-2xl font-bold text-[#0C2340] tabular-nums">
                {formatMoney(activeDoctor.fee, language)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="w-full h-13 px-6 rounded-full btn-aqua text-sm font-bold flex items-center justify-between cursor-pointer"
            >
              <span className="flex-1 text-center">{t.booking.confirm}</span>
              <ArrowIcon className="w-4.5 h-4.5 shrink-0" />
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}
