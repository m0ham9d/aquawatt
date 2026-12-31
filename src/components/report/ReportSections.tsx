import { ResponsiveContainer, LineChart, Line, ReferenceLine, ReferenceDot } from 'recharts';
import { AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react';
import { formatEgp, formatSignedEgp } from '../../lib/calculations';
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

  const isAr = copy.lang === 'ar';
  const valLevel = result.validation.level;
  const valStatusLabel =
    valLevel === 'critical'
      ? copy.validationStatusCritical
      : valLevel === 'warning'
      ? copy.validationStatusWarning
      : copy.validationStatusOptimal;
  const valTitle = isAr ? result.validation.titleAr : result.validation.titleEn;
  const valWarnings = isAr ? result.validation.warningsAr : result.validation.warningsEn;
  const valDetail = isAr ? result.validation.detailAr : result.validation.detailEn;
  const valStyles =
    valLevel === 'critical'
      ? 'bg-rose-50 border-rose-300 text-rose-900'
      : valLevel === 'warning'
      ? 'bg-amber-50 border-amber-300 text-amber-900'
      : 'bg-emerald-50 border-emerald-300 text-emerald-900';

  return (
    <>
      {!result.feasible && (
        <section
          role="alert"
          data-testid="report-blockers-box"
          className="print-avoid-break rounded-xl border-2 border-rose-400 bg-rose-50 px-4 py-3 text-[11px] leading-snug text-rose-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <strong className="text-[11.5px] font-bold">{copy.blockersBoxTitle}</strong>
            <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9.5px] font-bold">
              {copy.infeasibleBadge}
            </span>
          </div>
          <ul className="mt-1 list-disc ps-5 space-y-0.5 text-[10.5px]">
            {(isAr ? result.blockersAr : result.blockersEn).map((b, idx) => (
              <li key={idx}>{b}</li>
            ))}
          </ul>
        </section>
      )}

      <section
        data-testid="report-validation-box"
        className={`print-avoid-break rounded-xl border px-4 py-3 text-[11px] leading-snug ${valStyles}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <strong className="text-[11.5px] font-bold">{copy.validationBoxTitle}</strong>
          <span className="px-2 py-0.5 rounded-full bg-white/80 border border-current text-[9.5px] font-bold">
            {copy.validationLevelPrefix}: {valStatusLabel} (<span dir="ltr" className="font-mono">{valLevel}</span>)
          </span>
        </div>
        <div className="font-semibold text-[10.5px]">{valTitle}</div>
        {valWarnings.length > 0 ? (
          <ul className="mt-1.5 list-disc ps-5 space-y-0.5 text-[10.5px]">
            {valWarnings.map((warning, idx) => (
              <li key={idx}>{warning}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[10.5px]">{valDetail}</p>
        )}
      </section>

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
          <div className="mt-1 text-lg font-bold text-[#F97316] tabular-nums flex items-baseline gap-1.5 leading-tight">
            {!result.financeApplicable ? (
              <span className="text-xs font-semibold text-slate-200">{copy.financeNotApplicable}</span>
            ) : result.paybackStatus === 'immediate' ? (
              <span className="text-sm font-bold text-[#34D399]">{copy.paybackImmediate}</span>
            ) : result.paybackStatus === 'no_payback' || result.paybackYears === null ? (
              <span className="text-[11px] font-bold text-amber-300 leading-snug">{copy.paybackNoFiveYear}</span>
            ) : (
              <>
                <span dir="ltr" className="font-mono">{result.paybackYears.toFixed(1)}</span>
                <span className={copy.dir === 'rtl' ? 'font-arabic text-base tracking-normal' : 'font-mono'}>{copy.yearsUnit}</span>
              </>
            )}
          </div>
          <div className={`${copy.dir === 'rtl' ? 'font-arabic text-[10.5px] tracking-normal' : 'font-mono text-[10px]'} font-semibold text-[#10B981] mt-0.5`}>
            {!result.financeApplicable
              ? copy.financeNotApplicable
              : result.paybackStatus === 'immediate'
              ? `${copy.monthPrefix} 0`
              : breakEvenMonth !== null
              ? `${copy.monthPrefix} ${breakEvenMonth}`
              : copy.paybackNoFiveYear}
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
                  {result.panelsPerString}S x {result.stringsCount}P · Vmp {result.stringVmpHot.toFixed(0)}V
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
                {!result.financeApplicable ? (
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[9.5px] font-bold">
                    {copy.financeNotApplicable}
                  </span>
                ) : result.paybackStatus === 'immediate' ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[9.5px] font-bold">
                    {copy.paybackImmediate}
                  </span>
                ) : breakEvenMonth !== null ? (
                  <span dir="ltr" className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[9.5px] font-bold tabular-nums">
                    M{breakEvenMonth}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[9.5px] font-bold">
                    {copy.paybackNoFiveYear}
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between gap-2 mt-2">
                <div>
                  <div className="text-[11px] font-bold text-[#0F172A]">{copy.roiNetSavings}</div>
                  <div
                    dir="ltr"
                    className={`font-mono text-[10.5px] font-bold tabular-nums ${
                      !result.financeApplicable
                        ? 'text-slate-500'
                        : result.fiveYearNetSavingsEgp >= 0
                        ? 'text-[#10B981]'
                        : 'text-[#C2410C]'
                    }`}
                  >
                    {result.financeApplicable
                      ? `${formatSignedEgp(result.fiveYearNetSavingsEgp, true)} ${copy.currency}`
                      : copy.financeNotApplicable}
                  </div>
                  <div className="text-[9px] text-[#64748B] mt-0.5">
                    {copy.roiIrrLabel}:{' '}
                    <span dir="ltr" className="font-mono font-semibold text-[#0F172A]">
                      {!result.financeApplicable
                        ? copy.financeNotApplicable
                        : result.irrPct === null
                        ? result.paybackStatus === 'immediate'
                          ? copy.paybackImmediate
                          : copy.financeNotApplicable
                        : `${result.irrPct.toFixed(1)}%`}
                    </span>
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
              <p className="mt-2 pt-1.5 border-t border-[#F1F5F9] text-[8.5px] leading-snug text-[#64748B]">
                {copy.roiAssumptionsNote} (<span dir="ltr" className="font-mono">{formatEgp(result.dieselGensetCapexEgp)} {copy.currency}</span>)
              </p>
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
              {!inputs.useHazenWilliams && (
                <div className="text-[9px] text-[#64748B] mt-0.5">{copy.frictionRoughEstimateNote}</div>
              )}
            </div>
            <div>
              <div className={`font-bold text-[#0F172A] ${copy.dir === 'rtl' ? 'font-arabic tracking-normal' : 'font-mono'}`}>{copy.hydEnergyLabel}</div>
              <div dir="ltr" className="font-mono text-[#475569] mt-0.5">
                ({inputs.dailyFlowM3}×{result.tdhM.toFixed(2)})÷(367×{(inputs.pumpEfficiencyPct / 100).toFixed(2)}) = <strong>{result.hydraulicEnergyKwh.toFixed(2)}</strong>
              </div>
            </div>
            <div>
              <div className={`font-bold text-[#0F172A] ${copy.dir === 'rtl' ? 'font-arabic tracking-normal' : 'font-mono'}`}>{copy.pvReqLabel}</div>
              <div dir="ltr" className="font-mono text-[#475569] mt-0.5 break-words">
                {result.pvFormula}
              </div>
              <div dir="ltr" className="font-mono text-[9px] text-[#64748B] mt-0.5">
                η_motor = {result.motorEff.toFixed(2)}, η_VFD = {result.vfdEff.toFixed(2)} (UNVERIFIED)
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
