import { Grid2x2 } from 'lucide-react';
import { SIZING_FIELD_LIMITS } from '../../lib/validation/sizingSchema';
import type { SizingInputs, SizingResult } from '../../types/solar';
import { CABLE_DISPLAY_MM2, PANEL_WATTAGES } from './constants';
import { TactileScrubber } from './TactileScrubber';

interface ElectricalPrefsCardProps {
  inputs: SizingInputs;
  result: SizingResult;
  onUpdate: <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => void;
}

export function ElectricalPrefsCard({
  inputs,
  result,
  onUpdate,
}: ElectricalPrefsCardProps) {
  const cableGaugePills = CABLE_DISPLAY_MM2.includes(result.cableAreaMm2)
    ? CABLE_DISPLAY_MM2
    : [...CABLE_DISPLAY_MM2, result.cableAreaMm2];

  return (
    <section className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] dark:bg-[#0C2520] border border-[#A7F3D0] dark:border-[#10B981]/25 flex items-center justify-center shrink-0">
            <Grid2x2 className="w-4.5 h-4.5 text-[#059669] dark:text-[#34D399]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[15.5px] font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
              03. Electrical &amp; PV Preferences
            </h2>
            <div className="sm:hidden font-mono text-[10.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
              MPPT 380V 3-Ph
            </div>
          </div>
        </div>
        <span className="hidden sm:inline font-mono text-[11.5px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
          MPPT 380V 3-Ph
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
        <div>
          <span className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-slate-200 mb-2">
            Module Power Class
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1]/90 dark:border-[#1E293B]">
            {PANEL_WATTAGES.map((watt) => {
              const active = inputs.panelWatt === watt;
              return (
                <button
                  key={watt}
                  type="button"
                  onClick={() => onUpdate('panelWatt', watt)}
                  className={`px-4 py-1.5 rounded-full font-mono text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'bg-[#C2410C] text-white dark:bg-[#FFA233] dark:text-[#0B1120] shadow-xs' : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {watt}W
                </button>
              );
            })}
          </div>
        </div>

        <div className="sm:justify-self-end">
          <div className="flex items-center justify-between sm:justify-start gap-2 mb-2">
            <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-slate-200">
              DC Cable Gauge
            </span>
            <span className="font-mono text-[10px] text-[#64748B] dark:text-slate-500">
              auto-sized
            </span>
          </div>
          <div
            role="status"
            aria-label={`Auto-sized DC cable gauge ${result.cableAreaMm2} square millimeters`}
            className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1]/90 dark:border-[#1E293B]"
          >
            {cableGaugePills.map((mm2) => {
              const active = result.cableAreaMm2 === mm2;
              return (
                <span
                  key={mm2}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-[12px] font-semibold tabular-nums whitespace-nowrap ${
                    active ? 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0B2E42] dark:text-[#38BDF8]' : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {mm2}mm²
                </span>
              );
            })}
          </div>
          <div className="mt-1.5 font-mono text-[10.5px] text-[#64748B] dark:text-slate-500 tabular-nums space-y-0.5">
            <div>
              DC: {result.cableAreaMm2 > 0 ? `${result.cableAreaMm2}mm²` : '—'} · {result.dcHomerunMeters}m · ΔV {result.voltageDropPct.toFixed(2)}%
            </div>
            <div>
              AC 3-Ph: {result.acCableAreaMm2 > 0 ? `${result.acCableAreaMm2}mm²` : '—'} · {result.acCableMeters}m ({result.submersibleCableMeters}m drop + {Math.round(result.surfaceCableRunM)}m surf.) · I≈{result.acMotorCurrentEstA.toFixed(1)}A est.
            </div>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
              Include Auxiliary Farm Loads
            </span>
            <p className="text-[11.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
              Optional dosing pump, control shed, or LED security lighting.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={inputs.includeAuxLoads}
            aria-label="Include Auxiliary Farm Loads"
            onClick={() => onUpdate('includeAuxLoads', !inputs.includeAuxLoads)}
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-all cursor-pointer ${
              inputs.includeAuxLoads
                ? 'bg-[#C2410C] border-[#C2410C] dark:bg-[#FFA233] dark:border-[#FFA233] shadow-[0_0_12px_rgba(255,122,0,0.45)]'
                : 'bg-[#CBD5E1] dark:bg-[#1E293B] border-transparent'
            }`}
          >
            <span className={`pointer-events-none inline-block h-4.5 w-4.5 rounded-full bg-white shadow transform transition-transform mt-[2px] ${inputs.includeAuxLoads ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {inputs.includeAuxLoads && (
          <div className="mt-4">
            <TactileScrubber
              id="input-aux"
              sliderId="slider-aux"
              label="Auxiliary Load Energy"
              value={inputs.auxLoadKwh}
              min={SIZING_FIELD_LIMITS.auxLoadKwh.min}
              max={SIZING_FIELD_LIMITS.auxLoadKwh.max}
              step={SIZING_FIELD_LIMITS.auxLoadKwh.step}
              unit="kWh/d"
              tone="orange"
              withSlider
              onChange={(v) => onUpdate('auxLoadKwh', v)}
            />
          </div>
        )}
      </div>
    </section>
  );
}
