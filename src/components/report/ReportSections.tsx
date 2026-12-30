import { ResponsiveContainer, LineChart, Line, ReferenceLine, ReferenceDot } from 'recharts';
import { AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react';
import { formatEgp } from '../../lib/calculations';
import type { ReportTranslation } from '../../lib/i18n/reportTranslations';
import type { ReportSettings, SizingInputs, SizingResult } from '../../types/solar';

interface ReportSectionsProps {
  inputs: SizingInputs;
  result: SizingResult;
  settings: ReportSettings;
  copy: ReportTranslation;
  breakEvenMonth: number | null;
}

export function ReportSections({
  inputs,
  result,
  settings,
  copy,
  breakEvenMonth,
}: ReportSectionsProps) {
  const ArrowIcon = copy.dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <>
      <section className="print-avoid-break grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[10px] font-semibold text-[#64748B]">{copy.pvArrayLabel}</div>
          <div dir="ltr" className="mt-1 font-mono text-lg font-bold text-[#F97316] tabular-nums">{result.arrayKw.toFixed(2)} kWp</div>
          <div dir="ltr" className="font-mono text-[10px] text-[#64748B] tabular-nums mt-0.5">{result.panelCount} × {result.panelSpec.watt}W</div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[10px] font-semibold text-[#64748B]">{copy.pumpShaftLabel}</div>
          <div dir="ltr" className="mt-1 font-mono text-lg font-bold text-[#0F172A] tabular-nums">{result.pumpHp} HP</div>
          <div dir="ltr" className="font-mono text-[10px] text-[#64748B] tabular-nums mt-0.5">{result.pumpKw} kW / VFD {result.vfdKw}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[10px] font-semibold text-[#64748B]">{copy.totalHeadLabel}</div>
          <div dir="ltr" className="mt-1 font-mono text-lg font-bold text-[#0EA5E9] tabular-nums">{result.tdhM.toFixed(1)} m</div>
          <div dir="ltr" className="font-mono text-[10px] text-[#64748B] tabular-nums mt-0.5">{inputs.dailyFlowM3} m³/day</div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0B1120] text-white">
          <div className="text-[10px] font-semibold text-slate-400">{copy.paybackLabel}</div>
          <div className="mt-1 text-lg font-bold text-[#F97316] tabular-nums flex items-baseline gap-1.5">
            <span dir="ltr" className="font-mono">{result.paybackYears.toFixed(1)}</span>
            <span className={copy.dir === 'rtl' ? 'font-arabic text-base tracking-normal' : 'font-mono'}>{copy.yearsUnit}</span>
          </div>
          <div className={`${copy.dir === 'rtl' ? 'font-arabic text-[10.5px] tracking-normal' : 'font-mono text-[10px]'} font-semibold text-[#10B981] mt-0.5`}>
            {breakEvenMonth ? `${copy.monthPrefix} ${breakEvenMonth}` : copy.verifiedBadge}
          </div>
        </div>
      </section>

      <div className="print-avoid-break rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 flex items-start gap-2 text-[10.5px] leading-snug text-[#9A3412]">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F97316]" />
        <span>
          <strong className="me-1">
            {copy.pumpCurveNoticePrefix} (<span dir="ltr" className="font-mono">{result.pumpHp} HP · {result.designFlowM3Hr.toFixed(1)} m³/h @ {result.tdhM.toFixed(2)} m</span>):
          </strong>
          {copy.pumpCurveNoticeBody}
        </span>
      </div>

      {(settings.showTopology || settings.showRoiChart) && (
        <section className="print-avoid-break grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          {settings.showTopology && (
            <div className={`p-4 rounded-xl border border-[#E2E8F0] bg-white ${settings.showRoiChart ? 'sm:col-span-7' : 'sm:col-span-12'}`}>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-xs font-bold text-[#0F172A]">{copy.topologyTitle}</h3>
                <span dir="ltr" className="font-mono text-[10px] font-semibold text-[#0EA5E9] tabular-nums">
                  {result.stringsCount}S×{result.panelsPerString}P · Vmp {result.stringVmpHot.toFixed(0)}V
                </span>
              </div>
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="text-[10px] font-bold text-[#0F172A]">{copy.topologyPv}</div>
                  <div dir="ltr" className="font-mono text-[9.5px] text-[#64748B] mt-0.5">{result.arrayKw.toFixed(2)} kWp</div>
                </div>
                <ArrowIcon className="w-3 h-3 text-[#F97316] shrink-0" />
                <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="text-[10px] font-bold text-[#0F172A]">{copy.topologyVfd}</div>
                  <div dir="ltr" className="font-mono text-[9.5px] text-[#64748B] mt-0.5">{result.vfdKw} kW</div>
                </div>
                <ArrowIcon className="w-3 h-3 text-[#0EA5E9] shrink-0" />
                <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="text-[10px] font-bold text-[#0F172A]">{copy.topologyPump}</div>
                  <div dir="ltr" className="font-mono text-[9.5px] text-[#64748B] mt-0.5">{result.pumpHp} HP</div>
                </div>
                <ArrowIcon className="w-3 h-3 text-[#10B981] shrink-0" />
                <div className="flex-1 text-center py-2 px-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="text-[10px] font-bold text-[#0F172A]">{copy.topologyTdh}</div>
                  <div dir="ltr" className="font-mono text-[9.5px] text-[#64748B] mt-0.5">{result.tdhM.toFixed(1)}m</div>
                </div>
              </div>
            </div>
          )}

          {settings.showRoiChart && (
            <div className={`p-4 rounded-xl border border-[#E2E8F0] bg-white flex flex-col justify-between ${settings.showTopology ? 'sm:col-span-5' : 'sm:col-span-12'}`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#0F172A]">{copy.roiTitle}</h3>
                {breakEvenMonth !== null && (
                  <span dir="ltr" className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[9.5px] font-bold tabular-nums">
                    M{breakEvenMonth}
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between gap-2 mt-2">
                <div>
                  <div className="text-[11px] font-bold text-[#0F172A]">{copy.roiNetSavings}</div>
                  <div dir="ltr" className="font-mono text-[10.5px] font-bold text-[#10B981] tabular-nums">
                    +{formatEgp(result.fiveYearNetSavingsEgp, true)} {copy.currency}
                  </div>
                </div>
                <div className="h-12 w-28 shrink-0" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={result.roiSeries} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                      <Line type="monotone" dataKey="solarCumulative" stroke="#10B981" strokeWidth={2} dot={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey="dieselCumulative" stroke="#F97316" strokeWidth={1.6} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                      {breakEvenMonth !== null && result.breakEvenPoint && (
                        <>
                          <ReferenceLine x={breakEvenMonth} stroke="#0EA5E9" strokeOpacity={0.35} strokeDasharray="2 2" />
                          <ReferenceDot x={breakEvenMonth} y={result.breakEvenPoint.solarCumulative} r={3} fill="#10B981" stroke="#FFFFFF" strokeWidth={1} />
                        </>
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {settings.showFormulas && (
        <section className="print-avoid-break rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="text-[10.5px] font-bold text-[#0EA5E9]">{copy.formulasTitle}</h3>
            <span dir="ltr" className="font-mono text-[9.5px] text-[#64748B] tabular-nums">
              T_amb {result.ambientTempC}°C · T_cell {result.cellTempC.toFixed(1)}°C · R_Cu {result.copperResistivityAtTemp.toFixed(4)} Ω·mm²/m
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[10.5px] tabular-nums">
            <div>
              <div className={`font-bold text-[#0F172A] ${copy.dir === 'rtl' ? 'font-arabic tracking-normal' : 'font-mono'}`}>{copy.tdhLabel}</div>
              <div dir="ltr" className="font-mono text-[#475569] mt-0.5">{result.tdhFormula}</div>
            </div>
            <div>
              <div className={`font-bold text-[#0F172A] ${copy.dir === 'rtl' ? 'font-arabic tracking-normal' : 'font-mono'}`}>{copy.hydEnergyLabel}</div>
              <div dir="ltr" className="font-mono text-[#475569] mt-0.5">
                ({inputs.dailyFlowM3}×{result.tdhM.toFixed(2)})÷(367×{(inputs.pumpEfficiencyPct / 100).toFixed(2)}) = <strong>{result.hydraulicEnergyKwh.toFixed(2)}</strong>
              </div>
            </div>
            <div>
              <div className={`font-bold text-[#0F172A] ${copy.dir === 'rtl' ? 'font-arabic tracking-normal' : 'font-mono'}`}>{copy.pvReqLabel}</div>
              <div dir="ltr" className="font-mono text-[#475569] mt-0.5">
                {result.totalDailyEnergyKwh.toFixed(1)}÷({inputs.psh}×{inputs.deratingFactor.toFixed(2)}) = <strong>{result.requiredPvKw.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
