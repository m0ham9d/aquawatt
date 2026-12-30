import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  AtSign,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Grid2x2,
  Network,
  Zap,
} from 'lucide-react';
import { SizingResult } from '../utils/solarMath';
import { ScreenId, ThemeMode } from '../utils/storage';

interface LandingScreenProps {
  theme: ThemeMode;
  result: SizingResult;
  projectName: string;
  onNavigate: (screen: ScreenId) => void;
  onOpenDossier: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_solar_farm_1798135838330.jpg';

function formatTelemetryProject(name: string): string {
  const cleaned = (name || 'Toshka Well #2').trim();
  // Shorten "Toshka Farm — Well #2" cleanly for the single-line telemetry header
  if (cleaned.toLowerCase().includes('toshka') && cleaned.toLowerCase().includes('well')) {
    const wellMatch = cleaned.match(/well\s*#?\s*\d+/i);
    return `TOSHKA ${wellMatch ? wellMatch[0].toUpperCase() : 'WELL #2'}`;
  }
  return cleaned.length > 22 ? `${cleaned.slice(0, 20).toUpperCase()}…` : cleaned.toUpperCase();
}

export function LandingScreen({
  theme,
  result,
  projectName,
  onNavigate,
  onOpenDossier,
}: LandingScreenProps) {
  const isDark = theme === 'dark';
  const [imgError, setImgError] = useState(false);

  const telemetryTitle = formatTelemetryProject(projectName);
  const validationLevel = result.validation.level;
  const isOptimal = validationLevel === 'optimal';
  const isCritical = validationLevel === 'critical';
  const statusLabelDesktop = isOptimal
    ? 'IEC 61724 Verified'
    : isCritical
    ? 'Check Constraints'
    : 'Review Warnings';
  const statusLabelMobile = isOptimal ? 'Optimal' : isCritical ? 'Alert' : 'Review';

  const statusPillClass = isOptimal
    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857] dark:bg-[#052E23]/80 dark:border-[#10B981]/30 dark:text-[#34D399]'
    : isCritical
    ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/60 dark:border-rose-500/35 dark:text-rose-300'
    : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-500/35 dark:text-amber-300';

  const statusDotClass = isOptimal
    ? 'bg-[#10B981]'
    : isCritical
    ? 'bg-rose-500'
    : 'bg-amber-500';

  const dvBadgeClass = !result.voltageDropWarning
    ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-[#052E23]/75 dark:text-[#34D399] dark:border-[#10B981]/30'
    : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/35';

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      {/* ============================================================
          DESKTOP FULL-BLEED ATMOSPHERIC LANDING (lg and up)
          Matches AquaWatt Landing (Dark) & (Light) pixel-faithfully
          ============================================================ */}
      <section className="hidden lg:flex relative w-full min-h-screen flex-col justify-between overflow-hidden">
        {/* Full-bleed solar pumping backdrop */}
        {!imgError ? (
          <img
            src={HERO_IMAGE}
            alt="Agricultural solar array beside an irrigation canal"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-300 ${
              isDark
                ? 'opacity-80 brightness-[0.82] contrast-[1.06] saturate-[1.05]'
                : 'opacity-85 brightness-[1.28] contrast-[0.88] saturate-[0.95]'
            }`}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#E0F2FE] dark:from-[#070B12] dark:via-[#0D1422] dark:to-[#1C1917]" />
        )}

        {/* Theme-matched atmospheric scrim */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? 'linear-gradient(96deg, rgba(7,11,18,0.96) 0%, rgba(8,13,22,0.88) 38%, rgba(11,17,32,0.50) 68%, rgba(11,17,32,0.22) 100%)'
              : 'linear-gradient(96deg, rgba(255,255,255,0.97) 0%, rgba(248,250,252,0.90) 40%, rgba(224,242,254,0.46) 72%, rgba(186,230,253,0.20) 100%)',
          }}
        />

        {/* Soft sky / twilight top-bottom vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(7,11,18,0.68) 0%, rgba(7,11,18,0) 24%, rgba(7,11,18,0) 70%, rgba(7,11,18,0.72) 100%)'
              : 'linear-gradient(180deg, rgba(240,249,255,0.72) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 74%, rgba(224,242,254,0.34) 100%)',
          }}
        />

        {/* Spacer matching floating pill header clearance */}
        <div className="h-[88px] shrink-0" aria-hidden="true" />

        {/* Centered 2-column Hero Split */}
        <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 xl:px-8 py-8 my-auto">
          <div className="grid grid-cols-12 gap-8 xl:gap-12 items-center">
            {/* LEFT: Hero Copy, CTAs & Stat Chips */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#111827]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 shadow-xs mb-5 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] dark:bg-[#0EA5E9] shrink-0" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.09em] uppercase text-[#334155] dark:text-slate-300">
                  Bankable Solar Pumping Engine
                </span>
              </div>

              <h1
                className="font-extrabold tracking-[-0.035em] leading-[1.03] text-[#0F172A] dark:text-white"
                style={{ fontSize: 'clamp(3.25rem, 4.7vw, 4.35rem)' }}
              >
                Solar Pumping,
                <br />
                <span className="text-[#0F172A] dark:text-[#FF9E2C]">Engineered.</span>
              </h1>

              <p className="mt-5 text-[16px] xl:text-[17px] leading-[1.58] text-[#1E293B] dark:text-slate-300/95 max-w-[520px] text-pretty">
                Industrial-grade PV array sizing, dynamic head hydraulics, live vector circuit
                topology, and bankable PDF proposals built for agricultural EPCs and engineers.
              </p>

              {/* CTA Pair */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-full bg-[#EA580C] hover:bg-[#D44A07] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-[#0F172A] dark:text-[#0B1120] text-[13.5px] font-bold shadow-[0_12px_28px_-8px_rgba(234,88,12,0.55)] dark:shadow-[0_12px_30px_-8px_rgba(255,162,51,0.45)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Start Sizing System</span>
                  <Zap className="w-4 h-4 stroke-[2.2]" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('topology')}
                  className="inline-flex items-center justify-center gap-2 h-[46px] px-5.5 rounded-full bg-white/92 hover:bg-white dark:bg-[#111827]/78 dark:hover:bg-[#1E293B]/90 text-[#0F172A] dark:text-white text-[13.5px] font-semibold border border-[#E2E8F0] dark:border-white/15 backdrop-blur-md shadow-xs transition-all cursor-pointer whitespace-nowrap"
                >
                  <Network className="w-4 h-4 text-[#0284C7] dark:text-[#0EA5E9]" />
                  <span>Inspect Vector Topology</span>
                </button>
              </div>

              {/* 3 Compact Pill Stat Chips */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/88 dark:bg-[#0F1622]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-medium text-[#1E293B] dark:text-slate-200 whitespace-nowrap shadow-xs">
                  <Clock className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FF9E2C] shrink-0" />
                  <span>Avg. Sizing Time: 3 min</span>
                </div>
                <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/88 dark:bg-[#0F1622]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-medium text-[#1E293B] dark:text-slate-200 whitespace-nowrap shadow-xs">
                  <BadgeCheck className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#0EA5E9] shrink-0" />
                  <span>Formula Accuracy: ±1.5% IEC</span>
                </div>
                <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/88 dark:bg-[#0F1622]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-medium text-[#1E293B] dark:text-slate-200 whitespace-nowrap shadow-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#10B981] shrink-0" />
                  <span>100% Vendor-Neutral</span>
                </div>
              </div>
            </motion.div>

            {/* RIGHT: Frosted Live Telemetry Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-6"
            >
              <div className="ms-auto w-full max-w-[530px] rounded-[20px] p-6 bg-white/92 dark:bg-[#0F1622]/86 backdrop-blur-xl border border-white/90 dark:border-white/12 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.22)] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.8)]">
                {/* Card Header */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#EA580C] dark:bg-[#FF9E2C] shrink-0" />
                    <span className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#0F172A] dark:text-slate-200 truncate">
                      Live Telemetry // {telemetryTitle}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${statusPillClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDotClass}`} />
                    <span>{statusLabelDesktop}</span>
                  </span>
                </div>

                {/* 3-Up Metric Boxes */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="rounded-xl px-3.5 py-4 bg-[#F8FAFC]/90 dark:bg-[#0A101A]/85 border border-[#E2E8F0] dark:border-white/8">
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      PV Array
                    </div>
                    <div className="font-mono text-[22px] xl:text-[24px] font-bold text-[#EA580C] dark:text-[#FF9E2C] tabular-nums tracking-tight leading-none mt-2.5 whitespace-nowrap">
                      {result.arrayKw.toFixed(2)}{' '}
                      <span className="text-[14px] xl:text-[15px] font-bold">kWp</span>
                    </div>
                    <div className="font-mono text-[11.5px] text-[#475569] dark:text-slate-400 tabular-nums mt-2">
                      {result.panelCount}× {result.panelSpec.watt}W
                    </div>
                  </div>

                  <div className="rounded-xl px-3.5 py-4 bg-[#F8FAFC]/90 dark:bg-[#0A101A]/85 border border-[#E2E8F0] dark:border-white/8">
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Motor Shaft
                    </div>
                    <div className="font-mono text-[22px] xl:text-[24px] font-bold text-[#0F172A] dark:text-white tabular-nums tracking-tight leading-none mt-2.5 whitespace-nowrap">
                      {result.pumpHp}{' '}
                      <span className="text-[14px] xl:text-[15px] font-bold">HP</span>
                    </div>
                    <div className="font-mono text-[11.5px] text-[#475569] dark:text-slate-400 tabular-nums mt-2">
                      {result.vfdKw.toFixed(1)} kW VFD
                    </div>
                  </div>

                  <div className="rounded-xl px-3.5 py-4 bg-[#F8FAFC]/90 dark:bg-[#0A101A]/85 border border-[#E2E8F0] dark:border-white/8">
                    <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Total Head
                    </div>
                    <div className="font-mono text-[22px] xl:text-[24px] font-bold text-[#0284C7] dark:text-[#0EA5E9] tabular-nums tracking-tight leading-none mt-2.5 whitespace-nowrap">
                      {result.tdhM.toFixed(1)}{' '}
                      <span className="text-[14px] xl:text-[15px] font-bold">m</span>
                    </div>
                    <div className="font-mono text-[11.5px] text-[#475569] dark:text-slate-400 tabular-nums mt-2">
                      {result.designFlowM3Hr.toFixed(1)} m³/h
                    </div>
                  </div>
                </div>

                {/* Single-line Schematic Signal Strip */}
                <div className="rounded-lg px-3.5 py-2.5 bg-[#F8FAFC]/90 dark:bg-[#0A101A]/85 border border-[#E2E8F0] dark:border-white/8 flex items-center gap-2.5 font-mono text-[11.5px] font-semibold mb-4">
                  <span className="text-[#C2410C] dark:text-[#FF9E2C] tabular-nums whitespace-nowrap">
                    {result.panelCount}× {result.panelSpec.watt}W
                  </span>
                  <span className="flex-1 h-px bg-[#EA580C]/55 dark:bg-[#FF9E2C]/60" />
                  <span className="text-[#0F172A] dark:text-white tabular-nums whitespace-nowrap">
                    {result.vfdKw.toFixed(1)}kW VFD
                  </span>
                  <span className="flex-1 h-px bg-[#0284C7]/60 dark:bg-[#0EA5E9]/65" />
                  <span className="text-[#0284C7] dark:text-[#0EA5E9] tabular-nums whitespace-nowrap">
                    {result.tdhM.toFixed(1)}m TDH
                  </span>
                </div>

                {/* Bottom Electrical & ROI Summary Strip */}
                <div className="flex items-center justify-between gap-2 font-mono text-[11.5px]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B]/80 border border-[#E2E8F0] dark:border-white/10 text-[#0F172A] dark:text-slate-200 font-semibold tabular-nums whitespace-nowrap">
                      Cold Voc: {result.stringVocCold.toFixed(0)}V
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-md border font-semibold tabular-nums whitespace-nowrap ${dvBadgeClass}`}
                    >
                      ΔV {result.voltageDropPct.toFixed(2)}%
                    </span>
                  </div>
                  <span className="text-[#334155] dark:text-slate-300 font-semibold tabular-nums whitespace-nowrap">
                    ROI: {result.paybackYears.toFixed(1)} Yrs
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Floating Bottom Attribution Pill */}
        <footer className="relative z-10 w-full max-w-[1280px] mx-auto px-6 xl:px-8 pb-5 pt-4 shrink-0">
          <div className="h-[50px] ps-5 pe-2 rounded-full bg-white/92 dark:bg-[#101620]/88 backdrop-blur-xl border border-white/90 dark:border-white/10 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.14)] dark:shadow-[0_16px_42px_-12px_rgba(0,0,0,0.65)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[12.5px] text-[#334155] dark:text-slate-300 whitespace-nowrap truncate">
              <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
              <span>
                Designed &amp; Engineered by{' '}
                <strong className="font-semibold text-[#C2410C] dark:text-[#FF9E2C]">
                  Mohamed Magdy
                </strong>{' '}
                — Lead Product Architect
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenDossier}
              data-testid="contact-architect-btn-desktop"
              className="inline-flex items-center gap-1.5 h-8.5 px-4 rounded-full bg-white dark:bg-[#161F2D] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] border border-[#E2E8F0] dark:border-white/12 text-[12px] font-semibold text-[#0F172A] dark:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <AtSign className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FF9E2C]" />
              <span>Contact Architect</span>
            </button>
          </div>
        </footer>
      </section>

      {/* ============================================================
          MOBILE STACKED LANDING (below lg)
          Matches AquaWatt Landing — Mobile (Dark) & (Light)
          ============================================================ */}
      <section className="lg:hidden flex flex-col min-h-[calc(100vh-4rem)]">
        {/* Compact Atmospheric Top Photo Strip fading into Canvas */}
        <div className="relative w-full h-[94px] sm:h-[144px] overflow-hidden shrink-0">
          {!imgError ? (
            <img
              src={HERO_IMAGE}
              alt="Agricultural solar array beside an irrigation canal"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover object-center ${
                isDark
                  ? 'opacity-78 brightness-[0.82]'
                  : 'opacity-85 brightness-[1.24] contrast-[0.9]'
              }`}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#DBEAFE] to-[#F8FAFC] dark:from-[#0F172A] dark:to-[#0B1120]" />
          )}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isDark
                ? 'linear-gradient(180deg, rgba(11,17,32,0.12) 0%, rgba(11,17,32,0.48) 55%, #0B1120 100%)'
                : 'linear-gradient(180deg, rgba(248,250,252,0.08) 0%, rgba(248,250,252,0.48) 58%, #F8FAFC 100%)',
            }}
          />
        </div>

