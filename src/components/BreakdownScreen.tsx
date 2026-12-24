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
import {
  Search,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  RotateCcw,
  Leaf,
  Pencil,
  Lock,
  Crown,
} from 'lucide-react';
import { Lang, ScreenId, TRANSLATIONS } from '../utils/i18n';
import { BomItem, formatEgp, SizingResult } from '../utils/solarMath';
import { ThemeMode } from '../utils/storage';
import { useUser } from '../context/UserContext';
import { AnimatedNumber } from './AnimatedNumber';
import { LiveSchematic } from './LiveSchematic';

interface BreakdownScreenProps {
  lang: Lang;
  theme: ThemeMode;
  result: SizingResult;
  bomOverrides: Record<string, number>;
  onChangeBomOverride: (itemId: string, unitPriceEgp: number) => void;
  onResetBomOverrides: () => void;
  onNavigate: (screen: ScreenId) => void;
}

type CategoryFilter = 'all' | BomItem['category'];

const CATEGORY_OPTIONS: Array<{ id: CategoryFilter; en: string; ar: string }> = [
  { id: 'all', en: 'All', ar: 'الكل' },
  { id: 'pv', en: 'PV', ar: 'الألواح' },
  { id: 'pumping', en: 'Pump', ar: 'المضخة' },
  { id: 'inverter', en: 'VFD', ar: 'العاكس' },
  { id: 'structure', en: 'Mounting', ar: 'الهياكل' },
  { id: 'protection', en: 'Protection', ar: 'الحماية' },
  { id: 'cabling', en: 'Cabling', ar: 'الكابلات' },
  { id: 'services', en: 'Services', ar: 'التركيب' },
];

const CATEGORY_BADGE_MAP: Record<
  BomItem['category'],
  { label: string; cls: string }
> = {
  pv: {
    label: 'PV',
    cls: 'bg-amber-100/90 dark:bg-[#FF9E2C]/15 text-[#B45309] dark:text-[#FDBA74] border-amber-300/70 dark:border-[#FF9E2C]/35',
  },
  pumping: {
    label: 'Pump',
    cls: 'bg-sky-100/90 dark:bg-[#06B6D4]/15 text-[#0369A1] dark:text-[#67E8F9] border-sky-300/70 dark:border-[#06B6D4]/35',
  },
  inverter: {
    label: 'VFD',
    cls: 'bg-yellow-100/90 dark:bg-[#EAB308]/15 text-amber-800 dark:text-[#FDE047] border-yellow-300/70 dark:border-[#EAB308]/35',
  },
  structure: {
    label: 'Mount',
    cls: 'bg-slate-200/80 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15',
  },
  protection: {
    label: 'Prot.',
    cls: 'bg-emerald-100/90 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-400 border-emerald-300/70 dark:border-emerald-500/30',
  },
  cabling: {
    label: 'Cable',
    cls: 'bg-teal-100/90 dark:bg-[#14B8A6]/15 text-teal-800 dark:text-[#5EEAD4] border-teal-300/70 dark:border-[#14B8A6]/30',
  },
  services: {
    label: 'Svc.',
    cls: 'bg-indigo-100/80 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-400/30',
  },
};

