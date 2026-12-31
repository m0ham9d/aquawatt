import { useMemo, useState } from 'react';
import { getReportCopy } from '../lib/i18n/reportTranslations';
import { sanitizeBomOverride } from '../lib/validation';
import { exportBilingualPdf } from '../services/pdfExport';
import type {
  ReportLang,
  ReportSettings,
  ScreenId,
  SizingInputs,
  SizingResult,
  ThemeMode,
} from '../types/solar';
import { BlockersBanner } from './common';
import { FilterGroup, matchesBomFilter } from './breakdown/bomFilters';
import { RoiCostChart } from './breakdown/RoiCostChart';
import { PaybackGaugeCard } from './breakdown/PaybackGaugeCard';
import { BomDesktopTable } from './breakdown/BomDesktopTable';
import { BomMobileList } from './breakdown/BomMobileList';

interface BreakdownScreenProps {
  theme: ThemeMode;
  inputs: SizingInputs;
  result: SizingResult;
  reportSettings: ReportSettings;
  onChangeReportSettings: (next: ReportSettings) => void;
  bomOverrides: Record<string, number>;
  onChangeBomOverride: (itemId: string, unitPriceEgp: number) => void;
  onResetBomOverrides: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export function BreakdownScreen({
  theme,
  inputs,
  result,
  reportSettings,
  onChangeReportSettings,
  bomOverrides,
  onChangeBomOverride,
  onResetBomOverrides,
  onNavigate,
}: BreakdownScreenProps) {
  const isDark = theme === 'dark';
  const [filter, setFilter] = useState<FilterGroup>('all');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const reportLang: ReportLang = reportSettings.reportLang ?? 'en';
  const copy = getReportCopy(reportLang);
  const isCritical = !result.feasible || result.validation.level === 'critical';

  const overrideCount = Object.keys(bomOverrides).length;
  const filteredBom = useMemo(
    () => result.bom.filter((item) => matchesBomFilter(item.category, filter)),
    [result.bom, filter]
  );

  const breakEvenMonth = result.breakEvenPoint?.month ?? null;
  const breakEvenCost = result.breakEvenPoint?.solarCumulative ?? null;
  const irrPct = result.irrPct;

  const handlePriceInput = (itemId: string, rawValue: string) => {
    const clean = sanitizeBomOverride(rawValue);
    if (clean !== null) {
      onChangeBomOverride(itemId, clean);
    }
  };

  const handleSelectReportLang = (lang: ReportLang) => {
    setExportError(null);
    onChangeReportSettings({ ...reportSettings, reportLang: lang });
  };

  const handleExportPdf = async () => {
    if (isCritical) {
      setExportError(copy.exportBlockedCritical);
      return;
    }
    setIsExporting(true);
    setExportError(null);
    try {
      await exportBilingualPdf({
        inputs,
        result,
        settings: reportSettings,
        lang: reportLang,
      });
    } catch {
      setExportError(copy.exportErrorMsg);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-[#F4F7FB] dark:bg-[#0A0E17] min-h-screen pb-28 lg:pb-12 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-5 lg:space-y-6">
        {!result.feasible && (
          <BlockersBanner
            blockers={reportLang === 'ar' ? result.blockersAr : result.blockersEn}
            title={copy.blockersBoxTitle}
            dir={copy.dir}
            testId="breakdown-blockers-banner"
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          <RoiCostChart
            isDark={isDark}
            result={result}
            breakEvenMonth={breakEvenMonth}
            breakEvenCost={breakEvenCost}
          />
          <PaybackGaugeCard
            isDark={isDark}
            result={result}
            breakEvenMonth={breakEvenMonth}
            irrPct={irrPct}
          />
        </div>

        <BomDesktopTable
          result={result}
          filteredBom={filteredBom}
          filter={filter}
          overrideCount={overrideCount}
          reportLang={reportLang}
          isExporting={isExporting}
          exportError={exportError}
          exportDisabled={isCritical}
          exportBlockedReason={isCritical ? copy.exportBlockedCritical : null}
          onSelectFilter={setFilter}
          onPriceInput={handlePriceInput}
          onResetBomOverrides={onResetBomOverrides}
          onSelectReportLang={handleSelectReportLang}
          onExportPdf={handleExportPdf}
          onNavigate={onNavigate}
        />

        <BomMobileList
          result={result}
          filteredBom={filteredBom}
          filter={filter}
          overrideCount={overrideCount}
          reportLang={reportLang}
          isExporting={isExporting}
          exportError={exportError}
          exportDisabled={isCritical}
          exportBlockedReason={isCritical ? copy.exportBlockedCritical : null}
          onSelectFilter={setFilter}
          onPriceInput={handlePriceInput}
          onResetBomOverrides={onResetBomOverrides}
          onSelectReportLang={handleSelectReportLang}
          onExportPdf={handleExportPdf}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
