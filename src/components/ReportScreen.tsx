import { useState } from 'react';
import { computeDocumentRef, REGION_PRESETS } from '../lib/calculations';
import { getReportCopy } from '../lib/i18n/reportTranslations';
import { exportBilingualPdf } from '../services/pdfExport';
import type { ReportSettings, SizingInputs, SizingResult } from '../types/solar';
import { sanitizeLogoDataUrl } from '../utils/security';
import { ReportSidebar } from './report/ReportSidebar';
import { ReportHeader } from './report/ReportHeader';
import { ReportSections } from './report/ReportSections';
import { ReportBomTable } from './report/ReportBomTable';

interface ReportScreenProps {
  inputs: SizingInputs;
  result: SizingResult;
  settings: ReportSettings;
  onChangeSettings: (next: ReportSettings) => void;
}

export function ReportScreen({
  inputs,
  result,
  settings,
  onChangeSettings,
}: ReportScreenProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const reportLang = settings.reportLang ?? 'en';
  const copy = getReportCopy(reportLang);
  const isAr = reportLang === 'ar';

  const region = REGION_PRESETS.find((r) => r.id === inputs.regionId);
  const regionLabel = region
    ? `${isAr ? region.nameAr : region.nameEn} (${inputs.psh} PSH)`
    : `${isAr ? 'موقع مخصص' : 'Custom'} (${inputs.psh} PSH)`;
  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const docRef = computeDocumentRef(inputs, result);
  const isCritical = !result.feasible || result.validation.level === 'critical';

  const update = <K extends keyof ReportSettings>(key: K, value: ReportSettings[K]) => {
    onChangeSettings({ ...settings, [key]: value });
  };

  const handleExportPdf = async () => {
    if (isCritical) {
      setExportError(copy.exportBlockedCritical);
      return;
    }
    setIsExporting(true);
    setExportError(null);
    try {
      await exportBilingualPdf({ inputs, result, settings, lang: reportLang });
    } catch {
      setExportError(copy.exportErrorMsg);
    } finally {
      setIsExporting(false);
    }
  };

  const safeLogoUrl = settings.logoDataUrl ? sanitizeLogoDataUrl(settings.logoDataUrl) : null;
  const breakEvenMonth = result.breakEvenPoint?.month ?? null;

  return (
    <div className="print-stage bg-[#F8FAFC] dark:bg-[#0B1120] eng-grid-bg min-h-screen pt-6 pb-14 flex flex-col lg:flex-row lg:items-start gap-6 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto transition-colors duration-200">
      <ReportSidebar
        settings={settings}
        safeLogoUrl={safeLogoUrl}
        isExporting={isExporting}
        exportError={exportError}
        exportDisabled={isCritical}
        exportBlockedReason={isCritical ? copy.exportBlockedCritical : null}
        onUpdate={update}
        onExportPdf={handleExportPdf}
      />

      <div className="flex-1 min-w-0 flex justify-center print:block">
        <article
          dir={copy.dir}
          lang={reportLang}
          aria-label={copy.docTitle}
          data-testid="report-preview-sheet"
          className={`print-only-sheet light-table-sheet w-full max-w-[794px] bg-white rounded-2xl print:rounded-none border border-[#E2E8F0] dark:border-slate-700/60 print:border-0 print:shadow-none overflow-hidden text-[#0F172A] transition-shadow duration-300 ${
            isAr ? 'font-arabic' : ''
          }`}
        >
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0B1120] via-[#0EA5E9] to-[#F97316]" />

          <ReportHeader
            inputs={inputs}
            settings={settings}
            copy={copy}
            safeLogoUrl={safeLogoUrl}
            docRef={docRef}
            dateStr={dateStr}
            regionLabel={regionLabel}
          />

          <div className="px-7 sm:px-9 py-6 space-y-5">
            <ReportSections
              inputs={inputs}
              result={result}
              settings={settings}
              copy={copy}
              breakEvenMonth={breakEvenMonth}
            />
            <ReportBomTable result={result} settings={settings} copy={copy} docRef={docRef} projectName={inputs.projectName} />
          </div>
        </article>
      </div>
    </div>
  );
}