export function BreakdownScreen({
  lang,
  theme,
  result,
  bomOverrides,
  onChangeBomOverride,
  onResetBomOverrides,
  onNavigate,
}: BreakdownScreenProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const { canUse, openPricingModal } = useUser();
  const canEditBom = canUse('edit_bom');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const overrideCount = Object.keys(bomOverrides).length;

  const filteredBom = useMemo(() => {
    const q = search.trim().toLowerCase();
    return result.bom.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        item.specEn.toLowerCase().includes(q) ||
        item.specAr.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [result.bom, search, category]);

  const breakEvenMonth = result.breakEvenPoint?.month ?? null;
  const breakEvenCost = result.breakEvenPoint?.solarCumulative ?? null;

  // Payback Speedometer Semi-Circular Neon Radial Gauge + Glowing Terminal Tip coordinates
  const clampedPayback = Math.min(60, Math.max(6, result.paybackMonths));
  const roiFraction = Math.max(0.12, Math.min(1, 1 - (clampedPayback - 6) / 54));
  const arcLen = Math.PI * 80; // 251.327
  const arcDashOffset = arcLen * (1 - roiFraction);
  const tipAngle = Math.PI * (1 - roiFraction);
  const tipX = 100 + 80 * Math.cos(tipAngle);
  const tipY = 104 - 80 * Math.sin(tipAngle);

  const roiColor =
    result.paybackMonths <= 30
      ? isDark
        ? '#10B981'
        : '#059669'
      : result.paybackMonths <= 42
      ? isDark
        ? '#FF9E2C'
        : '#D97706'
      : isDark
      ? '#06B6D4'
      : '#0284C7';

  const roiBadgeText =
    result.paybackMonths <= 36
      ? lang === 'ar'
        ? 'عائد مرتفع'
        : 'High ROI'
      : result.paybackMonths <= 48
      ? lang === 'ar'
        ? 'عائد قوي'
        : 'Strong ROI'
      : lang === 'ar'
      ? 'طويل المدى'
      : 'Long Term';

  const chartSolarColor = isDark ? '#06B6D4' : '#0284C7';
  const chartDieselColor = isDark ? '#FF9E2C' : '#D97706';
  const chartGridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.07)';
  const chartTickColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#080B10] cad-grid-bg min-h-screen pb-16 text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-36 md:pt-28 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#0284C7] dark:text-[#06B6D4] mb-0.5 font-semibold">
              {isRtl ? 'التحليل المالي وجدول الكميات' : 'Financial & BOM Intelligence'}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {lang === 'ar' ? 'العائد الاستثماري وجدول الكميات' : 'ROI Breakdown & Engineering BOM'}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
            <span className="px-3 py-1.5 rounded-full bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] text-[#334155] dark:text-slate-300 shadow-xs" dir="ltr">
              {result.stringsCount}S × {result.panelsPerString}P = {result.panelCount} pcs ({result.arrayKw.toFixed(2)} kWp)
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/[0.08] text-[#B45309] dark:text-[#FF9E2C] font-semibold shadow-xs" dir="ltr">
              CAPEX {formatEgp(result.totalCostEgp)} EGP
            </span>
          </div>
        </div>

        {/* BENTO GRID V2 TOP ROW: Card 1 Dual Area Chart (7) + Card 2 Payback Speedometer (5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 1: 5-Year Cumulative Cost Dual Area Chart */}
          <section className="lg:col-span-7 precision-card precision-card-accent rounded-2xl p-6 sm:p-7 flex flex-col">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
                  01 · CAPEX + OPEX Trajectory
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white mt-0.5">
                  {lang === 'ar'
                    ? 'التكلفة التراكمية لـ 5 سنوات: شمسي مقابل الديزل'
                    : '5-Year Cumulative Cost: Solar vs. Diesel'}
                </h2>
              </div>

              {breakEvenMonth !== null && (
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span>
                    {lang === 'ar'
                      ? `تعادل: الشهر ${breakEvenMonth}`
                      : `Break-even Month ${breakEvenMonth}`}
                  </span>
                </span>
              )}
            </div>

            <div className="h-[280px] w-full mt-4 flex-1" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={result.roiSeries}
                  margin={{ top: 14, right: 16, left: 2, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="solarCyanFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartSolarColor} stopOpacity={isDark ? 0.34 : 0.22} />
                      <stop offset="100%" stopColor={chartSolarColor} stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="dieselAmberFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartDieselColor} stopOpacity={isDark ? 0.3 : 0.2} />
                      <stop offset="100%" stopColor={chartDieselColor} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: chartTickColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={{ stroke: chartGridColor }}
                    ticks={[0, 12, 24, 36, 48, 60]}
                    tickFormatter={(m) => `Yr ${Math.round(m / 12)}`}
                  />
                  <YAxis
                    tick={{ fill: chartTickColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                    width={56}
                    tickFormatter={(v) => formatEgp(v, true)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0D1117' : '#FFFFFF',
                      border: isDark ? '1px solid rgba(255,255,255,0.16)' : '1px solid rgba(203,213,225,0.95)',
                      borderRadius: '14px',
                      color: isDark ? '#FFFFFF' : '#0F172A',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono',
                      boxShadow: isDark
                        ? '0 16px 36px rgba(0,0,0,0.65)'
                        : '0 14px 32px rgba(15,23,42,0.12)',
                    }}
                    labelStyle={{ color: chartDieselColor, fontWeight: 700, marginBottom: '4px' }}
                    labelFormatter={(m) =>
                      `${t.breakdown.monthPrefix} ${m} (Yr ${(Number(m) / 12).toFixed(1)})`
                    }
                    formatter={(val, name) => [
                      `${formatEgp(Number(val))} EGP`,
                      name === 'solarCumulative' ? t.breakdown.legendSolar : t.breakdown.legendDiesel,
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="dieselCumulative"
                    stroke={chartDieselColor}
                    strokeWidth={2.2}
                    strokeDasharray="6 4"
                    fill="url(#dieselAmberFill)"
                    activeDot={{ r: 5, fill: chartDieselColor, stroke: isDark ? '#080B10' : '#FFFFFF', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="solarCumulative"
                    stroke={chartSolarColor}
                    strokeWidth={2.5}
                    fill="url(#solarCyanFill)"
                    activeDot={{ r: 5, fill: chartSolarColor, stroke: isDark ? '#080B10' : '#FFFFFF', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                  {breakEvenMonth !== null && breakEvenCost !== null && (
                    <>
                      <ReferenceLine
                        segment={[
                          { x: breakEvenMonth, y: 0 },
                          { x: breakEvenMonth, y: breakEvenCost },
                        ]}
                        stroke={chartSolarColor}
                        strokeDasharray="4 4"
                        strokeWidth={1.6}
                      />
                      <ReferenceDot
                        x={breakEvenMonth}
                        y={breakEvenCost}
                        r={10}
                        fill="#10B981"
                        fillOpacity={0.25}
                        stroke="none"
                      />
                      <ReferenceDot
                        x={breakEvenMonth}
                        y={breakEvenCost}
                        r={5}
                        fill="#10B981"
                        stroke={isDark ? '#080B10' : '#FFFFFF'}
                        strokeWidth={2}
                      />
                    </>
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-5 text-[#334155] dark:text-slate-300 font-medium">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-0.5 bg-[#0284C7] dark:bg-[#06B6D4] rounded-full" />
                  <span>{lang === 'ar' ? 'الطاقة الشمسية' : 'Solar PV System'}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 border-t-2 border-dashed border-[#D97706] dark:border-[#FF9E2C]" />
                  <span>
                    {lang === 'ar' ? 'مولد الديزل (0.28 ل/ك.و.س · +8%/سنة)' : 'Diesel (0.28 L/kWh · +8%/yr)'}
                  </span>
                </span>
              </div>
              <span className="font-mono font-bold text-[#0284C7] dark:text-[#06B6D4] tabular-nums" dir="ltr">
                5-Yr Net: {result.fiveYearNetSavingsEgp >= 0 ? '+' : ''}
                {formatEgp(result.fiveYearNetSavingsEgp)} EGP
              </span>
            </div>
          </section>

          {/* Card 2: Payback Speedometer with Glowing Terminal Tip */}
          <section className="lg:col-span-5 precision-card precision-card-accent rounded-2xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
            <div
              className="pointer-events-none absolute -bottom-16 -right-16 w-52 h-52 rounded-full blur-[90px] opacity-15 dark:opacity-20"
              style={{ background: roiColor }}
            />

            <div className="relative flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
                  02 · Return on Investment
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white mt-0.5">
                  {lang === 'ar' ? 'مقياس فترة الاسترداد' : 'Payback Speedometer'}
                </h2>
              </div>
              <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {roiBadgeText}
              </span>
            </div>

            {/* Semi-Circle SVG Speedometer Gauge with Neon Glowing Terminal Tip */}
            <div className="relative flex flex-col items-center justify-center my-4" dir="ltr">
              <svg viewBox="0 0 200 124" className="w-full max-w-[276px] overflow-visible">
                <defs>
                  <linearGradient id="roiGaugeGradV3" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={isDark ? '#06B6D4' : '#0284C7'} />
                    <stop offset="55%" stopColor={isDark ? '#FF9E2C' : '#D97706'} />
                    <stop offset="100%" stopColor={isDark ? '#10B981' : '#059669'} />
                  </linearGradient>
                  <filter id="tipGlow" x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Background Track */}
                <path
                  d="M 20 104 A 80 80 0 0 1 180 104"
                  fill="none"
                  stroke={isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.09)'}
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Animated Value Arc */}
                <motion.path
                  d="M 20 104 A 80 80 0 0 1 180 104"
                  fill="none"
                  stroke="url(#roiGaugeGradV3)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={arcLen}
                  initial={false}
                  animate={{ strokeDashoffset: arcDashOffset }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
                {/* Glowing Terminal Tip */}
                <motion.circle
                  cx={tipX}
                  cy={tipY}
                  r="6"
                  fill="#FFFFFF"
                  stroke={roiColor}
                  strokeWidth="3"
                  filter="url(#tipGlow)"
                  initial={false}
                  animate={{ cx: tipX, cy: tipY }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
                {/* Tick Labels */}
                <text x="14" y="120" fill={chartTickColor} fontSize="9" fontFamily="JetBrains Mono">60M</text>
                <text x="91" y="12" fill={chartTickColor} fontSize="9" fontFamily="JetBrains Mono">32M</text>
                <text x="172" y="120" fill={chartTickColor} fontSize="9" fontFamily="JetBrains Mono">6M</text>
              </svg>

              <div className="-mt-14 text-center">
                <div className="font-mono text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white tabular-nums">
                  <AnimatedNumber value={result.paybackYears} decimals={1} />
                  <span className="text-lg font-semibold text-[#64748B] dark:text-slate-400 ms-1.5">
                    {lang === 'ar' ? 'سنة' : 'yrs'}
                  </span>
                </div>
                <div className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-200 dark:border-emerald-500/25 font-mono text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                  </span>
                  <span>
                    {breakEvenMonth !== null
                      ? lang === 'ar'
                        ? `التعادل: الشهر ${breakEvenMonth}`
                        : `Break-even Month ${breakEvenMonth}`
                      : `${result.paybackMonths} Months`}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Economic & Carbon Metrics */}
            <div className="relative grid grid-cols-2 gap-3 pt-4 border-t border-slate-200/80 dark:border-white/[0.06]">
              <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/90 dark:border-white/[0.07] p-3.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{lang === 'ar' ? 'توفير سنوي' : 'Annual Savings'}</span>
                </div>
                <div className="font-mono text-sm font-bold text-[#0F172A] dark:text-white mt-1 tabular-nums" dir="ltr">
                  {formatEgp(result.annualSolarSavingsEgp)} EGP
                </div>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/90 dark:border-white/[0.07] p-3.5">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  <Leaf className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#06B6D4]" />
                  <span>{lang === 'ar' ? 'خفض الكربون' : 'CO₂ Offset'}</span>
                </div>
                <div className="font-mono text-sm font-bold text-[#0284C7] dark:text-[#67E8F9] mt-1 tabular-nums" dir="ltr">
                  {(result.annualCo2Kg / 1000).toFixed(1)} t/yr
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Full-Width Interactive Live Schematic Topology */}
        <LiveSchematic lang={lang} result={result} />

        {/* Card 3: Vendor-Neutral Interactive BOM Table with Sticky Mobile Column & Live Cost Editing */}
        <section className="precision-card precision-card-accent rounded-2xl overflow-hidden">
          <div className="p-5 sm:px-7 border-b border-slate-200/90 dark:border-white/[0.08] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
                  03 · Vendor-Neutral Bill of Materials
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white mt-0.5 flex flex-wrap items-center gap-2">
                  <span>{lang === 'ar' ? 'جدول الكميات التفاعلي' : 'Editable Engineering BOM'}</span>
                  {canEditBom ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#B45309] dark:text-[#FDBA74] font-semibold">
                      <Pencil className="w-3 h-3" />
                      <span>{lang === 'ar' ? 'تعديل حي للأسعار' : 'Live unit prices'}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPricingModal('edit_bom')}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-[#FF9E2C]/12 border border-amber-200 dark:border-[#FF9E2C]/35 text-[10.5px] font-mono text-[#B45309] dark:text-[#FDBA74] font-semibold hover:bg-amber-100 dark:hover:bg-[#FF9E2C]/20 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3 h-3" />
                      <span>{lang === 'ar' ? 'تعديل الأسعار (Pro)' : 'Unlock editing (Pro)'}</span>
                      <Crown className="w-3 h-3" />
                    </button>
                  )}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {overrideCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetBomOverrides}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-50 dark:bg-white/[0.06] border border-amber-200 dark:border-white/10 text-xs font-mono font-semibold text-[#B45309] dark:text-[#FDBA74] hover:bg-amber-100 dark:hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{lang === 'ar' ? 'إعادة الأسعار' : `Reset (${overrideCount})`}</span>
                  </button>
                )}
                <div className="relative w-full sm:w-60">
                  <Search
                    className={`w-4 h-4 text-[#64748B] dark:text-slate-500 absolute top-1/2 -translate-y-1/2 ${
                      isRtl ? 'right-3.5' : 'left-3.5'
                    }`}
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={lang === 'ar' ? 'بحث بالمكونات...' : 'Filter components...'}
                    className={`w-full min-h-[40px] py-2 text-xs text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200 dark:border-white/10 rounded-full placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/25 dark:focus:ring-[#06B6D4]/30 focus:border-[#0284C7] dark:focus:border-[#06B6D4]/50 ${
                      isRtl ? 'pr-9 pl-4' : 'pl-9 pr-4'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Interactive Category Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {CATEGORY_OPTIONS.map((opt) => {
                const active = category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategory(opt.id)}
                    className={`min-h-[36px] px-3.5 py-1 rounded-full font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0284C7]/12 dark:bg-[#06B6D4]/15 border-[#0284C7]/45 dark:border-[#06B6D4]/45 text-[#0369A1] dark:text-[#67E8F9]'
                        : 'bg-[#F8FAFC] dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.08] text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.07]'
                    }`}
                  >
                    {lang === 'ar' ? opt.ar : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm border-collapse">
              <thead>
                <tr className="bg-[#F1F5F9] dark:bg-[#0D1117]/90 font-mono text-[10.5px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 border-b border-slate-200 dark:border-white/[0.08]">
                  <th className="sticky start-0 z-10 bg-[#F1F5F9] dark:bg-[#0D1117] py-3.5 px-5 sm:px-6 text-start border-e border-slate-200/70 dark:border-white/[0.06]">
                    {t.breakdown.colItem}
                  </th>
                  <th className="py-3.5 px-4 text-start">{lang === 'ar' ? 'الفئة' : 'Category'}</th>
                  <th className="py-3.5 px-4 text-start">{t.breakdown.colSpec}</th>
                  <th className="py-3.5 px-4 text-end">{t.breakdown.colQty}</th>
                  <th className="py-3.5 px-4 text-end">{lang === 'ar' ? 'سعر الوحدة' : 'Unit Cost'}</th>
                  <th className="py-3.5 px-5 sm:px-6 text-end">{lang === 'ar' ? 'الإجمالي' : 'Line Total'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                {filteredBom.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[#64748B] dark:text-slate-400">
                      <span>{t.breakdown.noMatches}</span>{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          setCategory('all');
                        }}
                        className="text-[#0284C7] dark:text-[#06B6D4] font-semibold underline cursor-pointer ms-1"
                      >
                        {t.breakdown.clearSearch}
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredBom.map((item) => {
                    const isEdited = typeof bomOverrides[item.id] === 'number';
                    const catBadge = CATEGORY_BADGE_MAP[item.category];
                    return (
                      <tr key={item.id} className="group hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors">
                        <td className="sticky start-0 z-10 bg-white dark:bg-[#121824] group-hover:bg-slate-50 dark:group-hover:bg-[#171F2E] py-3.5 px-5 sm:px-6 font-semibold text-[#0F172A] dark:text-white border-e border-slate-200/60 dark:border-white/[0.05] whitespace-nowrap">
                          {lang === 'ar' ? item.nameAr : item.nameEn}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full border font-mono text-[10px] font-semibold ${catBadge.cls}`}>
                            {catBadge.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-[#64748B] dark:text-slate-400">
                          {lang === 'ar' ? item.specAr : item.specEn}
                        </td>
                        <td className="py-3.5 px-4 text-end font-mono tabular-nums font-medium text-[#334155] dark:text-slate-200 whitespace-nowrap" dir="ltr">
                          {item.qty} {lang === 'ar' ? item.unitAr : item.unitEn}
                        </td>
                        <td className="py-2.5 px-4 text-end whitespace-nowrap">
                          {canEditBom ? (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200 dark:border-white/10 focus-within:border-[#D97706] dark:focus-within:border-[#FF9E2C]/60 focus-within:ring-2 focus-within:ring-[#D97706]/25 dark:focus-within:ring-[#FF9E2C]/25">
                              <input
                                type="number"
                                min={0}
                                step={50}
                                aria-label={`Unit price for ${item.nameEn}`}
                                value={item.unitPriceEgp}
                                onChange={(e) => {
                                  const parsed = parseFloat(e.target.value);
                                  if (!Number.isNaN(parsed) && parsed >= 0) {
                                    onChangeBomOverride(item.id, parsed);
                                  }
                                }}
                                className={`w-24 text-end bg-transparent font-mono text-xs font-semibold tabular-nums focus:outline-none ${
                                  isEdited
                                    ? 'text-[#D97706] dark:text-[#FF9E2C]'
                                    : 'text-[#0F172A] dark:text-slate-200'
                                }`}
                              />
                              <span className="font-mono text-[10px] text-[#64748B] dark:text-slate-500">EGP</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openPricingModal('edit_bom')}
                              title={lang === 'ar' ? 'الترقية إلى Pro لتعديل أسعار الوحدات' : 'Upgrade to Pro to edit unit prices'}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] font-mono text-xs text-[#64748B] dark:text-slate-400 hover:border-[#D97706]/50 dark:hover:border-[#FF9E2C]/45 hover:text-[#B45309] dark:hover:text-[#FDBA74] transition-colors cursor-pointer tabular-nums"
                              dir="ltr"
                            >
                              <Lock className="w-3 h-3 shrink-0 opacity-75" />
                              <span>{formatEgp(item.unitPriceEgp)}</span>
                              <span className="text-[10px] opacity-70">EGP</span>
                            </button>
                          )}
                        </td>
                        <td className="py-3.5 px-5 sm:px-6 text-end font-mono tabular-nums font-bold text-[#0F172A] dark:text-white whitespace-nowrap" dir="ltr">
                          {formatEgp(item.totalPriceEgp)}{' '}
                          <span className="text-[#64748B] dark:text-slate-400 font-normal text-xs">EGP</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Total Footer Bar */}
          <div className="px-5 sm:px-7 py-4 bg-[#F1F5F9] dark:bg-[#0D1117]/90 border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#64748B] dark:text-slate-400 font-semibold">
                {lang === 'ar' ? 'الإجمالي التقديري' : 'Total CAPEX'}
              </span>
              <span className="font-mono text-xl font-bold text-[#D97706] dark:text-[#FF9E2C] tabular-nums" dir="ltr">
                {formatEgp(result.totalCostEgp)} EGP
              </span>
              <span className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums" dir="ltr">
                · {result.costPerWattEgp.toFixed(1)} EGP/Wp
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="shimmer-btn min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-[0_8px_22px_-6px_rgba(217,119,6,0.45)]"
            >
              <span>
                {lang === 'ar'
                  ? 'معاينة وتصدير الشهادة PDF'
                  : 'Open PDF Proposal Studio'}
              </span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
