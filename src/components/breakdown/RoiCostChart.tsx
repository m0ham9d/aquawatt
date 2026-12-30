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
import { formatEgp } from '../../lib/calculations';
import type { SizingResult } from '../../types/solar';
import { BreakEvenRadarDot, RoiGlassTooltip } from './RoiChartTooltip';

interface RoiCostChartProps {
  isDark: boolean;
  result: SizingResult;
  breakEvenMonth: number | null;
  breakEvenCost: number | null;
}

export function RoiCostChart({
  isDark,
  result,
  breakEvenMonth,
  breakEvenCost,
}: RoiCostChartProps) {
  const solarStroke = isDark ? '#10B981' : '#0369A1';
  const dieselStroke = isDark ? '#FFA233' : '#C2410C';
  const breakEvenLineColor = isDark ? '#0EA5E9' : '#047857';
  const breakEvenDotColor = isDark ? '#10B981' : '#047857';
  const gridStroke = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  return (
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
              content={<RoiGlassTooltip isDark={isDark} solarColor={solarStroke} dieselColor={dieselStroke} />}
            />
            <Area type="monotone" dataKey="dieselCumulative" stroke={dieselStroke} strokeWidth={2.2} fill="url(#bomDieselFill)" activeDot={{ r: 4.5, fill: dieselStroke, stroke: isDark ? '#0F172A' : '#FFFFFF', strokeWidth: 2 }} isAnimationActive={false} />
            <Area type="monotone" dataKey="solarCumulative" stroke={solarStroke} strokeWidth={2.4} fill="url(#bomSolarFill)" activeDot={{ r: 4.5, fill: solarStroke, stroke: isDark ? '#0F172A' : '#FFFFFF', strokeWidth: 2 }} isAnimationActive={false} />
            {breakEvenMonth !== null && breakEvenCost !== null && (
              <>
                <ReferenceLine segment={[{ x: breakEvenMonth, y: 0 }, { x: breakEvenMonth, y: breakEvenCost }]} stroke={breakEvenLineColor} strokeDasharray="4 4" strokeWidth={1.6} />
                <ReferenceDot x={breakEvenMonth} y={breakEvenCost} r={5} shape={<BreakEvenRadarDot color={breakEvenDotColor} ringBg={isDark ? '#0F172A' : '#FFFFFF'} />} />
              </>
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-3.5 sm:gap-5 text-[#334155] dark:text-slate-300 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-[3px] rounded-full shrink-0" style={{ backgroundColor: solarStroke }} />
            <span className="hidden sm:inline">Solar PV CAPEX + OPEX</span>
            <span className="sm:hidden">Solar PV</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-[3px] rounded-full shrink-0" style={{ backgroundColor: dieselStroke }} />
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
  );
}
