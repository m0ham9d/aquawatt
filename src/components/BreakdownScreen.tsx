import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceDot,
} from 'recharts';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { BomItem, formatEgp, SizingResult } from '../utils/solarMath';
import { ScreenId, ThemeMode } from '../utils/storage';
import { AnimatedNumber } from './AnimatedNumber';

interface BreakdownScreenProps {
  theme: ThemeMode;
  result: SizingResult;
  bomOverrides: Record<string, number>;
  onChangeBomOverride: (itemId: string, unitPriceEgp: number) => void;
  onResetBomOverrides: () => void;
  onNavigate: (screen: ScreenId) => void;
}

type FilterGroup = 'all' | 'pv_vfd' | 'hydraulics' | 'bos';

const FILTER_TABS: Array<{ id: FilterGroup; label: string }> = [
  { id: 'all', label: 'All Items' },
  { id: 'pv_vfd', label: 'PV & VFD' },
  { id: 'hydraulics', label: 'Hydraulics' },
  { id: 'bos', label: 'BOS & Protection' },
];

function matchesFilter(cat: BomItem['category'], filter: FilterGroup): boolean {
  if (filter === 'all') return true;
  if (filter === 'pv_vfd') return cat === 'pv' || cat === 'inverter';
  if (filter === 'hydraulics') return cat === 'pumping';
  return cat === 'structure' || cat === 'protection' || cat === 'cabling' || cat === 'services';
}

/** Approximate 10-year IRR via bisection on CAPEX vs annual solar savings (+8%/yr diesel escalation) */
function computeTenYearIrrPct(capex: number, annualSavings: number): number {
  if (capex <= 0 || annualSavings <= 0) return 0;
  const npv = (r: number) => {
    let total = -capex;
    for (let yr = 1; yr <= 10; yr++) {
      const cf = annualSavings * Math.pow(1.05, yr - 1);
      total += cf / Math.pow(1 + r, yr);
    }
    return total;
  };
  let lo = 0.0;
  let hi = 2.0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid;
    else hi = mid;
  }
  return Math.round(((lo + hi) / 2) * 1000) / 10;
}

// Horseshoe arc geometry: 230° sweep (155° -> 25° clockwise through top), center (110, 108), r = 80
const GAUGE_ARC_LEN = 80 * ((230 * Math.PI) / 180);
const GAUGE_PATH = 'M 37.5 141.8 A 80 80 0 1 1 182.5 141.8';

interface RadarDotProps {
  cx?: number;
  cy?: number;
  color: string;
  ringBg: string;
}

/** Animated dual-ring radar ping centered on the exact ROI break-even coordinate */
function BreakEvenRadarDot({ cx, cy, color, ringBg }: RadarDotProps) {
  if (typeof cx !== 'number' || typeof cy !== 'number') return null;
  return (
    <g className="pointer-events-none">
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill="none"
        stroke={color}
        className="animate-radar-ping"
      />
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill="none"
        stroke={color}
        className="animate-radar-ping-delayed"
      />
      <circle cx={cx} cy={cy} r={8.5} fill={color} fillOpacity={0.22} />
      <circle cx={cx} cy={cy} r={5} fill={color} stroke={ringBg} strokeWidth={2} />
    </g>
  );
}

interface GlassTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
  }>;
  label?: number | string;
  isDark: boolean;
  solarColor: string;
  dieselColor: string;
}

