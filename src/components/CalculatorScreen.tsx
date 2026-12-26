import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Save,
  RotateCcw,
  Sun,
  Gauge,
  Zap,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { Lang, ScreenId, TRANSLATIONS } from '../utils/i18n';
import {
  DEFAULT_INPUTS,
  PanelWattage,
  PipeMaterial,
  PUMP_CURVE_DISCLAIMER_AR,
  PUMP_CURVE_DISCLAIMER_EN,
  REGION_PRESETS,
  RegionId,
  SizingInputs,
  SizingResult,
} from '../utils/solarMath';
import { FREE_PROJECT_LIMIT, sanitizeInputText } from '../utils/security';
import { useUser } from '../context/UserContext';
import { AnimatedNumber } from './AnimatedNumber';
import { LiveSchematic } from './LiveSchematic';

interface CalculatorScreenProps {
  lang: Lang;
  inputs: SizingInputs;
  result: SizingResult;
  onChangeInputs: (next: SizingInputs) => void;
  onSaveProject: (name: string) => void;
  onNavigate: (screen: ScreenId) => void;
  savedCount?: number;
}

const PANEL_WATTAGES: PanelWattage[] = [550, 600, 650];
type ModuleKey = 'site' | 'hydraulics' | 'electrical';

const LED_SEGMENTS = 12;

interface TactileScrubberProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  tone?: 'amber' | 'cyan';
  onChange: (value: number) => void;
  actionLabel?: string;
  onAction?: () => void;
  withSlider?: boolean;
  sliderId?: string;
  isRtl?: boolean;
}

