import { motion } from 'framer-motion';
import { AtSign, BadgeCheck, CheckCircle2, Clock, Network, Zap } from 'lucide-react';
import type { ScreenId, SizingResult } from '../../types/solar';
import { HERO_IMAGE, LandingStatusMeta } from './landingHelpers';
import { LandingTelemetryCard } from './LandingTelemetryCard';

interface LandingDesktopProps {
  isDark: boolean;
  imgError: boolean;
  onImgError: () => void;
  telemetryTitle: string;
  result: SizingResult;
  status: LandingStatusMeta;
  onNavigate: (screen: ScreenId) => void;
  onOpenDossier: () => void;
}

export function LandingDesktop({
  isDark,
  imgError,
  onImgError,
  telemetryTitle,
  result,
  status,
  onNavigate,
  onOpenDossier,
}: LandingDesktopProps) {
  return (
    <section className="hidden lg:flex relative w-full min-h-screen flex-col justify-between overflow-hidden">
      {!imgError ? (
        <img
          src={HERO_IMAGE}
          alt="Agricultural solar array beside an irrigation canal"
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={onImgError}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-300 ${
            isDark
              ? 'opacity-80 brightness-[0.82] contrast-[1.06] saturate-[1.05]'
              : 'opacity-85 brightness-[1.28] contrast-[0.88] saturate-[0.95]'
          }`}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#E0F2FE] dark:from-[#070B12] dark:via-[#0D1422] dark:to-[#1C1917]" />
      )}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'linear-gradient(96deg, rgba(7,11,18,0.96) 0%, rgba(8,13,22,0.88) 38%, rgba(11,17,32,0.50) 68%, rgba(11,17,32,0.22) 100%)'
            : 'linear-gradient(96deg, rgba(255,255,255,0.97) 0%, rgba(248,250,252,0.90) 40%, rgba(224,242,254,0.46) 72%, rgba(186,230,253,0.20) 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'linear-gradient(180deg, rgba(7,11,18,0.68) 0%, rgba(7,11,18,0) 24%, rgba(7,11,18,0) 70%, rgba(7,11,18,0.72) 100%)'
            : 'linear-gradient(180deg, rgba(240,249,255,0.72) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 74%, rgba(224,242,254,0.34) 100%)',
        }}
      />

      <div className="h-[88px] shrink-0" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 xl:px-8 py-8 my-auto">
        <div className="grid grid-cols-12 gap-8 xl:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#111827]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 shadow-xs mb-5 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] dark:bg-[#0EA5E9] shrink-0" />
              <span className="font-mono text-[11px] font-semibold tracking-[0.09em] uppercase text-[#334155] dark:text-slate-300">
                Preliminary Solar Pumping Estimator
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
              topology, and preliminary design estimate PDFs built for agricultural EPCs and engineers.
            </p>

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

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/88 dark:bg-[#0F1622]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-medium text-[#1E293B] dark:text-slate-200 whitespace-nowrap shadow-xs">
                <Clock className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FF9E2C] shrink-0" />
                <span>Avg. Sizing Time: 3 min</span>
              </div>
              <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/88 dark:bg-[#0F1622]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-medium text-[#1E293B] dark:text-slate-200 whitespace-nowrap shadow-xs">
                <BadgeCheck className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#0EA5E9] shrink-0" />
                <span>Preliminary design estimate</span>
              </div>
              <div className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/88 dark:bg-[#0F1622]/78 backdrop-blur-md border border-[#E2E8F0] dark:border-white/12 text-[11.5px] font-medium text-[#1E293B] dark:text-slate-200 whitespace-nowrap shadow-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#10B981] shrink-0" />
                <span>100% Vendor-Neutral</span>
              </div>
            </div>
          </motion.div>

          <LandingTelemetryCard
            telemetryTitle={telemetryTitle}
            result={result}
            status={status}
          />
        </div>
      </div>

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
  );
}