/** Frosted-glass magnetic tooltip showing Solar, Diesel, and exact Delta Savings */
function RoiGlassTooltip({
  active,
  payload,
  label,
  isDark,
  solarColor,
  dieselColor,
}: GlassTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const solarEntry = payload.find((p) => p.dataKey === 'solarCumulative');
  const dieselEntry = payload.find((p) => p.dataKey === 'dieselCumulative');
  const solarVal = Number(solarEntry?.value ?? 0);
  const dieselVal = Number(dieselEntry?.value ?? 0);
  const deltaSavings = dieselVal - solarVal;
  const month = Number(label ?? 0);
  const isPositive = deltaSavings >= 0;

  return (
    <div
      className={`rounded-xl px-3.5 py-2.5 backdrop-blur-md border font-mono text-[11px] tabular-nums shadow-xl min-w-[210px] ${
        isDark
          ? 'bg-slate-900/80 border-slate-700/80 text-slate-100 shadow-[0_12px_32px_rgba(0,0,0,0.55)]'
          : 'bg-white/82 border-[#CBD5E1]/80 text-[#0F172A] shadow-[0_12px_28px_rgba(15,23,42,0.14)]'
      }`}
    >
      <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-slate-200/70 dark:border-slate-700/70">
        <span className="font-bold text-[10.5px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          Month {month}
        </span>
        <span className="text-[10px] text-[#64748B] dark:text-slate-400">
          Yr {(month / 12).toFixed(1)}
        </span>
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#334155] dark:text-slate-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: solarColor }} />
            <span>Solar PV</span>
          </span>
          <span className="font-semibold">{formatEgp(solarVal)} EGP</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#334155] dark:text-slate-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dieselColor }} />
            <span>Diesel OPEX</span>
          </span>
          <span className="font-semibold">{formatEgp(dieselVal)} EGP</span>
        </div>
      </div>
      <div className="mt-2 pt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-3">
        <span className="text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          Δ Savings
        </span>
        <span
          className={`font-bold ${
            isPositive
              ? 'text-[#047857] dark:text-[#34D399]'
              : 'text-[#C2410C] dark:text-[#FFA233]'
          }`}
        >
          {isPositive ? '+' : ''}
          {formatEgp(deltaSavings)} EGP
        </span>
      </div>
    </div>
  );
}

