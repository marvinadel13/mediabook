import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Heart,
  LayoutDashboard,
  Search,
  ShieldPlus,
  SlidersHorizontal,
  Star,
  Stethoscope,
  UserRoundSearch,
} from 'lucide-react';
import { SPECIALTIES } from '../data/seedData';
import {
  COPY,
  formatDateDisplay,
  formatMoney,
  HERO_CLINIC_IMAGE,
} from '../i18n/translations';
import {
  AppView,
  Appointment,
  Doctor,
  Language,
  SpecialtyId,
} from '../types';
import { DoctorPortrait } from './DoctorPortrait';
import { SpecialtyIcon } from './SpecialtyIcon';

interface HomeViewProps {
  language: Language;
  doctors: Doctor[];
  appointments: Appointment[];
  favorites: string[];
  onNavigate: (view: AppView) => void;
  onSearchSubmit: (query: string) => void;
  onSelectSpecialty: (specialtyId: SpecialtyId) => void;
  onSelectDoctor: (doctorId: string) => void;
  onBookDoctor: (doctorId: string) => void;
  onToggleFavorite: (doctorId: string) => void;
  onOpenClinicDashboard: () => void;
}

export function HomeView({
  language,
  doctors,
  appointments,
  favorites,
  onNavigate,
  onSearchSubmit,
  onSelectSpecialty,
  onSelectDoctor,
  onBookDoctor,
  onToggleFavorite,
  onOpenClinicDashboard,
}: HomeViewProps) {
  const t = COPY[language];
  const [query, setQuery] = useState('');
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;

  const upcomingAppointments = appointments
    .filter((a) => a.status === 'confirmed' || a.status === 'pending')
    .sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));
  const nextAppointment = upcomingAppointments[0] || null;
  const nextDoctor = nextAppointment
    ? doctors.find((d) => d.id === nextAppointment.doctorId)
    : undefined;

  const featuredDoctors = doctors.filter((d) => d.featured).slice(0, 4);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(query.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-8 sm:space-y-12">
      {/* Top Frosted Search Bar + Filter Button (exact Screen 2 rhythm) */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2.5 sm:gap-3"
      >
        <div className="flex-1 flex items-center gap-3 h-12 px-4 rounded-full glass-input">
          <Search className="w-4.5 h-4.5 text-[#54718E] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.home.searchPlaceholder}
            className="w-full h-full bg-transparent text-[#0C2340] placeholder:text-[#5B7794] text-sm focus:outline-none"
          />
        </div>
        <button
          type="submit"
          aria-label={t.home.searchAction}
          className="h-12 w-12 rounded-full glass-tile flex items-center justify-center text-[#0E7F9C] shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-4.5 h-4.5" />
        </button>
      </form>

      {/* Luminous Glacial-Blue Glass Hero Card (exact Screen 2 Banner) */}
      <section className="glass-ocean-banner rounded-[32px] p-5 sm:p-8 lg:p-10 relative overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-[#0E7F9C]">
              {t.home.welcomeKicker}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0C2340] leading-[1.2]">
              {language === 'ar' ? (
                <>
                  صحتك أولويتنا
                  <span className="block text-[#149BB3] mt-1">لحياة أفضل وأهدأ</span>
                </>
              ) : (
                <>
                  Healthy Care
                  <span className="block text-[#149BB3] mt-1">Happy Life</span>
                </>
              )}
            </h1>
            <p className="text-sm sm:text-base text-[#2F4E6E] leading-relaxed max-w-xl">
              {t.home.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full btn-aqua text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.home.primaryCta}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('doctors')}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full glass-chip text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.home.secondaryCta}</span>
              </button>
            </div>
          </div>

          {/* Right/Left framed clinic visual with luminous medical shield badge */}
          <div className="lg:col-span-5">
            <div className="relative h-52 sm:h-64 lg:h-72 rounded-[26px] overflow-hidden border-2 border-white/80 shadow-[0_20px_44px_-18px_rgba(11,52,89,0.35)]">
              <img
                src={HERO_CLINIC_IMAGE}
                alt={
                  language === 'ar'
                    ? 'عيادة طبية حديثة وهادئة مجهزة لاستقبال المرضى'
                    : 'Serene modern medical clinic reception and lounge'
                }
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B3459]/45 via-transparent to-white/10" />
              <div className="absolute bottom-4 end-4 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5CE0EE]/85 to-[#0E7096]/90 backdrop-blur-md border border-white/80 flex items-center justify-center text-white shadow-lg brand-aura">
                <ShieldPlus className="w-7 h-7" strokeWidth={2} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Glass Quick-Action Tiles (exact Screen 2 row) */}
      <section className="grid grid-cols-4 gap-2.5 sm:gap-4">
        {[
          {
            label: language === 'ar' ? 'ابحث عن طبيب' : 'Find Doctor',
            icon: UserRoundSearch,
            action: () => onNavigate('doctors'),
          },
          {
            label: t.nav.appointments,
            icon: CalendarDays,
            action: () => onNavigate('appointments'),
          },
          {
            label: t.nav.specialties,
            icon: Stethoscope,
            action: () => onNavigate('specialties'),
          },
          {
            label: language === 'ar' ? 'لوحة العيادة' : 'Clinic Portal',
            icon: LayoutDashboard,
            action: onOpenClinicDashboard,
          },
        ].map(({ label, icon: Icon, action }) => (
          <button
            key={label}
            type="button"
            onClick={action}
            className="glass-tile rounded-[22px] sm:rounded-[26px] py-4 sm:py-5 px-2 sm:px-4 flex flex-col items-center justify-center gap-2 sm:gap-2.5 text-center transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#35C6D8]/20 to-[#0E89A6]/15 border border-white/70 flex items-center justify-center text-[#0E7F9C]">
              <Icon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.9} />
            </div>
            <span className="text-[11px] sm:text-sm font-semibold text-[#0C2340] leading-tight">
              {label}
            </span>
          </button>
        ))}
      </section>

      {/* Upcoming Appointment Glass Card (exact Screen 2 module) */}
      {nextAppointment && nextDoctor && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0C2340]">
              {t.home.upcomingLabel}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0E89A6] hover:text-[#0B5F7A] cursor-pointer"
            >
              <span>{t.home.viewDetails}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="w-full text-start glass-surface rounded-[26px] p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-white/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden shrink-0 border-2 border-white/90 shadow-sm">
                <DoctorPortrait
                  doctor={nextDoctor}
                  language={language}
                  aspect="avatar"
                  className="w-full h-full text-sm"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-sm sm:text-base font-bold text-[#0C2340] truncate">
                  {nextDoctor.name[language]}
                </p>
                <p className="text-xs text-[#45607C] truncate">
                  {nextDoctor.title[language]}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#0E7F9C] font-semibold tabular-nums">
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>{formatDateDisplay(nextAppointment.date, language)}</span>
                  <span aria-hidden="true" className="text-[#8DAAC4]">·</span>
                  <span>{nextAppointment.timeSlot}</span>
                </div>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full glass-chip flex items-center justify-center text-[#0C2340] shrink-0">
              <ArrowIcon className="w-4 h-4" />
            </div>
          </button>
        </section>
      )}

      {/* Popular Medical Specialties (exact Screen 2 Popular Treatments glass tiles) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[#0C2340]">
              {t.home.specialtiesHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#45607C]">
              {t.home.specialtiesSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('specialties')}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0E89A6] hover:text-[#0B5F7A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.home.viewAllSpecialties}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {SPECIALTIES.map((sp) => {
            const count = doctors.filter((d) => d.specialtyId === sp.id).length;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => onSelectSpecialty(sp.id)}
                className="group glass-tile rounded-[26px] p-4 sm:p-5 flex flex-col items-center text-center gap-3 transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/90 via-[#DCF5FA] to-[#A6DFEA]/70 border border-white/90 text-[#0E89A6] group-hover:from-[#35C6D8] group-hover:to-[#0E7096] group-hover:text-white flex items-center justify-center shadow-[0_8px_18px_-8px_rgba(14,137,166,0.35)] transition-all">
                  <SpecialtyIcon name={sp.iconName} className="w-6 h-6" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs sm:text-sm font-bold text-[#0C2340]">
                    {sp.name[language]}
                  </p>
                  <p className="text-[11px] text-[#4C6884] tabular-nums">
                    {count} {t.specialties.doctorsCount}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Doctors Frosted Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-[#0C2340]">
              {t.home.featuredHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#45607C]">
              {t.home.featuredSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('doctors')}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0E89A6] hover:text-[#0B5F7A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.home.viewAllDoctors}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {featuredDoctors.map((doc) => {
            const sp = SPECIALTIES.find((s) => s.id === doc.specialtyId);
            const isFav = favorites.includes(doc.id);
            return (
              <article
                key={doc.id}
                className="glass-surface rounded-[26px] overflow-hidden flex flex-col p-2.5 gap-3"
              >
                <div className="relative aspect-[4/3] sm:aspect-[3/3.1] rounded-[20px] overflow-hidden border border-white/75 bg-white/40">
                  <button
                    type="button"
                    onClick={() => onSelectDoctor(doc.id)}
                    className="block w-full h-full cursor-pointer"
                  >
                    <DoctorPortrait
                      doctor={doc}
                      language={language}
                      className="w-full h-full hover:scale-[1.03] transition-transform duration-200"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(doc.id)}
                    aria-label={isFav ? t.doctorDetails.removeFavorite : t.doctorDetails.saveFavorite}
                    className="absolute top-2.5 end-2.5 w-9 h-9 rounded-full bg-white/75 backdrop-blur-md border border-white/80 hover:bg-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFav ? 'fill-rose-500 text-rose-500' : 'text-[#3B5978]'
                      }`}
                    />
                  </button>
                </div>

                <div className="px-2 pb-1 flex-1 flex flex-col gap-2.5">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-semibold text-[#0E89A6]">
                      {sp?.name[language]}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectDoctor(doc.id)}
                      className="text-start text-base font-bold text-[#0C2340] hover:text-[#0E7F9C] transition-colors cursor-pointer"
                    >
                      {doc.name[language]}
                    </button>
                    <div className="flex items-center gap-2 text-xs text-[#4C6884] tabular-nums">
                      <span className="inline-flex items-center gap-1 text-[#0C2340] font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {doc.rating.toFixed(1)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {doc.experienceYears} {t.doctors.yearsExp}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-2.5 border-t border-white/60 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0E7F9C] tabular-nums">
                      {doc.nextAvailableLabel[language]}
                    </span>
                    <span className="text-sm font-bold text-[#0C2340] tabular-nums">
                      {formatMoney(doc.fee, language)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookDoctor(doc.id)}
                    className="w-full h-10 rounded-full btn-aqua text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    {t.doctors.book}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Clinic Portal Deep Glass Banner */}
      <section className="glass-hero-deep rounded-[32px] p-6 sm:p-9 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-xl sm:text-2xl font-bold">
            {t.home.doctorPortalBannerTitle}
          </h2>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {t.home.doctorPortalBannerBody}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenClinicDashboard}
          className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full btn-ice text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t.home.openDashboard}</span>
          <ArrowIcon className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
