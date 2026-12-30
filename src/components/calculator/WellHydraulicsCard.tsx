import { Droplets } from 'lucide-react';
import type { SizingInputs, SizingResult } from '../../types/solar';
import { PIPE_PRESETS_MM } from './constants';
import { TactileScrubber } from './TactileScrubber';
import { HazenWilliamsPanel } from './HazenWilliamsPanel';

interface WellHydraulicsCardProps {
  inputs: SizingInputs;
  result: SizingResult;
  frictionPctOfTdh: number;
  frictionWarning: boolean;
  frictionTooltip: string;
  onUpdate: <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => void;
}

export function WellHydraulicsCard({
  inputs,
  result,
  frictionPctOfTdh,
  frictionWarning,
  frictionTooltip,
  onUpdate,
}: WellHydraulicsCardProps) {
  return (
    <section className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#E0F2FE] dark:bg-[#0B2230] border border-[#BAE6FD] dark:border-[#0EA5E9]/25 flex items-center justify-center shrink-0">
            <Droplets className="w-4.5 h-4.5 text-[#0284C7] dark:text-[#0EA5E9]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[15.5px] font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
              02. Well Hydraulics
            </h2>
            <div className="sm:hidden font-mono text-[10.5px] text-[#0284C7] dark:text-[#38BDF8] mt-0.5">
              Hazen-Williams C={result.pipeCFactor}
            </div>
          </div>
        </div>
        <span className="hidden sm:inline font-mono text-[11.5px] font-medium text-[#0284C7] dark:text-[#38BDF8] whitespace-nowrap">
          Hazen-Williams C={result.pipeCFactor}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TactileScrubber id="input-flow" sliderId="slider-flow" label="Daily Water Volume" value={inputs.dailyFlowM3} min={20} max={500} step={5} unit="m³/day" tone="cyan" withSlider onChange={(v) => onUpdate('dailyFlowM3', v)} />
        <TactileScrubber id="input-static-head" sliderId="slider-static-head" label="Static Water Level" value={inputs.staticHeadM} min={10} max={150} step={1} unit="m" valueDisplay={`${inputs.staticHeadM.toFixed(1)} m`} tone="cyan" withSlider onChange={(v) => onUpdate('staticHeadM', v)} />
        <TactileScrubber id="input-drawdown" sliderId="slider-drawdown" label="Dynamic Drawdown" value={inputs.drawdownM} min={0} max={30} step={1} unit="m" valueDisplay={`${inputs.drawdownM.toFixed(1)} m`} tone="cyan" withSlider onChange={(v) => onUpdate('drawdownM', v)} />
        {inputs.useHazenWilliams ? (
          <TactileScrubber
            id="input-pipe-length"
            label="Pipe Length (H-W)"
            value={inputs.pipeLengthM ?? 120}
            min={10}
            max={1500}
            step={10}
            unit="m"
            valueDisplay={`${result.frictionLossM.toFixed(1)} m (${frictionPctOfTdh.toFixed(0)}%)`}
            valueBadge={frictionWarning ? '>15% TDH' : undefined}
            valueBadgeTone={frictionWarning ? 'amber' : undefined}
            valueTooltip={frictionTooltip}
            tone="cyan"
            withSlider
            onChange={(v) => onUpdate('pipeLengthM', v)}
          />
        ) : (
          <TactileScrubber
            id="input-friction"
            sliderId="slider-friction"
            label="Pipe Friction Head"
            value={inputs.frictionLossPct}
            min={2}
            max={30}
            step={1}
            unit="%"
            valueDisplay={`${result.frictionLossM.toFixed(1)} m (${frictionPctOfTdh.toFixed(1)}%)`}
            valueBadge={frictionWarning ? '>15% TDH' : undefined}
            valueBadgeTone={frictionWarning ? 'amber' : undefined}
            valueTooltip={frictionTooltip}
            tone="cyan"
            withSlider
            onChange={(v) => onUpdate('frictionLossPct', v)}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-slate-200 whitespace-nowrap">
            Pipe Diameter (mm)
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1]/90 dark:border-[#1E293B]">
            {PIPE_PRESETS_MM.map((mm) => {
              const active = (inputs.pipeDiameterMm ?? 75) === mm;
              return (
                <button
                  key={mm}
                  type="button"
                  onClick={() => onUpdate('pipeDiameterMm', mm)}
                  className={`px-3 py-1 rounded-full font-mono text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0B2E42] dark:text-[#38BDF8]' : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {mm}mm
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
            Exact Hazen-Williams
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(inputs.useHazenWilliams)}
            aria-label="Enable Hazen-Williams Equation"
            onClick={() => onUpdate('useHazenWilliams', !inputs.useHazenWilliams)}
            className={`relative inline-flex h-5.5 w-10 shrink-0 rounded-full border transition-all cursor-pointer ${
              inputs.useHazenWilliams
                ? 'bg-[#0284C7] border-[#0284C7] dark:bg-[#0EA5E9] dark:border-[#0EA5E9] shadow-[0_0_12px_rgba(14,165,233,0.45)]'
                : 'bg-[#CBD5E1] dark:bg-[#1E293B] border-transparent'
            }`}
          >
            <span className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-[2px] ${inputs.useHazenWilliams ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>

      {inputs.useHazenWilliams && (
        <HazenWilliamsPanel inputs={inputs} result={result} onUpdate={onUpdate} />
      )}

      <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
        <div className={`grid grid-cols-2 gap-3 ${inputs.useHazenWilliams ? 'sm:grid-cols-3' : 'xl:grid-cols-4'}`}>
          <TactileScrubber id="input-efficiency" label="Pump Efficiency" value={inputs.pumpEfficiencyPct} min={40} max={85} step={1} unit="%" tone="cyan" onChange={(v) => onUpdate('pumpEfficiencyPct', v)} />
          {!inputs.useHazenWilliams && (
            <TactileScrubber id="input-discharge-head" label="Discharge Head" value={inputs.dischargeHeadM ?? 0} min={0} max={60} step={1} unit="m" tone="cyan" onChange={(v) => onUpdate('dischargeHeadM', v)} />
          )}
          <TactileScrubber id="input-cable" label="DC Homerun" value={inputs.cableRunM} min={10} max={150} step={5} unit="m" tone="orange" onChange={(v) => onUpdate('cableRunM', v)} />
          <TactileScrubber id="input-diesel" label="Diesel Price" value={inputs.dieselPriceEgp} min={8} max={35} step={0.5} unit="EGP/L" tone="orange" onChange={(v) => onUpdate('dieselPriceEgp', v)} />
        </div>

        <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
          <span className="text-[#64748B] dark:text-slate-400">TDH Formula:</span>
          <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">{result.tdhFormula}</span>
        </div>
      </div>
    </section>
  );
}
