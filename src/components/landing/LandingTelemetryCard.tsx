import { motion } from 'framer-motion';
import type { SizingResult } from '../../types/solar';
import type { LandingStatusMeta } from './landingHelpers';

interface LandingTelemetryCardProps {
  telemetryTitle: string;
  result: SizingResult;
  status: LandingStatusMeta;
}

export function LandingTelemetryCard({
  telemetryTitle,
  result,
  status,
}: LandingTelemetryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.46, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="col-span-6"
    >
      <div className="ms-auto w-full max-w-[530px] rounded-[20px] p-6 bg-white/92 dark:bg-[#0F1622]/86 backdrop-blur-xl border border-white/90 dark:border-white/12 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.22)] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#EA580C] dark:bg-[#FF9E2C] shrink-0" />
            <span className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#0F172A] dark:text-slate-200 truncate">
              Live Telemetry // {telemetryTitle}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${status.statusPillClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${status.statusDotClass}`} />
            <span>{status.statusLabelDesktop}</span>
          </span>
        </div>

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

        <div className="flex items-center justify-between gap-2 font-mono text-[11.5px]">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B]/80 border border-[#E2E8F0] dark:border-white/10 text-[#0F172A] dark:text-slate-200 font-semibold tabular-nums whitespace-nowrap">
              Cold Voc: {result.stringVocCold.toFixed(0)}V
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-md border font-semibold tabular-nums whitespace-nowrap ${status.dvBadgeClass}`}
            >
              ΔV {result.voltageDropPct.toFixed(2)}%
            </span>
          </div>
          <span className="text-[#334155] dark:text-slate-300 font-semibold tabular-nums whitespace-nowrap">
            ROI:{' '}
            {!result.financeApplicable
              ? 'N/A'
              : result.paybackStatus === 'immediate'
              ? 'Immediate'
              : result.paybackYears === null
              ? 'No 5Y PB'
              : `${result.paybackYears.toFixed(1)} Yrs`}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
