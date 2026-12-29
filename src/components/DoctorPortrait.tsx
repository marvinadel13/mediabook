import { useState } from 'react';
import { SPECIALTIES } from '../data/seedData';
import { Doctor, Language } from '../types';
import { SpecialtyIcon } from './SpecialtyIcon';

const TONE_CLASSES: Record<Doctor['accentTone'], string> = {
  blue: 'bg-gradient-to-br from-[#EFF6FF] via-[#DBEAFE] to-[#BFDBFE]/60 text-[#0B63CE]',
  teal: 'bg-gradient-to-br from-[#F0FDFA] via-[#CCFBF1] to-[#99F6E4]/60 text-[#0F766E]',
  emerald: 'bg-gradient-to-br from-[#ECFDF5] via-[#D1FAE5] to-[#A7F3D0]/60 text-[#15803D]',
  slate: 'bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0] to-[#CBD5E1]/70 text-[#1E3A5F]',
};

export function DoctorPortrait({
  doctor,
  language,
  className = 'w-full h-full',
  aspect = 'portrait',
}: {
  doctor: Doctor;
  language: Language;
  className?: string;
  aspect?: 'portrait' | 'square' | 'avatar';
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const specialty = SPECIALTIES.find((s) => s.id === doctor.specialtyId);

  if (doctor.imageUrl && !imgFailed) {
    return (
      <img
        src={doctor.imageUrl}
        alt={doctor.name[language]}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-cover object-top ${className}`}
      />
    );
  }

  if (aspect === 'avatar') {
    return (
      <div
        className={`flex items-center justify-center font-semibold tracking-wide ${TONE_CLASSES[doctor.accentTone]} ${className}`}
        aria-label={doctor.name[language]}
      >
        <span>{doctor.initials}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-3 p-6 text-center ${TONE_CLASSES[doctor.accentTone]} ${className}`}
      aria-label={doctor.name[language]}
    >
      <div className="w-16 h-16 rounded-2xl bg-white/80 backdrop-blur-sm border border-white/60 flex items-center justify-center shadow-xs">
        {specialty ? (
          <SpecialtyIcon name={specialty.iconName} className="w-7 h-7" />
        ) : (
          <span className="text-xl font-bold">{doctor.initials}</span>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-lg font-bold tracking-tight text-slate-900">
          {doctor.initials}
        </p>
        {specialty && (
          <p className="text-xs font-medium text-slate-700">
            {specialty.name[language]}
          </p>
        )}
      </div>
    </div>
  );
}
