import {
  Sun,
  Zap,
  Waves,
  Droplets,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  GitBranch,
} from 'lucide-react';
import { PUMP_CURVE_DISCLAIMER_EN, SizingInputs, SizingResult } from '../utils/solarMath';
import { ScreenId } from '../utils/storage';
import { AnimatedNumber } from './AnimatedNumber';

interface TopologyScreenProps {
  inputs: SizingInputs;
  result: SizingResult;
  onNavigate: (screen: ScreenId) => void;
}

/**
 * Technical CAD corner reticles placed with absolute positioning so hovering
 * adds razor-sharp precision framing with zero layout shift.
 */
function CadReticles({ color }: { color: string }) {
  const cornerCls =
    'pointer-events-none absolute w-2.5 h-2.5 opacity-30 group-hover:opacity-100 transition-opacity duration-200';
  return (
    <>
      <span
        aria-hidden="true"
        className={`${cornerCls} top-2 start-2 border-t-2 border-s-2 rounded-tl-[3px]`}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={`${cornerCls} top-2 end-2 border-t-2 border-e-2 rounded-tr-[3px]`}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={`${cornerCls} bottom-2 start-2 border-b-2 border-s-2 rounded-bl-[3px]`}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={`${cornerCls} bottom-2 end-2 border-b-2 border-e-2 rounded-br-[3px]`}
        style={{ borderColor: color }}
      />
    </>
  );
}

