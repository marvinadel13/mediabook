import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SPECIALTIES } from '../data/seedData';
import { COPY } from '../i18n/translations';
import { Doctor, Language, SpecialtyId } from '../types';
import { SpecialtyIcon } from './SpecialtyIcon';

interface SpecialtiesViewProps {
  language: Language;
  doctors: Doctor[];
  onSelectSpecialty: (specialtyId: SpecialtyId) => void;
}

export function SpecialtiesView({
  language,
  doctors,
  onSelectSpecialty,
}: SpecialtiesViewProps) {
  const t = COPY[language];
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0C2340]">
          {t.specialties.title}
        </h1>
        <p className="text-sm sm:text-base text-[#45607C] leading-relaxed">
          {t.specialties.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {SPECIALTIES.map((sp) => {
          const spDoctors = doctors.filter((d) => d.specialtyId === sp.id);
          return (
            <button
              key={sp.id}
              type="button"
              onClick={() => onSelectSpecialty(sp.id)}
              className="group text-start p-6 glass-tile rounded-[28px] transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-6 cursor-pointer"
            >
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white via-[#DCF5FA] to-[#A6DFEA]/70 border border-white text-[#0E89A6] group-hover:from-[#35C6D8] group-hover:to-[#0E7096] group-hover:text-white flex items-center justify-center shadow-sm transition-all">
                  <SpecialtyIcon name={sp.iconName} className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-[#0C2340]">
                    {sp.name[language]}
                  </h2>
                  <p className="text-sm text-[#45607C] leading-relaxed">
                    {sp.description[language]}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/60 flex items-center justify-between text-sm">
                <span className="text-[#45607C] tabular-nums">
                  {spDoctors.length} {t.specialties.doctorsCount}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#0E7F9C]">
                  {t.specialties.explore}
                  <ArrowIcon className="w-4 h-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
