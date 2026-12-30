import { formatEgp } from '../../lib/calculations';

interface RadarDotProps {
  cx?: number;
  cy?: number;
  color: string;
  ringBg: string;
}

export function BreakEvenRadarDot({ cx, cy, color, ringBg }: RadarDotProps) {
  if (typeof cx !== 'number' || typeof cy !== 'number') return null;
  return (
    <g className="pointer-events-none">
      <circle cx={cx} cy={cy} r={5} fill="none" stroke={color} className="animate-radar-ping" />
      <circle cx={cx} cy={cy} r={5} fill="none" stroke={color} className="animate-radar-ping-delayed" />
      <circle cx={cx} cy={cy} r={8.5} fill={color} fillOpacity={0.22} />
      <circle cx={cx} cy={cy} r={5} fill={color} stroke={ringBg} strokeWidth={2} />
    </g>
  );
}

interface GlassTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number }>;
  label?: number | string;
  isDark: boolean;
  solarColor: string;
  dieselColor: string;
}

export function RoiGlassTooltip({
  active,
  payload,
  label,
  isDark,
  solarColor,
  dieselColor,
}: GlassTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const solarVal = Number(payload.find((p) => p.dataKey === 'solarCumulative')?.value ?? 0);
  const dieselVal = Number(payload.find((p) => p.dataKey === 'dieselCumulative')?.value ?? 0);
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
        <span className={`font-bold ${isPositive ? 'text-[#047857] dark:text-[#34D399]' : 'text-[#C2410C] dark:text-[#FFA233]'}`}>
          {isPositive ? '+' : ''}
          {formatEgp(deltaSavings)} EGP
        </span>
      </div>
    </div>
  );
}
