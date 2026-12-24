import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Phone,
  Mail,
  Linkedin,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  BadgeCheck,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { Lang } from '../utils/i18n';
import { useUser } from '../context/UserContext';

interface ArchitectDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
}

const PHONE_DISPLAY = '+20 112 636 8563';
const PHONE_TEL = 'tel:+201126368563';
const WHATSAPP_URL = 'https://wa.me/201126368563';
const EMAIL_ADDRESS = 'mohamed.magdy.eng.2006@gmail.com';
const EMAIL_MAILTO = `mailto:${EMAIL_ADDRESS}`;
const LINKEDIN_DISPLAY = 'linkedin.com/in/mohamed-magdy-3a48ba40b';
const LINKEDIN_URL = 'https://www.linkedin.com/in/mohamed-magdy-3a48ba40b';

export function ArchitectDossierModal({
  isOpen,
  onClose,
  lang,
}: ArchitectDossierModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const isAr = lang === 'ar';
  const { isSuperAdmin, toggleSuperAdminSecret, openAdminModal } = useUser();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored in restricted frames
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(PHONE_DISPLAY);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-md"
          />

          <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.dialog
              open
              aria-modal="true"
              aria-label={
                isAr
                  ? 'ملف مهندس ومعماري المنتج محمد مجدي'
                  : 'Lead Product Architect Dossier — Mohamed Magdy'
              }
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="pointer-events-auto relative w-full max-w-2xl m-0 p-0 bg-white/95 dark:bg-[#0D1117]/95 backdrop-blur-2xl rounded-3xl border border-slate-200/90 dark:border-white/10 shadow-[0_32px_80px_-16px_rgba(15,23,42,0.28)] dark:shadow-[0_32px_90px_-12px_rgba(0,0,0,0.9)] overflow-hidden text-[#0F172A] dark:text-slate-100"
            >
              {/* Subtle micro-gradient top accent line */}
              <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#D97706] dark:via-[#FF9E2C] to-transparent" />

              {/* Ambient glow */}
              <div
                className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full blur-[90px] opacity-20 dark:opacity-25"
                style={{ background: '#FF9E2C' }}
              />
              <div
                className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full blur-[90px] opacity-15 dark:opacity-20"
                style={{ background: '#06B6D4' }}
              />

              <div className="relative p-6 sm:p-8 space-y-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Crisp Monogram Avatar */}
                    <div className="relative shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] dark:from-[#1C2430] dark:to-[#080B10] border border-slate-300/60 dark:border-white/15 shadow-lg flex items-center justify-center">
                      <span className="font-mono text-lg font-bold tracking-tight bg-gradient-to-br from-[#FDBA74] via-[#FF9E2C] to-[#06B6D4] bg-clip-text text-transparent">
                        MM
                      </span>
                      <span
                        title={
                          isAr
                            ? 'متاح للاستشارات المعمارية'
                            : 'Available for Architecture Consultations'
                        }
                        className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-white/15"
                      >
                        <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-500 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                        <span>
                          {isAr
                            ? 'متاح للاستشارات المعمارية'
                            : 'Available for Architecture Consultations'}
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-snug" style={{ textWrap: 'balance' }}>
                        {isAr
                          ? 'تصميم وهندسة: محمد مجدي'
                          : 'Designed & Engineered by Mohamed Magdy'}
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={isAr ? 'إغلاق ملف المهندس' : 'Close Architect Dossier'}
                    className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Role & Bio */}
                <div className="space-y-2.5 pb-5 border-b border-slate-200 dark:border-white/[0.08]">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-[#FF9E2C]/10 border border-amber-200/80 dark:border-[#FF9E2C]/25 font-mono text-[11px] font-semibold text-[#B45309] dark:text-[#FDBA74]">
                    <Sparkles className="w-3 h-3" />
                    <span>Principal Product Designer &amp; Systems Architect</span>
                  </div>
                  <p className="text-sm text-[#334155] dark:text-slate-300 leading-relaxed italic">
                    {isAr
                      ? '"متخصص في منصات B2B SaaS عالية الكثافة، وأدوات هندسة الطاقة النظيفة، وأنظمة التصميم الحرجة للمهام."'
                      : '"Specializing in high-density B2B SaaS, Clean-Tech engineering tools, and mission-critical design systems."'}
                  </p>
                </div>

                {/* Interactive Contact Rails */}
                <div className="space-y-3">
                  {/* Rail 1: Direct Line / WhatsApp */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#121824]/90 border border-slate-200/90 dark:border-white/[0.08] hover:border-[#D97706]/50 dark:hover:border-[#FF9E2C]/40 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/25 flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {isAr ? 'اتصال مباشر / واتساب' : 'Direct Line / WhatsApp'}
                        </div>
                        <a
                          href={PHONE_TEL}
                          dir="ltr"
                          className="font-mono text-sm font-bold text-[#0F172A] dark:text-white hover:text-[#D97706] dark:hover:text-[#FF9E2C] transition-colors tabular-nums"
                        >
                          {PHONE_DISPLAY}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        aria-label={isAr ? 'نسخ رقم الهاتف' : 'Copy phone number'}
                        className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/12 transition-colors cursor-pointer"
                      >
                        {copiedPhone ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedPhone ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                      </button>
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-sm whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  {/* Rail 2: Official Email */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#121824]/90 border border-slate-200/90 dark:border-white/[0.08] hover:border-[#D97706]/50 dark:hover:border-[#FF9E2C]/40 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-[#FF9E2C]/15 border border-amber-200/80 dark:border-[#FF9E2C]/25 flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4 text-[#B45309] dark:text-[#FF9E2C]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {isAr ? 'البريد الإلكتروني الرسمي' : 'Official Email'}
                        </div>
                        <a
                          href={EMAIL_MAILTO}
                          dir="ltr"
                          className="block font-mono text-xs sm:text-[13px] font-bold text-[#0F172A] dark:text-white hover:text-[#D97706] dark:hover:text-[#FF9E2C] transition-colors truncate"
                        >
                          {EMAIL_ADDRESS}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label={isAr ? 'نسخ البريد الإلكتروني' : 'Copy email address'}
                        className="min-h-[38px] px-3.5 inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copiedEmail ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedEmail ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                      </button>
                      <a
                        href={EMAIL_MAILTO}
                        className="min-h-[38px] px-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#D97706] dark:bg-[#FF9E2C] hover:bg-[#B45309] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] text-xs font-bold transition-colors whitespace-nowrap"
                      >
                        <span>{isAr ? 'مراسلة' : 'Email'}</span>
                      </a>
                    </div>
                  </div>

                  {/* Rail 3: LinkedIn Dossier */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#121824]/90 border border-slate-200/90 dark:border-white/[0.08] hover:border-[#0284C7]/50 dark:hover:border-[#06B6D4]/45 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-[#06B6D4]/15 border border-sky-200/80 dark:border-[#06B6D4]/25 flex items-center justify-center shrink-0">
                        <Linkedin className="w-4 h-4 text-[#0369A1] dark:text-[#06B6D4]" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <span>{isAr ? 'ملف لينكدإن' : 'LinkedIn Dossier'}</span>
                          <span className="inline-flex items-center gap-0.5 text-[#0284C7] dark:text-[#38BDF8] font-semibold">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            <span>Verified</span>
                          </span>
                        </div>
                        <a
                          href={LINKEDIN_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="ltr"
                          className="block font-mono text-xs sm:text-[13px] font-bold text-[#0F172A] dark:text-white hover:text-[#0284C7] dark:hover:text-[#06B6D4] transition-colors truncate"
                        >
                          {LINKEDIN_DISPLAY}
                        </a>
                      </div>
                    </div>

                    <a
                      href={LINKEDIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0284C7] dark:bg-[#06B6D4] hover:bg-[#0369A1] dark:hover:bg-[#67E8F9] text-white dark:text-[#080B10] text-xs font-bold transition-colors shrink-0 whitespace-nowrap"
                    >
                      <span>{isAr ? 'فتح الملف' : 'View Profile'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Footer signature */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => {
                      if (isSuperAdmin) {
                        onClose();
                        openAdminModal();
                      } else {
                        toggleSuperAdminSecret();
                        onClose();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isSuperAdmin ? 'OPEN ADMIN HUB' : 'ADMIN MODE (CTRL+SHIFT+A)'}</span>
                  </button>
                  <span dir="ltr">EGYPT / EMEA · UTC+2</span>
                </div>
              </div>
            </motion.dialog>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
