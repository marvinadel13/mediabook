import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Phone,
  Star,
  Wallet,
} from 'lucide-react';
import { SPECIALTIES } from '../data/seedData';
import { COPY, formatMoney } from '../i18n/translations';
import { Doctor, DoctorReview, Language, UserProfile } from '../types';
import { DoctorPortrait } from './DoctorPortrait';

interface DoctorDetailsViewProps {
  language: Language;
  doctor: Doctor;
  reviews: DoctorReview[];
  isFavorite: boolean;
  currentUser: UserProfile | null;
  onBack: () => void;
  onToggleFavorite: (doctorId: string) => void;
  onBook: (doctorId: string, branchId?: string) => void;
  onAddReview: (payload: {
    doctorId: string;
    patientName: string;
    rating: number;
    comment: string;
  }) => void;
}

export function DoctorDetailsView({
  language,
  doctor,
  reviews,
  isFavorite,
  currentUser,
  onBack,
  onToggleFavorite,
  onBook,
  onAddReview,
}: DoctorDetailsViewProps) {
  const t = COPY[language];
  const sp = SPECIALTIES.find((s) => s.id === doctor.specialtyId);
  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;
  const ForwardIcon = language === 'ar' ? ArrowLeft : ArrowRight;
  const [selectedBranchId, setSelectedBranchId] = useState(
    doctor.branches[0]?.id || ''
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewName, setReviewName] = useState(currentUser?.fullName || '');
  const [reviewSaved, setReviewSaved] = useState(false);

  const activeBranch =
    doctor.branches.find((b) => b.id === selectedBranchId) || doctor.branches[0];

  const docReviews = reviews.filter((r) => r.doctorId === doctor.id);

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddReview({
      doctorId: doctor.id,
      patientName:
        reviewName.trim() ||
        currentUser?.fullName ||
        (language === 'ar' ? 'مريض MediBook' : 'MediBook Patient'),
      rating,
      comment: comment.trim(),
    });
    setComment('');
    setRating(5);
    setReviewSaved(true);
    setTimeout(() => setReviewSaved(false), 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Screen 3 Inspired Ocean-Glass Hero Showcase */}
      <section className="glass-hero-deep rounded-[34px] p-5 sm:p-8 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-24 -end-20 w-72 h-72 rounded-full bg-[#5CE0EE]/30 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 space-y-6">
          {/* Top circular frosted controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-sm font-semibold text-white cursor-pointer"
            >
              <BackIcon className="w-4 h-4" />
              <span>{t.doctorDetails.back}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(doctor.id)}
              aria-label={
                isFavorite
                  ? t.doctorDetails.removeFavorite
                  : t.doctorDetails.saveFavorite
              }
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/35 flex items-center justify-center cursor-pointer"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? 'fill-[#72EAF5] text-[#72EAF5]' : 'text-white'
                }`}
              />
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
            <div className="w-36 h-40 sm:w-44 sm:h-48 rounded-[28px] overflow-hidden border-2 border-white/70 shadow-xl shrink-0 bg-white/15">
              <DoctorPortrait doctor={doctor} language={language} className="w-full h-full" />
            </div>

            <div className="flex-1 text-center md:text-start space-y-2">
              <p className="text-sm font-semibold text-[#7CEBF6]">
                {sp?.name[language]}
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                {doctor.name[language]}
              </h1>
              <p className="text-sm sm:text-base text-white/80 max-w-2xl">
                {doctor.title[language]}
              </p>
            </div>
          </div>

          {/* 3-Column Translucent Glass Metrics Strip (matching Duration / Recovery / Results) */}
          <div className="glass-panel-on-dark rounded-[26px] p-4 sm:p-5 grid grid-cols-3 divide-x rtl:divide-x-reverse divide-white/25">
            <div className="px-2 sm:px-5 space-y-1">
              <div className="flex items-center gap-1.5 text-white/75 text-xs">
                <Clock className="w-4 h-4 text-[#6FE6F2]" />
                <span className="hidden sm:inline">{t.doctorDetails.experience}</span>
              </div>
              <p className="text-sm sm:text-lg font-bold tabular-nums">
                {doctor.experienceYears} {t.doctors.yearsExp}
              </p>
            </div>
            <div className="px-2 sm:px-5 space-y-1">
              <div className="flex items-center gap-1.5 text-white/75 text-xs">
                <Wallet className="w-4 h-4 text-[#6FE6F2]" />
                <span className="hidden sm:inline">{t.doctorDetails.consultationFee}</span>
              </div>
              <p className="text-sm sm:text-lg font-bold tabular-nums">
                {formatMoney(doctor.fee, language)}
              </p>
            </div>
            <div className="px-2 sm:px-5 space-y-1">
              <div className="flex items-center gap-1.5 text-white/75 text-xs">
                <Award className="w-4 h-4 text-[#6FE6F2]" />
                <span className="hidden sm:inline">{t.doctorDetails.reviewsTitle}</span>
              </div>
              <p className="text-sm sm:text-lg font-bold tabular-nums inline-flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                {doctor.rating.toFixed(1)} ({doctor.reviewCount})
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6FE6F2]" />
                {t.doctors.inPerson}
              </span>
              {doctor.supportsOnline && (
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6FE6F2]" />
                  {t.doctors.onlineAvailable}
                </span>
              )}
              {doctor.supportsOnlinePayment && (
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6FE6F2]" />
                  {t.doctors.onlinePay}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onBook(doctor.id, activeBranch?.id)}
              className="h-12 px-7 rounded-full btn-ice text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {t.doctorDetails.bookWithDoctor} {doctor.name[language]}
              </span>
              <ForwardIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* About & Qualifications */}
          <section className="glass-surface rounded-[28px] p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#0C2340]">
                {t.doctorDetails.about}
              </h2>
              <p className="text-sm sm:text-base text-[#2F4E6E] leading-relaxed">
                {doctor.bio[language]}
              </p>
            </div>
            <div className="pt-5 border-t border-white/60 space-y-2">
              <h2 className="text-lg font-bold text-[#0C2340]">
                {t.doctorDetails.qualifications}
              </h2>
              <p className="text-sm sm:text-base text-[#2F4E6E] leading-relaxed">
                {doctor.qualifications[language]}
              </p>
            </div>
          </section>

          {/* Branches & Map */}
          <section className="glass-surface rounded-[28px] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0C2340]">
              {t.doctorDetails.branches}
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {doctor.branches.map((branch) => {
                const selected = branch.id === activeBranch?.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setSelectedBranchId(branch.id)}
                    className={`text-start p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                      selected
                        ? 'slot-aqua-active'
                        : 'glass-tile text-[#0C2340]'
                    }`}
                  >
                    <p className="text-sm font-bold">{branch.name[language]}</p>
                    <p
                      className={`text-xs leading-relaxed ${
                        selected ? 'text-white/90' : 'text-[#45607C]'
                      }`}
                    >
                      {branch.address[language]}
                    </p>
                    <p
                      className={`text-xs tabular-nums inline-flex items-center gap-1 pt-1 ${
                        selected ? 'text-white/85' : 'text-[#54718E]'
                      }`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {branch.phone}
                    </p>
                  </button>
                );
              })}
            </div>

            {activeBranch && (
              <div className="glass-ocean-banner rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white/80 flex items-center justify-center text-[#0E7F9C] shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[#0C2340]">
                      {activeBranch.area[language]} — {activeBranch.city[language]}
                    </p>
                    <p className="text-xs text-[#2F4E6E]">
                      {activeBranch.address[language]}
                    </p>
                    <p className="text-[11px] text-[#4C6884] tabular-nums">
                      {activeBranch.lat.toFixed(4)}, {activeBranch.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${activeBranch.lat}&mlon=${activeBranch.lng}#map=16/${activeBranch.lat}/${activeBranch.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full glass-chip text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t.doctorDetails.openInMaps}</span>
                </a>
              </div>
            )}
          </section>

          {/* Working Hours */}
          <section className="glass-surface rounded-[28px] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0C2340]">
              {t.doctorDetails.workingHours}
            </h2>
            <div className="divide-y divide-white/60">
              {doctor.schedule.map((day) => (
                <div
                  key={day.dayKey}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <span className="font-semibold text-[#0C2340] w-28 shrink-0">
                    {day.label[language]}
                  </span>
                  {day.enabled && day.slots.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#2F4E6E] tabular-nums">
                      <span className="text-[#0E7F9C] font-bold">
                        {day.startHour} – {day.endHour}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span>{day.slots.join(' · ')}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-[#6B85A0]">
                      {t.doctorDetails.closed}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section className="glass-surface rounded-[28px] p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0C2340]">
                {t.doctorDetails.reviewsTitle}
              </h2>
              <span className="text-sm font-semibold text-[#45607C] tabular-nums">
                {docReviews.length} {t.doctors.reviews}
              </span>
            </div>

            {docReviews.length === 0 ? (
              <p className="text-sm text-[#45607C]">{t.doctorDetails.noReviews}</p>
            ) : (
              <div className="divide-y divide-white/60">
                {docReviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#0C2340]">
                        {rev.patientName}
                      </p>
                      <span className="text-xs text-[#54718E] tabular-nums">
                        {rev.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-white/70'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#2F4E6E] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleReviewSubmit}
              className="pt-5 border-t border-white/60 space-y-3"
            >
              <h3 className="text-base font-bold text-[#0C2340]">
                {t.doctorDetails.addReviewTitle}
              </h3>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          n <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-[#8DAAC4]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {!currentUser && (
                  <input
                    type="text"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder={t.booking.fullName}
                    className="h-10 px-4 rounded-full glass-input text-sm"
                  />
                )}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.doctorDetails.reviewPlaceholder}
                className="w-full p-4 rounded-2xl glass-input text-sm"
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="h-10 px-6 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
                >
                  {t.doctorDetails.submitReview}
                </button>
                {reviewSaved && (
                  <span className="text-sm font-semibold text-[#0E7F9C]">
                    {t.doctorDetails.reviewSaved}
                  </span>
                )}
              </div>
            </form>
          </section>
        </div>

        {/* Sticky Glass Summary Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 glass-surface-strong rounded-[28px] p-6 space-y-5">
          <div className="space-y-1 pb-4 border-b border-white/70">
            <p className="text-xs text-[#45607C]">
              {t.doctorDetails.consultationFee}
            </p>
            <p className="text-3xl font-bold text-[#0C2340] tabular-nums">
              {formatMoney(doctor.fee, language)}
            </p>
          </div>
          <div className="space-y-3 text-sm text-[#2F4E6E]">
            <div className="flex items-center justify-between">
              <span className="text-[#54718E]">{t.doctors.nextSlot}</span>
              <span className="font-bold text-[#0E7F9C] tabular-nums">
                {doctor.nextAvailableLabel[language]}
              </span>
            </div>
            {activeBranch && (
              <div className="pt-2 border-t border-white/60 space-y-1">
                <p className="text-xs text-[#54718E]">{t.booking.branchLabel}</p>
                <p className="font-bold text-[#0C2340]">
                  {activeBranch.name[language]}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onBook(doctor.id, activeBranch?.id)}
            className="w-full h-12 rounded-full btn-aqua text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.doctors.book}</span>
            <ForwardIcon className="w-4 h-4" />
          </button>
          {activeBranch && (
            <a
              href={`tel:${activeBranch.phone.replace(/\s+/g, '')}`}
              className="w-full h-11 rounded-full glass-chip text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>{t.doctorDetails.callClinic}</span>
            </a>
          )}
        </aside>
      </div>
    </div>
  );
}
