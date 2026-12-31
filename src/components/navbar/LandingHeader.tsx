import { ArrowRight, Menu } from 'lucide-react';
import { AquaWattLogo } from '../AquaWattLogo';
import type { ScreenId, ThemeMode } from '../../types/solar';
import { NAV_ITEMS } from './navItems';
import { ThemeToggle } from './ThemeToggle';

interface LandingHeaderProps {
  theme: ThemeMode;
  ctaLabel: string;
  onNavClick: (screen: ScreenId) => void;
  onToggleTheme: () => void;
  onPrimaryCta: () => void;
  onOpenMobileMenu: () => void;
}

export function LandingHeader({
  theme,
  ctaLabel,
  onNavClick,
  onToggleTheme,
  onPrimaryCta,
  onOpenMobileMenu,
}: LandingHeaderProps) {
  return (
    <>
      <header className="no-print hidden lg:block fixed top-5 inset-x-0 z-40 px-6 xl:px-8 pointer-events-none">
        <div className="pointer-events-auto max-w-[1280px] mx-auto h-[58px] ps-3.5 pe-2.5 rounded-full bg-white/92 dark:bg-[#141A24]/88 backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.16)] dark:shadow-[0_16px_42px_-12px_rgba(0,0,0,0.68)] flex items-center justify-between gap-4 transition-colors duration-200">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavClick('home')}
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
              <span>PRELIM. ESTIMATE</span>
            </span>
          </div>

          <nav aria-label="Primary Navigation" className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavClick(item.id)}
                data-testid={`nav-tab-${item.id}`}
                className="text-[13px] font-medium text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded"
              >
                {item.landingLabel}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} isLanding subtleBorder />
            <button
              type="button"
              onClick={onPrimaryCta}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#EA580C] hover:bg-[#D44A07] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-[#0F172A] dark:text-[#0B1120] text-[12.5px] font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <header className="no-print lg:hidden sticky top-0 z-40 w-full backdrop-blur-xl bg-white/95 dark:bg-[#0B1120]/95 border-b border-[#E2E8F0] dark:border-white/8 transition-colors duration-200">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavClick('home')}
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
            <ThemeToggle
              theme={theme}
              onToggleTheme={onToggleTheme}
              isLanding
              subtleBorder
              idSuffix="-mobile"
            />
            <button
              type="button"
              onClick={onOpenMobileMenu}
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
  );
}
