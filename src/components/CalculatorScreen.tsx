import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Save,
  RotateCcw,
  Sun,
  Droplets,
  Grid2x2,
  ChevronDown,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import {
  DEFAULT_INPUTS,
  PanelWattage,
  PipeMaterial,
  PUMP_CURVE_DISCLAIMER_EN,
  REGION_PRESETS,
  RegionId,
  SizingInputs,
  SizingResult,
} from '../utils/solarMath';
import { ScreenId } from '../utils/storage';
import { sanitizeInputText } from '../utils/security';
import { AnimatedNumber } from './AnimatedNumber';

interface CalculatorScreenProps {
  inputs: SizingInputs;
  result: SizingResult;
  onChangeInputs: (next: SizingInputs) => void;
  onSaveProject: (name: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

const PANEL_WATTAGES: PanelWattage[] = [550, 600, 650];
const PIPE_PRESETS_MM = [50, 63, 75, 90];
const CABLE_DISPLAY_MM2 = [4, 6, 10];

interface TactileScrubberProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  valueDisplay?: string;
  tone?: 'orange' | 'cyan' | 'neutral';
  onChange: (value: number) => void;
  actionLabel?: string;
  onAction?: () => void;
  withSlider?: boolean;
  sliderId?: string;
  valueBadge?: string;
  valueBadgeTone?: 'amber' | 'cyan';
  valueTooltip?: string;
}

function TactileScrubber({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  valueDisplay,
  tone = 'orange',
  onChange,
  actionLabel,
  onAction,
  withSlider = false,
  sliderId,
  valueBadge,
  valueBadgeTone,
  valueTooltip,
}: TactileScrubberProps) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const decimals = step < 1 ? (step < 0.1 ? 2 : 1) : 0;

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const clampStep = (next: number) => {
    const rounded = Number(next.toFixed(decimals));
    return Math.min(max, Math.max(min, rounded));
  };

  const trackFill =
    valueBadgeTone === 'amber' ? '#F59E0B' : tone === 'cyan' ? '#0284C7' : '#EA580C';
  const focusCls =
    tone === 'cyan'
      ? 'focus-within:border-[#0EA5E9] focus-within:ring-2 focus-within:ring-[#0EA5E9]/20'
      : 'focus-within:border-[#F97316] focus-within:ring-2 focus-within:ring-[#F97316]/20';

  const valueToneClass =
    valueBadgeTone === 'amber'
      ? 'text-[#D97706] dark:text-[#FFA233]'
      : tone === 'cyan'
      ? 'text-[#0284C7] dark:text-[#38BDF8]'
      : tone === 'neutral'
      ? 'text-[#0F172A] dark:text-slate-100'
      : 'text-[#C2410C] dark:text-[#FFA233]';

