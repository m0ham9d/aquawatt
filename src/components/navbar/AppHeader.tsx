import { motion } from 'framer-motion';
import { ArrowRight, FolderOpen, Menu, Printer } from 'lucide-react';
import { AquaWattLogo } from '../AquaWattLogo';
import type { ScreenId, ThemeMode } from '../../types/solar';
import { NAV_ITEMS } from './navItems';
import { ThemeToggle } from './ThemeToggle';

interface AppHeaderProps {
  activeScreen: ScreenId;
  projectName: string;
  theme: ThemeMode;
  savedCount: number;
  ctaLabel: string;
  isReport: boolean;
  exportDisabled?: boolean;
  exportBlockedReason?: string;
  onNavClick: (screen: ScreenId) => void;
  onToggleTheme: () => void;
  onOpenProjects: () => void;
  onPrimaryCta: () => void;
  onOpenMobileMenu: () => void;
}

export function AppHeader({
  activeScreen,
  projectName,
  theme,
  savedCount,
  ctaLabel,
  isReport,
  exportDisabled = false,
  exportBlockedReason,
  onNavClick,
  onToggleTheme,
  onOpenProjects,
  onPrimaryCta,
  onOpenMobileMenu,
}: AppHeaderProps) {
  return (
    <header className="no-print sticky top-0 z-40 w-full backdrop-blur-xl bg-white/95 dark:bg-[#0B1120]/95 border-b border-[#E2E8F0] dark:border-[#1E293B] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onNavClick('home')}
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
                onClick={() => onNavClick(item.id)}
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

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />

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

          <button
            type="button"
            onClick={onPrimaryCta}
            disabled={isReport && exportDisabled}
            title={isReport && exportDisabled ? exportBlockedReason : undefined}
            className="hidden lg:inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-55 disabled:cursor-not-allowed text-white text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {isReport && <Printer className="w-3.5 h-3.5" />}
            <span>{ctaLabel}</span>
            {!isReport && <ArrowRight className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open Navigation Menu"
            data-testid="mobile-menu-btn"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white cursor-pointer"
          >
            <Menu className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
