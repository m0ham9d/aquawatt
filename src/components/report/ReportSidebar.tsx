import { getReportCopy } from '../../lib/i18n/reportTranslations';
import type { ReportSettings } from '../../types/solar';
import { sanitizeInputText } from '../../utils/security';
import { ReportToggleRow as ToggleRow } from './ReportToggleRow';
import { ReportLangToggle } from './ReportLangToggle';
import { ReportExportButton } from './ReportExportButton';
import { ReportLogoField } from './ReportLogoField';

interface ReportSidebarProps {
  settings: ReportSettings;
  safeLogoUrl: string | null;
  isExporting: boolean;
  exportError: string | null;
  exportDisabled?: boolean;
  exportBlockedReason?: string | null;
  onUpdate: <K extends keyof ReportSettings>(key: K, value: ReportSettings[K]) => void;
  onExportPdf: () => void;
}

export function ReportSidebar({
  settings,
  safeLogoUrl,
  isExporting,
  exportError,
  exportDisabled = false,
  exportBlockedReason = null,
  onUpdate,
  onExportPdf,
}: ReportSidebarProps) {
  const isExecutive = settings.minimalTemplate;
  const reportLang = settings.reportLang ?? 'en';
  const copy = getReportCopy(reportLang);

  return (
    <aside className="no-print w-full lg:w-[320px] shrink-0 lg:sticky lg:top-24 surface-card dark:bg-slate-900/80 dark:backdrop-blur-xl dark:border-slate-800/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.37)] rounded-2xl overflow-hidden flex flex-col">
      <div className="p-5 space-y-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <h1 className="text-base font-bold text-[#0F172A] dark:text-white">Proposal Studio</h1>
          <span className="px-2 py-0.5 rounded bg-[#F97316]/15 border border-[#F97316]/30 font-mono text-[9.5px] font-bold text-[#F97316] uppercase">
            A4 Estimate
          </span>
        </div>

        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400 mb-2">
            Document Mode
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F1F5F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
            <button
              type="button"
              onClick={() => onUpdate('minimalTemplate', true)}
              className={`py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                isExecutive ? 'bg-[#F97316] text-white shadow-xs' : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              Executive
            </button>
            <button
              type="button"
              onClick={() => onUpdate('minimalTemplate', false)}
              className={`py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                !isExecutive ? 'bg-[#F97316] text-white shadow-xs' : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              Technical Dossier
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="report-engineer-name" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5">
              EPC / Engineer Name
            </label>
            <input
              id="report-engineer-name"
              type="text"
              maxLength={80}
              value={settings.engineerName}
              placeholder="Optional (defaults to project name)"
              onChange={(e) => onUpdate('engineerName', sanitizeInputText(e.target.value, 80))}
              className="w-full h-10 px-3 rounded-xl text-xs font-medium bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
            />
          </div>
          <div>
            <label htmlFor="report-client-name" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-1.5">
              Project / Client Name
            </label>
            <input
              id="report-client-name"
              type="text"
              maxLength={80}
              value={settings.clientName}
              placeholder="Optional (defaults to project name)"
              onChange={(e) => onUpdate('clientName', sanitizeInputText(e.target.value, 80))}
              className="w-full h-10 px-3 rounded-xl text-xs font-medium bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
            />
          </div>
          <ReportLogoField
            safeLogoUrl={safeLogoUrl}
            onChangeLogo={(url) => onUpdate('logoDataUrl', url)}
          />
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#64748B] dark:text-slate-400 mb-1">
            Report Sections
          </div>
          <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
            <ToggleRow label="System Topology Diagram" checked={settings.showTopology} onToggle={() => onUpdate('showTopology', !settings.showTopology)} />
            <ToggleRow label="Formula Breakdown" checked={settings.showFormulas} onToggle={() => onUpdate('showFormulas', !settings.showFormulas)} />
            <ToggleRow label="Show Cost & Pricing" checked={settings.showCost} onToggle={() => onUpdate('showCost', !settings.showCost)} />
            <ToggleRow label="5-Year ROI Chart" checked={settings.showRoiChart} onToggle={() => onUpdate('showRoiChart', !settings.showRoiChart)} />
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120]/70 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span
            dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
            className={
              reportLang === 'ar'
                ? 'font-arabic text-[11px] font-semibold tracking-normal text-[#64748B] dark:text-slate-400'
                : 'font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400'
            }
          >
            {copy.reportLangLabel}
          </span>
          <ReportLangToggle value={reportLang} onChange={(lang) => onUpdate('reportLang', lang)} compact />
        </div>
        <ReportExportButton
          lang={reportLang}
          isExporting={isExporting}
          disabled={exportDisabled}
          onExport={onExportPdf}
          labelOverride={reportLang === 'ar' ? 'تصدير تقدير PDF (A4)' : 'Export Preliminary A4 PDF'}
          className={`w-full h-11 rounded-full bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-55 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer ${
            reportLang === 'ar' ? 'font-arabic tracking-normal' : ''
          }`}
        />
        {exportBlockedReason && (
          <p
            role="alert"
            dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
            data-testid="report-export-blocked-msg"
            className={`rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 px-3 py-2 text-[11px] font-medium text-rose-700 dark:text-rose-300 leading-snug ${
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
    </aside>
  );
}