  if (withSlider) {
    return (
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <label
              htmlFor={id}
              className="text-[12.5px] font-semibold text-[#0F172A] dark:text-slate-200 whitespace-nowrap"
            >
              {label}
            </label>
            {actionLabel && onAction && (
              <button
                type="button"
                onClick={onAction}
                className="font-mono text-[10px] font-semibold text-[#C2410C] dark:text-[#FFA233] hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {actionLabel}
              </button>
            )}
          </div>

          <div
            className={`flex items-center gap-1.5 font-mono text-[12px] font-bold tabular-nums shrink-0 ${valueToneClass}`}
            title={valueTooltip}
          >
            {valueBadge && (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border whitespace-nowrap ${
                  valueBadgeTone === 'amber'
                    ? 'bg-amber-500/15 border-amber-500/45 text-[#B45309] dark:text-[#FFA233] animate-amber-alert-pulse'
                    : 'bg-sky-500/12 border-sky-500/30 text-[#0284C7] dark:text-[#38BDF8]'
                }`}
                title={valueTooltip}
              >
                {valueBadgeTone === 'amber' && <AlertTriangle className="w-2.5 h-2.5 shrink-0" />}
                <span>{valueBadge}</span>
              </span>
            )}
            {valueDisplay && !focused ? (
              <button
                type="button"
                onClick={() => {
                  setFocused(true);
                  window.setTimeout(() => document.getElementById(id)?.focus(), 0);
                }}
                className="hover:underline cursor-text whitespace-nowrap"
                title={valueTooltip ?? `Edit ${label}`}
              >
                {valueDisplay}
              </button>
            ) : (
              <div className="inline-flex items-center gap-1">
                <input
                  id={id}
                  aria-label={`${label} numeric input`}
                  type="number"
                  min={min}
                  max={max}
                  step={step}
                  value={draft}
                  onFocus={() => setFocused(true)}
                  onBlur={() => {
                    setFocused(false);
                    const parsed = parseFloat(draft);
                    if (!Number.isNaN(parsed)) {
                      const clamped = clampStep(parsed);
                      setDraft(String(clamped));
                      onChange(clamped);
                    } else {
                      setDraft(String(value));
                    }
                  }}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setDraft(raw);
                    const parsed = parseFloat(raw);
                    if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
                      onChange(clampStep(parsed));
                    }
                  }}
                  className={`bg-transparent text-end font-mono text-[12px] font-bold tabular-nums focus:outline-none focus:underline ${
                    unit.length > 3 ? 'w-12' : 'w-11'
                  } [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                />
                <span className="whitespace-nowrap">{unit}</span>
              </div>
            )}
            {/* Keep the real input mounted with its id when valueDisplay preview is shown */}
            {valueDisplay && !focused && (
              <input
                id={id}
                aria-label={`${label} numeric input`}
                type="number"
                min={min}
                max={max}
                step={step}
                value={draft}
                onFocus={() => setFocused(true)}
                onChange={(e) => {
                  const raw = e.target.value;
                  setDraft(raw);
                  const parsed = parseFloat(raw);
                  if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
                    onChange(clampStep(parsed));
                  }
                }}
                className="sr-only"
              />
            )}
          </div>
        </div>

        <div
          className={`h-[44px] px-1.5 rounded-[11px] bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1]/90 dark:border-[#1E293B] flex items-center gap-2.5 transition-all ${focusCls}`}
        >
          <button
            type="button"
            aria-label={`Decrease ${label}`}
            onClick={() => onChange(clampStep(value - step))}
            disabled={value <= min}
            className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <div className="flex-1 min-w-0 flex items-center">
            <input
              id={sliderId ?? `${id}-slider`}
              aria-label={label}
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => onChange(parseFloat(e.target.value))}
              className={`aqua-slider ${tone === 'cyan' ? 'hydro-slider' : ''}`}
              style={{
                background: `linear-gradient(to right, ${trackFill} ${pct}%, var(--slider-track) ${pct}%)`,
              }}
            />
          </div>

          <button
            type="button"
            aria-label={`Increase ${label}`}
            onClick={() => onChange(clampStep(value + step))}
            disabled={value >= max}
            className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[11.5px] font-semibold text-[#334155] dark:text-slate-300 truncate"
        >
          {label}
        </label>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="font-mono text-[10px] font-semibold text-[#C2410C] dark:text-[#FFA233] hover:underline transition-colors cursor-pointer whitespace-nowrap"
          >
            {actionLabel}
          </button>
        )}
      </div>

