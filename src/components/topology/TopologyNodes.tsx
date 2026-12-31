import { Droplets, Sun, Waves, Zap } from 'lucide-react';
import type { SizingInputs, SizingResult } from '../../types/solar';
import { AnimatedNumber } from '../AnimatedNumber';
import { CadReticles } from './CadReticles';

interface NodeProps {
  inputs: SizingInputs;
  result: SizingResult;
}

export function PvGeneratorNode({ result }: { result: SizingResult }) {
  return (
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
            {result.panelsPerString}S x {result.stringsCount}P
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B] dark:text-slate-400">Vmp@{result.cellTempC.toFixed(0)}°C</span>
          <span className={`font-bold ${result.mpptStatus === 'low' ? 'text-[#FF7A00]' : ''}`}>
            <AnimatedNumber value={result.stringVmpHot} decimals={0} suffix=" V" />
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B] dark:text-slate-400">Array Area</span>
          <span className="font-bold">{result.arrayAreaM2.toFixed(1)} m²</span>
        </div>
      </div>
    </div>
  );
}

export function PowerConversionNode({ result }: { result: SizingResult }) {
  return (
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
  );
}

export function BoreholeDriveNode({ inputs, result }: NodeProps) {
  return (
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
          <AnimatedNumber value={result.pumpHp} decimals={result.pumpHp % 1 === 0 ? 0 : 1} suffix=" HP" />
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
          <span className="text-[#64748B] dark:text-slate-400">AC Cable</span>
          <span className="font-bold">
            {result.acCableAreaMm2 > 0 ? `${result.acCableAreaMm2} mm²` : '—'} · {result.acCableMeters} m
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B] dark:text-slate-400">Motor I (est.)</span>
          <span className="font-bold">{result.acMotorCurrentEstA.toFixed(1)} A</span>
        </div>
      </div>
    </div>
  );
}

export function HydraulicDeliveryNode({ inputs, result }: NodeProps) {
  const pressureBar = (result.tdhM * 0.0980665).toFixed(1);
  return (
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
          <span className="font-bold">{pressureBar} bar</span>
        </div>
      </div>
    </div>
  );
}