/** Tactile engineering scrubber with + / - micro-steppers, LED mini-bar gauge & active glow ring */
function TactileScrubber({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  tone = 'amber',
  onChange,
  actionLabel,
  onAction,
  withSlider = false,
  sliderId,
  isRtl = false,
}: TactileScrubberProps) {
  const [dragging, setDragging] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const litSegments = Math.max(1, Math.round((pct / 100) * LED_SEGMENTS));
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

  const focusGlow =
    tone === 'cyan'
      ? 'focus-within:ring-2 focus-within:ring-[#0284C7]/25 dark:focus-within:ring-[#06B6D4]/45 focus-within:border-[#0284C7] dark:focus-within:border-[#06B6D4]/80 focus-within:shadow-[0_0_12px_rgba(2,132,199,0.14)] dark:focus-within:shadow-[0_0_15px_rgba(6,182,212,0.18)]'
      : 'focus-within:ring-2 focus-within:ring-[#D97706]/30 dark:focus-within:ring-[#FF9E2C]/50 focus-within:border-[#D97706] dark:focus-within:border-[#FF9E2C]/80 focus-within:shadow-[0_0_10px_rgba(217,119,6,0.15)] dark:focus-within:shadow-[0_0_15px_rgba(245,158,11,0.18)]';

  const sliderFill = tone === 'cyan' ? '#06B6D4' : '#F59E0B';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold"
        >
          {label}
        </label>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="font-mono text-[10.5px] font-semibold text-[#D97706] dark:text-[#FF9E2C] hover:text-[#B45309] dark:hover:text-[#FDBA74] transition-colors cursor-pointer whitespace-nowrap"
          >
            {actionLabel}
          </button>
        )}
      </div>

      {/* Unified Scrubber Enclosure */}
      <div
        className={`relative rounded-2xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/90 dark:border-white/[0.09] transition-all overflow-visible ${focusGlow}`}
      >
        <div className="flex items-center justify-between min-h-[46px]">
          {/* Decrement Stepper (44x44 touch target) */}
          <button
            type="button"
            aria-label={`Decrease ${label}`}
            onClick={() => onChange(clampStep(value - step))}
            disabled={value <= min}
            className="w-11 h-11 flex items-center justify-center rounded-s-2xl text-[#334155] dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 border-e border-slate-200/80 dark:border-white/[0.07]"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          {/* Numeric Readout + Unit Badge */}
          <div className="flex-1 min-w-0 flex items-center justify-between gap-2 px-3">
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
              className="w-full min-w-0 bg-transparent font-mono text-sm font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none"
            />
            <span
              className={`px-2 py-0.5 rounded-lg font-mono text-[10.5px] font-semibold whitespace-nowrap shrink-0 border ${
                tone === 'cyan'
                  ? 'bg-sky-50 dark:bg-[#06B6D4]/10 text-[#0369A1] dark:text-[#67E8F9] border-sky-200/90 dark:border-[#06B6D4]/25'
                  : 'bg-amber-50 dark:bg-[#FF9E2C]/10 text-[#B45309] dark:text-[#FDBA74] border-amber-200/90 dark:border-[#FF9E2C]/25'
              }`}
            >
              {unit}
            </span>
          </div>

          {/* Increment Stepper (44x44 touch target) */}
          <button
            type="button"
            aria-label={`Increase ${label}`}
            onClick={() => onChange(clampStep(value + step))}
            disabled={value >= max}
            className="w-11 h-11 flex items-center justify-center rounded-e-2xl text-[#334155] dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 border-s border-slate-200/80 dark:border-white/[0.07]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Precision LED Mini-Bar Gauge + Optional Range Scrubber */}
        <div className="px-3 pb-2.5 pt-1 border-t border-slate-200/70 dark:border-white/[0.05] space-y-1.5">
          {/* 12-Segment LED Bar Gauge */}
          <div className="flex items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: LED_SEGMENTS }).map((_, i) => {
              const lit = i < litSegments;
              return (
                <span
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors duration-150 ${
                    lit
                      ? tone === 'cyan'
                        ? 'bg-[#0284C7] dark:bg-[#06B6D4] shadow-[0_0_6px_rgba(6,182,212,0.5)]'
                        : 'bg-[#D97706] dark:bg-[#FF9E2C] shadow-[0_0_6px_rgba(255,158,44,0.5)]'
                      : 'bg-slate-200 dark:bg-white/[0.08]'
                  }`}
                />
              );
            })}
          </div>

          {withSlider && (
            <div className="relative pt-1">
              {dragging && (
                <div
                  className="pointer-events-none absolute -top-8 z-20 px-2.5 py-0.5 rounded-full bg-[#0F172A] dark:bg-[#1C2430] border border-slate-700 dark:border-white/20 font-mono text-[10px] font-bold text-white shadow-xl -translate-x-1/2 whitespace-nowrap tabular-nums"
                  style={{
                    left: isRtl ? `${100 - pct}%` : `${pct}%`,
                  }}
                >
                  {value} {unit}
                </div>
              )}
              <input
                id={sliderId ?? `${id}-slider`}
                aria-label={label}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onPointerDown={() => setDragging(true)}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
                onBlur={() => setDragging(false)}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className={`aqua-slider ${tone === 'cyan' ? 'hydro-slider' : ''}`}
                style={{
                  background: `linear-gradient(${isRtl ? 'to left' : 'to right'}, ${sliderFill} ${pct}%, var(--slider-track) ${pct}%)`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface CollapsibleModuleProps {
  index: string;
  title: string;
  badge: string;
  icon: typeof Sun;
  tone: 'amber' | 'cyan' | 'emerald';
  isOpen: boolean;
  onToggle: () => void;
  forceOpenOnMobile?: boolean;
  children: React.ReactNode;
}

function CollapsibleModule({
  index,
  title,
  badge,
  icon: Icon,
  tone,
  isOpen,
  onToggle,
  forceOpenOnMobile = false,
  children,
}: CollapsibleModuleProps) {
  const toneCls =
    tone === 'amber'
      ? 'bg-amber-50 dark:bg-[#FF9E2C]/12 border-amber-200 dark:border-[#FF9E2C]/25 text-[#D97706] dark:text-[#FF9E2C]'
      : tone === 'cyan'
      ? 'bg-sky-50 dark:bg-[#06B6D4]/12 border-sky-200 dark:border-[#06B6D4]/25 text-[#0284C7] dark:text-[#06B6D4]'
      : 'bg-emerald-50 dark:bg-emerald-500/12 border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-400';

  const expanded = forceOpenOnMobile ? true : isOpen;

  return (
    <section className="precision-card precision-card-accent rounded-2xl overflow-hidden transition-all">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-3 text-start hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${toneCls}`}>
            <Icon className="w-4.5 h-4.5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-500">
              {index}. {badge}
            </div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white truncate">{title}</h2>
          </div>
        </div>

        <ChevronDown
          className={`hidden lg:block w-4 h-4 text-[#64748B] dark:text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-[#0F172A] dark:text-white' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-slate-200/80 dark:border-white/[0.06] space-y-5">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function CalculatorScreen({
  lang,
  inputs,
  result,
  onChangeInputs,
  onSaveProject,
  onNavigate,
  savedCount = 0,
}: CalculatorScreenProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const { canUse, openPricingModal } = useUser();
  const [justSaved, setJustSaved] = useState(false);
  const [mobileStep, setMobileStep] = useState<ModuleKey>('site');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [openModules, setOpenModules] = useState<Record<ModuleKey, boolean>>({
    site: true,
    hydraulics: true,
    electrical: true,
  });

  const update = <K extends keyof SizingInputs>(key: K, value: SizingInputs[K]) => {
    onChangeInputs({ ...inputs, [key]: value });
  };

  const toggleModule = (key: ModuleKey) => {
    setOpenModules((prev) => ({ ...prev, [key]: !prev[key] }));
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
    if (!canUse('unlimited_projects') && savedCount >= FREE_PROJECT_LIMIT) {
      openPricingModal('unlimited_projects');
      return;
    }
    const clean = sanitizeInputText(inputs.projectName, 80) || 'AquaWatt Project';
    onSaveProject(clean);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const isOptimal = result.validation.level === 'optimal';
  const vdOk = !result.voltageDropWarning;
  const vocSafe = result.stringVocCold <= result.vfdSpec.maxVocV;

  const stepTabs: Array<{ id: ModuleKey; num: string; en: string; ar: string }> = [
    { id: 'site', num: '1', en: 'Site', ar: 'الموقع' },
    { id: 'hydraulics', num: '2', en: 'Well', ar: 'البئر' },
    { id: 'electrical', num: '3', en: 'Electrical', ar: 'الكهرباء' },
  ];

  const TelemetryBreakdownContent = (
    <div className="space-y-4">
      {/* Header + Live Status Indicator */}
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="block font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400">
            {lang === 'ar' ? 'لوحة القياس الحية' : 'Telemetry Deck'}
          </span>
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white mt-0.5">
            {t.calculator.results.title}
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold ${
            isOptimal
              ? 'text-emerald-700 dark:text-emerald-400'
              : result.validation.level === 'warning'
              ? 'text-[#B45309] dark:text-amber-400'
              : 'text-rose-700 dark:text-rose-400'
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isOptimal ? 'bg-emerald-500' : result.validation.level === 'warning' ? 'bg-amber-500' : 'bg-rose-500'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isOptimal ? 'bg-emerald-500' : result.validation.level === 'warning' ? 'bg-amber-500' : 'bg-rose-500'
              }`}
            />
          </span>
          <span className="tabular-nums">
            {isOptimal
              ? lang === 'ar'
                ? `مثالي ${result.systemHealthScore}%`
                : `Optimal ${result.systemHealthScore}%`
              : lang === 'ar'
              ? `مراجعة ${result.systemHealthScore}%`
              : `Review ${result.systemHealthScore}%`}
          </span>
        </span>
      </div>

      {/* Hero PV Array Metric */}
      <div className="relative rounded-2xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/90 dark:border-white/[0.08] px-5 py-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold">
            {lang === 'ar' ? 'قدرة مصفوفة الألواح' : 'PV Array Capacity'}
          </div>
          <div className="mt-1 font-mono text-xs font-semibold text-[#B45309] dark:text-[#FDBA74] tabular-nums" dir="ltr">
            {result.panelCount} × {result.panelSpec.watt}W · {result.stringsCount}S×{result.panelsPerString}P
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-[#64748B] dark:text-slate-500 tabular-nums" dir="ltr">
            {result.totalDailyEnergyKwh.toFixed(1)} kWh/d · {result.arrayAreaM2.toFixed(1)} m²
          </div>
        </div>
        <div className="text-end shrink-0" dir="ltr">
          <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-none">
            <AnimatedNumber value={result.arrayKw} decimals={2} />
            <span className="text-lg font-bold text-[#D97706] dark:text-[#FF9E2C] ms-1">kWp</span>
          </div>
        </div>
      </div>

      {/* 2-Up KPIs: Pump & TDH */}
      <div className="relative grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/90 dark:border-white/[0.08] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold">
            {lang === 'ar' ? 'المضخة' : 'Pump Rating'}
          </div>
          <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white leading-none" dir="ltr">
            <AnimatedNumber
              value={result.pumpHp}
              decimals={result.pumpHp % 1 === 0 ? 0 : 1}
            />
            <span className="text-sm sm:text-base font-semibold text-[#64748B] dark:text-slate-400 ms-1">HP</span>
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-[#64748B] dark:text-slate-500 tabular-nums" dir="ltr">
            {result.pumpKw} kW · VFD {result.vfdKw} kW
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/90 dark:border-white/[0.08] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold">
            {lang === 'ar' ? 'الرفع TDH' : 'Total Head'}
          </div>
          <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#0284C7] dark:text-[#06B6D4] leading-none" dir="ltr">
            <AnimatedNumber value={result.tdhM} decimals={2} />
            <span className="text-sm sm:text-base font-semibold text-[#0369A1] dark:text-[#67E8F9] ms-1">m</span>
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-[#64748B] dark:text-slate-500 tabular-nums" dir="ltr">
            {result.designFlowM3Hr.toFixed(1)} m³/h · {(result.tdhM * 0.0980665).toFixed(1)} bar
          </div>
        </div>
      </div>

      {/* Prominent Pump Curve Verification Disclaimer */}
      <div className="rounded-xl bg-amber-50/90 dark:bg-[#FF9E2C]/10 border border-amber-200/90 dark:border-[#FF9E2C]/30 px-3 py-2 flex items-start gap-2 text-[11px] leading-snug text-[#92400E] dark:text-[#FDBA74]">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706] dark:text-[#FF9E2C]" />
        <span>
          <strong className="font-mono uppercase tracking-wide me-1">
            {lang === 'ar' ? `نقطة التشغيل (${result.designFlowM3Hr.toFixed(1)} م³/س @ ${result.tdhM.toFixed(1)} م):` : `Duty (${result.designFlowM3Hr.toFixed(1)} m³/h @ ${result.tdhM.toFixed(1)} m):`}
          </strong>
          {lang === 'ar' ? PUMP_CURVE_DISCLAIMER_AR : PUMP_CURVE_DISCLAIMER_EN}
        </span>
      </div>

      {/* Compact Interactive Live Schematic */}
      <LiveSchematic lang={lang} result={result} compact />

      {/* Electrical Safety Matrix */}
      <div className="grid grid-cols-3 gap-2 font-mono text-[10.5px]">
        <div
          className={`px-2.5 py-2 rounded-xl border ${
            result.mpptStatus === 'optimal'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-800 dark:text-emerald-400'
              : result.mpptStatus === 'high'
              ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 text-rose-800 dark:text-rose-400'
              : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25 text-[#B45309] dark:text-amber-400'
          }`}
        >
          <div className="text-[9px] uppercase text-[#64748B] dark:text-slate-400">
            Vmp@{result.cellTempC.toFixed(0)}°C
          </div>
          <div className="font-bold tabular-nums mt-0.5" dir="ltr">
            {result.stringVmpHot.toFixed(0)}V
          </div>
        </div>
        <div
          className={`px-2.5 py-2 rounded-xl border ${
            vocSafe
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-800 dark:text-emerald-400'
              : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 text-rose-800 dark:text-rose-400'
          }`}
        >
          <div className="text-[9px] uppercase text-[#64748B] dark:text-slate-400">Cold Voc</div>
          <div className="font-bold tabular-nums mt-0.5" dir="ltr">
            {result.stringVocCold.toFixed(0)}V
          </div>
        </div>
        <div
          className={`px-2.5 py-2 rounded-xl border ${
            vdOk
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-800 dark:text-emerald-400'
              : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25 text-[#B45309] dark:text-amber-400'
          }`}
        >
          <div className="text-[9px] uppercase text-[#64748B] dark:text-slate-400">
            ΔV@{result.ambientTempC}°C
          </div>
          <div className="font-bold tabular-nums mt-0.5" dir="ltr">
            {result.voltageDropPct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Validation Status */}
      <div className="flex items-start gap-2 text-xs leading-relaxed">
        {isOptimal && vdOk ? (
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        ) : result.validation.level === 'critical' ? (
          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-[#D97706] dark:text-amber-400 shrink-0 mt-0.5" />
        )}
        <span className="text-[#334155] dark:text-slate-300">
          {result.pipeInfeasible || result.pipeVelocityWarning
            ? lang === 'ar'
              ? result.validation.detailAr
              : result.validation.detailEn
            : result.voltageDropWarning
            ? lang === 'ar'
              ? `تحذير هبوط الجهد DC عند ${result.ambientTempC}°م: ${result.voltageDropPct.toFixed(2)}% يتجاوز الحد (2.5%). يوصى بزيادة مقطع الكابل (${result.cableAreaMm2} مم²).`
              : `DC Voltage Drop alert at ${result.ambientTempC}°C: ${result.voltageDropPct.toFixed(2)}% exceeds 2.5% limit (cable: ${result.cableAreaMm2} mm²).`
            : result.mpptStatus === 'low'
            ? lang === 'ar'
              ? `تنبيه MPPT حراري: Vmp عند ${result.cellTempC.toFixed(0)}°م (${result.stringVmpHot.toFixed(0)}V) أقل من حد العاكس (${result.vfdSpec.mpptMinV}V).`
              : `MPPT alert at ${result.cellTempC.toFixed(0)}°C cell temp: Vmp_hot (${result.stringVmpHot.toFixed(0)}V) drops below VFD min (${result.vfdSpec.mpptMinV}V).`
            : isOptimal
            ? lang === 'ar'
              ? `نطاق MPPT (${result.cellTempC.toFixed(0)}°م خلية) وقدرة المضخة وهبوط الجهد (≤2.5% عند ${result.ambientTempC}°م) مطابقة لمعايير IEC.`
              : `MPPT (${result.cellTempC.toFixed(0)}°C cell), pump margin & DC drop (≤2.5% @ ${result.ambientTempC}°C) within IEC limits.`
            : lang === 'ar'
            ? result.validation.titleAr
            : result.validation.titleEn}
        </span>
      </div>

      {/* Primary Action Buttons */}
      <div className="pt-1 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            setSheetOpen(false);
            onNavigate('report');
          }}
          className="shimmer-btn w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#D97706] hover:bg-[#B45309] dark:bg-gradient-to-r dark:from-[#FF9E2C] dark:to-[#F59E0B] text-white dark:text-[#080B10] text-sm font-bold transition-all cursor-pointer shadow-[0_12px_28px_-8px_rgba(217,119,6,0.45)] dark:shadow-[0_12px_32px_-8px_rgba(255,158,44,0.5)]"
        >
          <span>{t.calculator.results.ctaReport}</span>
          <ArrowIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setSheetOpen(false);
            onNavigate('breakdown');
          }}
          className="w-full min-h-[40px] text-center py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-[#06B6D4] transition-colors cursor-pointer"
        >
          {lang === 'ar' ? 'تحليل العائد وجدول الكميات' : 'View ROI Breakdown & BOM'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#080B10] cad-grid-bg min-h-screen pb-32 lg:pb-16 text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-36 md:pt-28">
        {/* Control Center Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#D97706] dark:text-[#FF9E2C] mb-0.5 font-semibold">
                {isRtl ? 'مركز التحكم الهندسي' : 'Engineering Control Center'}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white truncate">
                {t.calculator.title}
              </h1>
            </div>
            <input
              id="project-name-input"
              aria-label={t.calculator.projectLabel}
              type="text"
              maxLength={80}
              value={inputs.projectName}
              onChange={(e) => update('projectName', sanitizeInputText(e.target.value, 80))}
              className="hidden md:block w-56 px-4 py-2 font-mono text-xs font-medium text-[#0F172A] dark:text-slate-100 bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 rounded-full focus:outline-none focus:ring-2 focus:ring-[#D97706]/30 dark:focus:ring-[#FF9E2C]/35 transition-all shadow-xs"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeInputs({ ...DEFAULT_INPUTS })}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#334155] dark:text-slate-300 bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 rounded-full hover:text-[#0F172A] dark:hover:text-white hover:border-slate-300 dark:hover:bg-[#1C2430] transition-all cursor-pointer whitespace-nowrap shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.calculator.resetDefaults}</span>
            </button>
            <button
              type="button"
              onClick={handleQuickSave}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white dark:text-[#080B10] bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] rounded-full shadow-[0_8px_20px_-6px_rgba(217,119,6,0.45)] transition-all cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{justSaved ? t.calculator.savedToast : t.calculator.saveProject}</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Segmented Thumb-Friendly Stepper Tabs (< lg) */}
        <div
          role="tablist"
          aria-label={isRtl ? 'مراحل التصميم' : 'Sizing Steps'}
          className="lg:hidden mb-4 grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-[#121824]/95 border border-slate-300/70 dark:border-white/[0.08]"
        >
          {stepTabs.map((tab) => {
            const active = mobileStep === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMobileStep(tab.id)}
                className={`relative min-h-[44px] px-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-[#0F172A] dark:text-white'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobileStepTab"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-[#1C2430] border border-slate-200 dark:border-[#FF9E2C]/40 shadow-sm"
                  />
                )}
                <span className="relative z-10 font-mono">
                  {tab.num}. {isRtl ? tab.ar : tab.en}
                </span>
              </button>
            );
          })}
        </div>

        {/* Split View: Left 7 Cols Input Modules / Right 5 Cols Sticky Desktop Telemetry Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Tactile Input Modules */}
          <div className="lg:col-span-7 space-y-4">
            {/* Module 1: Site & Irradiance */}
            <div className={mobileStep === 'site' ? 'block' : 'hidden lg:block'}>
              <CollapsibleModule
                index="01"
                title={lang === 'ar' ? 'الموقع والإشعاع الشمسي' : 'Site & Irradiance'}
                badge="IEC 61724"
                icon={Sun}
                tone="amber"
                isOpen={openModules.site}
                onToggle={() => toggleModule('site')}
                forceOpenOnMobile={mobileStep === 'site'}
              >
                <div>
                  <label
                    htmlFor="region-select"
                    className="block text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-2"
                  >
                    {t.calculator.region}
                  </label>
                  <div className="relative">
                    <select
                      id="region-select"
                      value={inputs.regionId}
                      onChange={(e) => handleRegionChange(e.target.value as RegionId)}
                      className={`w-full min-h-[46px] appearance-none font-mono text-sm font-semibold text-[#0F172A] dark:text-white bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200 dark:border-white/[0.09] rounded-2xl focus:outline-none focus:border-[#D97706] dark:focus:border-[#FF9E2C]/60 focus:ring-2 focus:ring-[#D97706]/25 dark:focus:ring-[#FF9E2C]/25 cursor-pointer transition-all ${
                        isRtl ? 'pr-4 pl-10' : 'pl-4 pr-10'
                      }`}
                    >
                      {REGION_PRESETS.map((preset) => (
                        <option key={preset.id} value={preset.id} className="bg-white dark:bg-[#0D1117] text-[#0F172A] dark:text-white">
                          {lang === 'ar' ? preset.nameAr : preset.nameEn} ({preset.psh} PSH)
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] dark:text-slate-400 pointer-events-none absolute top-1/2 -translate-y-1/2 ${
                        isRtl ? 'left-3.5' : 'right-3.5'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TactileScrubber
                    id="input-psh"
                    sliderId="slider-psh"
                    label={t.calculator.psh}
                    value={inputs.psh}
                    min={3.5}
                    max={7.5}
                    step={0.1}
                    unit="PSH"
                    tone="amber"
                    withSlider
                    isRtl={isRtl}
                    onChange={(v) => update('psh', v)}
                  />
                  <TactileScrubber
                    id="input-derating"
                    sliderId="slider-derating"
                    label={lang === 'ar' ? 'معامل الأداء الحراري' : 'Temp. Derating Factor'}
                    value={inputs.deratingFactor}
                    min={0.65}
                    max={0.92}
                    step={0.01}
                    unit="k_t"
                    tone="amber"
                    actionLabel={`IEC (${result.thermalDeratingKt.toFixed(2)})`}
                    onAction={() => update('deratingFactor', result.thermalDeratingKt)}
                    withSlider
                    isRtl={isRtl}
                    onChange={(v) => update('deratingFactor', v)}
                  />
                </div>

                {/* IEC 61215 Cell Thermal & Cold-Morning Voc Physics */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.06] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TactileScrubber
                      id="input-ambient-temp"
                      label={lang === 'ar' ? 'حرارة الجو / الخلايا' : 'Ambient / Cell Temp (°C)'}
                      value={inputs.ambientTempC ?? 42}
                      min={15}
                      max={55}
                      step={1}
                      unit="°C"
                      tone="amber"
                      isRtl={isRtl}
                      onChange={(v) => update('ambientTempC', v)}
                    />
                    <TactileScrubber
                      id="input-morning-temp"
                      label={lang === 'ar' ? 'أبرد درجة صباحية' : 'Min Morning Temp'}
                      value={inputs.minMorningTempC ?? 12}
                      min={-5}
                      max={30}
                      step={1}
                      unit="°C"
                      tone="cyan"
                      isRtl={isRtl}
                      onChange={(v) => update('minMorningTempC', v)}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/80 dark:border-white/[0.07] font-mono text-[11px] tabular-nums" dir="ltr">
                    <span className="text-[#64748B] dark:text-slate-400">
                      T_cell: <strong className="text-[#0F172A] dark:text-white">{result.cellTempC.toFixed(1)}°C</strong>
                    </span>
                    <span className="text-[#64748B] dark:text-slate-400">
                      Vmp_hot:{' '}
                      <strong
                        className={
                          result.mpptStatus === 'low'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-[#0F172A] dark:text-white'
                        }
                      >
                        {result.stringVmpHot.toFixed(0)}V
                      </strong>{' '}
                      <span className="text-[10px]">(STC {result.stringVmp.toFixed(0)}V)</span>
                    </span>
                    <span className="text-[#64748B] dark:text-slate-400">
                      R_Cu:{' '}
                      <strong className="text-[#D97706] dark:text-[#FF9E2C]">
                        {result.copperResistivityAtTemp.toFixed(4)}
                      </strong>{' '}
                      Ω·mm²/m
                    </span>
                    <span className="text-[#64748B] dark:text-slate-400">
                      Voc_cold: <strong className="text-[#0284C7] dark:text-[#06B6D4]">{result.stringVocCold.toFixed(0)}V</strong>
                    </span>
                  </div>
                  {result.mpptStatus === 'low' && (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3 py-2 flex items-start gap-2 text-[11px] text-[#92400E] dark:text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706] dark:text-amber-400" />
                      <span>
                        {lang === 'ar'
                          ? `تحذير MPPT عند ${result.ambientTempC}°م (خلية ${result.cellTempC.toFixed(1)}°م): جهد Vmp انخفض إلى ${result.stringVmpHot.toFixed(1)}V أقل من الحد الأدنى للعاكس (${result.vfdSpec.mpptMinV}V).`
                          : `MPPT Window Warning at ${result.ambientTempC}°C ambient (${result.cellTempC.toFixed(1)}°C cell): derated Vmp_hot (${result.stringVmpHot.toFixed(1)}V) falls below VFD MPPT min (${result.vfdSpec.mpptMinV}V).`}
                      </span>
                    </div>
                  )}
                </div>
              </CollapsibleModule>
            </div>

            {/* Module 2: Well Hydraulics */}
            <div className={mobileStep === 'hydraulics' ? 'block' : 'hidden lg:block'}>
              <CollapsibleModule
                index="02"
                title={lang === 'ar' ? 'هيدروليك البئر والطرد' : 'Well Hydraulics'}
                badge="Hazen-Williams"
                icon={Gauge}
                tone="cyan"
                isOpen={openModules.hydraulics}
                onToggle={() => toggleModule('hydraulics')}
                forceOpenOnMobile={mobileStep === 'hydraulics'}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TactileScrubber
                    id="input-flow"
                    sliderId="slider-flow"
                    label={t.calculator.dailyFlow}
                    value={inputs.dailyFlowM3}
                    min={20}
                    max={500}
                    step={5}
                    unit="m³/day"
                    tone="cyan"
                    withSlider
                    isRtl={isRtl}
                    onChange={(v) => update('dailyFlowM3', v)}
                  />
                  <TactileScrubber
                    id="input-static-head"
                    sliderId="slider-static-head"
                    label={t.calculator.staticLevel}
                    value={inputs.staticHeadM}
                    min={10}
                    max={150}
                    step={1}
                    unit="m"
                    tone="cyan"
                    withSlider
                    isRtl={isRtl}
                    onChange={(v) => update('staticHeadM', v)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TactileScrubber
                    id="input-drawdown"
                    sliderId="slider-drawdown"
                    label={lang === 'ar' ? 'هبوط البئر الديناميكي' : 'Dynamic Drawdown'}
                    value={inputs.drawdownM}
                    min={0}
                    max={30}
                    step={1}
                    unit="m"
                    tone="cyan"
                    withSlider
                    isRtl={isRtl}
                    onChange={(v) => update('drawdownM', v)}
                  />
                  <TactileScrubber
                    id="input-efficiency"
                    label={t.calculator.pumpEfficiency}
                    value={inputs.pumpEfficiencyPct}
                    min={40}
                    max={85}
                    step={1}
                    unit="%"
                    tone="cyan"
                    withSlider
                    isRtl={isRtl}
                    onChange={(v) => update('pumpEfficiencyPct', v)}
                  />
                </div>

                {/* Friction Loss Mode Toggle: Hazen-Williams Pipe Physics vs % Estimate */}
                <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0D1117] border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#0F172A] dark:text-white flex flex-wrap items-center gap-2">
                        <span>{lang === 'ar' ? 'معادلة Hazen-Williams الدقيقة' : 'Exact Hazen-Williams Pipe Friction'}</span>
                        <span className="font-mono text-[10px] font-semibold text-[#0284C7] dark:text-[#06B6D4] tabular-nums" dir="ltr">
                          h_f = {result.frictionLossM.toFixed(2)} m
                        </span>
                        {inputs.useHazenWilliams && (
                          <span
                            dir="ltr"
                            className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold tabular-nums border ${
                              result.pipeInfeasible
                                ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300'
                                : result.pipeVelocityWarning
                                ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/35 text-[#B45309] dark:text-amber-300'
                                : 'bg-emerald-50 dark:bg-emerald-500/12 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            v = {result.pipeVelocityMs.toFixed(2)} m/s
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
                        {lang === 'ar'
                          ? 'احسب فواقد الاحتكاك من قطر وطول وخامة الماسورة (PVC C=150 / Steel C=120)'
                          : 'Compute head loss from pipe length, inner diameter & material roughness.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(inputs.useHazenWilliams)}
                      aria-label={lang === 'ar' ? 'تفعيل معادلة Hazen-Williams' : 'Enable Hazen-Williams Equation'}
                      onClick={() => update('useHazenWilliams', !inputs.useHazenWilliams)}
                      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors cursor-pointer ${
                        inputs.useHazenWilliams
                          ? 'bg-[#0284C7] dark:bg-[#06B6D4] border-[#0284C7] dark:border-[#06B6D4]'
                          : 'bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/15'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4.5 w-4.5 rounded-full bg-white shadow transform transition-transform mt-[2px] ${
                          inputs.useHazenWilliams
                            ? isRtl
                              ? '-translate-x-5.5'
                              : 'translate-x-5.5'
                            : isRtl
                            ? '-translate-x-0.5'
                            : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {inputs.useHazenWilliams ? (
                    <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-white/[0.06]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold">
                          {lang === 'ar' ? 'خامة الماسورة' : 'Pipe Material'}
                        </span>
                        <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-slate-200/80 dark:bg-white/[0.06] font-mono text-[11px]">
                          {(['pvc', 'steel'] as PipeMaterial[]).map((mat) => {
                            const active = (inputs.pipeMaterial ?? 'pvc') === mat;
                            return (
                              <button
                                key={mat}
                                type="button"
                                onClick={() => update('pipeMaterial', mat)}
                                className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#0284C7] dark:bg-[#06B6D4] text-white dark:text-[#080B10]'
                                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                                }`}
                              >
                                {mat === 'pvc' ? 'PVC (C=150)' : 'Steel (C=120)'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <TactileScrubber
                          id="input-pipe-length"
                          label={lang === 'ar' ? 'طول الماسورة' : 'Pipe Length'}
                          value={inputs.pipeLengthM ?? 120}
                          min={10}
                          max={1500}
                          step={10}
                          unit="m"
                          tone="cyan"
                          isRtl={isRtl}
                          onChange={(v) => update('pipeLengthM', v)}
                        />
                        <TactileScrubber
                          id="input-pipe-diam"
                          label={lang === 'ar' ? 'القطر الداخلي' : 'Inner Diameter'}
                          value={inputs.pipeDiameterMm ?? 75}
                          min={32}
                          max={250}
                          step={1}
                          unit="mm"
                          tone="cyan"
                          isRtl={isRtl}
                          onChange={(v) => update('pipeDiameterMm', v)}
                        />
                        <TactileScrubber
                          id="input-discharge-head"
                          label={lang === 'ar' ? 'ضغط الطرد' : 'Discharge Head'}
                          value={inputs.dischargeHeadM ?? 0}
                          min={0}
                          max={60}
                          step={1}
                          unit="m"
                          tone="cyan"
                          isRtl={isRtl}
                          onChange={(v) => update('dischargeHeadM', v)}
                        />
                      </div>
                      {(result.pipeInfeasible || result.pipeVelocityWarning) && (
                        <div
                          role="alert"
                          className={`rounded-xl border px-3 py-2 flex items-start gap-2 text-[11px] leading-snug ${
                            result.pipeInfeasible
                              ? 'bg-rose-50 dark:bg-rose-500/12 border-rose-200 dark:border-rose-500/35 text-rose-800 dark:text-rose-200'
                              : 'bg-amber-50 dark:bg-amber-500/12 border-amber-200 dark:border-amber-500/35 text-[#92400E] dark:text-amber-200'
                          }`}
                        >
                          {result.pipeInfeasible ? (
                            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706] dark:text-amber-400" />
                          )}
                          <span>
                            {lang === 'ar'
                              ? result.pipeInfeasible
                                ? `تحذير حرج: ماسورة ${result.pipeDiameterMm} مم غير مجدية عملياً — سرعة التدفق ${result.pipeVelocityMs.toFixed(2)} م/ث (> 2.5 م/ث) وتسبب فقد احتكاك ${result.hazenWilliamsLossM.toFixed(2)} م. يرجى تكبير القطر فوراً.`
                                : `تنبيه: سرعة التدفق ${result.pipeVelocityMs.toFixed(2)} م/ث تتجاوز الحد الموصى به (2.0 م/ث). يُنصح بتكبير قطر الماسورة لتقليل الفواقد.`
                              : result.pipeInfeasible
                              ? `Infeasible Pipe Size: ${result.pipeDiameterMm} mm pipe yields ${result.pipeVelocityMs.toFixed(2)} m/s velocity (> 2.5 m/s) and ${result.hazenWilliamsLossM.toFixed(2)} m friction loss. Upsize pipe diameter immediately.`
                              : `High Velocity Warning: ${result.pipeVelocityMs.toFixed(2)} m/s exceeds recommended 2.0 m/s limit. Consider a larger pipe diameter to reduce friction loss.`}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TactileScrubber
                        id="input-friction"
                        sliderId="slider-friction"
                        label={t.calculator.frictionLoss}
                        value={inputs.frictionLossPct}
                        min={2}
                        max={30}
                        step={1}
                        unit="%"
                        tone="cyan"
                        withSlider
                        isRtl={isRtl}
                        onChange={(v) => update('frictionLossPct', v)}
                      />
                      <TactileScrubber
                        id="input-discharge-head"
                        label={lang === 'ar' ? 'ضغط الطرد' : 'Discharge Head'}
                        value={inputs.dischargeHeadM ?? 0}
                        min={0}
                        max={60}
                        step={1}
                        unit="m"
                        tone="cyan"
                        isRtl={isRtl}
                        onChange={(v) => update('dischargeHeadM', v)}
                      />
                    </div>
                  )}

                  {/* Exact TDH Step-by-Step Readout (matches PDF Certificate verbatim) */}
                  <div className="pt-2.5 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums" dir="ltr">
                    <span className="text-[#64748B] dark:text-slate-400">TDH Formula:</span>
                    <span className="font-semibold text-[#0284C7] dark:text-[#67E8F9]">
                      {result.tdhFormula}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TactileScrubber
                    id="input-cable"
                    label={t.calculator.cableRun}
                    value={inputs.cableRunM}
                    min={10}
                    max={150}
                    step={5}
                    unit="m"
                    tone="amber"
                    isRtl={isRtl}
                    onChange={(v) => update('cableRunM', v)}
                  />
                  <TactileScrubber
                    id="input-diesel"
                    label={t.calculator.dieselPrice}
                    value={inputs.dieselPriceEgp}
                    min={8}
                    max={35}
                    step={0.5}
                    unit="EGP/L"
                    tone="amber"
                    isRtl={isRtl}
                    onChange={(v) => update('dieselPriceEgp', v)}
                  />
                </div>
              </CollapsibleModule>
            </div>

            {/* Module 3: Electrical & PV */}
            <div className={mobileStep === 'electrical' ? 'block' : 'hidden lg:block'}>
              <CollapsibleModule
                index="03"
                title={lang === 'ar' ? 'الألواح والمنظومة الكهربائية' : 'Electrical & PV'}
                badge="MPPT / DC"
                icon={Zap}
                tone="emerald"
                isOpen={openModules.electrical}
                onToggle={() => toggleModule('electrical')}
                forceOpenOnMobile={mobileStep === 'electrical'}
              >
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-semibold mb-2.5">
                    {lang === 'ar'
                      ? 'قدرة اللوح الشمسي (أحادي البلورة)'
                      : 'Panel Wattage (Monocrystalline)'}
                  </span>
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0D1117] border border-slate-200 dark:border-white/[0.08] rounded-full">
                    {PANEL_WATTAGES.map((watt) => {
                      const active = inputs.panelWatt === watt;
                      return (
                        <button
                          key={watt}
                          type="button"
                          onClick={() => update('panelWatt', watt)}
                          className={`relative min-h-[40px] px-5 py-2 rounded-full font-mono text-xs font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'text-white dark:text-[#080B10]'
                              : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="activeWattPill"
                              transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                              className="absolute inset-0 rounded-full bg-gradient-to-r from-[#D97706] to-[#B45309] dark:from-[#FF9E2C] dark:to-[#FDBA74] shadow-md dark:shadow-[0_0_16px_rgba(255,158,44,0.45)]"
                            />
                          )}
                          <span className="relative z-10">{watt}W</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Auxiliary Farm Loads Toggle */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.06]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <span className="text-sm font-semibold text-[#0F172A] dark:text-white">
                        {lang === 'ar'
                          ? 'تضمين أحمال مزرعة إضافية'
                          : 'Include Additional Farm Loads'}
                      </span>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                        {lang === 'ar'
                          ? 'إضاءة مساعدة أو مضخة تسميد صغيرة اختيارية'
                          : 'Optional auxiliary lighting or dosing pump'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={inputs.includeAuxLoads}
                      aria-label={t.calculator.auxLoadsToggle}
                      onClick={() => update('includeAuxLoads', !inputs.includeAuxLoads)}
                      className={`relative inline-flex h-7 w-12 shrink-0 rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] ${
                        inputs.includeAuxLoads
                          ? 'bg-[#D97706] dark:bg-[#FF9E2C] border-[#D97706] dark:border-[#FF9E2C]'
                          : 'bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/15'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-[3px] ${
                          inputs.includeAuxLoads
                            ? isRtl
                              ? '-translate-x-6'
                              : 'translate-x-6'
                            : isRtl
                            ? '-translate-x-0.5'
                            : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {inputs.includeAuxLoads && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.06]"
                    >
                      <TactileScrubber
                        id="input-aux"
                        sliderId="slider-aux"
                        label={t.calculator.auxLoadEnergy}
                        value={inputs.auxLoadKwh}
                        min={0.5}
                        max={20}
                        step={0.5}
                        unit="kWh/d"
                        tone="amber"
                        withSlider
                        isRtl={isRtl}
                        onChange={(v) => update('auxLoadKwh', v)}
                      />
                    </motion.div>
                  )}
                </div>
              </CollapsibleModule>
            </div>
          </div>

          {/* RIGHT 40%: Desktop Sticky Telemetry Deck (hidden on < lg) */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
            <div className="precision-card precision-card-accent backdrop-blur-2xl rounded-2xl p-6 relative overflow-hidden">
              <div
                className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full blur-[90px] opacity-15 dark:opacity-20"
                style={{ background: isOptimal ? '#10B981' : '#FF9E2C' }}
              />
              {TelemetryBreakdownContent}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET FLOATING BOTTOM TELEMETRY ISLAND (< lg) */}
      <div className="no-print lg:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl bg-white/95 dark:bg-[#0F141E]/95 backdrop-blur-xl border border-slate-300/90 dark:border-white/15 p-2.5 shadow-[0_18px_48px_-10px_rgba(15,23,42,0.22)] dark:shadow-2xl flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-expanded={sheetOpen}
          aria-label={isRtl ? 'عرض تفاصيل النتائج الهندسية' : 'Expand engineering breakdown'}
          className="flex-1 min-w-0 flex items-center justify-between gap-2 px-2 py-1 min-h-[44px] text-start rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 sm:gap-4 font-mono text-xs sm:text-sm font-bold tabular-nums overflow-hidden" dir="ltr">
            <span className="text-[#D97706] dark:text-[#FF9E2C] whitespace-nowrap">
              {result.arrayKw.toFixed(2)} kWp
            </span>
            <span className="text-slate-300 dark:text-white/20">|</span>
            <span className="text-[#0F172A] dark:text-white whitespace-nowrap">
              {result.pumpHp} HP
            </span>
            <span className="text-slate-300 dark:text-white/20">|</span>
            <span className="text-[#0284C7] dark:text-[#06B6D4] whitespace-nowrap truncate">
              {result.tdhM.toFixed(1)} m
            </span>
          </div>
          <ChevronUp className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="min-h-[44px] inline-flex items-center gap-1 px-4 rounded-xl bg-[#D97706] dark:bg-[#FF9E2C] text-white dark:text-[#080B10] text-xs font-bold whitespace-nowrap cursor-pointer shrink-0 shadow-sm"
        >
          <span>{isRtl ? 'العرض' : 'Proposal'}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Expandable Swipeable Bottom Sheet Breakdown Drawer on Mobile/Tablet */}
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
              aria-label={t.calculator.results.title}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.45 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 400) {
                  setSheetOpen(false);
                }
              }}
              className="no-print lg:hidden fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-3xl bg-white dark:bg-[#0D1117] border-t border-slate-200 dark:border-white/15 shadow-2xl px-5 pt-3 pb-8"
            >
              {/* Drag Handle & Close */}
              <div className="flex items-center justify-between mb-3">
                <div className="w-10" />
                <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-white/20" />
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label={isRtl ? 'إغلاق' : 'Close'}
                  className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {TelemetryBreakdownContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