        {/* Main Mobile Stack */}
        <div className="flex-1 flex flex-col px-4 sm:px-6 -mt-10 relative z-10">
          {/* Overlapping Eyebrow Pill (always emerald IEC brand badge) */}
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border backdrop-blur-md font-mono text-[10.5px] font-semibold whitespace-nowrap bg-[#ECFDF5]/95 border-[#86EFAC] text-[#047857] dark:bg-[#0B1F1B]/90 dark:border-[#10B981]/35 dark:text-[#34D399]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
              <span>IEC 61724 Verified Engine</span>
            </span>
          </div>

          {/* Headline */}
          <h1 className="mt-2.5 text-[2.2rem] sm:text-[2.85rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-[#0F172A] dark:text-white">
            Solar Pumping,
            <br />
            <span className="text-[#C2410C] dark:text-[#FFA233]">Engineered.</span>
          </h1>

          {/* Concise Subtitle */}
          <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.5] text-[#475569] dark:text-slate-400 max-w-md">
            Size solar pumps, model hydraulics, and build bankable proposals with IEC-verified
            tools.
          </p>

          {/* Full-width Stacked CTAs */}
          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="w-full h-[48px] rounded-2xl bg-[#C2410C] hover:bg-[#9A3412] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-white dark:text-[#0B1120] text-[14.5px] font-bold flex items-center justify-center gap-2 shadow-md shadow-[#C2410C]/20 dark:shadow-[#FFA233]/15 transition-colors cursor-pointer"
            >
              <span>Start Sizing System</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('topology')}
              className="w-full h-[46px] rounded-2xl bg-white hover:bg-[#F8FAFC] dark:bg-[#111827] dark:hover:bg-[#1E293B] border border-[#CBD5E1] dark:border-white/12 text-[#0F172A] dark:text-white text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Network className="w-4 h-4 text-[#0284C7] dark:text-[#0EA5E9]" />
              <span>Inspect Vector Topology</span>
            </button>
          </div>

          {/* Mobile Stacked LIVE TELEMETRY Card */}
          <div className="mt-4 rounded-2xl p-3.5 bg-white dark:bg-[#111827]/95 border border-[#E2E8F0] dark:border-white/10 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_40px_-14px_rgba(0,0,0,0.65)]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#0F172A] dark:text-slate-200">
                Live Telemetry
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[10.5px] font-semibold whitespace-nowrap ${statusPillClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDotClass}`} />
                <span>{statusLabelMobile}</span>
              </span>
            </div>

            {/* Highlighted Full-Width Required PV Array Row */}
            <div className="mt-2.5 rounded-xl px-3 py-2.5 bg-[#FFF7ED] dark:bg-[#231914] border border-[#FDBA74]/60 dark:border-[#F97316]/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8.5 h-8.5 rounded-lg bg-[#FED7AA]/75 dark:bg-[#F97316]/18 border border-[#FDBA74]/60 dark:border-[#F97316]/25 flex items-center justify-center shrink-0">
                  <Grid2x2 className="w-4 h-4 text-[#C2410C] dark:text-[#FFA233]" />
                </div>
                <span className="text-[13px] font-bold text-[#0F172A] dark:text-white leading-tight">
                  Required PV Array
                </span>
              </div>
              <div className="font-mono text-[21px] font-bold text-[#C2410C] dark:text-[#FFA233] tabular-nums whitespace-nowrap shrink-0">
                {result.arrayKw.toFixed(2)}{' '}
                <span className="text-[14px] font-bold">kWp</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-[#E2E8F0] dark:border-white/8" />

            {/* 2-Up Secondary Metrics */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl px-3 py-2.5 bg-[#F8FAFC] dark:bg-[#0B1120]/80 border border-[#E2E8F0] dark:border-white/8">
                <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  Pump Shaft
                </div>
                <div className="font-mono text-[17px] font-bold text-[#0F172A] dark:text-white tabular-nums mt-0.5">
                  {result.pumpHp} HP
                </div>
              </div>
              <div className="rounded-xl px-3 py-2.5 bg-[#F8FAFC] dark:bg-[#0B1120]/80 border border-[#E2E8F0] dark:border-white/8">
                <div className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  Total Head (TDH)
                </div>
                <div className="font-mono text-[17px] font-bold text-[#0284C7] dark:text-[#0EA5E9] tabular-nums mt-0.5">
                  {result.tdhM.toFixed(1)} m
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Divided Trust Card */}
          <div className="mt-3 rounded-2xl bg-white dark:bg-[#111827]/90 border border-[#E2E8F0] dark:border-white/10 grid grid-cols-3 divide-x divide-[#E2E8F0] dark:divide-white/8 shadow-xs">
            <div className="py-2.5 px-2 flex flex-col items-center justify-center text-center gap-1">
              <span className="w-7.5 h-7.5 rounded-lg bg-[#FFF7ED] dark:bg-[#F97316]/12 border border-[#FED7AA] dark:border-[#F97316]/25 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-[#C2410C] dark:text-[#FFA233]" />
              </span>
              <span className="text-[11px] font-semibold text-[#334155] dark:text-slate-300 whitespace-nowrap">
                3 min Sizing
              </span>
            </div>
            <div className="py-2.5 px-2 flex flex-col items-center justify-center text-center gap-1">
              <span className="w-7.5 h-7.5 rounded-lg bg-[#F0F9FF] dark:bg-[#0EA5E9]/12 border border-[#BAE6FD] dark:border-[#0EA5E9]/25 flex items-center justify-center">
                <BadgeCheck className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#0EA5E9]" />
              </span>
              <span className="text-[11px] font-semibold text-[#334155] dark:text-slate-300 whitespace-nowrap">
                ±1.5% Accuracy
              </span>
            </div>
            <div className="py-2.5 px-2 flex flex-col items-center justify-center text-center gap-1">
              <span className="w-7.5 h-7.5 rounded-lg bg-[#ECFDF5] dark:bg-[#10B981]/12 border border-[#A7F3D0] dark:border-[#10B981]/25 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#10B981]" />
              </span>
              <span className="text-[11px] font-semibold text-[#334155] dark:text-slate-300 whitespace-nowrap">
                Vendor-Neutral
              </span>
            </div>
          </div>

          {/* Mobile Footer */}
          <footer className="mt-auto pt-4 pb-4">
            <div className="pt-3.5 border-t border-[#E2E8F0] dark:border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0 leading-snug">
                <div className="text-[10.5px] text-[#64748B] dark:text-slate-400">
                  Designed &amp; Engineered by
                </div>
                <div className="text-[12.5px] font-bold text-[#0F172A] dark:text-white truncate">
                  Mohamed Magdy
                </div>
                <div className="text-[10.5px] text-[#64748B] dark:text-slate-400">
                  Lead Product Architect
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenDossier}
                data-testid="contact-architect-btn-mobile"
                className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-white/12 text-[12px] font-semibold text-[#0F172A] dark:text-white hover:border-[#F97316] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <AtSign className="w-3.5 h-3.5 text-[#C2410C] dark:text-[#FFA233]" />
                <span>Contact Architect</span>
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
