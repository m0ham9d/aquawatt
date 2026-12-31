import { Loader2, Printer } from 'lucide-react';
import { getReportCopy } from '../../lib/i18n/reportTranslations';
import type { ReportLang } from '../../types/solar';

interface ReportExportButtonProps {
  lang: ReportLang;
  isExporting: boolean;
  disabled?: boolean;
  onExport: () => void;
  className?: string;
  labelOverride?: string;
}

export function ReportExportButton({
  lang,
  isExporting,
  disabled = false,
  onExport,
  className,
  labelOverride,
}: ReportExportButtonProps) {
  const copy = getReportCopy(lang);
  const label = isExporting ? copy.exportingBtn : labelOverride ?? copy.exportPdfBtn;

  return (
    <button
      type="button"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onClick={onExport}
      disabled={isExporting || disabled}
      data-testid="export-pdf-btn"
      className={
        className ??
        `h-11 px-5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-55 disabled:cursor-not-allowed text-white dark:bg-[#FFA233] dark:hover:bg-[#F59E0B] dark:text-[#0B1120] text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'ar' ? 'font-arabic tracking-normal' : ''
        }`
      }
    >
      {isExporting ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Printer className="w-4 h-4 shrink-0" />}
      <span>{label}</span>
    </button>
  );
}
