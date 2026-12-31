import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ChevronDown, Sun } from 'lucide-react';
import { REGION_PRESETS } from '../../lib/calculations';
import { SIZING_FIELD_LIMITS } from '../../lib/validation/sizingSchema';
import type { RegionId, SizingInputs, SizingResult } from '../../types/solar';
import { AnimatedNumber } from '../AnimatedNumber';
import { MpptRangeBar } from './MpptRangeBar';
import { TactileScrubber } from './TactileScrubber';

interface SiteIrradianceCardProps {
  inputs: SizingInputs;
  result: SizingResult;
  onUpdate: <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => void;
  onRegionChange: (regionId: RegionId) => void;
}

export function SiteIrradianceCard({
  inputs,
  result,
  onUpdate,
  onRegionChange,
}: SiteIrradianceCardProps) {
  return (
    <section className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#FFF1E6] dark:bg-[#2B1F12] border border-[#FED7AA]/70 dark:border-[#F97316]/25 flex items-center justify-center shrink-0">
            <Sun className="w-4.5 h-4.5 text-[#C2410C] dark:text-[#FFA233]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[15.5px] font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
              01. Site &amp; Irradiance
            </h2>
            <div className="sm:hidden font-mono text-[10.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
              Preliminary Site Inputs
            </div>
          </div>
        </div>
        <span className="hidden sm:inline font-mono text-[11.5px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
          Preliminary Site Inputs
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 xl:gap-4 items-end">
        <div className="xl:col-span-3 space-y-1.5 min-w-0">
          <label htmlFor="region-select" className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-slate-200 whitespace-nowrap">
            Location Preset
          </label>
          <div className="relative">
            <select
              id="region-select"
              value={inputs.regionId}
              onChange={(e) => onRegionChange(e.target.value as RegionId)}
              className="w-full h-[44px] appearance-none ps-3 pe-8 rounded-[11px] text-[12.5px] font-semibold bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1]/90 dark:border-[#1E293B] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 cursor-pointer truncate"
            >
              {REGION_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.nameEn} ({preset.psh} PSH)
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-slate-400 pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="xl:col-span-4 min-w-0">
          <TactileScrubber
            id="input-psh"
            sliderId="slider-psh"
            label="Peak Sun Hours"
            value={inputs.psh}
            min={SIZING_FIELD_LIMITS.psh.min}
            max={SIZING_FIELD_LIMITS.psh.max}
            step={SIZING_FIELD_LIMITS.psh.step}
            unit="PSH"
            tone="orange"
            withSlider
            onChange={(v) => onUpdate('psh', v)}
          />
        </div>

        <div className="xl:col-span-5 min-w-0">
          <TactileScrubber
            id="input-derating"
            sliderId="slider-derating"
            label="Array performance ratio"
            value={inputs.deratingFactor}
            min={SIZING_FIELD_LIMITS.deratingFactor.min}
            max={SIZING_FIELD_LIMITS.deratingFactor.max}
            step={SIZING_FIELD_LIMITS.deratingFactor.step}
            unit="PR"
            tone="orange"
            actionLabel={`IEC (${result.recommendedPerformanceRatio.toFixed(2)})`}
            onAction={() => onUpdate('deratingFactor', result.recommendedPerformanceRatio)}
            withSlider
            onChange={(v) => onUpdate('deratingFactor', v)}
          />
          {result.highPrNotice && (
            <div
              role="note"
              data-testid="pr-high-notice"
              className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300/70 dark:border-amber-500/40 px-2.5 py-1.5 text-[10.5px] leading-snug text-amber-900 dark:text-amber-200"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C2410C] dark:text-[#FFA233]" />
              <span>
                Saved/custom PR ({inputs.deratingFactor.toFixed(2)}) is above 0.80 — confirm array losses are not understated (default: 0.75).
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
        <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
          <TactileScrubber
            id="input-ambient-temp"
            label="Ambient Temp"
            value={inputs.ambientTempC ?? 42}
            min={SIZING_FIELD_LIMITS.ambientTempC.min}
            max={SIZING_FIELD_LIMITS.ambientTempC.max}
            step={SIZING_FIELD_LIMITS.ambientTempC.step}
            unit="°C"
            tone="orange"
            onChange={(v) => onUpdate('ambientTempC', v)}
          />
          <TactileScrubber
            id="input-morning-temp"
            label="Min Morning"
            value={inputs.minMorningTempC ?? 12}
            min={SIZING_FIELD_LIMITS.minMorningTempC.min}
            max={SIZING_FIELD_LIMITS.minMorningTempC.max}
            step={SIZING_FIELD_LIMITS.minMorningTempC.step}
            unit="°C"
            tone="cyan"
            onChange={(v) => onUpdate('minMorningTempC', v)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] font-mono text-[11px] tabular-nums">
          <span className="text-[#64748B] dark:text-slate-400">
            T_cell: <strong className="text-[#0F172A] dark:text-white"><AnimatedNumber value={result.cellTempC} decimals={1} suffix="°C" /></strong>
          </span>
          <span className="text-[#64748B] dark:text-slate-400">
            Vmp_hot:{' '}
            <strong className={result.mpptStatus === 'low' ? 'text-[#C2410C] dark:text-[#FFA233]' : 'text-[#0F172A] dark:text-white'}>
              <AnimatedNumber value={result.stringVmpHot} decimals={0} suffix="V" />
            </strong>{' '}
            <span className="text-[10px]">(STC {result.stringVmp.toFixed(0)}V)</span>
          </span>
          <span className="text-[#64748B] dark:text-slate-400">
            R_Cu: <strong className="text-[#C2410C] dark:text-[#FFA233]">{result.copperResistivityAtTemp.toFixed(4)}</strong> Ω·mm²/m
          </span>
        </div>

        <AnimatePresence initial={false}>
          {result.mpptStatus === 'low' && (
            <motion.div
              key="mppt-warning-card"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              role="alert"
              className="rounded-lg bg-[#FFF7ED] dark:bg-[#231914] border border-[#F59E0B]/55 px-3.5 py-2.5 space-y-2 text-[11px] text-[#9A3412] dark:text-amber-200 animate-amber-alert-pulse"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C2410C] dark:text-[#FFA233]" />
                <span>
                  MPPT Window Warning at {result.ambientTempC}°C ambient ({result.cellTempC.toFixed(1)}°C cell): derated Vmp_hot ({result.stringVmpHot.toFixed(1)}V) falls below VFD MPPT min ({result.vfdSpec.mpptMinV}V).
                </span>
              </div>
              <MpptRangeBar
                vmpHot={result.stringVmpHot}
                mpptMin={result.vfdSpec.mpptMinV}
                mpptMax={result.vfdSpec.mpptMaxV}
                maxVoc={result.vfdSpec.maxVocV}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
