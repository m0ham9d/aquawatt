import { useMemo } from 'react';
import { AlertTriangle, GitBranch } from 'lucide-react';
import { PUMP_CURVE_DISCLAIMER_EN } from '../lib/calculations';
import type { ScreenId, SizingInputs, SizingResult } from '../types/solar';
import { AnimatedNumber } from './AnimatedNumber';
import { BlockersBanner } from './common';
import {
  AcFlowConnector,
  DcFlowConnector,
  HydraulicFlowConnector,
} from './topology/FlowConnectors';
import {
  BoreholeDriveNode,
  HydraulicDeliveryNode,
  PowerConversionNode,
  PvGeneratorNode,
} from './topology/TopologyNodes';
import { TopologySummaryStrip } from './topology/TopologySummaryStrip';

interface TopologyScreenProps {
  inputs: SizingInputs;
  result: SizingResult;
  onNavigate: (screen: ScreenId) => void;
}

export function TopologyScreen({ inputs, result, onNavigate }: TopologyScreenProps) {
  const vocSafe = result.stringVocCold <= result.vfdSpec.maxVocV;
  const vdOk = !result.voltageDropWarning;

  const hydraulicDurationSec = useMemo(
    () => Math.max(0.45, Math.min(2.6, 22 / Math.max(4, result.designFlowM3Hr))),
    [result.designFlowM3Hr]
  );

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] eng-grid-bg min-h-screen pb-14 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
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
              Preliminary Estimate
            </span>
          </div>
        </div>

        {!result.feasible && (
          <BlockersBanner
            blockers={result.blockersEn}
            testId="topology-blockers-banner"
          />
        )}

        <section className="surface-card rounded-2xl p-5 sm:p-7 lg:p-8 dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
          <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-4 lg:gap-0">
            <PvGeneratorNode result={result} />
            <DcFlowConnector
              cableAreaMm2={result.cableAreaMm2}
              dcHomerunMeters={result.dcHomerunMeters}
            />
            <PowerConversionNode result={result} />
            <AcFlowConnector
              submersibleCableMeters={result.submersibleCableMeters}
              acCableAreaMm2={result.acCableAreaMm2}
              acCableMeters={result.acCableMeters}
            />
            <BoreholeDriveNode inputs={inputs} result={result} />
            <HydraulicFlowConnector
              pipeLabel={`${inputs.pipeMaterial === 'steel' ? 'Steel' : 'PVC'} ${result.pipeDiameterMm}mm`}
              designFlowM3Hr={result.designFlowM3Hr}
              hydraulicDurationSec={hydraulicDurationSec}
            />
            <HydraulicDeliveryNode inputs={inputs} result={result} />
          </div>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 rounded-xl bg-[#F8FAFC] dark:bg-slate-950/70 border border-[#E2E8F0] dark:border-slate-800/80 px-4 py-3 font-mono text-xs tabular-nums">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1">
                TDH Formula Breakdown
              </div>
              <div className="font-semibold text-[#0EA5E9]">{result.tdhFormula}</div>
            </div>
            <div className="lg:col-span-6 rounded-xl bg-[#F97316]/10 border border-[#F97316]/25 px-4 py-3 flex items-start gap-2.5 text-[11px] leading-snug text-[#9A3412] dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#F97316]" />
              <span>{PUMP_CURVE_DISCLAIMER_EN}</span>
            </div>
          </div>
        </section>

        <TopologySummaryStrip
          inputs={inputs}
          result={result}
          vdOk={vdOk}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