export function BreakdownScreen({
  theme,
  result,
  bomOverrides,
  onChangeBomOverride,
  onResetBomOverrides,
  onNavigate,
}: BreakdownScreenProps) {
  const isDark = theme === 'dark';
  const [filter, setFilter] = useState<FilterGroup>('all');

  const overrideCount = Object.keys(bomOverrides).length;

  const filteredBom = useMemo(
    () => result.bom.filter((item) => matchesFilter(item.category, filter)),
    [result.bom, filter]
  );

  const breakEvenMonth = result.breakEvenPoint?.month ?? null;
  const breakEvenCost = result.breakEvenPoint?.solarCumulative ?? null;
  const irrPct = useMemo(
    () => computeTenYearIrrPct(result.totalCostEgp, result.annualSolarSavingsEgp),
    [result.totalCostEgp, result.annualSolarSavingsEgp]
  );

  // Payback Speedometer horseshoe arc (0..60m mapped across 230 deg)
  const clampedPayback = Math.min(60, Math.max(6, result.paybackMonths));
  const roiFraction = Math.max(0.14, Math.min(0.96, 1 - (clampedPayback - 6) / 60));
  const arcDashOffset = GAUGE_ARC_LEN * (1 - roiFraction);

  const roiBadge =
    result.paybackMonths <= 36
      ? 'High ROI'
      : result.paybackMonths <= 48
      ? 'Strong ROI'
      : 'Long Term';

  // Theme-matched chart series tokens (pixel-aligned with reference screenshots)
  const solarStroke = isDark ? '#10B981' : '#0369A1';
  const dieselStroke = isDark ? '#FFA233' : '#C2410C';
  const breakEvenLineColor = isDark ? '#0EA5E9' : '#047857';
  const breakEvenDotColor = isDark ? '#10B981' : '#047857';
  const gridStroke = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  const handlePriceInput = (itemId: string, rawValue: string) => {
    const parsed = parseFloat(rawValue);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onChangeBomOverride(itemId, parsed);
    }
  };

  return (
    <div className="bg-[#F4F7FB] dark:bg-[#0A0E17] min-h-screen pb-28 lg:pb-12 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-5 lg:space-y-6">
        {/* TOP 2-COLUMN INTELLIGENCE ROW
            Mobile order: Capital Recovery gauge first, 5-Year Cost chart second.
            Desktop order: 5-Year Cost chart left (7 cols), Capital Recovery gauge right (5 cols). */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* 5-Year Cumulative Cost Chart */}
          <section className="order-2 lg:order-1 lg:col-span-7 rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="min-w-0">
                <div className="hidden sm:block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#64748B] dark:text-[#94A3B8]">
                  Financial Intelligence // 60-Month Horizon
                </div>
                <h1 className="text-[12.5px] sm:text-lg font-bold text-[#0F172A] dark:text-white tracking-tight sm:mt-1 whitespace-nowrap">
                  <span className="hidden sm:inline">5-Year Cumulative Cost: Solar vs. Diesel</span>
                  <span className="sm:hidden">5-Year Cost: Solar vs. Diesel</span>
                </h1>
              </div>

              {breakEvenMonth !== null && (
                <span className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#ECFDF5] dark:bg-[#052E23]/80 border border-[#A7F3D0] dark:border-[#10B981]/30 font-mono text-[9px] sm:text-[11px] font-semibold text-[#047857] dark:text-[#34D399] tabular-nums whitespace-nowrap shrink-0">
                  <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-[#34D399]" />
                  <span>Break-even: Month {breakEvenMonth}</span>
                </span>
              )}
            </div>

            <div className="h-[210px] min-h-[210px] sm:h-[255px] sm:min-h-[255px] w-full mt-4 lg:flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.roiSeries} margin={{ top: 10, right: 22, left: -4, bottom: 2 }}>
                  <defs>
                    <linearGradient id="bomSolarFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={solarStroke} stopOpacity={isDark ? 0.24 : 0.16} />
                      <stop offset="100%" stopColor={solarStroke} stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="bomDieselFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={dieselStroke} stopOpacity={isDark ? 0.28 : 0.2} />
                      <stop offset="100%" stopColor={dieselStroke} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: tickColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                    ticks={[0, 12, 24, 36, 48, 60]}
                    tickFormatter={(m) => `Yr ${Math.round(m / 12)}`}
                    dy={4}
                  />
                  <YAxis
                    tick={{ fill: tickColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                    width={52}
                    tickFormatter={(v) => formatEgp(v, true)}
                  />
                  <Tooltip
                    cursor={{
                      stroke: isDark ? 'rgba(56,189,248,0.45)' : 'rgba(2,132,199,0.35)',
                      strokeWidth: 1.4,
                      strokeDasharray: '4 4',
                    }}
                    content={
                      <RoiGlassTooltip
                        isDark={isDark}
                        solarColor={solarStroke}
                        dieselColor={dieselStroke}
                      />
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="dieselCumulative"
                    stroke={dieselStroke}
                    strokeWidth={2.2}
                    fill="url(#bomDieselFill)"
                    activeDot={{
                      r: 4.5,
                      fill: dieselStroke,
                      stroke: isDark ? '#0F172A' : '#FFFFFF',
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="solarCumulative"
                    stroke={solarStroke}
                    strokeWidth={2.4}
                    fill="url(#bomSolarFill)"
                    activeDot={{
                      r: 4.5,
                      fill: solarStroke,
                      stroke: isDark ? '#0F172A' : '#FFFFFF',
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                  {breakEvenMonth !== null && breakEvenCost !== null && (
                    <>
                      <ReferenceLine
                        segment={[
                          { x: breakEvenMonth, y: 0 },
                          { x: breakEvenMonth, y: breakEvenCost },
                        ]}
                        stroke={breakEvenLineColor}
                        strokeDasharray="4 4"
                        strokeWidth={1.6}
                      />
                      <ReferenceDot
                        x={breakEvenMonth}
                        y={breakEvenCost}
                        r={5}
                        shape={
                          <BreakEvenRadarDot
                            color={breakEvenDotColor}
                            ringBg={isDark ? '#0F172A' : '#FFFFFF'}
                          />
                        }
                      />
                    </>
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-5 text-[#334155] dark:text-slate-300 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-[3px] rounded-full shrink-0"
                    style={{ backgroundColor: solarStroke }}
                  />
                  <span className="hidden sm:inline">Solar PV CAPEX + OPEX</span>
                  <span className="sm:hidden">Solar PV</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-[3px] rounded-full shrink-0"
                    style={{ backgroundColor: dieselStroke }}
                  />
                  <span className="hidden sm:inline">Diesel Escalation</span>
                  <span className="sm:hidden">Diesel</span>
                </span>
              </div>
              <span className="font-mono text-[11px] sm:text-xs font-semibold text-[#047857] dark:text-[#34D399] tabular-nums whitespace-nowrap">
                <span className="hidden sm:inline">5-Yr Net Gain: </span>
                <span className="sm:hidden">Net gain </span>
                {result.fiveYearNetSavingsEgp >= 0 ? '+' : ''}
                {formatEgp(result.fiveYearNetSavingsEgp)} EGP
              </span>
            </div>
          </section>

          {/* Capital Recovery Horseshoe Payback Speedometer */}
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
                <path
                  d={GAUGE_PATH}
                  fill="none"
                  stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Soft ambient neon track halo behind active stroke */}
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
        </div>

        {/* FULL-WIDTH BILL OF MATERIALS (BOM) — DESKTOP UNIFIED CARD */}
        <section className="hidden lg:block rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] overflow-hidden">
          <div className="px-6 py-5 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#64748B] dark:text-[#94A3B8]">
                Vendor-Neutral Specification
              </div>
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-white tracking-tight mt-0.5 flex items-center gap-3">
                <span>Bill of Materials (BOM)</span>
                {overrideCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetBomOverrides}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C2410C]/10 dark:bg-[#FFA233]/15 border border-[#C2410C]/25 dark:border-[#FFA233]/35 font-mono text-[10.5px] font-semibold text-[#C2410C] dark:text-[#FFA233] hover:bg-[#C2410C]/15 dark:hover:bg-[#FFA233]/25 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Prices ({overrideCount})</span>
                  </button>
                )}
              </h2>
            </div>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Filter BOM categories">
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C2410C] text-white dark:bg-[#FFA233] dark:text-[#0B1120] shadow-xs'
                        : 'bg-[#F1F5F9] dark:bg-[#161F30] border border-[#DCE5F0] dark:border-[#1E293B] text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC]/80 dark:bg-[#0B101A]/50 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  <th className="py-3.5 ps-6 pe-4 text-start font-semibold">Component</th>
                  <th className="py-3.5 px-4 text-start font-semibold">Engineering Spec</th>
                  <th className="py-3.5 px-4 text-end font-semibold">Qty</th>
                  <th className="py-3.5 px-4 text-end font-semibold">Unit Price (EGP)</th>
                  <th className="py-3.5 ps-4 pe-6 text-end font-semibold">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                {filteredBom.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-[#161F30]/60 transition-colors"
                  >
                    <td className="py-3.5 ps-6 pe-4 font-semibold text-[#0F172A] dark:text-white whitespace-nowrap text-start">
                      {item.nameEn}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569] dark:text-slate-400 text-start">
                      {item.specEn}
                    </td>
                    <td className="py-3.5 px-4 text-end font-mono font-semibold text-[#1E293B] dark:text-slate-200 tabular-nums whitespace-nowrap">
                      {item.qty}{' '}
                      <span className="text-[11px] font-normal text-[#64748B] dark:text-slate-400">
                        {item.unitEn}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-end whitespace-nowrap">
                      <input
                        type="number"
                        min={0}
                        step={50}
                        aria-label={`Unit price for ${item.nameEn}`}
                        value={item.unitPriceEgp}
                        onChange={(e) => handlePriceInput(item.id, e.target.value)}
                        className="w-28 h-9 px-3 rounded-lg text-end font-mono text-xs font-semibold text-[#C2410C] dark:text-[#FFA233] bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1] dark:border-[#243247] focus:border-[#C2410C] dark:focus:border-[#FFA233] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20 dark:focus:ring-[#FFA233]/25 tabular-nums transition-colors"
                      />
                    </td>
                    <td className="py-3.5 ps-4 pe-6 text-end font-mono font-semibold text-[#0F172A] dark:text-white tabular-nums whitespace-nowrap">
                      {formatEgp(item.totalPriceEgp)}{' '}
                      <span className="text-xs font-normal text-[#64748B] dark:text-slate-400">EGP</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#F8FAFC]/80 dark:bg-[#0B101A]/60 border-t border-[#E2E8F0] dark:border-[#1E293B]">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] dark:text-slate-300">
                Total System CAPEX
              </span>
              <span className="font-mono text-2xl font-bold text-[#0F172A] dark:text-[#FFA233] tabular-nums">
                {formatEgp(result.totalCostEgp)} EGP
              </span>
              <span className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                · {result.costPerWattEgp.toFixed(1)} EGP/Wp
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="h-11 px-6 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] dark:text-[#0B1120] text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Generate Bankable PDF</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* BILL OF MATERIALS — MOBILE HEADER + SCROLLABLE PILLS + FLOATING CARDS */}
        <section className="lg:hidden space-y-3">
          <div className="flex items-center gap-3 pt-1">
            <h2 className="text-[17px] font-bold text-[#0F172A] dark:text-white tracking-tight whitespace-nowrap shrink-0">
              Bill of Materials
            </h2>
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1"
              role="tablist"
              aria-label="Filter BOM categories"
            >
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C2410C] text-white dark:bg-[#FFA233] dark:text-[#0B1120] shadow-xs'
                        : 'bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] text-[#475569] dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {overrideCount > 0 && (
            <button
              type="button"
              onClick={onResetBomOverrides}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C2410C]/10 dark:bg-[#FFA233]/15 border border-[#C2410C]/25 dark:border-[#FFA233]/35 font-mono text-[11px] font-semibold text-[#C2410C] dark:text-[#FFA233] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Prices ({overrideCount})</span>
            </button>
          )}

          <div className="space-y-3">
            {filteredBom.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl p-4 bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] shadow-[0_4px_14px_-8px_rgba(15,23,42,0.08)] dark:shadow-[0_6px_18px_-10px_rgba(0,0,0,0.5)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-[14.5px] font-bold text-[#0F172A] dark:text-white leading-snug text-start">
                    {item.nameEn}
                  </div>
                  <div className="font-mono text-[14px] font-bold text-[#0F172A] dark:text-white tabular-nums whitespace-nowrap shrink-0 text-end">
                    {formatEgp(item.totalPriceEgp)} EGP
                  </div>
                </div>

                <div className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed text-start">
                  {item.specEn}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#0B101A] border border-[#CBD5E1] dark:border-[#1E293B] font-mono text-[11px] font-medium text-[#475569] dark:text-slate-300 tabular-nums whitespace-nowrap">
                    QTY: {item.qty}
                    {item.unitEn ? ` ${item.unitEn}` : ''}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                      Unit Price
                    </span>
                    <div className="flex items-center h-9 px-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1] dark:border-[#243247] focus-within:border-[#C2410C] dark:focus-within:border-[#FFA233] focus-within:ring-2 focus-within:ring-[#C2410C]/20 dark:focus-within:ring-[#FFA233]/25 transition-colors">
                      <input
                        type="number"
                        min={0}
                        step={50}
                        aria-label={`Unit price for ${item.nameEn}`}
                        value={item.unitPriceEgp}
                        onChange={(e) => handlePriceInput(item.id, e.target.value)}
                        className="w-[68px] text-end bg-transparent font-mono text-xs font-bold text-[#C2410C] dark:text-[#FFA233] focus:outline-none tabular-nums"
                      />
                      <span className="ms-1 font-mono text-[10px] font-medium text-[#64748B] dark:text-slate-400">
                        EGP
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* MOBILE STICKY BOTTOM CAPEX SUMMARY BAR */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0D1320]/95 backdrop-blur-xl border-t border-[#DCE5F0] dark:border-[#1E293B] shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_-10px_28px_-12px_rgba(0,0,0,0.65)] px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#64748B] dark:text-[#94A3B8]">
            Total System CAPEX
          </div>
          <div className="font-mono text-lg font-bold text-[#0F172A] dark:text-white tabular-nums leading-tight truncate">
            {formatEgp(result.totalCostEgp)} EGP
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="h-11 px-5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] dark:text-[#0B1120] text-[13px] font-bold inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <span>Generate PDF</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
