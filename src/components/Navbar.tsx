import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  FolderOpen,
  Sun,
  Moon,
  Menu,
  X,
  Sliders,
  GitBranch,
  BarChart3,
  FileText,
  Home,
  UserCheck,
  Printer,
} from 'lucide-react';
import { AquaWattLogo } from './AquaWattLogo';
import { ScreenId, ThemeMode } from '../utils/storage';

interface NavbarProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  projectName: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  savedCount: number;
  onOpenProjects: () => void;
  onOpenDossier: () => void;
  isLanding?: boolean;
}

const NAV_ITEMS: Array<{ id: ScreenId; label: string; landingLabel: string; icon: typeof Sliders }> = [
  { id: 'calculator', label: 'Calculator', landingLabel: 'Calculator', icon: Sliders },
  { id: 'topology', label: 'Topology', landingLabel: 'Topology', icon: GitBranch },
  { id: 'breakdown', label: 'BOM & ROI', landingLabel: 'ROI & BOM', icon: BarChart3 },
  { id: 'report', label: 'PDF Studio', landingLabel: 'PDF Studio', icon: FileText },
];

export function Navbar({
  activeScreen,
  onSelectScreen,
  projectName,
  theme,
  onToggleTheme,
  savedCount,
  onOpenProjects,
  onOpenDossier,
  isLanding = false,
}: NavbarProps) {
  const isDark = theme === 'dark';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isReport = activeScreen === 'report';
  const isHome = activeScreen === 'home';

  const handleNavClick = (id: ScreenId) => {
    setMobileMenuOpen(false);
    onSelectScreen(id);
  };

  const handlePrimaryCta = () => {
    setMobileMenuOpen(false);
    if (isReport) {
      window.print();
    } else if (isHome) {
      onSelectScreen('calculator');
    } else {
      onSelectScreen('report');
    }
  };

  const ctaLabel = isReport
    ? 'Export A4 PDF'
    : isHome
    ? 'Launch Cockpit'
    : 'Open PDF Studio';

  const renderThemeToggle = (idSuffix = '') => (
    <div
      role="group"
      aria-label="Color Theme"
      className="inline-flex items-center p-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#0B1120]/85 border border-[#E2E8F0] dark:border-white/10"
    >
      <button
        type="button"
        onClick={() => {
          if (!isDark) onToggleTheme();
        }}
        aria-label="Dark Mode"
        aria-pressed={isDark}
        data-testid={`theme-dark-btn${idSuffix}`}
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          isDark
            ? 'bg-[#1E293B] text-[#F97316] shadow-xs'
            : 'text-[#64748B] hover:text-[#0F172A]'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => {
          if (isDark) onToggleTheme();
        }}
        aria-label="Light Mode"
        aria-pressed={!isDark}
        data-testid={`theme-light-btn${idSuffix}`}
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          !isDark
            ? isLanding
              ? 'bg-[#FFF1E6] text-[#EA580C] shadow-xs'
              : 'bg-white text-[#F97316] shadow-xs border border-[#E2E8F0]'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  return (
    <>
      {isLanding ? (
        <>
          {/* LANDING — Floating Centered Pill Header (Desktop lg+) */}
          <header className="no-print hidden lg:block fixed top-5 inset-x-0 z-40 px-6 xl:px-8 pointer-events-none">
            <div className="pointer-events-auto max-w-[1280px] mx-auto h-[58px] ps-3.5 pe-2.5 rounded-full bg-white/92 dark:bg-[#141A24]/88 backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.16)] dark:shadow-[0_16px_42px_-12px_rgba(0,0,0,0.68)] flex items-center justify-between gap-4 transition-colors duration-200">
              {/* Left: Circular Logo + AquaWatt + PRO V3 + IEC-61724 LIVE */}
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('home')}
                  className="flex items-center gap-2.5 shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-full"
                >
                  <span className="w-8 h-8 rounded-full overflow-hidden shrink-0 shadow-xs flex">
                    <AquaWattLogo className="w-8 h-8" />
                  </span>
                  <span className="text-[15.5px] font-bold tracking-tight text-[#0F172A] dark:text-white group-hover:text-[#EA580C] dark:group-hover:text-[#FFA233] transition-colors whitespace-nowrap">
                    AquaWatt
                  </span>
                </button>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FFF1E6] dark:bg-[#F97316]/16 border border-[#FED7AA]/70 dark:border-[#F97316]/25 text-[#C2410C] dark:text-[#FDBA74] font-mono text-[10px] font-bold tracking-wider uppercase whitespace-nowrap">
                  PRO V3
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#052E23]/80 border border-[#A7F3D0] dark:border-[#10B981]/30 text-[#047857] dark:text-[#34D399] font-mono text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
                  <span>IEC-61724 LIVE</span>
                </span>
              </div>

              {/* Center: Clean Typographic Nav Links */}
              <nav aria-label="Primary Navigation" className="flex items-center gap-7">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    data-testid={`nav-tab-${item.id}`}
                    className="text-[13px] font-medium text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded"
                  >
                    {item.landingLabel}
                  </button>
                ))}
              </nav>

              {/* Right: Theme Toggle + Launch Cockpit CTA */}
              <div className="flex items-center gap-2.5 shrink-0">
                {renderThemeToggle()}
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#EA580C] hover:bg-[#D44A07] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-[#0F172A] dark:text-[#0B1120] text-[12.5px] font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </header>

          {/* LANDING — Compact Sticky Mobile Header (below lg) */}
          <header className="no-print lg:hidden sticky top-0 z-40 w-full backdrop-blur-xl bg-white/95 dark:bg-[#0B1120]/95 border-b border-[#E2E8F0] dark:border-white/8 transition-colors duration-200">
            <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="flex items-center gap-2.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
              >
                <AquaWattLogo className="w-8 h-8 shrink-0 shadow-xs" />
                <span className="text-[16px] font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap">
                  AquaWatt
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#FFF1E6] dark:bg-[#F97316]/16 border border-[#FED7AA]/70 dark:border-[#F97316]/25 text-[#C2410C] dark:text-[#FFA233] font-mono text-[10px] font-bold tracking-wider uppercase whitespace-nowrap">
                  PRO
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                {renderThemeToggle('-mobile')}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open Navigation Menu"
                  data-testid="mobile-menu-btn"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#F8FAFC] dark:bg-[#111827] border border-[#E2E8F0] dark:border-white/10 text-[#0F172A] dark:text-white cursor-pointer"
                >
                  <Menu className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </header>
        </>
      ) : (
        <header className="no-print sticky top-0 z-40 w-full backdrop-blur-xl bg-white/95 dark:bg-[#0B1120]/95 border-b border-[#E2E8F0] dark:border-[#1E293B] transition-colors duration-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            {/* LEFT: Logo + AquaWatt + PRO V3 + Project Subtitle */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="flex items-center gap-2.5 shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
              >
                <AquaWattLogo className="w-8 h-8 shrink-0 shadow-sm" />
                <span className="text-[15px] font-bold tracking-tight text-[#0F172A] dark:text-white group-hover:text-[#F97316] transition-colors">
                  AquaWatt
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F97316]/15 border border-[#F97316]/30 text-[#EA580C] dark:text-[#F97316] font-mono text-[10px] font-bold tracking-wider uppercase whitespace-nowrap">
                  PRO V3
                </span>
              </button>

              <span className="hidden xl:inline text-slate-300 dark:text-slate-600 select-none">/</span>
              <button
                type="button"
                onClick={onOpenProjects}
                title="Open Saved Projects"
                className="hidden xl:inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white truncate max-w-[200px] cursor-pointer transition-colors"
              >
                <span className="truncate">{projectName || 'Toshka Farm — Well #2'}</span>
              </button>
            </div>

          {/* CENTER: Pill Navigation Tabs */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  data-testid={`nav-tab-${item.id}`}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                    isActive
                      ? 'text-[#EA580C] dark:text-[#F97316]'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeDesktopTab"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#F97316]/12 dark:bg-[#F97316]/18 border border-[#F97316]/30"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* RIGHT: Theme Toggle + Projects + Primary CTA + Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Segmented Sun / Moon Dark-Light Toggle */}
            <div
              role="group"
              aria-label="Color Theme"
              className="inline-flex items-center p-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B]"
            >
              <button
                type="button"
                onClick={() => {
                  if (!isDark) onToggleTheme();
                }}
                aria-label="Dark Mode"
                aria-pressed={isDark}
                data-testid="theme-dark-btn"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#1E293B] text-[#F97316] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isDark) onToggleTheme();
                }}
                aria-label="Light Mode"
                aria-pressed={!isDark}
                data-testid="theme-light-btn"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  !isDark
                    ? 'bg-white text-[#F97316] shadow-xs border border-[#E2E8F0]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Saved Projects Button (Desktop) */}
            <button
              type="button"
              onClick={onOpenProjects}
              aria-label={`Saved Projects (${savedCount})`}
              title="Saved Projects"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white hover:border-[#0EA5E9]/50 transition-colors cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#0EA5E9]" />
              {savedCount > 0 && (
                <span className="font-mono text-[10.5px] font-bold text-[#F97316] tabular-nums">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Primary Orange Action CTA (Desktop) */}
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="hidden lg:inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {isReport && <Printer className="w-3.5 h-3.5" />}
              <span>{ctaLabel}</span>
              {!isReport && <ArrowRight className="w-3.5 h-3.5" />}
            </button>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Navigation Menu"
              data-testid="mobile-menu-btn"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white cursor-pointer"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>
      )}

      {/* Mobile Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className={`no-print ${isLanding ? 'lg:hidden' : 'md:hidden'} fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm`}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className={`no-print ${isLanding ? 'lg:hidden' : 'md:hidden'} fixed top-0 end-0 bottom-0 z-50 w-[290px] max-w-[85vw] bg-white dark:bg-[#111827] border-s border-[#E2E8F0] dark:border-[#1E293B] shadow-2xl flex flex-col`}
            >
              <div className="px-5 h-16 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AquaWattLogo className="w-7 h-7" />
                  <span className="font-bold text-sm text-[#0F172A] dark:text-white">AquaWatt</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#F97316]/15 text-[#F97316] font-mono text-[9.5px] font-bold">
                    PRO V3
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Navigation Menu"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleNavClick('home')}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    activeScreen === 'home'
                      ? 'bg-[#F97316]/12 text-[#EA580C] dark:text-[#F97316] border border-[#F97316]/25'
                      : 'text-[#334155] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]/60'
                  }`}
                >
                  <Home className="w-4 h-4 shrink-0" />
                  <span>Home Overview</span>
                </button>

                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F97316]/12 text-[#EA580C] dark:text-[#F97316] border border-[#F97316]/25'
                          : 'text-[#334155] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]/60'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}

                <div className="my-3 border-t border-[#E2E8F0] dark:border-[#1E293B]" />

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenProjects();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium text-[#334155] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <FolderOpen className="w-4 h-4 text-[#0EA5E9]" />
                    <span>Saved Projects</span>
                  </span>
                  <span className="font-mono text-xs font-bold text-[#F97316] tabular-nums">
                    {savedCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenDossier();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-[#334155] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]/60 transition-colors cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-[#10B981]" />
                  <span>Contact Architect</span>
                </button>
              </div>

              <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="w-full h-11 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
