import { ShieldCheck } from 'lucide-react';
import { formatEgp } from '../../lib/calculations';
import type { ReportTranslation } from '../../lib/i18n/reportTranslations';
import type { ReportSettings, SizingResult } from '../../types/solar';

interface ReportBomTableProps {
  result: SizingResult;
  settings: ReportSettings;
  copy: ReportTranslation;
  docRef: string;
  projectName?: string;
}

export function ReportBomTable({ result, settings, copy, docRef, projectName }: ReportBomTableProps) {
  const isAr = copy.lang === 'ar';
  const displayEngineer = settings.engineerName || projectName || '';

  return (
    <>
      <section className="print-avoid-break">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
          <h3 className="text-sm font-bold text-[#0F172A]">{copy.bomTitle}</h3>
          <span className="text-[10px] font-medium text-[#64748B]">{copy.bomBadge}</span>
        </div>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#F1F5F9] text-[10px] text-[#64748B]">
              <th className="py-2 text-start font-semibold">{copy.bomColComponent}</th>
              <th className="py-2 px-2 text-start font-semibold">{copy.bomColSpec}</th>
              <th className="py-2 text-end font-semibold">{settings.showCost ? copy.bomColEstimate : copy.bomColQty}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {result.bom.map((item) => {
              const name = isAr ? item.nameAr : item.nameEn;
              const spec = isAr ? item.specAr : item.specEn;
              const unit = isAr ? item.unitAr : item.unitEn;
              return (
                <tr key={item.id} className="print-avoid-break">
                  <td className="py-2 font-semibold text-[#0F172A] pe-2">
                    {name}{' '}
                    <span className="font-mono font-normal text-[#64748B] text-[10.5px] tabular-nums">
                      ({item.qty} {unit})
                    </span>
                  </td>
                  <td className="py-2 px-2 text-[10px] text-[#64748B]">{spec}</td>
                  <td dir="ltr" className="py-2 text-end font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                    {settings.showCost ? `${formatEgp(item.totalPriceEgp)} ${copy.currency}` : `${item.qty} ${unit}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="pt-3 mt-1 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B]">{copy.bomExcludes}</span>
          {settings.showCost && (
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-[11px] font-medium text-[#64748B]">{copy.bomTotalCapex}</span>
              <span dir="ltr" className="font-mono text-lg font-bold text-[#F97316]">
                {formatEgp(result.totalCostEgp)} {copy.currency}
              </span>
            </div>
          )}
        </div>
      </section>

      <footer className="print-avoid-break pt-4 border-t border-[#E2E8F0] text-[10px] text-[#64748B] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex items-start gap-2 max-w-md">
          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
          <p>{copy.footerDisclaimer}</p>
        </div>
        <div className={`${isAr ? 'sm:text-left' : 'sm:text-right'} shrink-0`}>
          <div className="font-bold text-[#0F172A]">{displayEngineer}</div>
          <div dir="ltr" className="font-mono text-[9.5px] text-[#94A3B8]">{copy.refLabel}: {docRef}</div>
        </div>
      </footer>
    </>
  );
}
