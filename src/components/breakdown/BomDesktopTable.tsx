import { ArrowRight, PackageOpen, RotateCcw } from 'lucide-react';
import { formatEgp } from '../../lib/calculations';
import type { BomItem, ReportLang, ScreenId, SizingResult } from '../../types/solar';
import { EmptyState } from '../common';
import { ReportLangToggle } from '../report/ReportLangToggle';
import { ReportExportButton } from '../report/ReportExportButton';
import { FILTER_TABS, FilterGroup } from './bomFilters';

interface BomDesktopTableProps {
  result: SizingResult;
  filteredBom: BomItem[];
  filter: FilterGroup;
  overrideCount: number;
  reportLang: ReportLang;
  isExporting: boolean;
  exportError: string | null;
  exportDisabled?: boolean;
  exportBlockedReason?: string | null;
  onSelectFilter: (filter: FilterGroup) => void;
  onPriceInput: (itemId: string, rawValue: string) => void;
  onResetBomOverrides: () => void;
  onSelectReportLang: (lang: ReportLang) => void;
  onExportPdf: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function BomDesktopTable({
  result,
  filteredBom,
  filter,
  overrideCount,
  reportLang,
  isExporting,
  exportError,
  exportDisabled = false,
  exportBlockedReason = null,
  onSelectFilter,
  onPriceInput,
  onResetBomOverrides,
  onSelectReportLang,
  onExportPdf,
  onNavigate,
}: BomDesktopTableProps) {
  return (
    <section className="hidden lg:block rounded-[18px] bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-[#DCE5F0] dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] overflow-hidden">
      <div className="px-6 py-5 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#64748B] dark:text-[#94A3B8]">
            Vendor-Neutral Specification
          </div>
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white tracking-tight mt-0.5 flex items-center gap-3">
            <span>Bill of Materials (BOM)</span>
            {overrideCount > 0 && (
              <button
                type="button"
                onClick={onResetBomOverrides}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C2410C]/10 dark:bg-[#FFA233]/15 border border-[#C2410C]/25 dark:border-[#FFA233]/35 font-mono text-[10.5px] font-semibold text-[#C2410C] dark:text-[#FFA233] hover:bg-[#C2410C]/15 dark:hover:bg-[#FFA233]/25 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Prices ({overrideCount})</span>
              </button>
            )}
          </h2>
        </div>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Filter BOM categories">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C2410C] text-white dark:bg-[#FFA233] dark:text-[#0B1120] shadow-xs'
                    : 'bg-[#F1F5F9] dark:bg-[#161F30] border border-[#DCE5F0] dark:border-[#1E293B] text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredBom.length === 0 ? (
        <EmptyState
          icon={<PackageOpen className="w-9 h-9" />}
          title="No components in this category"
          description="Switch back to All Items to inspect the complete solar pumping bill of materials."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC]/80 dark:bg-[#0B101A]/50 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                <th className="py-3.5 ps-6 pe-4 text-start font-semibold">Component</th>
                <th className="py-3.5 px-4 text-start font-semibold">Engineering Spec</th>
                <th className="py-3.5 px-4 text-end font-semibold">Qty</th>
                <th className="py-3.5 px-4 text-end font-semibold">Unit Price (EGP)</th>
                <th className="py-3.5 ps-4 pe-6 text-end font-semibold">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
              {filteredBom.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#161F30]/60 transition-colors">
                  <td className="py-3.5 ps-6 pe-4 font-semibold text-[#0F172A] dark:text-white whitespace-nowrap text-start">
                    {item.nameEn}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#475569] dark:text-slate-400 text-start">
                    {item.specEn}
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono font-semibold text-[#1E293B] dark:text-slate-200 tabular-nums whitespace-nowrap">
                    {item.qty}{' '}
                    <span className="text-[11px] font-normal text-[#64748B] dark:text-slate-400">
                      {item.unitEn}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-end whitespace-nowrap">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      aria-label={`Unit price for ${item.nameEn}`}
                      value={item.unitPriceEgp}
                      onChange={(e) => onPriceInput(item.id, e.target.value)}
                      className="w-28 h-9 px-3 rounded-lg text-end font-mono text-xs font-semibold text-[#C2410C] dark:text-[#FFA233] bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1] dark:border-[#243247] focus:border-[#C2410C] dark:focus:border-[#FFA233] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20 dark:focus:ring-[#FFA233]/25 tabular-nums transition-colors"
                    />
                  </td>
                  <td className="py-3.5 ps-4 pe-6 text-end font-mono font-semibold text-[#0F172A] dark:text-white tabular-nums whitespace-nowrap">
                    {formatEgp(item.totalPriceEgp)}{' '}
                    <span className="text-xs font-normal text-[#64748B] dark:text-slate-400">EGP</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="px-6 py-4 bg-[#F8FAFC]/80 dark:bg-[#0B101A]/60 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#475569] dark:text-slate-300">
              Total System CAPEX
            </span>
            <span className="font-mono text-2xl font-bold text-[#0F172A] dark:text-[#FFA233] tabular-nums">
              {formatEgp(result.totalCostEgp)} EGP
            </span>
            <span className="font-mono text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              · {result.costPerWattEgp.toFixed(1)} EGP/Wp
            </span>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <ReportLangToggle value={reportLang} onChange={onSelectReportLang} />
            <ReportExportButton
              lang={reportLang}
              isExporting={isExporting}
              disabled={exportDisabled}
              onExport={onExportPdf}
            />
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="h-11 px-4 rounded-full border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#101622] hover:border-[#0EA5E9] text-xs font-semibold text-[#0F172A] dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Preview Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {exportBlockedReason && (
          <p
            role="alert"
            dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
            data-testid="breakdown-export-blocked-msg"
            className={`rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 ${
              reportLang === 'ar' ? 'font-arabic tracking-normal' : ''
            }`}
          >
            {exportBlockedReason}
          </p>
        )}
        {exportError && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400 text-end">
            {exportError}
          </p>
        )}
      </div>
    </section>
  );
}
