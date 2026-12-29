import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { COPY } from '../i18n/translations';
import { Language } from '../types';
import { MediBookWordmark } from './Navbar';

interface AuthViewProps {
  language: Language;
  onLogin: (email: string, password: string) => Promise<{ ok: boolean }>;
  onRegister: (payload: {
    fullName: string;
    phone: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: 'exists' | 'short' | 'required' }>;
  onDemoPatient: () => void;
  onOpenClinicDashboard: () => void;
  onSuccess: () => void;
}

export function AuthView({
  language,
  onLogin,
  onRegister,
  onDemoPatient,
  onOpenClinicDashboard,
  onSuccess,
}: AuthViewProps) {
  const t = COPY[language];
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;
  const [mode, setMode] = useState<'welcome' | 'login' | 'register' | 'forgot'>('welcome');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError(t.auth.errRequired);
        return;
      }
      setInfo(t.auth.resetSuccess);
      return;
    }

    if (mode === 'login') {
      const res = await onLogin(email, password);
      if (!res.ok) {
        setError(t.auth.errInvalid);
        return;
      }
      onSuccess();
      return;
    }

    if (password !== confirmPassword) {
      setError(t.auth.errMismatch);
      return;
    }
    const res = await onRegister({ fullName, phone, email, password });
    if (!res.ok) {
      if (res.error === 'exists') setError(t.auth.errExists);
      else if (res.error === 'short') setError(t.auth.passwordTooShort);
      else setError(t.auth.errRequired);
      return;
    }
    onSuccess();
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="glass-hero-deep rounded-[38px] p-5 sm:p-7 relative overflow-hidden">
        {/* Ambient luminous rings echoing Screen 1 */}
        <div
          aria-hidden="true"
          className="absolute -top-20 -end-20 w-64 h-64 rounded-full bg-[#5CE0EE]/25 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 start-1/2 -translate-x-1/2 w-72 h-40 rounded-full bg-[#41D1E0]/20 blur-3xl pointer-events-none"
        />

        <div className="relative glass-panel-on-dark rounded-[30px] p-6 sm:p-8 space-y-6">
          {mode === 'welcome' ? (
            <div className="text-center space-y-6 py-4">
              {/* Glowing medical emblem centerpiece */}
              <div className="flex justify-center">
                <div className="relative flex items-center justify-center w-24 h-24">
                  <div className="absolute inset-0 rounded-full bg-[#5CE0EE]/30 blur-xl" />
                  <div className="relative w-20 h-20 rounded-[26px] bg-gradient-to-br from-white/30 to-[#35C6D8]/30 border border-white/50 flex items-center justify-center text-white shadow-lg">
                    <Stethoscope className="w-10 h-10 brand-aura" strokeWidth={1.8} />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-3xl sm:text-4xl tracking-tight">
                  <MediBookWordmark dark />
                </h1>
                <p className="text-sm font-medium text-[#D2EFF7]">
                  {language === 'ar'
                    ? 'رعاية صحية أسهل، ومواعيد أوضح'
                    : 'Healthy Smile, Confident You'}
                </p>
                <div className="w-8 h-px bg-white/40 mx-auto my-2" />
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xs mx-auto">
                  {t.auth.subtitle}
                </p>
              </div>

              {/* Glass orbital decoration */}
              <div className="relative py-2 flex items-center justify-center">
                <div className="w-40 h-10 rounded-full border border-white/30 bg-white/10 backdrop-blur-md flex items-center justify-center gap-2 text-xs text-white/90 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#6FE6F2]" />
                  <span>
                    {language === 'ar' ? '8 تخصصات طبية متاحة' : '8 specialties ready'}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onDemoPatient();
                    onSuccess();
                  }}
                  className="w-full h-13 px-6 rounded-full btn-ice text-sm font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex-1 text-center">
                    {language === 'ar' ? 'ابدأ الآن' : 'Get Started'}
                  </span>
                  <ArrowIcon className="w-4.5 h-4.5 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onOpenClinicDashboard}
                  className="w-full h-11 rounded-full bg-white/12 hover:bg-white/20 border border-white/30 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {t.auth.demoClinicHint}
                </button>
              </div>

              <p className="text-xs text-white/75 pt-1">
                {language === 'ar' ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[#72EAF5] font-bold hover:underline cursor-pointer"
                >
                  {t.auth.loginBtn}
                </button>
              </p>

              <div className="flex items-center justify-center gap-1.5 pt-1">
                <span className="w-4 h-1.5 rounded-full bg-[#6FE6F2]" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2 text-center">
                <h1 className="text-2xl font-bold text-white">
                  {mode === 'login'
                    ? t.auth.loginTitle
                    : mode === 'register'
                    ? t.auth.registerTitle
                    : t.auth.forgotTitle}
                </h1>
                <p className="text-xs text-white/80">{t.auth.subtitle}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-white/90 block">
                        {t.auth.fullName}
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full h-11 px-4 rounded-2xl glass-input text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-white/90 block">
                        {t.auth.phone}
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-11 px-4 rounded-2xl glass-input text-sm tabular-nums"
                      />
                    </div>
                  </>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/90 block">
                    {t.auth.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-4 rounded-2xl glass-input text-sm"
                  />
                </div>

                {mode !== 'forgot' && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/90 block">
                      {t.auth.password}
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 px-4 rounded-2xl glass-input text-sm"
                    />
                  </div>
                )}

                {mode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/90 block">
                      {t.auth.confirmPassword}
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-11 px-4 rounded-2xl glass-input text-sm"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-xs font-semibold text-rose-900 bg-rose-100/90 rounded-2xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}
                {info && (
                  <p className="text-xs font-semibold text-[#0C2340] bg-[#D8F8FC]/90 rounded-2xl px-3.5 py-2.5">
                    {info}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-12 rounded-full btn-ice text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {mode === 'login'
                      ? t.auth.loginBtn
                      : mode === 'register'
                      ? t.auth.registerBtn
                      : t.auth.forgotBtn}
                  </span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#87ECF6]">
                {mode === 'login' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        setError('');
                        setInfo('');
                      }}
                      className="hover:underline cursor-pointer"
                    >
                      {t.auth.switchToRegister}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setInfo('');
                      }}
                      className="text-white/80 hover:underline cursor-pointer"
                    >
                      {t.auth.forgotLink}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                      setInfo('');
                    }}
                    className="hover:underline cursor-pointer"
                  >
                    {mode === 'register' ? t.auth.switchToLogin : t.auth.backToLogin}
                  </button>
                )}
              </div>

              <div className="flex items-start gap-2 text-[11px] text-white/75 bg-white/10 border border-white/20 rounded-2xl p-3">
                <ShieldCheck className="w-4 h-4 text-[#6FE6F2] shrink-0 mt-0.5" />
                <p>{t.auth.localNotice}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
