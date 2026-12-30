import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import type { ScreenId, SizingResult } from '../../types/solar';
import { AnimatedNumber } from '../AnimatedNumber';
import { ReactNode } from 'react';

interface MobileSummaryBarProps {
  result: SizingResult;
  sheetOpen: boolean;
  onOpenSheet: () => void;
  onCloseSheet: () => void;
  onNavigate: (screen: ScreenId) => void;
  sheetContent: ReactNode;
}

export function MobileSummaryBar({
  result,
  sheetOpen,
  onOpenSheet,
  onCloseSheet,
  onNavigate,
  sheetContent,
}: MobileSummaryBarProps) {
  return (
    <>
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0F1522]/95 backdrop-blur-xl border-t border-[#DCE5F0] dark:border-[#1E293B] px-4 pt-2.5 pb-3 shadow-[0_-10px_28px_-8px_rgba(15,23,42,0.18)] dark:shadow-[0_-12px_32px_-8px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={onOpenSheet}
          className="w-full grid grid-cols-3 divide-x divide-[#E2E8F0] dark:divide-[#1E293B] pb-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
          aria-label="Open full live sizing output details"
        >
          <div className="px-1 text-center">
            <div className="font-mono text-[17px] font-bold text-[#C2410C] dark:text-[#FFA233] leading-tight tabular-nums whitespace-nowrap">
              <AnimatedNumber value={result.arrayKw} decimals={2} suffix=" kWp" />
            </div>
            <div className="text-[10.5px] font-semibold text-[#334155] dark:text-slate-400">PV Array</div>
          </div>
          <div className="px-1 text-center">
            <div className="font-mono text-[17px] font-bold text-[#0F172A] dark:text-white leading-tight tabular-nums whitespace-nowrap">
              <AnimatedNumber value={result.pumpHp} decimals={result.pumpHp % 1 === 0 ? 0 : 1} suffix=" HP" />
            </div>
            <div className="text-[10.5px] font-semibold text-[#334155] dark:text-slate-400">Pump</div>
          </div>
          <div className="px-1 text-center">
            <div className="font-mono text-[17px] font-bold text-[#0284C7] dark:text-[#0EA5E9] leading-tight tabular-nums whitespace-nowrap">
              <AnimatedNumber value={result.tdhM} decimals={1} suffix=" m" />
            </div>
            <div className="text-[10.5px] font-semibold text-[#334155] dark:text-slate-400">TDH</div>
          </div>
        </button>

        <div className="text-[10px] text-center text-[#64748B] dark:text-slate-400 mb-2 truncate">
          Verify duty point on manufacturer H-Q curve before ordering.
        </div>

        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="w-full h-[46px] rounded-xl bg-[#C2410C] hover:bg-[#9A3412] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-white dark:text-[#0B1120] text-[14.5px] font-bold flex items-center justify-center gap-2 shadow-md shadow-[#C2410C]/20 dark:shadow-[#FFA233]/15 transition-colors cursor-pointer"
        >
          <span>Generate PDF Proposal</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseSheet}
              className="no-print lg:hidden fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Live Sizing Output"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className="no-print lg:hidden fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-3xl bg-white dark:bg-[#101622] border-t border-[#DCE5F0] dark:border-[#1E293B] shadow-2xl px-5 pt-3 pb-8"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-8" />
                <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                <button
                  type="button"
                  onClick={onCloseSheet}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {sheetContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
