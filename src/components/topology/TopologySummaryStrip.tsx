import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { ScreenId, SizingInputs, SizingResult } from '../../types/solar';
import { AnimatedNumber } from '../AnimatedNumber';

interface TopologySummaryStripProps {
  inputs: SizingInputs;
  result: SizingResult;
  vdOk: boolean;
  onNavigate: (screen: ScreenId) => void;
}

export function TopologySummaryStrip({
  inputs,
  result,
  vdOk,
  onNavigate,
}: TopologySummaryStripProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="surface-card rounded-2xl p-5 dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
          String Voltage (Vmp / Voc)
        </div>
        <div className="mt-2 font-mono text-xl font-bold text-[#0F172A] dark:text-white tabular-nums">
          <AnimatedNumber value={result.stringVmpHot} decimals={0} suffix="V" /> /{' '}
          <AnimatedNumber value={result.stringVocCold} decimals={0} suffix="V" />
        </div>
        <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
          Hot {result.cellTempC.toFixed(0)}°C · Cold {inputs.minMorningTempC ?? 12}°C
        </div>
      </div>

      <div className="surface-card rounded-2xl p-5 dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
          DC / AC Cable Loss
        </div>
        <div className={`mt-2 font-mono text-xl font-bold tabular-nums ${vdOk && !result.acVoltageDropWarning ? 'text-[#10B981]' : 'text-[#F97316]'}`}>
          <AnimatedNumber value={result.voltageDropPct} decimals={2} suffix="%" /> /{' '}
          <AnimatedNumber value={result.acVoltageDropPct} decimals={2} suffix="%" />
        </div>
        <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
          DC {result.cableAreaMm2 > 0 ? `${result.cableAreaMm2}mm²` : '—'} ({result.dcHomerunMeters}m) · AC {result.acCableAreaMm2 > 0 ? `${result.acCableAreaMm2}mm²` : '—'} ({result.acCableMeters}m)
        </div>
      </div>

      <div className="surface-card rounded-2xl p-5 dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
          Hydraulic Efficiency
        </div>
        <div className="mt-2 font-mono text-xl font-bold text-[#06B6D4] tabular-nums">
          <AnimatedNumber value={inputs.pumpEfficiencyPct} decimals={0} suffix="%" />
        </div>
        <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
          <AnimatedNumber value={result.hydraulicEnergyKwh} decimals={1} suffix=" kWh/d" /> hydraulic demand
        </div>
      </div>

      <div className="surface-card rounded-2xl p-5 flex flex-col justify-between dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
            Protection Suite
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm font-bold text-[#10B981]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>1000V DC SPD + MCB</span>
          </div>
          <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Verify ratings with datasheet
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('breakdown')}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#FF7A00] hover:text-[#EA580C] cursor-pointer"
        >
          <span>Inspect BOM &amp; ROI</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
