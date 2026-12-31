import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Zap, Cpu, Droplets } from 'lucide-react';
import { Lang } from '../utils/i18n';
import { SizingResult } from '../utils/solarMath';

type NodeId = 'pv' | 'vfd' | 'pump' | 'head';

interface LiveSchematicProps {
  lang: Lang;
  result: SizingResult;
  compact?: boolean;
}

export function LiveSchematic({ lang, result, compact = false }: LiveSchematicProps) {
  const [hovered, setHovered] = useState<NodeId | null>(null);
  const isAr = lang === 'ar';

  const pressureBar = (result.tdhM * 0.0980665).toFixed(2);
  const vocSafe = result.stringVocCold <= result.vfdSpec.maxVocV;

  const nodes: Array<{
    id: NodeId;
    title: string;
    metric: string;
    sub: string;
    accent: 'amber' | 'gold' | 'cyan' | 'teal';
    Icon: typeof Sun;
    tooltip: Array<{ label: string; value: string; tone?: string }>;
  }> = [
    {
      id: 'pv',
      title: isAr ? 'مصفوفة PV' : 'PV Array',
      metric: `${result.panelCount}× ${result.panelSpec.watt}W`,
      sub: `${result.arrayKw.toFixed(2)} kWp · ${result.panelsPerString}S x ${result.stringsCount}P`,
      accent: 'amber',
      Icon: Sun,
      tooltip: [
        { label: `Vmp (${result.cellTempC.toFixed(0)}°C)`, value: `${result.stringVmpHot.toFixed(0)} V`, tone: result.mpptStatus === 'low' ? 'text-amber-600 dark:text-amber-400' : undefined },
        { label: 'STC Vmp / Voc', value: `${result.stringVmp.toFixed(0)}V / ${result.stringVoc.toFixed(0)}V` },
        { label: isAr ? 'Voc بارد' : 'Cold Voc', value: `${result.stringVocCold.toFixed(0)} V`, tone: vocSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400' },
        { label: isAr ? 'التيار الكلي' : 'Array Imp', value: `${result.totalArrayCurrentA.toFixed(1)} A` },
      ],
    },
    {
      id: 'vfd',
      title: isAr ? 'عاكس VFD' : 'VFD Inverter',
      metric: `${result.vfdKw} kW`,
      sub: `MPPT ${result.vfdSpec.mpptMinV}–${result.vfdSpec.mpptMaxV}V`,
      accent: 'gold',
      Icon: Zap,
      tooltip: [
        { label: isAr ? 'حالة MPPT' : 'MPPT Window', value: result.mpptStatus.toUpperCase(), tone: result.mpptStatus === 'optimal' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400' },
        { label: isAr ? 'أقصى جهد' : 'Max Voc', value: `${result.vfdSpec.maxVocV} V` },
        { label: isAr ? 'كابل DC' : 'DC Cable', value: `${result.cableAreaMm2} mm² Cu` },
        { label: `ΔV @ ${result.ambientTempC}°C`, value: `${result.voltageDropPct.toFixed(2)}%`, tone: result.voltageDropPct <= 2.5 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400' },
      ],
    },
    {
      id: 'pump',
      title: isAr ? 'مضخة غاطسة' : 'Sub. Pump',
      metric: `${result.pumpHp} HP`,
      sub: `${result.pumpKw} kW · ${result.shaftKw.toFixed(1)} kW shaft`,
      accent: 'cyan',
      Icon: Cpu,
      tooltip: [
        { label: isAr ? 'القدرة الكهربائية' : 'Motor Rating', value: `${result.pumpKw} kW / ${result.pumpHp} HP` },
        { label: isAr ? 'القدرة الميكانيكية' : 'Shaft Power', value: `${result.shaftKw.toFixed(2)} kW` },
        { label: isAr ? 'ساعات الذروة' : 'Peak Run', value: `${result.peakPumpHours.toFixed(1)} h/day` },
        { label: isAr ? 'كابل AC (تقدير)' : 'AC Cable (est.)', value: `${result.acCableAreaMm2 > 0 ? `${result.acCableAreaMm2} mm²` : '—'} · ${result.acCableMeters} m` },
        { label: isAr ? 'تيار المحرك (تقدير)' : 'Motor I (est.)', value: `${result.acMotorCurrentEstA.toFixed(1)} A` },
      ],
    },
    {
      id: 'head',
      title: isAr ? 'رأس الطرد' : 'Discharge Head',
      metric: `${result.tdhM.toFixed(1)} m`,
      sub: `${pressureBar} bar · ${result.designFlowM3Hr.toFixed(1)} m³/h`,
      accent: 'teal',
      Icon: Droplets,
      tooltip: [
        { label: 'TDH', value: `${result.tdhM.toFixed(2)} m`, tone: 'text-[#0284C7] dark:text-cyan-400' },
        { label: isAr ? 'الضغط الهيدروستاتيكي' : 'Pressure', value: `${pressureBar} bar` },
        { label: isAr ? 'الارتفاع الساكن+الهبوط' : 'Static + DD', value: `${result.totalStaticM.toFixed(1)} m` },
        { label: isAr ? 'الطاقة اليومية' : 'Hydr. Energy', value: `${result.hydraulicEnergyKwh.toFixed(1)} kWh/d` },
      ],
    },
  ];

  const accentClasses = {
    amber: {
      border: 'border-amber-300/80 dark:border-[#FF9E2C]/35 hover:border-[#D97706] dark:hover:border-[#FF9E2C]/80',
      iconBg: 'bg-amber-50 dark:bg-[#FF9E2C]/15 text-[#D97706] dark:text-[#FF9E2C]',
      glow: 'shadow-[0_10px_24px_-8px_rgba(217,119,6,0.28)] dark:shadow-[0_0_24px_-8px_rgba(255,158,44,0.45)]',
      metric: 'text-[#B45309] dark:text-[#FDBA74]',
      dot: 'bg-[#D97706] dark:bg-[#FF9E2C]',
    },
    gold: {
      border: 'border-yellow-300/80 dark:border-[#EAB308]/35 hover:border-amber-600 dark:hover:border-[#EAB308]/80',
      iconBg: 'bg-yellow-50 dark:bg-[#EAB308]/15 text-amber-700 dark:text-[#EAB308]',
      glow: 'shadow-[0_10px_24px_-8px_rgba(202,138,4,0.28)] dark:shadow-[0_0_24px_-8px_rgba(234,179,8,0.45)]',
      metric: 'text-amber-800 dark:text-[#FDE047]',
      dot: 'bg-amber-500 dark:bg-[#EAB308]',
    },
    cyan: {
      border: 'border-sky-300/80 dark:border-[#06B6D4]/35 hover:border-[#0284C7] dark:hover:border-[#06B6D4]/80',
      iconBg: 'bg-sky-50 dark:bg-[#06B6D4]/15 text-[#0284C7] dark:text-[#06B6D4]',
      glow: 'shadow-[0_10px_24px_-8px_rgba(2,132,199,0.28)] dark:shadow-[0_0_24px_-8px_rgba(6,182,212,0.45)]',
      metric: 'text-[#0369A1] dark:text-[#67E8F9]',
      dot: 'bg-[#0284C7] dark:bg-[#06B6D4]',
    },
    teal: {
      border: 'border-teal-300/80 dark:border-[#14B8A6]/35 hover:border-teal-600 dark:hover:border-[#14B8A6]/80',
      iconBg: 'bg-teal-50 dark:bg-[#14B8A6]/15 text-teal-700 dark:text-[#14B8A6]',
      glow: 'shadow-[0_10px_24px_-8px_rgba(13,148,136,0.28)] dark:shadow-[0_0_24px_-8px_rgba(20,184,166,0.45)]',
      metric: 'text-teal-800 dark:text-[#5EEAD4]',
      dot: 'bg-teal-600 dark:bg-[#14B8A6]',
    },
  };

  return (
    <div
      dir="ltr"
      className={`relative rounded-2xl bg-[#F1F5F9]/90 dark:bg-[#0A0E17]/95 border border-slate-200/90 dark:border-white/[0.08] dark:border-t-white/15 cad-dots-subtle transition-colors duration-200 ${
        compact ? 'p-3.5' : 'p-5 sm:p-6'
      }`}
    >
      {/* Header Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-widest text-[#334155] dark:text-slate-300 font-semibold">
            {compact ? 'Live Topology' : 'Live Schematic Topology · Preliminary'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 text-[#B45309] dark:text-[#FDBA74] font-semibold tabular-nums">
            Vmp {result.stringVmpHot.toFixed(0)}V@{result.cellTempC.toFixed(0)}°C
          </span>
          <span
            className={`px-2 py-0.5 rounded-md bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 font-semibold tabular-nums ${
              result.voltageDropPct <= 2.5
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-[#B45309] dark:text-amber-400'
            }`}
          >
            ΔV {result.voltageDropPct.toFixed(2)}%
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 text-[#0284C7] dark:text-[#67E8F9] font-semibold tabular-nums">
            {pressureBar} bar
          </span>
        </div>
      </div>

      {/* Interactive 4-Node Animated Circuit & Water Conduit Chain */}
      <div
        className={`relative grid ${
          compact
            ? 'grid-cols-2 gap-3'
            : 'grid-cols-1 md:grid-cols-[1fr_52px_1fr_52px_1fr_52px_1fr] gap-2 md:gap-0 items-center'
        }`}
      >
        {nodes.map((node, idx) => {
          const st = accentClasses[node.accent];
          const Icon = node.Icon;
          const isActive = hovered === node.id;

          return (
            <div key={node.id} className={compact ? 'relative' : 'contents'}>
              <button
                type="button"
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(node.id)}
                onBlur={() => setHovered(null)}
                onClick={() => setHovered((prev) => (prev === node.id ? null : node.id))}
                className={`relative w-full text-left rounded-2xl bg-white dark:bg-[#121824]/95 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C] shadow-[0_2px_12px_-2px_rgba(15,23,42,0.06)] dark:shadow-[0_6px_24px_-4px_rgba(0,0,0,0.55)] ${
                  compact ? 'p-3' : 'p-4'
                } ${st.border} ${isActive ? st.glow + ' -translate-y-0.5' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`inline-flex items-center justify-center rounded-xl ${compact ? 'w-7 h-7' : 'w-8 h-8'} ${st.iconBg}`}>
                    <Icon className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={2} />
                  </span>
                  <span className="relative flex h-2 w-2">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${st.dot}`} />
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${st.dot}`} />
                  </span>
                </div>

                <div className="text-[10px] font-mono uppercase tracking-widest text-[#64748B] dark:text-slate-400">
                  {node.title}
                </div>
                <div className={`font-mono font-bold tracking-tight mt-0.5 tabular-nums ${compact ? 'text-sm' : 'text-lg'} ${st.metric}`}>
                  {node.metric}
                </div>
                <div className="font-mono text-[10px] text-[#64748B] dark:text-slate-500 mt-0.5 truncate tabular-nums">
                  {node.sub}
                </div>

                {/* Live Hover / Focus Telemetry Tooltip */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute z-30 left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-52 rounded-2xl bg-white/98 dark:bg-[#0D1117]/95 backdrop-blur-xl border border-slate-200 dark:border-white/15 p-3 shadow-2xl pointer-events-none"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-1.5 mb-2">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#0F172A] dark:text-slate-200 font-semibold">
                          {node.title}
                        </span>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      </div>
                      <dl className="space-y-1">
                        {node.tooltip.map((row) => (
                          <div key={row.label} className="flex items-center justify-between gap-2 text-[10.5px]">
                            <dt className="text-[#64748B] dark:text-slate-400">{row.label}</dt>
                            <dd className={`font-mono font-semibold tabular-nums ${row.tone ?? 'text-[#0F172A] dark:text-white'}`}>
                              {row.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>

              {/* Animated SVG Energy & Water Flow Paths (desktop horizontal mode) */}
              {!compact && idx < nodes.length - 1 && (
                <div className="hidden md:flex items-center justify-center w-[52px]" aria-hidden="true">
                  <svg viewBox="0 0 52 24" className="w-[52px] h-6 overflow-visible">
                    <path
                      d="M 0 12 L 43 12"
                      fill="none"
                      stroke={idx === 0 ? '#D97706' : idx === 1 ? '#0284C7' : '#0D9488'}
                      strokeOpacity="0.22"
                      strokeWidth="4"
                    />
                    <path
                      d="M 0 12 L 43 12"
                      fill="none"
                      stroke={idx === 0 ? '#FF9E2C' : idx === 1 ? '#06B6D4' : '#14B8A6'}
                      strokeWidth="2.2"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                      className={idx === 2 ? 'animate-flow-dash-slow' : 'animate-flow-dash'}
                    />
                    <polygon
                      points="50,12 41,7 41,17"
                      fill={idx === 0 ? '#FF9E2C' : idx === 1 ? '#06B6D4' : '#14B8A6'}
                    />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Compact Conduit Legend */}
      <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#64748B] dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-[#D97706] dark:bg-[#FF9E2C] rounded-full" />
            <span>DC Array ({result.stringVmp.toFixed(0)}V)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-[#0284C7] dark:bg-[#06B6D4] rounded-full" />
            <span>AC Drive ({result.acCableAreaMm2 > 0 ? `${result.acCableAreaMm2}mm²` : '—'})</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-teal-600 dark:bg-[#14B8A6] rounded-full" />
            <span>Water Head ({pressureBar} bar)</span>
          </span>
        </div>
        <span className="text-[#64748B] dark:text-slate-500">
          {isAr ? 'مرّر أو اضغط على أي عقدة للتفاصيل' : 'Hover or tap node for live telemetry'}
        </span>
      </div>
    </div>
  );
}
