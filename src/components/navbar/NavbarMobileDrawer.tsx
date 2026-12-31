import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, FolderOpen, Home, UserCheck, X } from 'lucide-react';
import { AquaWattLogo } from '../AquaWattLogo';
import type { ScreenId } from '../../types/solar';
import { NAV_ITEMS } from './navItems';

interface NavbarMobileDrawerProps {
  isOpen: boolean;
  isLanding: boolean;
  activeScreen: ScreenId;
  savedCount: number;
  ctaLabel: string;
  exportDisabled?: boolean;
  exportBlockedReason?: string;
  onClose: () => void;
  onNavClick: (screen: ScreenId) => void;
  onOpenProjects: () => void;
  onOpenDossier: () => void;
  onPrimaryCta: () => void;
}

export function NavbarMobileDrawer({
  isOpen,
  isLanding,
  activeScreen,
  savedCount,
  ctaLabel,
  exportDisabled = false,
  exportBlockedReason,
  onClose,
  onNavClick,
  onOpenProjects,
  onOpenDossier,
  onPrimaryCta,
}: NavbarMobileDrawerProps) {
  const responsiveClass = isLanding ? 'lg:hidden' : 'md:hidden';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className={`no-print ${responsiveClass} fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm`}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 36 }}
            className={`no-print ${responsiveClass} fixed top-0 end-0 bottom-0 z-50 w-[290px] max-w-[85vw] bg-white dark:bg-[#111827] border-s border-[#E2E8F0] dark:border-[#1E293B] shadow-2xl flex flex-col`}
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
                onClick={onClose}
                aria-label="Close Navigation Menu"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
              <button
                type="button"
                onClick={() => onNavClick('home')}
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
                    onClick={() => onNavClick(item.id)}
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
                  onClose();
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
                  onClose();
                  onOpenDossier();
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-[#334155] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]/60 transition-colors cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-[#10B981]" />
                <span>Contact Architect</span>
              </button>
            </div>

            <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
              <button
                type="button"
                onClick={onPrimaryCta}
                disabled={exportDisabled}
                title={exportDisabled ? exportBlockedReason : undefined}
                className="w-full h-11 rounded-full bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-55 disabled:cursor-not-allowed text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {exportDisabled && exportBlockedReason && (
                <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400 leading-snug">
                  {exportBlockedReason}
                </p>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
