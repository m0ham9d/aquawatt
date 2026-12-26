import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Lang } from '../utils/i18n';
import { useUser } from '../context/UserContext';
import { AquaWattLogo } from './AquaWattLogo';

interface AuthModalProps {
  lang: Lang;
}

export function AuthModal({ lang }: AuthModalProps) {
  const {
    authModalOpen,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmailLink,
    supabaseConfigured,
  } = useUser();
  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [magicLinkSentTo, setMagicLinkSentTo] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    if (!authModalOpen) {
      setError(null);
      setMagicLinkSentTo(null);
      setOauthLoading(false);
      setEmailLoading(false);
      setMode('signin');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, closeAuthModal]);

  const handleGoogleSignIn = async () => {
    setError(null);
    setMagicLinkSentTo(null);
    setOauthLoading(true);
    try {
      const res = await signInWithGoogle();
      if (!res.ok) {
        setError(
          res.error ||
            (isRtl
              ? 'تعذر بدء تسجيل الدخول بحساب Google.'
              : 'Unable to start Google sign-in.')
        );
        setOauthLoading(false);
      }
    } catch {
      setError(
        isRtl
          ? 'حدث خطأ غير متوقع أثناء الاتصال بـ Supabase.'
          : 'Unexpected error while connecting to Supabase.'
      );
      setOauthLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMagicLinkSentTo(null);
    setEmailLoading(true);

    try {
      const res = await signInWithEmailLink({
        name: mode === 'signup' ? name : name || undefined,
        email,
        company,
        phone,
      });

      if (!res.ok) {
        setError(
          res.error ||
            (isRtl
              ? 'يرجى إدخال بريد إلكتروني صحيح.'
              : 'Please enter a valid email address.')
        );
        return;
      }

      setMagicLinkSentTo(email.trim());
      setName('');
      setEmail('');
      setCompany('');
      setPhone('');
    } finally {
      setEmailLoading(false);
    }
  };

  const isBusy = oauthLoading || emailLoading;

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isRtl ? 'تسجيل الدخول إلى AquaWatt' : 'Sign in to AquaWatt'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeAuthModal}
            className="absolute inset-0 bg-slate-900/55 dark:bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-md rounded-3xl bg-white/95 dark:bg-[#0D1117]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/12 shadow-[0_28px_80px_-16px_rgba(15,23,42,0.28)] dark:shadow-[0_32px_96px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.12)] overflow-hidden text-[#0F172A] dark:text-slate-100"
          >
            {/* Accent Top Rule */}
            <div className="h-1 w-full bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#0284C7] dark:from-[#FF9E2C] dark:via-[#FDE047] dark:to-[#06B6D4]" />

            <div className="p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AquaWattLogo className="w-8 h-8 shrink-0" />
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#D97706] dark:text-[#FF9E2C] font-semibold">
                      AquaWatt Account
                    </div>
                    <h2 className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
                      {mode === 'signin'
                        ? isRtl
                          ? 'تسجيل الدخول'
                          : 'Sign In to Workspace'
                        : isRtl
                        ? 'إنشاء حساب مهندس'
                        : 'Create Engineer Account'}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeAuthModal}
                  aria-label={isRtl ? 'إغلاق' : 'Close'}
                  className="w-9 h-9 flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#0F172A] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Supabase Configuration Notice */}
              {!supabaseConfigured && (
                <div className="mt-4 p-3 rounded-2xl bg-amber-50 dark:bg-[#FF9E2C]/10 border border-amber-200 dark:border-[#FF9E2C]/30 flex items-start gap-2.5 text-[11.5px] text-[#92400E] dark:text-[#FDBA74] leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706] dark:text-[#FF9E2C]" />
                  <span>
                    {isRtl
                      ? 'قم بإضافة VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في إعدادات الأسرار لتفعيل تسجيل الدخول الحقيقي عبر Supabase.'
                      : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Settings → Secrets to enable live Supabase authentication.'}
                  </span>
                </div>
              )}

              {/* Mode Switcher */}
              <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#080B10] border border-slate-200 dark:border-white/[0.08]">
                {(['signin', 'signup'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        setError(null);
                        setMagicLinkSentTo(null);
                      }}
                      className={`relative py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-[#0F172A] dark:text-white'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="authModePill"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-white dark:bg-[#1C2430] border border-slate-200 dark:border-white/10 shadow-sm"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === 'signin'
                          ? isRtl
                            ? 'دخول'
                            : 'Sign In'
                          : isRtl
                          ? 'حساب جديد'
                          : 'Sign Up'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Real Supabase Google OAuth Button */}
              <button
                type="button"
                disabled={isBusy}
                onClick={handleGoogleSignIn}
                className="mt-5 w-full min-h-[44px] inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-full bg-white dark:bg-[#141A23] hover:bg-slate-50 dark:hover:bg-[#1C2430] border border-slate-300/90 dark:border-white/15 text-sm font-semibold text-[#0F172A] dark:text-white transition-all cursor-pointer shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {oauthLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#0284C7] dark:text-[#06B6D4]" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.7-5.5 3.7-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.2 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12S6.6 21.7 12 21.7c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.2H12z"
                    />
                  </svg>
                )}
                <span>
                  {oauthLoading
                    ? isRtl
                      ? 'جارٍ التحويل إلى Google...'
                      : 'Redirecting to Google...'
                    : isRtl
                    ? 'المتابعة بحساب Google'
                    : 'Continue with Google'}
                </span>
              </button>

              <div className="my-4 flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-200 dark:bg-white/[0.08]" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-500">
                  {isRtl ? 'أو رابط دخول بالبريد' : 'or magic link'}
                </span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-white/[0.08]" />
              </div>

              {magicLinkSentTo ? (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <div className="font-bold text-emerald-900 dark:text-emerald-300">
                      {isRtl ? 'تم إرسال رابط الدخول' : 'Sign-in link sent'}
                    </div>
                    <p className="mt-1 text-emerald-800 dark:text-emerald-200/90">
                      {isRtl
                        ? `تحقق من بريدك الإلكتروني (${magicLinkSentTo}) وافتح الرابط لتسجيل الدخول الآمن.`
                        : `Check ${magicLinkSentTo} and click the verification link to sign in securely.`}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-1.5"
                      >
                        {isRtl ? 'الاسم الكامل' : 'Full Name'}
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isRtl ? 'الاسم الكامل للمهندس' : 'Eng. Full Name'}
                        maxLength={60}
                        className="w-full min-h-[42px] px-4 py-2 text-sm text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#080B10] border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-[#D97706] dark:focus:border-[#FF9E2C] focus:ring-2 focus:ring-[#D97706]/25 dark:focus:ring-[#FF9E2C]/25 transition-all"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-1.5"
                    >
                      {isRtl ? 'البريد الإلكتروني المهني' : 'Work Email'}
                    </label>
                    <div className="relative">
                      <Mail
                        className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                          isRtl ? 'right-3.5' : 'left-3.5'
                        }`}
                      />
                      <input
                        id="auth-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="engineer@company.com"
                        maxLength={120}
                        className={`w-full min-h-[42px] py-2 text-sm text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#080B10] border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-[#D97706] dark:focus:border-[#FF9E2C] focus:ring-2 focus:ring-[#D97706]/25 dark:focus:ring-[#FF9E2C]/25 transition-all ${
                          isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="auth-company"
                        className="block text-[10.5px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-1"
                      >
                        {isRtl ? 'الشركة (اختياري)' : 'Company (optional)'}
                      </label>
                      <input
                        id="auth-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder={isRtl ? 'شركة الطاقة الشمسية' : 'Solar EPC Co.'}
                        maxLength={80}
                        className="w-full min-h-[40px] px-3.5 py-1.5 text-xs text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#080B10] border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-[#D97706] dark:focus:border-[#FF9E2C] transition-all"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-phone"
                        className="block text-[10.5px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-1"
                      >
                        {isRtl ? 'واتساب (اختياري)' : 'WhatsApp (optional)'}
                      </label>
                      <input
                        id="auth-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+20 100 000 0000"
                        maxLength={24}
                        className="w-full min-h-[40px] px-3.5 py-1.5 text-xs font-mono text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#080B10] border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:border-[#D97706] dark:focus:border-[#FF9E2C] transition-all"
                      />
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="shimmer-btn w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] text-sm font-bold transition-all cursor-pointer shadow-[0_10px_24px_-8px_rgba(217,119,6,0.45)] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {emailLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                    <span>
                      {mode === 'signin'
                        ? isRtl
                          ? 'إرسال رابط الدخول الآمن'
                          : 'Send Sign-In Link'
                        : isRtl
                        ? 'إنشاء حساب عبر البريد'
                        : 'Create Account via Email'}
                    </span>
                    {!emailLoading && <ArrowIcon className="w-4 h-4" />}
                  </button>
                </form>
              )}

              <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex items-start gap-2 text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  {isRtl
                    ? 'مصادقة آمنة عبر Supabase Auth وGoogle OAuth — يتم قراءة باقة اشتراكك تلقائياً من جدول profiles.'
                    : 'Powered by Supabase Auth & Google OAuth — your subscription plan syncs securely from your Supabase profile.'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
