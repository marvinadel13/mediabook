import { COPY } from '../i18n/translations';
import { AppView, Language } from '../types';
import { MediBookMark, MediBookWordmark } from './Navbar';

interface FooterProps {
  language: Language;
  onNavigate: (view: AppView) => void;
  onOpenClinicDashboard: () => void;
}

export function Footer({
  language,
  onNavigate,
  onOpenClinicDashboard,
}: FooterProps) {
  const t = COPY[language];

  return (
    <footer className="mt-16 border-t border-white/70 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-base">
            <MediBookMark />
            <MediBookWordmark />
          </div>
          <p className="text-xs text-[#45607C]">{t.footer.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#2E4D6B]">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="hover:text-[#0E7F9C] cursor-pointer"
          >
            {t.footer.privacy}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="hover:text-[#0E7F9C] cursor-pointer"
          >
            {t.footer.support}
          </button>
          <button
            type="button"
            onClick={onOpenClinicDashboard}
            className="hover:text-[#0E7F9C] cursor-pointer"
          >
            {t.footer.clinicPortal}
          </button>
        </div>

        <p className="text-xs text-[#54718E]">{t.footer.copyright}</p>
      </div>
    </footer>
  );
}
