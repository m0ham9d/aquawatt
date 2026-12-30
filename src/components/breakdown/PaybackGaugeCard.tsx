import { motion } from 'framer-motion';
import type { SizingResult } from '../../types/solar';
import { AnimatedNumber } from '../AnimatedNumber';

// Horseshoe arc geometry: 230° sweep (155° -> 25° clockwise through top), center (110, 108), r = 80
const GAUGE_ARC_LEN = 80 * ((230 * Math.PI) / 180);
const GAUGE_PATH = 'M 37.5 141.8 A 80 80 0 1 1 182.5 141.8';

interface PaybackGaugeCardProps {
  isDark: boolean;
  result: SizingResult;
  breakEvenMonth: number | null;
  irrPct: number;
}

export function PaybackGaugeCard({
  isDark,
  result,
  breakEvenMonth,
  irrPct,
}: PaybackGaugeCardProps) {
  const clampedPayback = Math.min(60, Math.max(6, result.paybackMonths));
  const roiFraction = Math.max(0.14, Math.min(0.96, 1 - (clampedPayback - 6) / 60));
  const arcDashOffset = GAUGE_ARC_LEN * (1 - roiFraction);

  const roiBadge =
    result.paybackMonths <= 36
      ? 'High ROI'
      : result.paybackMonths <= 48
      ? 'Strong ROI'
      : 'Long Term';

  return (
    <section className="order-1 lg:order-2 lg:col-span-5 rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#334155] sm:text-[#64748B] dark:text-slate-200 sm:dark:text-[#94A3B8]">
            <span className="hidden sm:inline">Payback Speedometer</span>
            <span className="sm:hidden">Capital Recovery</span>
          </div>
          <h2 className="hidden sm:block text-lg font-bold text-[#0F172A] dark:text-white tracking-tight mt-1">
            Capital Recovery
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#052E23]/80 border border-[#A7F3D0] dark:border-[#10B981]/30 font-mono text-[10.5px] font-semibold text-[#047857] dark:text-[#34D399] whitespace-nowrap shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-[#34D399]" />
          <span>{roiBadge}</span>
        </span>
      </div>

      <div className="relative flex flex-col items-center justify-center my-2 sm:my-4">
        <svg viewBox="0 0 220 158" className="w-full max-w-[260px] sm:max-w-[275px] overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="speedoGrad" x1="0" y1="0.8" x2="1" y2="0.4">
              <stop offset="0%" stopColor={isDark ? '#06B6D4' : '#0369A1'} />
              <stop offset="52%" stopColor={isDark ? '#10B981' : '#047857'} />
              <stop offset="100%" stopColor={isDark ? '#FFA233' : '#C2410C'} />
            </linearGradient>
            <filter id="speedoNeonGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation={isDark ? '3.6' : '2.0'} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path d={GAUGE_PATH} fill="none" stroke={isDark ? '#1E293B' : '#E2E8F0'} strokeWidth="12" strokeLinecap="round" />
          <motion.path
            d={GAUGE_PATH}
            fill="none"
            stroke="url(#speedoGrad)"
            strokeOpacity={isDark ? 0.32 : 0.16}
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray={GAUGE_ARC_LEN}
            initial={{ strokeDashoffset: GAUGE_ARC_LEN }}
            animate={{ strokeDashoffset: arcDashOffset }}
            transition={{ type: 'spring', stiffness: 58, damping: 16, mass: 1 }}
            filter="url(#speedoNeonGlow)"
          />
          <motion.path
            d={GAUGE_PATH}
            fill="none"
            stroke="url(#speedoGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={GAUGE_ARC_LEN}
            initial={{ strokeDashoffset: GAUGE_ARC_LEN }}
            animate={{ strokeDashoffset: arcDashOffset }}
            transition={{ type: 'spring', stiffness: 58, damping: 16, mass: 1 }}
            filter="url(#speedoNeonGlow)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-9 sm:pt-12 pointer-events-none text-center">
          <div className="font-mono text-[34px] sm:text-[42px] font-bold tracking-tight text-[#0F172A] dark:text-white leading-none tabular-nums">
            <AnimatedNumber value={result.paybackYears} decimals={1} />{' '}
            <span className="text-[24px] sm:text-[32px] font-semibold">Yrs</span>
          </div>
          <div className="mt-1.5 sm:mt-2 text-[11px] sm:text-[13px] font-semibold text-[#1E293B] dark:text-slate-100 tabular-nums">
            {breakEvenMonth ?? result.paybackMonths} Months to Break-Even
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 sm:pt-4 sm:border-t sm:border-[#E2E8F0] sm:dark:border-slate-800/80">
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-950/70 border border-[#DCE5F0] dark:border-slate-800/80 p-3 sm:p-3.5">
          <div className="text-[11px] sm:font-mono sm:text-[10px] sm:uppercase sm:tracking-wider font-medium text-[#64748B] dark:text-[#94A3B8]">
            Annual Savings
          </div>
          <div className="mt-1 font-mono text-[13px] sm:text-sm font-bold text-[#047857] dark:text-[#34D399] tabular-nums whitespace-nowrap">
            <AnimatedNumber value={result.annualSolarSavingsEgp} decimals={0} suffix=" EGP/yr" />
          </div>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-950/70 border border-[#DCE5F0] dark:border-slate-800/80 p-3 sm:p-3.5">
          <div className="text-[11px] sm:font-mono sm:text-[10px] sm:uppercase sm:tracking-wider font-medium text-[#64748B] dark:text-[#94A3B8]">
            IRR (10-Yr)
          </div>
          <div className="mt-1 font-mono text-[13px] sm:text-sm font-bold text-[#0369A1] dark:text-[#38BDF8] tabular-nums whitespace-nowrap">
            <AnimatedNumber value={irrPct} decimals={1} suffix="% p.a." />
          </div>
        </div>
      </div>
    </section>
  );
}
