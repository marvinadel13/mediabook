import { FormEvent, useState } from 'react';
import {
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { SPECIALTIES } from '../data/seedData';
import { COPY, formatMoney } from '../i18n/translations';
import {
  Doctor,
  FamilyMember,
  Language,
  UserProfile,
} from '../types';
import { AuthView } from './AuthView';
import { DoctorPortrait } from './DoctorPortrait';

interface ProfileViewProps {
  language: Language;
  currentUser: UserProfile | null;
  doctors: Doctor[];
  favorites: string[];
  familyMembers: FamilyMember[];
  onSetLanguage: (lang: Language) => void;
  onUpdateProfile: (patch: { fullName: string; phone: string; email: string }) => void;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; reason?: string }>;
  onAddFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  onRemoveFamilyMember: (id: string) => void;
  onToggleFavorite: (doctorId: string) => void;
  onSelectDoctor: (doctorId: string) => void;
  onSubmitSupport: (subject: string, message: string) => void;
  onOpenClinicDashboard: () => void;
  onLogout: () => void;
  onLogin: (email: string, password: string) => Promise<{ ok: boolean }>;
  onRegister: (payload: {
    fullName: string;
    phone: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: 'exists' | 'short' | 'required' }>;
  onDemoPatient: () => void;
}

export function ProfileView({
  language,
  currentUser,
  doctors,
  favorites,
  familyMembers,
  onSetLanguage,
  onUpdateProfile,
  onChangePassword,
  onAddFamilyMember,
  onRemoveFamilyMember,
  onToggleFavorite,
  onSelectDoctor,
  onSubmitSupport,
  onOpenClinicDashboard,
  onLogout,
  onLogin,
  onRegister,
  onDemoPatient,
}: ProfileViewProps) {
  const t = COPY[language];
  const [tab, setTab] = useState<'account' | 'family' | 'favorites' | 'support'>('account');

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [profileSaved, setProfileSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwStatus, setPwStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const [famName, setFamName] = useState('');
  const [famRelation, setFamRelation] = useState<FamilyMember['relation']>('child');
  const [famAge, setFamAge] = useState('6');
  const [famGender, setFamGender] = useState<FamilyMember['gender']>('male');

  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  if (!currentUser) {
    return (
      <AuthView
        language={language}
        onLogin={onLogin}
        onRegister={onRegister}
        onDemoPatient={onDemoPatient}
        onOpenClinicDashboard={onOpenClinicDashboard}
        onSuccess={() => {}}
      />
    );
  }

  const favDoctors = doctors.filter((d) => favorites.includes(d.id));

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ fullName, phone, email });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handlePasswordSave = async (e: FormEvent) => {
    e.preventDefault();
    const res = await onChangePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPwStatus({
        ok: false,
        text:
          res.reason === 'short' ? t.auth.passwordTooShort : t.auth.errInvalid,
      });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setPwStatus({ ok: true, text: t.profile.passwordUpdated });
  };

  const handleAddFamily = (e: FormEvent) => {
    e.preventDefault();
    if (!famName.trim()) return;
    onAddFamilyMember({
      fullName: famName.trim(),
      relation: famRelation,
      age: Math.max(0, Number(famAge) || 1),
      gender: famGender,
    });
    setFamName('');
    setFamAge('8');
  };

  const handleSupportSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    onSubmitSupport(ticketSubject, ticketMessage);
    setTicketSubject('');
    setTicketMessage('');
    setTicketSent(true);
    setTimeout(() => setTicketSent(false), 4000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0C2340]">
            {t.profile.title}
          </h1>
          <p className="text-sm sm:text-base text-[#45607C]">
            {t.profile.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenClinicDashboard}
          className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full btn-aqua text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>{t.profile.roleSwitch}</span>
        </button>
      </div>

      {/* Frosted Tabs */}
      <div className="flex gap-1 p-1 bg-white/45 border border-white/80 rounded-full overflow-x-auto no-scrollbar backdrop-blur-md">
        {(
          [
            { id: 'account', label: t.profile.tabs.account },
            { id: 'family', label: t.profile.tabs.family },
            { id: 'favorites', label: t.profile.tabs.favorites },
            { id: 'support', label: t.profile.tabs.support },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-9 px-4 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'slot-aqua-active'
                : 'text-[#3B5978] hover:text-[#0C2340]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'account' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleProfileSave}
            className="lg:col-span-7 glass-surface rounded-[28px] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#0C2340]">
              {t.profile.tabs.account}
            </h2>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#2F4E6E] block">
                {t.auth.fullName}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-4 rounded-full glass-input text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#2F4E6E] block">
                {t.auth.phone}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 px-4 rounded-full glass-input text-sm tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#2F4E6E] block">
                {t.auth.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-4 rounded-full glass-input text-sm"
              />
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="h-10 px-6 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
              >
                {t.profile.editProfile}
              </button>
              {profileSaved && (
                <span className="text-sm font-semibold text-[#0E7F9C]">
                  {t.profile.savedSuccess}
                </span>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 space-y-5">
            <div className="glass-surface rounded-[28px] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#0C2340] font-bold">
                <Globe className="w-4 h-4 text-[#0E89A6]" />
                <h2>{t.profile.languageLabel}</h2>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSetLanguage('ar')}
                  className={`h-10 rounded-full text-xs font-semibold cursor-pointer ${
                    language === 'ar' ? 'slot-aqua-active' : 'glass-chip'
                  }`}
                >
                  {t.profile.arabic}
                </button>
                <button
                  type="button"
                  onClick={() => onSetLanguage('en')}
                  className={`h-10 rounded-full text-xs font-semibold cursor-pointer ${
                    language === 'en' ? 'slot-aqua-active' : 'glass-chip'
                  }`}
                >
                  {t.profile.english}
                </button>
              </div>
            </div>

            <form
              onSubmit={handlePasswordSave}
              className="glass-surface rounded-[28px] p-6 space-y-3"
            >
              <h2 className="text-base font-bold text-[#0C2340]">
                {t.profile.changePassword}
              </h2>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder={t.profile.currentPassword}
                className="w-full h-10 px-4 rounded-full glass-input text-sm"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.profile.newPassword}
                className="w-full h-10 px-4 rounded-full glass-input text-sm"
              />
              {pwStatus && (
                <p
                  className={`text-xs font-semibold ${
                    pwStatus.ok ? 'text-[#0E7F9C]' : 'text-rose-700'
                  }`}
                >
                  {pwStatus.text}
                </p>
              )}
              <button
                type="submit"
                className="w-full h-10 rounded-full glass-chip text-sm font-semibold cursor-pointer"
              >
                {t.profile.updatePasswordBtn}
              </button>
            </form>

            <button
              type="button"
              onClick={onLogout}
              className="w-full h-11 rounded-full bg-rose-50/85 border border-rose-200 hover:bg-rose-100 text-rose-700 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              {t.profile.logout}
            </button>
          </div>
        </div>
      )}

      {tab === 'family' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddFamily}
            className="glass-surface rounded-[28px] p-6 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#0C2340] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#0E89A6]" />
                {t.profile.addFamily}
              </h2>
              <p className="text-sm text-[#45607C]">{t.profile.familySub}</p>
            </div>
            <div className="grid sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={famName}
                onChange={(e) => setFamName(e.target.value)}
                placeholder={t.auth.fullName}
                className="sm:col-span-2 h-11 px-4 rounded-full glass-input text-sm"
              />
              <select
                value={famRelation}
                onChange={(e) =>
                  setFamRelation(e.target.value as FamilyMember['relation'])
                }
                className="h-11 px-4 rounded-full glass-input text-sm"
              >
                <option value="child">{t.profile.relations.child}</option>
                <option value="spouse">{t.profile.relations.spouse}</option>
                <option value="parent">{t.profile.relations.parent}</option>
                <option value="sibling">{t.profile.relations.sibling}</option>
              </select>
              <input
                type="number"
                min={0}
                max={120}
                value={famAge}
                onChange={(e) => setFamAge(e.target.value)}
                placeholder={t.profile.age}
                className="h-11 px-4 rounded-full glass-input text-sm tabular-nums"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 bg-white/45 border border-white/75 rounded-full gap-1">
                <button
                  type="button"
                  onClick={() => setFamGender('male')}
                  className={`h-8 px-4 rounded-full text-xs font-semibold cursor-pointer ${
                    famGender === 'male' ? 'slot-aqua-active' : 'text-[#45607C]'
                  }`}
                >
                  {t.profile.male}
                </button>
                <button
                  type="button"
                  onClick={() => setFamGender('female')}
                  className={`h-8 px-4 rounded-full text-xs font-semibold cursor-pointer ${
                    famGender === 'female' ? 'slot-aqua-active' : 'text-[#45607C]'
                  }`}
                >
                  {t.profile.female}
                </button>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t.profile.addFamily}
              </button>
            </div>
          </form>

          {familyMembers.length === 0 ? (
            <div className="glass-surface rounded-[28px] p-8 text-center text-sm text-[#45607C]">
              {t.profile.emptyFamily}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {familyMembers.map((m) => (
                <div
                  key={m.id}
                  className="glass-surface rounded-[24px] p-4 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[#0C2340]">{m.fullName}</p>
                    <p className="text-xs text-[#45607C] tabular-nums">
                      {t.profile.relations[m.relation]} · {m.age} ·{' '}
                      {m.gender === 'male' ? t.profile.male : t.profile.female}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveFamilyMember(m.id)}
                    className="w-9 h-9 rounded-full hover:bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer"
                    aria-label={t.profile.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div>
          {favDoctors.length === 0 ? (
            <div className="glass-surface rounded-[28px] p-10 text-center text-sm text-[#45607C]">
              {t.profile.emptyFavorites}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {favDoctors.map((doc) => {
                const sp = SPECIALTIES.find((s) => s.id === doc.specialtyId);
                return (
                  <div
                    key={doc.id}
                    className="glass-surface rounded-[24px] p-4 flex items-center justify-between gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDoctor(doc.id)}
                      className="flex items-center gap-3 min-w-0 text-start cursor-pointer"
                    >
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shrink-0">
                        <DoctorPortrait
                          doctor={doc}
                          language={language}
                          aspect="avatar"
                          className="w-full h-full text-sm"
                        />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-bold text-[#0C2340] truncate">
                          {doc.name[language]}
                        </p>
                        <p className="text-xs text-[#0E89A6] font-semibold">
                          {sp?.name[language]}
                        </p>
                        <p className="text-xs text-[#45607C] tabular-nums">
                          {formatMoney(doc.fee, language)}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(doc.id)}
                      className="w-10 h-10 rounded-full glass-chip flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label={t.doctorDetails.removeFavorite}
                    >
                      <Heart className="w-4.5 h-4.5 fill-rose-500 text-rose-500" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'support' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSupportSubmit}
            className="lg:col-span-7 glass-surface rounded-[28px] p-6 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#0C2340]">
                {t.profile.supportTitle}
              </h2>
              <p className="text-sm text-[#45607C]">{t.profile.supportSub}</p>
            </div>
            <input
              type="text"
              required
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              placeholder={t.profile.subject}
              className="w-full h-11 px-4 rounded-full glass-input text-sm"
            />
            <textarea
              rows={4}
              required
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              placeholder={t.profile.message}
              className="w-full p-4 rounded-2xl glass-input text-sm"
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="h-10 px-6 rounded-full btn-aqua text-sm font-semibold cursor-pointer"
              >
                {t.profile.sendTicket}
              </button>
              {ticketSent && (
                <span className="text-sm font-semibold text-[#0E7F9C]">
                  {t.profile.ticketSent}
                </span>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 glass-surface rounded-[28px] p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0C2340] font-bold">
              <ShieldCheck className="w-5 h-5 text-[#0E89A6]" />
              <h2>{t.profile.privacyTitle}</h2>
            </div>
            <ul className="space-y-2.5 text-sm text-[#2F4E6E] leading-relaxed list-disc list-inside">
              {t.profile.privacyPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <p className="text-xs font-semibold text-[#54718E] pt-2 border-t border-white/60">
              {t.profile.localStorageBadge}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
