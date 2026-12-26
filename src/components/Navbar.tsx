import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  FolderOpen,
  Sun,
  Moon,
  UserCheck,
  Crown,
  LogIn,
  LogOut,
  BadgeCheck,
} from 'lucide-react';
import { AquaWattLogo } from './AquaWattLogo';
import { Lang, ScreenId, TRANSLATIONS } from '../utils/i18n';
import { ThemeMode } from '../utils/storage';
import { useUser } from '../context/UserContext';

interface NavbarProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  lang: Lang;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  savedCount: number;
  onOpenProjects: () => void;
  onOpenDossier: () => void;
}

const SCREEN_IDS: ScreenId[] = ['home', 'calculator', 'breakdown', 'report'];

export function Navbar({
  activeScreen,
  onSelectScreen,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  savedCount,
  onOpenProjects,
  onOpenDossier,
}: NavbarProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const { user, plan, openAuthModal, openPricingModal, signOut } = useUser();
  const [accountOpen, setAccountOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatarUrl]);

  useEffect(() => {
    if (!accountOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [accountOpen]);

  const planShort = plan === 'ENTERPRISE' ? 'EPC' : plan;
  const nameParts = user
    ? user.name
        .split(' ')
        .filter((s) => s && !/^(eng|dr|mr|mrs|ms)\.?$/i.test(s))
    : [];
  const rawParts = nameParts.length > 0 ? nameParts : user ? user.name.split(' ').filter(Boolean) : [];
  const initials = user
    ? rawParts
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join('') || 'E'
    : '';
  const displayFirstName = rawParts[0] || '';

  const isReport = activeScreen === 'report';
  const ctaLabel = isReport
    ? lang === 'ar'
      ? 'تصدير PDF'
      : 'Export PDF'
    : t.nav.startSizing;

  return (
    <header className="no-print fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
      {/* Dual-Theme Floating Command Dock */}
      <div className="pointer-events-auto mt-3 sm:mt-4 mx-auto max-w-6xl rounded-full backdrop-blur-2xl bg-white/85 dark:bg-[#0D1117]/80 border border-slate-200/90 dark:border-white/10 dark:border-t-white/20 px-3 sm:px-4 py-2 shadow-[0_14px_40px_-10px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-between gap-2 transition-colors duration-200">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectScreen('home')}
          className="flex items-center gap-2 text-[#0F172A] dark:text-white font-semibold text-sm sm:text-base tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] rounded-full px-1.5 py-0.5 hover:bg-slate-100/80 dark:hover:bg-white/[0.05] transition-colors"
        >
          <AquaWattLogo className="w-7 h-7 shrink-0" light={isDark} />
          <span className="hidden xs:inline sm:inline">{t.brand}</span>
        </button>

        {/* Desktop Command Tabs with Ambient Indicator */}
        <nav
          aria-label={isRtl ? 'التنقل الرئيسي' : 'Primary Navigation'}
          className="hidden md:flex items-center gap-0.5 p-1 rounded-full bg-slate-100/90 dark:bg-[#080B10]/75 border border-slate-200/80 dark:border-white/[0.08]"
        >
          {SCREEN_IDS.map((id) => {
            const isActive = activeScreen === id;
            const label =
              id === 'home'
                ? t.nav.home
                : id === 'calculator'
                ? t.nav.calculator
                : id === 'breakdown'
                ? t.nav.breakdown
                : t.nav.report;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectScreen(id)}
                className={`relative px-3.5 py-1.5 text-[12.5px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] ${
                  isActive
                    ? 'text-[#0F172A] dark:text-white'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white dark:bg-[#1C2430] border border-slate-200 dark:border-[#FF9E2C]/35 shadow-sm dark:shadow-[0_0_20px_-4px_rgba(255,158,44,0.45)]"
                    style={{ zIndex: 0 }}
                  >
                    <span className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-5 h-[2px] rounded-full bg-[#D97706] dark:bg-[#FF9E2C] shadow-[0_0_8px_rgba(217,119,6,0.5)] dark:shadow-[0_0_8px_#FF9E2C]" />
                  </motion.span>
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Utility Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Plan Badge / Upgrade Trigger */}
          <button
            type="button"
            onClick={() => openPricingModal()}
            aria-label={isRtl ? `الباقة الحالية ${planShort}` : `Current plan ${planShort}`}
            className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-full font-mono text-[10.5px] font-bold tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
              plan === 'ENTERPRISE'
                ? 'bg-sky-50 dark:bg-[#06B6D4]/15 border-sky-300 dark:border-[#06B6D4]/40 text-[#0369A1] dark:text-[#67E8F9]'
                : plan === 'PRO'
                ? 'bg-amber-50 dark:bg-[#FF9E2C]/15 border-amber-300 dark:border-[#FF9E2C]/45 text-[#B45309] dark:text-[#FDBA74]'
                : 'bg-slate-100 dark:bg-white/[0.06] border-slate-200 dark:border-white/[0.1] text-[#334155] dark:text-slate-300 hover:border-[#D97706]/60 dark:hover:border-[#FF9E2C]/50 hover:text-[#B45309] dark:hover:text-[#FF9E2C]'
            }`}
          >
            {plan === 'ENTERPRISE' ? (
              <BadgeCheck className="w-3 h-3 shrink-0" />
            ) : (
              <Crown className="w-3 h-3 shrink-0" />
            )}
            <span>{planShort}</span>
          </button>

          {/* Account / Sign In */}
          <div className="relative shrink-0" ref={menuRef}>
            {user ? (
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-label={user.name}
                className="inline-flex items-center gap-1.5 px-1.5 pe-2.5 h-8 rounded-full bg-slate-100 dark:bg-white/[0.07] border border-slate-200 dark:border-white/10 hover:border-[#0284C7]/50 dark:hover:border-[#06B6D4]/45 transition-colors cursor-pointer whitespace-nowrap"
              >
                {user.avatarUrl && !avatarFailed ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-5.5 h-5.5 rounded-full object-cover border border-slate-300/70 dark:border-white/20 shrink-0"
                  />
                ) : (
                  <span className="w-5.5 h-5.5 rounded-full bg-[#0F172A] dark:bg-[#FF9E2C] text-white dark:text-[#080B10] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                )}
                <span className="hidden xl:inline text-[11.5px] font-semibold text-[#0F172A] dark:text-white max-w-[92px] truncate">
                  {displayFirstName}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                aria-label={isRtl ? 'تسجيل الدخول' : 'Sign In'}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/90 dark:border-white/[0.09] hover:border-slate-300 dark:hover:border-white/20 text-[11.5px] font-semibold text-[#0F172A] dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#06B6D4]" />
                <span className="hidden sm:inline">{isRtl ? 'دخول' : 'Sign In'}</span>
              </button>
            )}

            <AnimatePresence>
              {user && accountOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className={`absolute top-10 z-50 w-60 rounded-2xl bg-white/95 dark:bg-[#0D1117]/95 backdrop-blur-xl border border-slate-200 dark:border-white/12 shadow-2xl p-2 ${
                    isRtl ? 'left-0' : 'right-0'
                  }`}
                >
                  <div className="px-3 py-2 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center gap-2.5">
                    {user.avatarUrl && !avatarFailed ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-8 h-8 rounded-full object-cover border border-slate-300/70 dark:border-white/20 shrink-0"
                      />
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-[#0F172A] dark:bg-[#FF9E2C] text-white dark:text-[#080B10] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] dark:text-white truncate">
                        {user.name}
                      </div>
                      <div className="font-mono text-[10px] text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      openPricingModal();
                    }}
                    className="mt-1 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#334155] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FF9E2C]" />
                    <span>{isRtl ? 'إدارة الباقة' : 'Manage Plan'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      void signOut();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'تسجيل الخروج' : 'Sign Out'}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Tactile Dual-Theme Toggle Pill (Sun / Moon) */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            title={isDark ? 'Surgical Light Mode' : 'Obsidian Dark Mode'}
            className="relative inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/90 dark:border-white/[0.09] hover:border-[#D97706]/50 dark:hover:border-[#FF9E2C]/45 text-[#0F172A] dark:text-[#FF9E2C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] shrink-0"
          >
            <motion.span
              key={theme}
              initial={{ rotate: -40, scale: 0.7, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              className="flex items-center justify-center"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[#FF9E2C]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#0284C7]" />
              )}
            </motion.span>
          </button>

          {/* Saved Projects */}
          <button
            type="button"
            onClick={onOpenProjects}
            aria-label={`${t.nav.projects} (${savedCount})`}
            className="inline-flex items-center gap-1 px-2.5 h-8 text-xs font-medium text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/90 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] dark:focus-visible:ring-[#06B6D4]"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#06B6D4]" />
            {savedCount > 0 && (
              <span className="font-mono tabular-nums text-[10.5px] text-[#D97706] dark:text-[#FF9E2C] font-semibold">
                {savedCount}
              </span>
            )}
          </button>

          {/* Architect Contact Trigger */}
          <button
            type="button"
            onClick={onOpenDossier}
            aria-label={lang === 'ar' ? 'التواصل مع مهندس المنتج' : 'Contact Product Architect'}
            title={lang === 'ar' ? 'محمد مجدي — مهندس المنتج' : 'Mohamed Magdy — Product Architect'}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/90 dark:border-white/[0.08] hover:border-emerald-500/50 text-emerald-700 dark:text-emerald-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 shrink-0"
          >
            <UserCheck className="w-3.5 h-3.5" />
          </button>

          {/* Single-Pill Sliding Language Switcher (AR | EN) */}
          <div
            role="group"
            aria-label={lang === 'en' ? 'Language Switcher' : 'مبدّل اللغة'}
            className="inline-flex items-center rounded-full bg-slate-100 dark:bg-white/[0.07] border border-slate-200/90 dark:border-white/[0.08] p-0.5 text-[10.5px] font-mono shrink-0"
          >
            {(['ar', 'en'] as const).map((code) => {
              const isSelected = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (!isSelected) onToggleLang();
                  }}
                  className={`relative px-2 py-1 rounded-full transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] ${
                    isSelected
                      ? 'text-white dark:text-[#080B10] font-bold'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeLangPill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#0F172A] dark:bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10 uppercase">{code}</span>
                </button>
              );
            })}
          </div>

          {/* Primary Shimmer Action CTA */}
          <button
            type="button"
            onClick={() => (isReport ? window.print() : onSelectScreen('calculator'))}
            className="hidden lg:inline-flex items-center p-[1px] rounded-full bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#0284C7] dark:from-[#FF9E2C] dark:via-[#FDE047] dark:to-[#06B6D4] shadow-[0_8px_22px_-6px_rgba(217,119,6,0.38)] dark:shadow-[0_0_24px_-6px_rgba(255,158,44,0.5)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] shrink-0"
          >
            <span className="shimmer-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F172A] dark:bg-[#0D1117] hover:bg-[#1E293B] dark:hover:bg-[#141A23] text-xs font-semibold text-white whitespace-nowrap transition-colors">
              <span>{ctaLabel}</span>
              <ArrowIcon className="w-3.5 h-3.5 text-[#FF9E2C]" />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Floating Pill Tab Row */}
      <nav
        aria-label={isRtl ? 'تنقل الجوال' : 'Mobile Navigation'}
        className="pointer-events-auto md:hidden mt-2 mx-auto max-w-md rounded-full backdrop-blur-2xl bg-white/90 dark:bg-[#0D1117]/85 border border-slate-200/90 dark:border-white/10 px-1.5 py-1 shadow-xl flex items-center justify-between gap-1 overflow-x-auto no-scrollbar"
      >
        {SCREEN_IDS.map((id) => {
          const isActive = activeScreen === id;
          const label =
            id === 'home'
              ? t.nav.home
              : id === 'calculator'
              ? t.nav.calculator
              : id === 'breakdown'
              ? t.nav.breakdown
              : t.nav.report;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectScreen(id)}
              className={`px-2.5 py-1.5 text-[11px] font-medium rounded-full whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0F172A] dark:bg-[#1C2430] text-white border border-[#0F172A] dark:border-[#FF9E2C]/40 shadow-sm dark:shadow-[0_0_12px_rgba(255,158,44,0.35)]'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