export function TopologyScreen({ inputs, result, onNavigate }: TopologyScreenProps) {
  const vocSafe = result.stringVocCold <= result.vfdSpec.maxVocV;
  const vdOk = !result.voltageDropWarning;

  // Laminar hydraulic flow duration inversely scales with actual design flow rate (m³/h)
  const hydraulicDurationSec = Math.max(
    0.45,
    Math.min(2.6, 22 / Math.max(4, result.designFlowM3Hr))
  );

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] eng-grid-bg min-h-screen pb-14 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Header & Compliance Badges */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#0EA5E9] font-semibold flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" />
              <span>Live Vector Schematic Topology</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white mt-0.5">
              End-to-End Solar Hydraulic Circuit
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-semibold ${
                vdOk
                  ? 'bg-[#10B981]/12 border-[#10B981]/30 text-[#059669] dark:text-[#10B981]'
                  : 'bg-[#F97316]/12 border-[#F97316]/30 text-[#EA580C] dark:text-[#F97316] animate-amber-alert-pulse'
              }`}
            >
              ΔV <AnimatedNumber value={result.voltageDropPct} decimals={2} suffix="%" />
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-semibold ${
                vocSafe
                  ? 'bg-[#10B981]/12 border-[#10B981]/30 text-[#059669] dark:text-[#10B981]'
                  : 'bg-rose-500/12 border-rose-500/30 text-rose-600 dark:text-rose-400'
              }`}
            >
              Cold Voc: <AnimatedNumber value={result.stringVocCold} decimals={0} suffix="V" />
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800/80 text-[#334155] dark:text-slate-300 font-semibold">
              IEC 60364-7-712
            </span>
          </div>
        </div>

        {/* Main Circuit Canvas */}
        <section className="surface-card rounded-2xl p-5 sm:p-7 lg:p-8 dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
          <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-4 lg:gap-0">
            {/* NODE 1: PV Generator */}
            <div className="group relative lg:w-[22%] rounded-2xl bg-[#F8FAFC] dark:bg-slate-950/75 border border-[#FF7A00]/35 hover:border-[#FF7A00] hover:shadow-[0_0_28px_-6px_rgba(255,122,0,0.42)] transition-[border-color,box-shadow] duration-200 p-5 flex flex-col justify-between">
              <CadReticles color="#FF7A00" />
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="w-9 h-9 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(255,122,0,0.45)]">
                    <Sun className="w-5 h-5 text-[#FF7A00]" />
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF7A00]">
                    DC Source
                  </span>
                </div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">PV Generator</h2>
                <div className="mt-2 font-mono text-2xl font-bold text-[#FF7A00] tabular-nums">
                  <AnimatedNumber value={result.arrayKw} decimals={2} suffix=" kWp" />
                </div>
                <div className="mt-1 font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                  {result.panelCount} × {result.panelSpec.watt}W Mono
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-slate-800/80 space-y-1 font-mono text-[10.5px] text-[#334155] dark:text-slate-300 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Strings</span>
                  <span className="font-bold">
                    {result.stringsCount}S × {result.panelsPerString}P
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">
                    Vmp@{result.cellTempC.toFixed(0)}°C
                  </span>
                  <span
                    className={`font-bold ${
                      result.mpptStatus === 'low' ? 'text-[#FF7A00]' : ''
                    }`}
                  >
                    <AnimatedNumber value={result.stringVmpHot} decimals={0} suffix=" V" />
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Array Area</span>
                  <span className="font-bold">{result.arrayAreaM2.toFixed(1)} m²</span>
                </div>
              </div>
            </div>

            {/* CONNECTOR 1 -> 2: HIGH-SPEED DC SOLAR AMBER PARTICLE PULSE (#FF7A00) */}
            <div className="flex lg:flex-col items-center justify-center lg:w-[4%] shrink-0 py-1 lg:py-0 gap-1.5">
              <span className="font-mono text-[9.5px] font-bold text-[#FF7A00] whitespace-nowrap">
                DC {result.cableAreaMm2}mm²
              </span>
              <svg
                viewBox="0 0 64 16"
                className="hidden lg:block w-full h-4 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <filter id="dcGlow" x="-20%" y="-80%" width="140%" height="260%">
                    <feGaussianBlur stdDeviation="2.2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Ambient conductor rail */}
                <line
                  x1="0"
                  y1="8"
                  x2="54"
                  y2="8"
                  stroke="#FF7A00"
                  strokeOpacity="0.22"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* High-speed dashed particle pulse */}
                <line
                  x1="0"
                  y1="8"
                  x2="54"
                  y2="8"
                  stroke="#FF7A00"
                  strokeWidth="2.5"
                  strokeDasharray="6 8"
                  strokeLinecap="round"
                  filter="url(#dcGlow)"
                  className="animate-flow-dc-fast"
                />
                {/* Bright inner pulse heads */}
                <line
                  x1="0"
                  y1="8"
                  x2="54"
                  y2="8"
                  stroke="#FFE0B2"
                  strokeWidth="1.4"
                  strokeDasharray="2 12"
                  strokeLinecap="round"
                  className="animate-flow-dc-fast"
                />
                <polygon points="52,4 62,8 52,12" fill="#FF7A00" />
              </svg>
              <svg viewBox="0 0 12 24" className="lg:hidden w-3 h-6 overflow-visible" aria-hidden="true">
                <line x1="6" y1="0" x2="6" y2="19" stroke="#FF7A00" strokeOpacity="0.22" strokeWidth="3" />
                <line
                  x1="6"
                  y1="0"
                  x2="6"
                  y2="19"
                  stroke="#FF7A00"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  className="animate-flow-dash-v"
                />
                <polygon points="3,17 9,17 6,23" fill="#FF7A00" />
              </svg>
              <span className="lg:hidden font-mono text-[#FF7A00] text-xs tabular-nums">
                {result.dcHomerunMeters}m
              </span>
            </div>

            {/* NODE 2: Power Conversion / VFD Inverter */}
            <div className="group relative lg:w-[22%] rounded-2xl bg-[#F8FAFC] dark:bg-slate-950/75 border border-[#E2E8F0] dark:border-slate-700/80 hover:border-[#38BDF8] hover:shadow-[0_0_28px_-6px_rgba(56,189,248,0.4)] transition-[border-color,box-shadow] duration-200 p-5 flex flex-col justify-between">
              <CadReticles color="#38BDF8" />
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="w-9 h-9 rounded-xl bg-[#FF7A00]/12 border border-[#FF7A00]/25 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-[#FF7A00]" />
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      result.mpptStatus === 'optimal'
                        ? 'bg-[#10B981]/12 border-[#10B981]/25 text-[#059669] dark:text-[#10B981]'
                        : 'bg-[#FF7A00]/15 border-[#FF7A00]/40 text-[#EA580C] dark:text-[#FFA233] animate-amber-alert-pulse'
                    }`}
                  >
                    {result.mpptStatus === 'optimal' ? 'MPPT Lock' : 'MPPT Check'}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">Power Conversion</h2>
                <div className="mt-2 font-mono text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                  <AnimatedNumber value={result.vfdKw} decimals={1} suffix=" kW" />
                </div>
                <div className="mt-1 font-mono text-[11px] text-[#64748B] dark:text-slate-400">
                  VFD Solar Pump Inverter
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-slate-800/80 space-y-1 font-mono text-[10.5px] text-[#334155] dark:text-slate-300 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">MPPT Window</span>
                  <span className="font-bold">
                    {result.vfdSpec.mpptMinV}–{result.vfdSpec.mpptMaxV}V
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Max Voc</span>
                  <span className="font-bold">{result.vfdSpec.maxVocV} V</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Margin Ratio</span>
                  <span className="font-bold">{result.vfdMarginRatio.toFixed(2)}×</span>
                </div>
              </div>
            </div>

            {/* CONNECTOR 2 -> 3: 3-PHASE AC ELECTRIC BLUE SINUSOIDAL OSCILLATION (#38BDF8) */}
            <div className="flex lg:flex-col items-center justify-center lg:w-[4%] shrink-0 py-1 lg:py-0 gap-1.5">
              <span className="font-mono text-[9.5px] font-bold text-[#38BDF8] whitespace-nowrap">
                3-Ph AC
              </span>
              <svg
                viewBox="0 0 64 20"
                className="hidden lg:block w-full h-5 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="acSineClip">
                    <rect x="0" y="0" width="54" height="20" />
                  </clipPath>
                  <filter id="acGlow" x="-20%" y="-60%" width="140%" height="220%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Faint baseline reference */}
                <line
                  x1="0"
                  y1="10"
                  x2="54"
                  y2="10"
                  stroke="#38BDF8"
                  strokeOpacity="0.2"
                  strokeWidth="1.5"
                />
                {/* Scrolling sinusoidal 3-phase wave */}
                <g clipPath="url(#acSineClip)">
                  <g className="animate-ac-sine">
                    <path
                      d="M -24 10 Q -18 2, -12 10 T 0 10 T 12 10 T 24 10 T 36 10 T 48 10 T 60 10 T 72 10 T 84 10"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      filter="url(#acGlow)"
                    />
                    <path
                      d="M -24 10 Q -18 18, -12 10 T 0 10 T 12 10 T 24 10 T 36 10 T 48 10 T 60 10 T 72 10 T 84 10"
                      fill="none"
                      stroke="#7DD3FC"
                      strokeOpacity="0.55"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </g>
                </g>
                <polygon points="52,6 62,10 52,14" fill="#38BDF8" />
              </svg>
              <svg viewBox="0 0 14 24" className="lg:hidden w-3.5 h-6 overflow-visible" aria-hidden="true">
                <path
                  d="M 7 0 Q 2 4, 7 8 T 7 16 L 7 20"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  className="animate-flow-dash-v"
                />
                <polygon points="4,17 10,17 7,23" fill="#38BDF8" />
              </svg>
              <span className="lg:hidden font-mono text-[#38BDF8] text-xs tabular-nums">
                {result.submersibleCableMeters}m
              </span>
            </div>

            {/* NODE 3: Borehole Drive / Submersible Pump */}
            <div className="group relative lg:w-[22%] rounded-2xl bg-[#F8FAFC] dark:bg-slate-950/75 border border-[#38BDF8]/35 hover:border-[#38BDF8] hover:shadow-[0_0_28px_-6px_rgba(56,189,248,0.42)] transition-[border-color,box-shadow] duration-200 p-5 flex flex-col justify-between">
              <CadReticles color="#38BDF8" />
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="w-9 h-9 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(56,189,248,0.4)]">
                    <Waves className="w-5 h-5 text-[#38BDF8]" />
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    Submersible
                  </span>
                </div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">Borehole Drive</h2>
                <div className="mt-2 font-mono text-2xl font-bold text-[#38BDF8] tabular-nums">
                  <AnimatedNumber
                    value={result.pumpHp}
                    decimals={result.pumpHp % 1 === 0 ? 0 : 1}
                    suffix=" HP"
                  />
                </div>
                <div className="mt-1 font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                  {result.pumpKw} kW Shaft Est.
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-slate-800/80 space-y-1 font-mono text-[10.5px] text-[#334155] dark:text-slate-300 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Pump Eff.</span>
                  <span className="font-bold">{inputs.pumpEfficiencyPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Static + DD</span>
                  <span className="font-bold">{result.totalStaticM} m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Cable Drop</span>
                  <span className="font-bold">{result.submersibleCableMeters} m</span>
                </div>
              </div>
            </div>

            {/* CONNECTOR 3 -> 4: HYDRAULIC LAMINAR FLUID FLOW (#06B6D4) — VELOCITY BOUND TO FLOW RATE */}
            <div
              className="flex lg:flex-col items-center justify-center lg:w-[4%] shrink-0 py-1 lg:py-0 gap-1.5"
              title={`Laminar flow velocity correlated to ${result.designFlowM3Hr.toFixed(1)} m³/h`}
            >
              <span className="font-mono text-[9.5px] font-bold text-[#06B6D4] whitespace-nowrap">
                {inputs.useHazenWilliams ? `${result.pipeDiameterMm}mm` : 'HDPE'}
              </span>
              <svg
                viewBox="0 0 64 16"
                className="hidden lg:block w-full h-4 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="hydroPipeClip">
                    <rect x="0" y="5" width="54" height="6" rx="3" />
                  </clipPath>
                  <linearGradient id="laminarCyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0891B2" stopOpacity="0.4" />
                    <stop offset="25%" stopColor="#06B6D4" stopOpacity="1" />
                    <stop offset="45%" stopColor="#A5F3FC" stopOpacity="1" />
                    <stop offset="60%" stopColor="#06B6D4" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#0891B2" stopOpacity="0.4" />
                  </linearGradient>
                  <filter id="hydroGlow" x="-20%" y="-80%" width="140%" height="260%">
                    <feGaussianBlur stdDeviation="1.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Translucent pressurized pipe wall */}
                <rect
                  x="0"
                  y="4.5"
                  width="54"
                  height="7"
                  rx="3.5"
                  fill="#06B6D4"
                  fillOpacity="0.16"
                  stroke="#06B6D4"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                {/* Moving laminar fluid gradient ribbon whose speed correlates with designFlowM3Hr */}
                <g clipPath="url(#hydroPipeClip)">
                  <g
                    className="animate-laminar-flow"
                    style={{ animationDuration: `${hydraulicDurationSec.toFixed(2)}s` }}
                  >
                    <rect
                      x="0"
                      y="5.5"
                      width="108"
                      height="5"
                      fill="url(#laminarCyanGrad)"
                      filter="url(#hydroGlow)"
                    />
                  </g>
                </g>
                <polygon points="52,4 62,8 52,12" fill="#06B6D4" />
              </svg>
              <svg viewBox="0 0 12 24" className="lg:hidden w-3 h-6 overflow-visible" aria-hidden="true">
                <line x1="6" y1="0" x2="6" y2="19" stroke="#06B6D4" strokeOpacity="0.24" strokeWidth="4" />
                <line
                  x1="6"
                  y1="0"
                  x2="6"
                  y2="19"
                  stroke="#06B6D4"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                  className="animate-flow-dash-v"
                  style={{ animationDuration: `${hydraulicDurationSec.toFixed(2)}s` }}
                />
                <polygon points="3,17 9,17 6,23" fill="#06B6D4" />
              </svg>
              <span className="lg:hidden font-mono text-[#06B6D4] text-xs tabular-nums">
                {result.designFlowM3Hr.toFixed(1)} m³/h
              </span>
            </div>

            {/* NODE 4: Hydraulic Delivery */}
            <div className="group relative lg:w-[22%] rounded-2xl bg-[#F8FAFC] dark:bg-slate-950/75 border border-[#06B6D4]/35 hover:border-[#06B6D4] hover:shadow-[0_0_28px_-6px_rgba(6,182,212,0.42)] transition-[border-color,box-shadow] duration-200 p-5 flex flex-col justify-between">
              <CadReticles color="#06B6D4" />
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="w-9 h-9 rounded-xl bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(6,182,212,0.42)]">
                    <Droplets className="w-5 h-5 text-[#06B6D4]" />
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#06B6D4]">
                    Delivery
                  </span>
                </div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">Hydraulic Delivery</h2>
                <div className="mt-2 font-mono text-2xl font-bold text-[#06B6D4] tabular-nums">
                  <AnimatedNumber value={result.tdhM} decimals={1} suffix=" m" />
                </div>
                <div className="mt-1 font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                  Total Dynamic Head (TDH)
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-slate-800/80 space-y-1 font-mono text-[10.5px] text-[#334155] dark:text-slate-300 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Daily Flow</span>
                  <span className="font-bold">{inputs.dailyFlowM3} m³/d</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Design Rate</span>
                  <span className="font-bold">{result.designFlowM3Hr.toFixed(1)} m³/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B] dark:text-slate-400">Pressure</span>
                  <span className="font-bold">{(result.tdhM * 0.0980665).toFixed(1)} bar</span>
                </div>
              </div>
            </div>
          </div>

          {/* Formula & Pump Curve Strip */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 rounded-xl bg-[#F8FAFC] dark:bg-slate-950/70 border border-[#E2E8F0] dark:border-slate-800/80 px-4 py-3 font-mono text-xs tabular-nums">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1">
                Verified TDH Formula
              </div>
              <div className="font-semibold text-[#0EA5E9]">{result.tdhFormula}</div>
            </div>
            <div className="lg:col-span-6 rounded-xl bg-[#F97316]/10 border border-[#F97316]/25 px-4 py-3 flex items-start gap-2.5 text-[11px] leading-snug text-[#9A3412] dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#F97316]" />
              <span>{PUMP_CURVE_DISCLAIMER_EN}</span>
            </div>
          </div>
        </section>

        {/* Bottom 4-Column Summary KPI Strip */}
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
              DC Cable Loss
            </div>
            <div
              className={`mt-2 font-mono text-xl font-bold tabular-nums ${
                vdOk ? 'text-[#10B981]' : 'text-[#F97316]'
              }`}
            >
              <AnimatedNumber value={result.voltageDropPct} decimals={2} suffix="%" />
            </div>
            <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              {result.cableAreaMm2} mm² · {result.totalCableMeters}m total cable BOM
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
                IEC 60364-7-712 compliant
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
      </div>
    </div>
  );
}
