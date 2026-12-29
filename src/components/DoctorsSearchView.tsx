import { useMemo, useState } from 'react';
import {
  Building2,
  Heart,
  MapPin,
  RotateCcw,
  Search,
  Star,
  Video,
} from 'lucide-react';
import { SPECIALTIES } from '../data/seedData';
import { COPY, formatMoney } from '../i18n/translations';
import { Doctor, Language, SpecialtyId } from '../types';
import { DoctorPortrait } from './DoctorPortrait';

interface DoctorsSearchViewProps {
  language: Language;
  doctors: Doctor[];
  favorites: string[];
  initialQuery: string;
  initialSpecialty: SpecialtyId | 'all';
  onSelectDoctor: (doctorId: string) => void;
  onBookDoctor: (doctorId: string) => void;
  onToggleFavorite: (doctorId: string) => void;
}

export function DoctorsSearchView({
  language,
  doctors,
  favorites,
  initialQuery,
  initialSpecialty,
  onSelectDoctor,
  onBookDoctor,
  onToggleFavorite,
}: DoctorsSearchViewProps) {
  const t = COPY[language];
  const [query, setQuery] = useState(initialQuery);
  const [specialty, setSpecialty] = useState<SpecialtyId | 'all'>(initialSpecialty);
  const [area, setArea] = useState<string>('all');
  const [visitMode, setVisitMode] = useState<'all' | 'in_person' | 'online'>('all');
  const [maxFee, setMaxFee] = useState<number>(1000);
  const [sortBy, setSortBy] = useState<'rating' | 'fee_asc' | 'exp'>('rating');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const uniqueAreas = useMemo(() => {
    const map = new Map<string, { ar: string; en: string }>();
    doctors.forEach((doc) => {
      doc.branches.forEach((b) => {
        if (!map.has(b.area.en)) {
          map.set(b.area.en, b.area);
        }
      });
    });
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [doctors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctors
      .filter((doc) => {
        if (specialty !== 'all' && doc.specialtyId !== specialty) return false;
        if (area !== 'all' && !doc.branches.some((b) => b.area.en === area)) {
          return false;
        }
        if (visitMode === 'online' && !doc.supportsOnline) return false;
        if (doc.fee > maxFee) return false;
        if (onlyFavorites && !favorites.includes(doc.id)) return false;
        if (q) {
          const sp = SPECIALTIES.find((s) => s.id === doc.specialtyId);
          const hay = [
            doc.name.ar,
            doc.name.en,
            doc.title.ar,
            doc.title.en,
            sp?.name.ar || '',
            sp?.name.en || '',
            ...doc.branches.map((b) => `${b.name.ar} ${b.name.en} ${b.area.ar} ${b.area.en}`),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'fee_asc') return a.fee - b.fee;
        if (sortBy === 'exp') return b.experienceYears - a.experienceYears;
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      });
  }, [area, doctors, favorites, maxFee, onlyFavorites, query, sortBy, specialty, visitMode]);

  const resetFilters = () => {
    setQuery('');
    setSpecialty('all');
    setArea('all');
    setVisitMode('all');
    setMaxFee(1000);
    setSortBy('rating');
    setOnlyFavorites(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0C2340]">
          {t.doctors.title}
        </h1>
        <p className="text-sm sm:text-base text-[#45607C]">{t.doctors.subtitle}</p>
      </div>

      {/* Frosted Filter Bar */}
      <div className="glass-surface-strong rounded-[28px] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative flex items-center">
            <Search className="w-4 h-4 text-[#54718E] absolute start-4 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.doctors.searchPlaceholder}
              className="w-full h-11 ps-11 pe-4 rounded-full glass-input text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value as SpecialtyId | 'all')}
              className="w-full h-11 px-4 rounded-full glass-input text-sm"
            >
              <option value="all">{t.doctors.allSpecialties}</option>
              {SPECIALTIES.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name[language]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full h-11 px-4 rounded-full glass-input text-sm"
            >
              <option value="all">{t.doctors.allAreas}</option>
              {uniqueAreas.map((a) => (
                <option key={a.key} value={a.key}>
                  {a.label[language]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'rating' | 'fee_asc' | 'exp')}
              className="w-full h-11 px-4 rounded-full glass-input text-sm"
            >
              <option value="rating">{t.doctors.sortRating}</option>
              <option value="fee_asc">{t.doctors.sortFeeAsc}</option>
              <option value="exp">{t.doctors.sortExp}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/60">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center p-1 bg-white/45 border border-white/75 rounded-full gap-1">
              {(
                [
                  { id: 'all', label: t.doctors.allTypes },
                  { id: 'in_person', label: t.doctors.inPerson },
                  { id: 'online', label: t.doctors.online },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setVisitMode(mode.id)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    visitMode === mode.id
                      ? 'slot-aqua-active'
                      : 'text-[#3B5978] hover:text-[#0C2340]'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyFavorites
                  ? 'bg-rose-50/90 border border-rose-200 text-rose-700'
                  : 'glass-chip'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{t.doctors.favoritesOnly}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-3 text-xs font-semibold text-[#2F4E6E] whitespace-nowrap">
              <span>
                {t.doctors.maxFee}:{' '}
                <strong className="text-[#0C2340] tabular-nums">
                  {formatMoney(maxFee, language)}
                </strong>
              </span>
              <input
                type="range"
                min={350}
                max={1000}
                step={50}
                value={maxFee}
                onChange={(e) => setMaxFee(Number(e.target.value))}
                className="w-28 accent-[#1698B5] cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#45607C] hover:text-[#0C2340] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.doctors.resetFilters}
            </button>
          </div>
        </div>
      </div>

      <div className="text-sm font-semibold text-[#45607C] tabular-nums">
        {filtered.length} {t.doctors.resultsCount}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-surface rounded-[28px] p-10 text-center space-y-3">
          <p className="text-lg font-bold text-[#0C2340]">{t.doctors.emptyTitle}</p>
          <p className="text-sm text-[#45607C]">{t.doctors.emptyBody}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 px-6 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
          >
            {t.doctors.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((doc) => {
            const sp = SPECIALTIES.find((s) => s.id === doc.specialtyId);
            const isFav = favorites.includes(doc.id);
            const primaryBranch = doc.branches[0];
            return (
              <article
                key={doc.id}
                className="glass-surface rounded-[26px] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
              >
                <button
                  type="button"
                  onClick={() => onSelectDoctor(doc.id)}
                  className="w-full sm:w-32 h-48 sm:h-40 rounded-[20px] overflow-hidden shrink-0 border border-white/80 cursor-pointer"
                >
                  <DoctorPortrait doctor={doc} language={language} className="w-full h-full" />
                </button>

                <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-semibold text-[#0E89A6]">
                        {sp?.name[language]}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectDoctor(doc.id)}
                        className="text-start text-lg font-bold text-[#0C2340] hover:text-[#0E7F9C] transition-colors truncate block w-full cursor-pointer"
                      >
                        {doc.name[language]}
                      </button>
                      <p className="text-xs text-[#45607C] line-clamp-1">
                        {doc.title[language]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(doc.id)}
                      aria-label={isFav ? t.doctorDetails.removeFavorite : t.doctorDetails.saveFavorite}
                      className="w-9 h-9 rounded-full glass-chip flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? 'fill-rose-500 text-rose-500' : 'text-[#45607C]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#2F4E6E] tabular-nums">
                    <span className="inline-flex items-center gap-1 font-bold text-[#0C2340]">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {doc.rating.toFixed(1)} ({doc.reviewCount})
                    </span>
                    <span aria-hidden="true" className="text-[#8DAAC4]">·</span>
                    <span>
                      {doc.experienceYears} {t.doctors.yearsExp}
                    </span>
                    <span aria-hidden="true" className="text-[#8DAAC4]">·</span>
                    <span className="font-bold text-[#0C2340]">
                      {formatMoney(doc.fee, language)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#45607C]">
                    {primaryBranch && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0E89A6] shrink-0" />
                        {primaryBranch.area[language]} — {primaryBranch.city[language]}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-[#54718E] shrink-0" />
                      {t.doctors.inPerson}
                    </span>
                    {doc.supportsOnline && (
                      <span className="inline-flex items-center gap-1 text-[#0E7F9C] font-semibold">
                        <Video className="w-3.5 h-3.5 shrink-0" />
                        {t.doctors.online}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-3 border-t border-white/60 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0E7F9C] tabular-nums">
                      {t.doctors.nextSlot}: {doc.nextAvailableLabel[language]}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectDoctor(doc.id)}
                        className="h-9 px-3.5 rounded-full glass-chip text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        {t.doctors.details}
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookDoctor(doc.id)}
                        className="h-9 px-4 rounded-full btn-aqua text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        {t.doctors.book}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
