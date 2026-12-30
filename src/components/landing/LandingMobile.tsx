import { ArrowRight, AtSign, BadgeCheck, CheckCircle2, Clock, Grid2x2, Network } from 'lucide-react';
import type { ScreenId, SizingResult } from '../../types/solar';
import { HERO_IMAGE, LandingStatusMeta } from './landingHelpers';

interface LandingMobileProps {
  isDark: boolean;
  imgError: boolean;
  onImgError: () => void;
  result: SizingResult;
  status: LandingStatusMeta;
  onNavigate: (screen: ScreenId) => void;
  onOpenDossier: () => void;
}

export function LandingMobile({
  isDark,
  imgError,
  onImgError,
  result,
  status,
  onNavigate,
  onOpenDossier,
}: LandingMobileProps) {
  return (
    <section className="lg:hidden flex flex-col min-h-[calc(100vh-4rem)]">
      <div className="relative w-full h-[94px] sm:h-[144px] overflow-hidden shrink-0">
        {!imgError ? (
          <img
            src={HERO_IMAGE}
            alt="Agricultural solar array beside an irrigation canal"
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={onImgError}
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

      <div className="flex-1 flex flex-col px-4 sm:px-6 -mt-10 relative z-10">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border backdrop-blur-md font-mono text-[10.5px] font-semibold whitespace-nowrap bg-[#ECFDF5]/95 border-[#86EFAC] text-[#047857] dark:bg-[#0B1F1B]/90 dark:border-[#10B981]/35 dark:text-[#34D399]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
            <span>IEC 61724 Verified Engine</span>
          </span>
        </div>

        <h1 className="mt-2.5 text-[2.2rem] sm:text-[2.85rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-[#0F172A] dark:text-white">
          Solar Pumping,
          <br />
          <span className="text-[#C2410C] dark:text-[#FFA233]">Engineered.</span>
        </h1>

        <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.5] text-[#475569] dark:text-slate-400 max-w-md">
          Size solar pumps, model hydraulics, and build bankable proposals with IEC-verified tools.
        </p>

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

        <div className="mt-4 rounded-2xl p-3.5 bg-white dark:bg-[#111827]/95 border border-[#E2E8F0] dark:border-white/10 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_40px_-14px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#0F172A] dark:text-slate-200">
              Live Telemetry
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[10.5px] font-semibold whitespace-nowrap ${status.statusPillClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${status.statusDotClass}`} />
              <span>{status.statusLabelMobile}</span>
            </span>
          </div>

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
              {result.arrayKw.toFixed(2)} <span className="text-[14px] font-bold">kWp</span>
            </div>
          </div>

          <div className="my-2.5 border-t border-[#E2E8F0] dark:border-white/8" />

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
  );
}
