import { AlertTriangle, ArrowRight, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PUMP_CURVE_DISCLAIMER_EN } from '../../lib/calculations';
import type { ScreenId, SizingResult } from '../../types/solar';
import { AnimatedNumber } from '../AnimatedNumber';
import { MpptRangeBar } from './MpptRangeBar';

interface LiveOutputDeckProps {
  result: SizingResult;
  isOptimal: boolean;
  vdOk: boolean;
  vocSafe: boolean;
  frictionWarning: boolean;
  onNavigate: (screen: ScreenId) => void;
  onCloseSheet?: () => void;
}

export function LiveOutputDeck({
  result,
  isOptimal,
  vdOk,
  vocSafe,
  frictionWarning,
  onNavigate,
  onCloseSheet,
}: LiveOutputDeckProps) {
  const pressureBar = result.tdhM * 0.0980665;
  const goTo = (screen: ScreenId) => {
    onCloseSheet?.();
    onNavigate(screen);
  };

  return (
    <div className="space-y-4">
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
          <span>
            {!result.feasible
              ? 'Infeasible Design'
              : isOptimal && vdOk && !frictionWarning
              ? 'Within Modeled Bounds'
              : 'Review Required'}
          </span>
        </span>
      </div>

      <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#DCE5F0] dark:border-[#1E293B] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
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
              <AnimatedNumber value={result.arrayKw} decimals={2} /> <span className="text-[20px] xl:text-[22px]">kWp</span>
            </div>
          </div>
        </div>
        <div
          data-testid="calculator-pv-formula"
          className="pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B] font-mono text-[10.5px] text-[#475569] dark:text-slate-400 tabular-nums break-words"
        >
          <span className="font-semibold text-[#0F172A] dark:text-slate-200 me-1.5">PV_req:</span>
          {result.pvFormula}
          <span className="block text-[9.5px] text-[#64748B] dark:text-slate-500 mt-0.5">
            η_motor = {result.motorEff.toFixed(2)}, η_VFD = {result.vfdEff.toFixed(2)} (UNVERIFIED — confirm with datasheet)
          </span>
        </div>
      </div>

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
            <AnimatedNumber value={result.tdhM} decimals={1} /> m <span className="text-[16px] xl:text-[18px]">TDH</span>
          </div>
          <div className="mt-1.5 font-mono text-[11.5px] text-[#334155] dark:text-slate-300 tabular-nums">
            Peak Flow: <AnimatedNumber value={result.designFlowM3Hr} decimals={1} /> m³/h
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-[#64748B] dark:text-slate-500 tabular-nums">
            Pressure: <AnimatedNumber value={pressureBar} decimals={1} /> bar
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 font-mono text-[11.5px]">
        <div className={`h-10 px-3 rounded-lg border flex items-center justify-between gap-2 ${
          vocSafe ? 'bg-[#F8FAFC] dark:bg-[#0B101A] border-[#DCE5F0] dark:border-[#1E293B] text-[#0F172A] dark:text-slate-200' : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300'
        }`}>
          <span className="font-sans text-[11.5px] font-medium text-[#475569] dark:text-slate-400">Cold Voc</span>
          <span className="font-bold tabular-nums"><AnimatedNumber value={result.stringVocCold} decimals={0} suffix="V" /></span>
        </div>
        <div className={`h-10 px-3 rounded-lg border flex items-center justify-between gap-2 ${
          vdOk ? 'bg-[#F8FAFC] dark:bg-[#0B101A] border-[#DCE5F0] dark:border-[#1E293B]' : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-500/45 animate-amber-alert-pulse'
        }`}>
          <span className="font-sans text-[11.5px] font-medium text-[#475569] dark:text-slate-400">Voltage Drop</span>
          <span className={`font-bold tabular-nums ${vdOk ? 'text-[#047857] dark:text-[#34D399]' : 'text-[#C2410C] dark:text-[#FFA233]'}`}>
            ΔV <AnimatedNumber value={result.voltageDropPct} decimals={2} suffix="%" />
          </span>
        </div>
      </div>

      <div className={`rounded-lg px-3 py-2.5 border flex flex-col gap-2 text-[11.5px] leading-snug ${
        isOptimal && vdOk ? 'bg-[#ECFDF5]/60 dark:bg-[#052E23]/40 border-[#A7F3D0]/80 dark:border-[#10B981]/25 text-[#065F46] dark:text-emerald-200'
        : result.validation.level === 'critical' ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200'
        : 'bg-[#FFF7ED] dark:bg-[#231914] border-[#FDBA74]/60 dark:border-[#F97316]/45 text-[#9A3412] dark:text-amber-200 animate-amber-alert-pulse'
      }`}>
        <div className="flex items-start gap-2">
          {isOptimal && vdOk ? <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-[#10B981] shrink-0 mt-0.5" />
          : result.validation.level === 'critical' ? <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          : <AlertTriangle className="w-4 h-4 text-[#C2410C] dark:text-[#FFA233] shrink-0 mt-0.5" />}
          <div className="min-w-0">
            <span className="font-mono text-[10.5px] font-semibold mr-1.5 tabular-nums">
              [Vmp@<AnimatedNumber value={result.cellTempC} decimals={0} />°C: <AnimatedNumber value={result.stringVmpHot} decimals={0} suffix="V" />]
            </span>
            <span>
              {!result.feasible ? result.blockersEn[0]
              : result.pipeInfeasible || result.pipeVelocityWarning ? result.validation.detailEn
              : result.voltageDropWarning ? `DC Voltage Drop alert at ${result.ambientTempC}°C: ${result.voltageDropPct.toFixed(2)}% exceeds 2.5% limit (cable: ${result.cableAreaMm2} mm²).`
              : result.mpptStatus === 'low' ? `MPPT alert at ${result.cellTempC.toFixed(0)}°C cell temp: Vmp_hot (${result.stringVmpHot.toFixed(0)}V) falls below VFD min (${result.vfdSpec.mpptMinV}V).`
              : isOptimal ? `MPPT (${result.cellTempC.toFixed(0)}°C cell), pump margin & DC drop (≤2.5% @ ${result.ambientTempC}°C) are within modeled bounds.`
              : result.validation.titleEn}
            </span>
          </div>
        </div>
        {result.mpptStatus === 'low' && (
          <MpptRangeBar vmpHot={result.stringVmpHot} mpptMin={result.vfdSpec.mpptMinV} mpptMax={result.vfdSpec.mpptMaxV} maxVoc={result.vfdSpec.maxVocV} />
        )}
      </div>

      <div className="pt-1 space-y-2.5">
        <button
          type="button"
          onClick={() => goTo('report')}
          className="w-full h-[46px] rounded-full bg-[#C2410C] hover:bg-[#9A3412] dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] text-white dark:text-[#0B1120] text-[13.5px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(194,65,12,0.5)] dark:shadow-[0_10px_28px_-8px_rgba(255,162,51,0.4)] transition-colors cursor-pointer"
        >
          <span>Generate Preliminary PDF Estimate</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => goTo('topology')}
          className="w-full h-[42px] rounded-full bg-[#F8FAFC] hover:bg-[#EFF6FF] dark:bg-[#0B101A] dark:hover:bg-[#162032] border border-[#CBD5E1] dark:border-[#1E293B] text-[#0284C7] dark:text-[#38BDF8] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Inspect Live Vector Schematic Topology</span>
        </button>
      </div>
    </div>
  );
}
