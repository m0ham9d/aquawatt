import { motion } from 'framer-motion';

interface MpptRangeBarProps {
  vmpHot: number;
  mpptMin: number;
  mpptMax: number;
  maxVoc: number;
}

/**
 * Horizontal MPPT Voltage Gate range-bar plotting exact hot-cell Vmp
 * relative to the VFD MPPT operating window (e.g., Min 450V - Max 780V).
 */
export function MpptRangeBar({ vmpHot, mpptMin, mpptMax, maxVoc }: MpptRangeBarProps) {
  const scaleMin = Math.max(200, Math.floor((Math.min(vmpHot, mpptMin) - 80) / 50) * 50);
  const scaleMax = Math.max(maxVoc + 40, mpptMax + 100);
  const span = Math.max(100, scaleMax - scaleMin);
  const toPct = (v: number) => Math.min(100, Math.max(0, ((v - scaleMin) / span) * 100));

  const gateLeft = toPct(mpptMin);
  const gateWidth = Math.max(4, toPct(mpptMax) - gateLeft);
  const markerLeft = toPct(vmpHot);
  const isLow = vmpHot < mpptMin;
  const isHigh = vmpHot > mpptMax;

  return (
    <div className="space-y-1.5 pt-1" aria-label={`MPPT Voltage Gate range bar: ${vmpHot.toFixed(0)}V vs ${mpptMin}V to ${mpptMax}V`}>
      <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-wider text-[#9A3412] dark:text-amber-300/90 tabular-nums">
        <span>MPPT Voltage Gate</span>
        <span>
          Min {mpptMin}V – Max {mpptMax}V
        </span>
      </div>
      <div className="relative h-3.5 rounded-full bg-[#FED7AA]/45 dark:bg-slate-950/90 border border-[#F59E0B]/30 overflow-visible">
        <div
          className="absolute inset-y-[1px] rounded-full bg-[#10B981]/25 border border-[#10B981]/50"
          style={{ left: `${gateLeft}%`, width: `${gateWidth}%` }}
        />
        <div className="absolute top-0 bottom-0 w-px bg-[#10B981]/80" style={{ left: `${gateLeft}%` }} />
        <div className="absolute top-0 bottom-0 w-px bg-[#10B981]/80" style={{ left: `${gateLeft + gateWidth}%` }} />
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.85)] z-10"
          style={{ backgroundColor: isLow || isHigh ? '#FF7A00' : '#10B981' }}
          initial={false}
          animate={{ left: `${markerLeft}%` }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          title={`Vmp_hot: ${vmpHot.toFixed(1)}V`}
        />
      </div>
      <div className="relative h-3.5 font-mono text-[9.5px] tabular-nums">
        <span className="absolute start-0 text-[#64748B] dark:text-slate-500">{scaleMin}V</span>
        <span
          className={`absolute -translate-x-1/2 font-bold whitespace-nowrap ${
            isLow || isHigh ? 'text-[#C2410C] dark:text-[#FFA233]' : 'text-[#059669] dark:text-[#34D399]'
          }`}
          style={{ left: `${Math.min(88, Math.max(12, markerLeft))}%` }}
        >
          Vmp {vmpHot.toFixed(0)}V
        </span>
        <span className="absolute end-0 text-[#64748B] dark:text-slate-500">{scaleMax}V</span>
      </div>
    </div>
  );
}