      <div
        className={`h-[42px] px-1 rounded-[11px] bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1]/90 dark:border-[#1E293B] flex items-center gap-1 transition-all ${focusCls}`}
      >
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onChange(clampStep(value - step))}
          disabled={value <= min}
          className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 min-w-0 flex items-center justify-center gap-1.5 px-1.5">
          <input
            id={id}
            aria-label={`${label} numeric input`}
            type="number"
            min={min}
            max={max}
            step={step}
            value={draft}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              const parsed = parseFloat(draft);
              if (!Number.isNaN(parsed)) {
                const clamped = clampStep(parsed);
                setDraft(String(clamped));
                onChange(clamped);
              } else {
                setDraft(String(value));
              }
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setDraft(raw);
              const parsed = parseFloat(raw);
              if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
                onChange(clampStep(parsed));
              }
            }}
            className="w-full min-w-0 text-center bg-transparent font-mono text-[13px] font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span
            className={`font-mono text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${
              tone === 'cyan'
                ? 'text-[#0284C7] dark:text-[#38BDF8]'
                : 'text-[#C2410C] dark:text-[#FFA233]'
            }`}
          >
            {unit}
          </span>
        </div>

        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onChange(clampStep(value + step))}
          disabled={value >= max}
          className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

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
function MpptRangeBar({ vmpHot, mpptMin, mpptMax, maxVoc }: MpptRangeBarProps) {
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
        {/* Safe operating window band */}
        <div
          className="absolute inset-y-[1px] rounded-full bg-[#10B981]/25 border border-[#10B981]/50"
          style={{ left: `${gateLeft}%`, width: `${gateWidth}%` }}
        />
        {/* Gate boundary ticks */}
        <div
          className="absolute top-0 bottom-0 w-px bg-[#10B981]/80"
          style={{ left: `${gateLeft}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-px bg-[#10B981]/80"
          style={{ left: `${gateLeft + gateWidth}%` }}
        />
        {/* Animated spring Vmp_hot marker */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.85)] z-10"
          style={{
            backgroundColor: isLow || isHigh ? '#FF7A00' : '#10B981',
          }}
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
            isLow || isHigh
              ? 'text-[#C2410C] dark:text-[#FFA233]'
              : 'text-[#059669] dark:text-[#34D399]'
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

export function CalculatorScreen({
  inputs,
  result,
  onChangeInputs,
  onSaveProject,
  onNavigate,
}: CalculatorScreenProps) {
  const [justSaved, setJustSaved] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const update = <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => {
    onChangeInputs({ ...inputs, [key]: value });
  };

  const handleRegionChange = (regionId: RegionId) => {
    const preset = REGION_PRESETS.find((r) => r.id === regionId);
    if (!preset) return;
    onChangeInputs({
      ...inputs,
      regionId,
      psh: preset.psh,
      ambientTempC: preset.ambientTempC,
      minMorningTempC: preset.minMorningTempC,
      dieselPriceEgp: preset.dieselPriceEgp,
    });
  };

  const handleQuickSave = () => {
    const clean = sanitizeInputText(inputs.projectName, 80) || 'AquaWatt Project';
    onSaveProject(clean);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const isOptimal = result.validation.level === 'optimal';
  const vdOk = !result.voltageDropWarning;
  const vocSafe = result.stringVocCold <= result.vfdSpec.maxVocV;

  // Hazen-Williams / Friction Head ratio relative to TDH (pure display indicator)
  const frictionPctOfTdh = result.tdhM > 0 ? (result.frictionLossM / result.tdhM) * 100 : 0;
  const frictionWarning = frictionPctOfTdh > 15;
  const currentPipeMm = inputs.pipeDiameterMm ?? result.pipeDiameterMm ?? 75;
  const suggestedPipeMm =
    PIPE_PRESETS_MM.find((mm) => mm > currentPipeMm) ?? Math.min(250, currentPipeMm + 25);
  const frictionTooltip = frictionWarning
    ? `High friction loss (${frictionPctOfTdh.toFixed(1)}% of TDH > 15%). Upsize pipe to ${suggestedPipeMm}mm or larger to reduce pump head and energy loss.`
    : `Friction loss is ${frictionPctOfTdh.toFixed(1)}% of TDH (within 15% target).`;

  const cableGaugePills = CABLE_DISPLAY_MM2.includes(result.cableAreaMm2)
    ? CABLE_DISPLAY_MM2
    : [...CABLE_DISPLAY_MM2, result.cableAreaMm2];

  const LiveOutputBody = (
    <div className="space-y-4">
      {/* Telemetry Deck Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#64748B] dark:text-slate-400">
            Dynamic Telemetry Deck
          </div>
          <h2 className="text-[19px] font-bold tracking-tight text-[#0F172A] dark:text-white mt-0.5 leading-tight">
            Live Sizing Output
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10.5px] font-semibold border whitespace-nowrap shrink-0 ${
            isOptimal && vdOk && !frictionWarning
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857] dark:bg-[#052E23]/80 dark:border-[#10B981]/30 dark:text-[#34D399]'
              : result.validation.level === 'critical'
              ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/60 dark:border-rose-500/35 dark:text-rose-300'
              : 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-500/50 dark:text-amber-300 animate-amber-alert-pulse'
          }`}
        >
          <span className="relative flex w-1.5 h-1.5 shrink-0">
            {(!isOptimal || !vdOk || frictionWarning) && result.validation.level !== 'critical' && (
              <span className="animate-amber-dot-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75" />
            )}
            <span
              className={`relative inline-flex w-1.5 h-1.5 rounded-full shrink-0 ${
                isOptimal && vdOk && !frictionWarning
                  ? 'bg-[#10B981]'
                  : result.validation.level === 'critical'
                  ? 'bg-rose-500'
                  : 'bg-[#F59E0B]'
              }`}
            />
          </span>
          <span>{isOptimal && vdOk && !frictionWarning ? 'IEC 61724 Verified' : 'Review Required'}</span>
        </span>
      </div>

      {/* Hero Required PV Array Box */}
      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#475569] dark:text-slate-400">
            Required PV Array
          </div>
          <div className="mt-1 font-mono text-[12px] font-medium text-[#334155] dark:text-slate-300 tabular-nums">
            {result.stringsCount} String{result.stringsCount === 1 ? '' : 's'} × {result.panelCount} Modules ({result.panelSpec.watt}W)
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-[#64748B] dark:text-slate-500 tabular-nums">
            {result.totalDailyEnergyKwh.toFixed(1)} kWh/d · {result.arrayAreaM2.toFixed(1)} m²
          </div>
        </div>
        <div className="text-end shrink-0">
          <div className="font-mono text-[28px] xl:text-[32px] font-bold tracking-tight text-[#C2410C] dark:text-[#FFA233] leading-none tabular-nums whitespace-nowrap">
            <AnimatedNumber value={result.arrayKw} decimals={2} />{' '}
            <span className="text-[20px] xl:text-[22px]">kWp</span>
          </div>
        </div>
      </div>

      {/* 2-Up Pump Motor & Total Dynamic Head */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] p-3.5 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#475569] dark:text-slate-400">
              Pump Motor
            </div>
            <div className="mt-1.5 font-mono text-[24px] font-bold text-[#0F172A] dark:text-white leading-none tabular-nums whitespace-nowrap">
              <AnimatedNumber value={result.pumpHp} decimals={result.pumpHp % 1 === 0 ? 0 : 1} /> HP
            </div>
            <div className="mt-1.5 text-[11.5px] font-medium text-[#334155] dark:text-slate-300 tabular-nums">
              {result.pumpKw} kW · VFD {result.vfdKw} kW
            </div>
          </div>
          <p className="mt-2 text-[10.5px] leading-snug text-[#64748B] dark:text-slate-400">
            {PUMP_CURVE_DISCLAIMER_EN}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] p-3.5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#475569] dark:text-slate-400">
            Total Dynamic Head
          </div>
          <div className="mt-1.5 font-mono text-[22px] xl:text-[24px] font-bold text-[#0284C7] dark:text-[#0EA5E9] leading-none tabular-nums whitespace-nowrap">
            <AnimatedNumber value={result.tdhM} decimals={1} /> m{' '}
            <span className="text-[16px] xl:text-[18px]">TDH</span>
          </div>
          <div className="mt-1.5 font-mono text-[11.5px] text-[#334155] dark:text-slate-300 tabular-nums">
            Peak Flow: <AnimatedNumber value={result.designFlowM3Hr} decimals={1} /> m³/h
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-[#64748B] dark:text-slate-500 tabular-nums">
            Pressure: <AnimatedNumber value={result.tdhM * 0.0980665} decimals={1} /> bar
          </div>
        </div>
      </div>

      {/* Horizontal Electrical Key-Value Chips */}
      <div className="grid grid-cols-2 gap-3 font-mono text-[11.5px]">
        <div
          className={`h-10 px-3 rounded-lg border flex items-center justify-between gap-2 ${
            vocSafe
              ? 'bg-[#F8FAFC] dark:bg-[#0B101A] border-[#DCE5F0] dark:border-[#1E293B] text-[#0F172A] dark:text-slate-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span className="font-sans text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
            Cold Voc
          </span>
          <span className="font-bold tabular-nums">
            <AnimatedNumber value={result.stringVocCold} decimals={0} suffix="V" />
          </span>
        </div>

        <div
          className={`h-10 px-3 rounded-lg border flex items-center justify-between gap-2 ${
            vdOk
              ? 'bg-[#F8FAFC] dark:bg-[#0B101A] border-[#DCE5F0] dark:border-[#1E293B]'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-500/45 animate-amber-alert-pulse'
          }`}
        >
          <span className="font-sans text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
            Voltage Drop
          </span>
          <span
            className={`font-bold tabular-nums ${
              vdOk ? 'text-[#047857] dark:text-[#34D399]' : 'text-[#C2410C] dark:text-[#FFA233]'
            }`}
          >
            ΔV <AnimatedNumber value={result.voltageDropPct} decimals={2} suffix="%" />
          </span>
        </div>
      </div>

      {/* Hot-cell MPPT & Live Validation Summary */}
      <div
        className={`rounded-lg px-3 py-2.5 border flex flex-col gap-2 text-[11.5px] leading-snug ${
          isOptimal && vdOk
            ? 'bg-[#ECFDF5]/60 dark:bg-[#052E23]/40 border-[#A7F3D0]/80 dark:border-[#10B981]/25 text-[#065F46] dark:text-emerald-200'
            : result.validation.level === 'critical'
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200'
            : 'bg-[#FFF7ED] dark:bg-[#231914] border-[#FDBA74]/60 dark:border-[#F97316]/45 text-[#9A3412] dark:text-amber-200 animate-amber-alert-pulse'
        }`}
      >
        <div className="flex items-start gap-2">
          {isOptimal && vdOk ? (
            <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-[#10B981] shrink-0 mt-0.5" />
          ) : result.validation.level === 'critical' ? (
            <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#C2410C] dark:text-[#FFA233] shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <span className="font-mono text-[10.5px] font-semibold mr-1.5 tabular-nums">
              [Vmp@<AnimatedNumber value={result.cellTempC} decimals={0} />°C:{' '}
              <AnimatedNumber value={result.stringVmpHot} decimals={0} suffix="V" />]
            </span>
            <span>
              {result.pipeInfeasible || result.pipeVelocityWarning
                ? result.validation.detailEn
                : result.voltageDropWarning
                ? `DC Voltage Drop alert at ${result.ambientTempC}°C: ${result.voltageDropPct.toFixed(2)}% exceeds 2.5% limit (cable: ${result.cableAreaMm2} mm²).`
                : result.mpptStatus === 'low'
                ? `MPPT alert at ${result.cellTempC.toFixed(0)}°C cell temp: Vmp_hot (${result.stringVmpHot.toFixed(0)}V) falls below VFD min (${result.vfdSpec.mpptMinV}V).`
                : isOptimal
                ? `MPPT (${result.cellTempC.toFixed(0)}°C cell), pump margin & DC drop (≤2.5% @ ${result.ambientTempC}°C) are within IEC limits.`
                : result.validation.titleEn}
            </span>
          </div>
        </div>
        {result.mpptStatus === 'low' && (
          <MpptRangeBar
            vmpHot={result.stringVmpHot}
            mpptMin={result.vfdSpec.mpptMinV}
            mpptMax={result.vfdSpec.mpptMaxV}
            maxVoc={result.vfdSpec.maxVocV}
          />
        )}
      </div>

      {/* Primary & Secondary CTAs */}
      <div className="pt-1 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            setSheetOpen(false);
            onNavigate('report');
          }}
          className="w-full h-[46px] rounded-full bg-[#C2410C] hover:bg-[#9A3412] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-white dark:text-[#0B1120] text-[13.5px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(194,65,12,0.5)] dark:shadow-[0_10px_28px_-8px_rgba(255,162,51,0.4)] transition-colors cursor-pointer"
        >
          <span>Generate Bankable PDF Proposal</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setSheetOpen(false);
            onNavigate('topology');
          }}
          className="w-full h-[42px] rounded-full bg-[#F8FAFC] hover:bg-[#EFF6FF] dark:bg-[#0B101A] dark:hover:bg-[#162032] border border-[#CBD5E1] dark:border-[#1E293B] text-[#0284C7] dark:text-[#38BDF8] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Inspect Live Vector Schematic Topology</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F4F7FB] dark:bg-[#0A0E17] min-h-screen pb-40 lg:pb-12 transition-colors duration-200">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
        {/* Compact Project Utility Strip (Project Name + Reset + Save) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5">
          <div className="min-w-0 w-full sm:w-auto">
            <input
              id="project-name-input"
              aria-label="Project Name"
              type="text"
              maxLength={80}
              value={inputs.projectName}
              onChange={(e) => update('projectName', sanitizeInputText(e.target.value, 80))}
              placeholder="Project Name"
              className="w-full sm:w-64 h-9 px-3.5 rounded-lg font-mono text-xs font-medium bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeInputs({ ...DEFAULT_INPUTS })}
              className="h-9 px-3.5 rounded-full bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] text-xs font-semibold text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleQuickSave}
              className="h-9 px-4 rounded-full bg-[#C2410C] hover:bg-[#9A3412] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-white dark:text-[#0B1120] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{justSaved ? 'Saved!' : 'Save Project'}</span>
            </button>
          </div>
        </div>

        {/* Main Desktop 2-Column Split: Left 3 Engineering Modules + Right Sticky Telemetry Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div className="lg:col-span-7 xl:col-span-7 space-y-4 sm:space-y-5">
            {/* ============================================================
                01. SITE & IRRADIANCE
                ============================================================ */}
            <section className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-5 space-y-4">
              {/* Header */}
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
                      IEC 61724 // NASA SSE
                    </div>
                  </div>
                </div>
                <span className="hidden sm:inline font-mono text-[11.5px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                  IEC 61724 // NASA SSE
                </span>
              </div>

              {/* Primary 3-Column Row on Desktop, Stacked on Mobile */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 xl:gap-4 items-end">
                <div className="xl:col-span-3 space-y-1.5 min-w-0">
                  <label
                    htmlFor="region-select"
                    className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-slate-200 whitespace-nowrap"
                  >
                    Location Preset
                  </label>
                  <div className="relative">
                    <select
                      id="region-select"
                      value={inputs.regionId}
                      onChange={(e) => handleRegionChange(e.target.value as RegionId)}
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
                    min={3.5}
                    max={7.5}
                    step={0.1}
                    unit="PSH"
                    tone="orange"
                    withSlider
                    onChange={(v) => update('psh', v)}
                  />
                </div>

                <div className="xl:col-span-5 min-w-0">
                  <TactileScrubber
                    id="input-derating"
                    sliderId="slider-derating"
                    label="Temp. Derating"
                    value={inputs.deratingFactor}
                    min={0.65}
                    max={0.92}
                    step={0.01}
                    unit="k_t"
                    tone="orange"
                    actionLabel={`IEC (${result.thermalDeratingKt.toFixed(2)})`}
                    onAction={() => update('deratingFactor', result.thermalDeratingKt)}
                    withSlider
                    onChange={(v) => update('deratingFactor', v)}
                  />
                </div>
              </div>

              {/* Ambient & Morning Temperatures + Live Cell Physics Strip */}
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
                <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
                  <TactileScrubber
                    id="input-ambient-temp"
                    label="Ambient Temp"
                    value={inputs.ambientTempC ?? 42}
                    min={15}
                    max={55}
                    step={1}
                    unit="°C"
                    tone="orange"
                    onChange={(v) => update('ambientTempC', v)}
                  />
                  <TactileScrubber
                    id="input-morning-temp"
                    label="Min Morning"
                    value={inputs.minMorningTempC ?? 12}
                    min={-5}
                    max={30}
                    step={1}
                    unit="°C"
                    tone="cyan"
                    onChange={(v) => update('minMorningTempC', v)}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] font-mono text-[11px] tabular-nums">
                  <span className="text-[#64748B] dark:text-slate-400">
                    T_cell:{' '}
                    <strong className="text-[#0F172A] dark:text-white">
                      <AnimatedNumber value={result.cellTempC} decimals={1} suffix="°C" />
                    </strong>
                  </span>
                  <span className="text-[#64748B] dark:text-slate-400">
                    Vmp_hot:{' '}
                    <strong
                      className={
                        result.mpptStatus === 'low'
                          ? 'text-[#C2410C] dark:text-[#FFA233]'
                          : 'text-[#0F172A] dark:text-white'
                      }
                    >
                      <AnimatedNumber value={result.stringVmpHot} decimals={0} suffix="V" />
                    </strong>{' '}
                    <span className="text-[10px]">(STC {result.stringVmp.toFixed(0)}V)</span>
                  </span>
                  <span className="text-[#64748B] dark:text-slate-400">
                    R_Cu:{' '}
                    <strong className="text-[#C2410C] dark:text-[#FFA233]">
                      {result.copperResistivityAtTemp.toFixed(4)}
                    </strong>{' '}
                    Ω·mm²/m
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

            {/* ============================================================
                02. WELL HYDRAULICS
                ============================================================ */}
            <section className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-5 space-y-4">
              {/* Header */}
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

              {/* 2×2 Primary Hydraulic Scrubbers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TactileScrubber
                  id="input-flow"
                  sliderId="slider-flow"
                  label="Daily Water Volume"
                  value={inputs.dailyFlowM3}
                  min={20}
                  max={500}
                  step={5}
                  unit="m³/day"
                  tone="cyan"
                  withSlider
                  onChange={(v) => update('dailyFlowM3', v)}
                />
                <TactileScrubber
                  id="input-static-head"
                  sliderId="slider-static-head"
                  label="Static Water Level"
                  value={inputs.staticHeadM}
                  min={10}
                  max={150}
                  step={1}
                  unit="m"
                  valueDisplay={`${inputs.staticHeadM.toFixed(1)} m`}
                  tone="cyan"
                  withSlider
                  onChange={(v) => update('staticHeadM', v)}
                />
                <TactileScrubber
                  id="input-drawdown"
                  sliderId="slider-drawdown"
                  label="Dynamic Drawdown"
                  value={inputs.drawdownM}
                  min={0}
                  max={30}
                  step={1}
                  unit="m"
                  valueDisplay={`${inputs.drawdownM.toFixed(1)} m`}
                  tone="cyan"
                  withSlider
                  onChange={(v) => update('drawdownM', v)}
                />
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
                    valueBadge={frictionWarning ? `>15% TDH` : undefined}
                    valueBadgeTone={frictionWarning ? 'amber' : undefined}
                    valueTooltip={frictionTooltip}
                    tone="cyan"
                    withSlider
                    onChange={(v) => update('pipeLengthM', v)}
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
                    valueBadge={frictionWarning ? `>15% TDH` : undefined}
                    valueBadgeTone={frictionWarning ? 'amber' : undefined}
                    valueTooltip={frictionTooltip}
                    tone="cyan"
                    withSlider
                    onChange={(v) => update('frictionLossPct', v)}
                  />
                )}
              </div>

              {/* Inline Pipe Diameter Preset Row (exact pill style from screenshot) */}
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
                          onClick={() => update('pipeDiameterMm', mm)}
                          className={`px-3 py-1 rounded-full font-mono text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0B2E42] dark:text-[#38BDF8]'
                              : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          {mm}mm
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Exact Hazen-Williams Switch */}
                <div className="flex items-center gap-2.5">
                  <span className="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
                    Exact Hazen-Williams
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(inputs.useHazenWilliams)}
                    aria-label="Enable Hazen-Williams Equation"
                    onClick={() => update('useHazenWilliams', !inputs.useHazenWilliams)}
                    className={`relative inline-flex h-5.5 w-10 shrink-0 rounded-full border transition-all cursor-pointer ${
                      inputs.useHazenWilliams
                        ? 'bg-[#0284C7] border-[#0284C7] dark:bg-[#0EA5E9] dark:border-[#0EA5E9] shadow-[0_0_12px_rgba(14,165,233,0.45)]'
                        : 'bg-[#CBD5E1] dark:bg-[#1E293B] border-transparent'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-[2px] ${
                        inputs.useHazenWilliams ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Conditional Hazen-Williams Detailed Controls */}
              {inputs.useHazenWilliams && (
                <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <span className="text-[#475569] dark:text-slate-400">h_f =</span>
                      <span className="font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                        {result.frictionLossM.toFixed(2)} m
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tabular-nums ${
                          result.pipeInfeasible
                            ? 'bg-rose-500/12 border-rose-500/30 text-rose-600 dark:text-rose-400'
                            : result.pipeVelocityWarning
                            ? 'bg-[#F97316]/12 border-[#F97316]/30 text-[#C2410C] dark:text-[#FFA233]'
                            : 'bg-[#10B981]/12 border-[#10B981]/30 text-[#047857] dark:text-[#34D399]'
                        }`}
                      >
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
                            onClick={() => update('pipeMaterial', mat)}
                            className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0284C7] dark:bg-[#0EA5E9] text-white'
                                : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                            }`}
                          >
                            {mat === 'pvc' ? 'PVC (C=150)' : 'Steel (C=120)'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TactileScrubber
                      id="input-pipe-diam"
                      label="Inner Diameter"
                      value={inputs.pipeDiameterMm ?? 75}
                      min={32}
                      max={250}
                      step={1}
                      unit="mm"
                      tone="cyan"
                      onChange={(v) => update('pipeDiameterMm', v)}
                    />
                    <TactileScrubber
                      id="input-discharge-head"
                      label="Discharge Head"
                      value={inputs.dischargeHeadM ?? 0}
                      min={0}
                      max={60}
                      step={1}
                      unit="m"
                      tone="cyan"
                      onChange={(v) => update('dischargeHeadM', v)}
                    />
                  </div>

                  {(result.pipeInfeasible || result.pipeVelocityWarning) && (
                    <div
                      role="alert"
                      className={`rounded-lg border px-3 py-2 flex items-start gap-2 text-[11px] leading-snug ${
                        result.pipeInfeasible
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-200'
                          : 'bg-[#FFF7ED] dark:bg-[#231914] border-[#FDBA74]/60 dark:border-[#F97316]/30 text-[#9A3412] dark:text-amber-200'
                      }`}
                    >
                      {result.pipeInfeasible ? (
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#C2410C] dark:text-[#FFA233]" />
                      )}
                      <span>
                        {result.pipeInfeasible
                          ? `Infeasible Pipe Size: ${result.pipeDiameterMm} mm yields ${result.pipeVelocityMs.toFixed(2)} m/s (> 2.5 m/s) and ${result.hazenWilliamsLossM.toFixed(2)} m loss. Upsize diameter.`
                          : `High Velocity Warning: ${result.pipeVelocityMs.toFixed(2)} m/s exceeds 2.0 m/s. Consider a larger pipe diameter.`}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Secondary Hydraulic & Economics Parameters (all preserved) */}
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
                <div className={`grid grid-cols-2 gap-3 ${inputs.useHazenWilliams ? 'sm:grid-cols-3' : 'xl:grid-cols-4'}`}>
                  <TactileScrubber
                    id="input-efficiency"
                    label="Pump Efficiency"
                    value={inputs.pumpEfficiencyPct}
                    min={40}
                    max={85}
                    step={1}
                    unit="%"
                    tone="cyan"
                    onChange={(v) => update('pumpEfficiencyPct', v)}
                  />
                  {!inputs.useHazenWilliams && (
                    <TactileScrubber
                      id="input-discharge-head"
                      label="Discharge Head"
                      value={inputs.dischargeHeadM ?? 0}
                      min={0}
                      max={60}
                      step={1}
                      unit="m"
                      tone="cyan"
                      onChange={(v) => update('dischargeHeadM', v)}
                    />
                  )}
                  <TactileScrubber
                    id="input-cable"
                    label="DC Homerun"
                    value={inputs.cableRunM}
                    min={10}
                    max={150}
                    step={5}
                    unit="m"
                    tone="orange"
                    onChange={(v) => update('cableRunM', v)}
                  />
                  <TactileScrubber
                    id="input-diesel"
                    label="Diesel Price"
                    value={inputs.dieselPriceEgp}
                    min={8}
                    max={35}
                    step={0.5}
                    unit="EGP/L"
                    tone="orange"
                    onChange={(v) => update('dieselPriceEgp', v)}
                  />
                </div>

                {/* Live TDH Formula strip */}
                <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                  <span className="text-[#64748B] dark:text-slate-400">TDH Formula:</span>
                  <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    {result.tdhFormula}
                  </span>
                </div>
              </div>
            </section>

            {/* ============================================================
                03. ELECTRICAL & PV PREFERENCES
                ============================================================ */}
            <section className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_10px_28px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-4 sm:p-5 space-y-4">
              {/* Header */}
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

              {/* 2-Column Pill Track Controls (exact match to screenshot) */}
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
                          onClick={() => update('panelWatt', watt)}
                          className={`px-4 py-1.5 rounded-full font-mono text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#C2410C] text-white dark:bg-[#FFA233] dark:text-[#0B1120] shadow-xs'
                              : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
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
                            active
                              ? 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0B2E42] dark:text-[#38BDF8]'
                              : 'text-[#64748B] dark:text-slate-400'
                          }`}
                        >
                          {mm2}mm²
                        </span>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 font-mono text-[10.5px] text-[#64748B] dark:text-slate-500 tabular-nums">
                    {result.dcHomerunMeters}m homerun · {result.submersibleCableMeters}m drop
                  </div>
                </div>
              </div>

              {/* Auxiliary Farm Loads Switch */}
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
                    onClick={() => update('includeAuxLoads', !inputs.includeAuxLoads)}
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-all cursor-pointer ${
                      inputs.includeAuxLoads
                        ? 'bg-[#C2410C] border-[#C2410C] dark:bg-[#FFA233] dark:border-[#FFA233] shadow-[0_0_12px_rgba(255,122,0,0.45)]'
                        : 'bg-[#CBD5E1] dark:bg-[#1E293B] border-transparent'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4.5 w-4.5 rounded-full bg-white shadow transform transition-transform mt-[2px] ${
                        inputs.includeAuxLoads ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {inputs.includeAuxLoads && (
                  <div className="mt-4">
                    <TactileScrubber
                      id="input-aux"
                      sliderId="slider-aux"
                      label="Auxiliary Load Energy"
                      value={inputs.auxLoadKwh}
                      min={0.5}
                      max={20}
                      step={0.5}
                      unit="kWh/d"
                      tone="orange"
                      withSlider
                      onChange={(v) => update('auxLoadKwh', v)}
                    />
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT STICKY: Dynamic Telemetry Deck */}
          <aside className="hidden lg:block lg:col-span-5 xl:col-span-5 lg:sticky lg:top-22">
            <div className="rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_16px_40px_-20px_rgba(15,23,42,0.16)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] p-5 xl:p-6">
              {LiveOutputBody}
            </div>
          </aside>
        </div>
      </div>

      {/* ============================================================
          MOBILE STICKY BOTTOM SUMMARY BAR (< lg)
          Pixel-faithful to Mobile Light & Mobile Dark screenshots
          ============================================================ */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0F1522]/95 backdrop-blur-xl border-t border-[#DCE5F0] dark:border-[#1E293B] px-4 pt-2.5 pb-3 shadow-[0_-10px_28px_-8px_rgba(15,23,42,0.18)] dark:shadow-[0_-12px_32px_-8px_rgba(0,0,0,0.65)]">
        {/* Tappable 3-Column Divided Summary Row */}
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="w-full grid grid-cols-3 divide-x divide-[#E2E8F0] dark:divide-[#1E293B] pb-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
          aria-label="Open full live sizing output details"
        >
          <div className="px-1 text-center">
            <div className="font-mono text-[17px] font-bold text-[#C2410C] dark:text-[#FFA233] leading-tight tabular-nums whitespace-nowrap">
              <AnimatedNumber value={result.arrayKw} decimals={2} suffix=" kWp" />
            </div>
            <div className="text-[10.5px] font-semibold text-[#334155] dark:text-slate-400">
              PV Array
            </div>
          </div>
          <div className="px-1 text-center">
            <div className="font-mono text-[17px] font-bold text-[#0F172A] dark:text-white leading-tight tabular-nums whitespace-nowrap">
              <AnimatedNumber
                value={result.pumpHp}
                decimals={result.pumpHp % 1 === 0 ? 0 : 1}
                suffix=" HP"
              />
            </div>
            <div className="text-[10.5px] font-semibold text-[#334155] dark:text-slate-400">
              Pump
            </div>
          </div>
          <div className="px-1 text-center">
            <div className="font-mono text-[17px] font-bold text-[#0284C7] dark:text-[#0EA5E9] leading-tight tabular-nums whitespace-nowrap">
              <AnimatedNumber value={result.tdhM} decimals={1} suffix=" m" />
            </div>
            <div className="text-[10.5px] font-semibold text-[#334155] dark:text-slate-400">
              TDH
            </div>
          </div>
        </button>

        <div className="text-[10px] text-center text-[#64748B] dark:text-slate-400 mb-2 truncate">
          Verify duty point on manufacturer H-Q curve before ordering.
        </div>

        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="w-full h-[46px] rounded-xl bg-[#C2410C] hover:bg-[#9A3412] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-white dark:text-[#0B1120] text-[14.5px] font-bold flex items-center justify-center gap-2 shadow-md shadow-[#C2410C]/20 dark:shadow-[#FFA233]/15 transition-colors cursor-pointer"
        >
          <span>Generate PDF Proposal</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* MOBILE EXPANDABLE OUTPUT SHEET */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheetOpen(false)}
              className="no-print lg:hidden fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Live Sizing Output"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className="no-print lg:hidden fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-3xl bg-white dark:bg-[#101622] border-t border-[#DCE5F0] dark:border-[#1E293B] shadow-2xl px-5 pt-3 pb-8"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-8" />
                <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {LiveOutputBody}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
