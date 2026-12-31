import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { SIZING_FIELD_LIMITS } from '../../lib/validation/sizingSchema';
import type { PipeMaterial, SizingInputs, SizingResult } from '../../types/solar';
import { TactileScrubber } from './TactileScrubber';

interface HazenWilliamsPanelProps {
  inputs: SizingInputs;
  result: SizingResult;
  onUpdate: <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => void;
}

export function HazenWilliamsPanel({ inputs, result, onUpdate }: HazenWilliamsPanelProps) {
  return (
    <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="text-[#475569] dark:text-slate-400">h_f =</span>
          <span className="font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">{result.frictionLossM.toFixed(2)} m</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tabular-nums ${
            result.pipeInfeasible ? 'bg-rose-500/12 border-rose-500/30 text-rose-600 dark:text-rose-400'
            : result.pipeVelocityWarning ? 'bg-[#F97316]/12 border-[#F97316]/30 text-[#C2410C] dark:text-[#FFA233]'
            : 'bg-[#10B981]/12 border-[#10B981]/30 text-[#047857] dark:text-[#34D399]'
          }`}>
            v = {result.pipeVelocityMs.toFixed(2)} m/s
          </span>
        </div>
        <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] font-mono text-[11px]">
          {(['pvc', 'steel'] as PipeMaterial[]).map((mat) => {
            const active = (inputs.pipeMaterial ?? 'pvc') === mat;
            return (
              <button
                key={mat}
                type="button"
                onClick={() => onUpdate('pipeMaterial', mat)}
                className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-[#0284C7] dark:bg-[#0EA5E9] text-white' : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {mat === 'pvc' ? 'PVC (C=150)' : 'Steel (C=120)'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <TactileScrubber id="input-pipe-diam" label="Inner Diameter" value={inputs.pipeDiameterMm ?? 75} min={SIZING_FIELD_LIMITS.pipeDiameterMm.min} max={SIZING_FIELD_LIMITS.pipeDiameterMm.max} step={SIZING_FIELD_LIMITS.pipeDiameterMm.step} unit="mm" tone="cyan" onChange={(v) => onUpdate('pipeDiameterMm', v)} />
        <TactileScrubber id="input-discharge-head" label="Discharge Head" value={inputs.dischargeHeadM ?? 0} min={SIZING_FIELD_LIMITS.dischargeHeadM.min} max={SIZING_FIELD_LIMITS.dischargeHeadM.max} step={SIZING_FIELD_LIMITS.dischargeHeadM.step} unit="m" tone="cyan" onChange={(v) => onUpdate('dischargeHeadM', v)} />
      </div>

      {(result.pipeInfeasible || result.pipeVelocityWarning) && (
        <div role="alert" className={`rounded-lg border px-3 py-2 flex items-start gap-2 text-[11px] leading-snug ${
          result.pipeInfeasible ? 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-200' : 'bg-[#FFF7ED] dark:bg-[#231914] border-[#FDBA74]/60 dark:border-[#F97316]/30 text-[#9A3412] dark:text-amber-200'
        }`}>
          {result.pipeInfeasible ? <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#C2410C] dark:text-[#FFA233]" />}
          <span>
            {result.pipeInfeasible
              ? `Infeasible Pipe Size: ${result.pipeDiameterMm} mm yields ${result.pipeVelocityMs.toFixed(2)} m/s (> 2.5 m/s) and ${result.hazenWilliamsLossM.toFixed(2)} m loss. Upsize diameter.`
              : `High Velocity Warning: ${result.pipeVelocityMs.toFixed(2)} m/s exceeds 2.0 m/s. Consider a larger pipe diameter.`}
          </span>
        </div>
      )}
    </div>
  );
}
