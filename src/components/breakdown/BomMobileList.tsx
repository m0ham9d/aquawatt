import { PackageOpen, RotateCcw } from 'lucide-react';
import { formatEgp } from '../../lib/calculations';
import type { BomItem, ReportLang, ScreenId, SizingResult } from '../../types/solar';
import { EmptyState } from '../common';
import { ReportLangToggle } from '../report/ReportLangToggle';
import { ReportExportButton } from '../report/ReportExportButton';
import { FILTER_TABS, FilterGroup } from './bomFilters';

interface BomMobileListProps {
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

export function BomMobileList({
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
}: BomMobileListProps) {
  return (
    <>
      <section className="lg:hidden space-y-3">
        <div className="flex items-center gap-3 pt-1">
          <h2 className="text-[17px] font-bold text-[#0F172A] dark:text-white tracking-tight whitespace-nowrap shrink-0">
            Bill of Materials
          </h2>
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1"
            role="tablist"
            aria-label="Filter BOM categories"
          >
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
                      : 'bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] text-[#475569] dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {overrideCount > 0 && (
          <button
            type="button"
            onClick={onResetBomOverrides}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C2410C]/10 dark:bg-[#FFA233]/15 border border-[#C2410C]/25 dark:border-[#FFA233]/35 font-mono text-[11px] font-semibold text-[#C2410C] dark:text-[#FFA233] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Prices ({overrideCount})</span>
          </button>
        )}

        {filteredBom.length === 0 ? (
          <EmptyState
            icon={<PackageOpen className="w-8 h-8" />}
            title="No matching items"
            description="Select All Items to view the full BOM."
          />
        ) : (
          <div className="space-y-3">
            {filteredBom.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl p-4 bg-white dark:bg-[#101622] border border-[#DCE5F0] dark:border-[#1E293B] shadow-[0_4px_14px_-8px_rgba(15,23,42,0.08)] dark:shadow-[0_6px_18px_-10px_rgba(0,0,0,0.5)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-[14.5px] font-bold text-[#0F172A] dark:text-white leading-snug text-start">
                    {item.nameEn}
                  </div>
                  <div className="font-mono text-[14px] font-bold text-[#0F172A] dark:text-white tabular-nums whitespace-nowrap shrink-0 text-end">
                    {formatEgp(item.totalPriceEgp)} EGP
                  </div>
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed text-start">
                  {item.specEn}
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#0B101A] border border-[#CBD5E1] dark:border-[#1E293B] font-mono text-[11px] font-medium text-[#475569] dark:text-slate-300 tabular-nums whitespace-nowrap">
                    QTY: {item.qty}
                    {item.unitEn ? ` ${item.unitEn}` : ''}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                      Unit Price
                    </span>
                    <div className="flex items-center h-9 px-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1] dark:border-[#243247] focus-within:border-[#C2410C] dark:focus-within:border-[#FFA233] focus-within:ring-2 focus-within:ring-[#C2410C]/20 dark:focus-within:ring-[#FFA233]/25 transition-colors">
                      <input
                        type="number"
                        min={0}
                        step={50}
                        aria-label={`Unit price for ${item.nameEn}`}
                        value={item.unitPriceEgp}
                        onChange={(e) => onPriceInput(item.id, e.target.value)}
                        className="w-[68px] text-end bg-transparent font-mono text-xs font-bold text-[#C2410C] dark:text-[#FFA233] focus:outline-none tabular-nums"
                      />
                      <span className="ms-1 font-mono text-[10px] font-medium text-[#64748B] dark:text-slate-400">
                        EGP
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#0D1320]/95 backdrop-blur-xl border-t border-[#DCE5F0] dark:border-[#1E293B] shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_-10px_28px_-12px_rgba(0,0,0,0.65)] px-3.5 py-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#64748B] dark:text-[#94A3B8]">
              Total System CAPEX
            </div>
            <div className="font-mono text-[15px] font-bold text-[#0F172A] dark:text-white tabular-nums leading-tight truncate">
              {formatEgp(result.totalCostEgp)} EGP
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <ReportLangToggle value={reportLang} onChange={onSelectReportLang} compact />
            <ReportExportButton
              lang={reportLang}
              isExporting={isExporting}
              disabled={exportDisabled}
              onExport={onExportPdf}
              className={`h-10 px-3.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-55 disabled:cursor-not-allowed text-white dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] dark:text-[#0B1120] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                reportLang === 'ar' ? 'font-arabic' : ''
              }`}
            />
          </div>
        </div>
        {exportBlockedReason && (
          <p
            role="alert"
            dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
            data-testid="breakdown-mobile-export-blocked-msg"
            className={`text-[11px] font-medium text-rose-700 dark:text-rose-300 leading-snug ${
              reportLang === 'ar' ? 'font-arabic tracking-normal' : ''
            }`}
          >
            {exportBlockedReason}
          </p>
        )}
        {exportError && (
          <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
            {exportError}
          </p>
        )}
      </div>
    </>
  );
}
