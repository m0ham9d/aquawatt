import type { ReportTranslation } from '../../lib/i18n/reportTranslations';
import type { ReportSettings, SizingInputs } from '../../types/solar';
import { AquaWattLogo } from '../AquaWattLogo';

interface ReportHeaderProps {
  inputs: SizingInputs;
  settings: ReportSettings;
  copy: ReportTranslation;
  safeLogoUrl: string | null;
  docRef: string;
  dateStr: string;
  regionLabel: string;
}

export function ReportHeader({
  inputs,
  settings,
  copy,
  safeLogoUrl,
  docRef,
  dateStr,
  regionLabel,
}: ReportHeaderProps) {
  const isExecutive = settings.minimalTemplate;
  const isAr = copy.lang === 'ar';
  const displayEngineer = settings.engineerName || inputs.projectName;
  const displayClient = settings.clientName || inputs.projectName;

  return (
    <header
      className={`px-7 sm:px-9 pt-6 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b ${
        isExecutive ? 'bg-[#0B1120] text-white border-[#1E293B]' : 'bg-white border-[#E2E8F0]'
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          {safeLogoUrl ? (
            <img
              src={safeLogoUrl}
              alt={displayEngineer}
              loading="lazy"
              className="h-8 max-w-[130px] object-contain rounded bg-white p-0.5 border border-[#E2E8F0]"
            />
          ) : (
            <span className="inline-flex items-center gap-2" dir="ltr">
              <AquaWattLogo className="w-6 h-6 shrink-0" />
              <span className={`font-bold text-sm ${isExecutive ? 'text-white' : 'text-[#0F172A]'}`}>
                AquaWatt
              </span>
            </span>
          )}
          <span dir="ltr" className="px-2 py-0.5 rounded bg-[#F97316]/15 border border-[#F97316]/30 font-mono text-[9.5px] font-bold text-[#F97316] uppercase">
            PRO V3
          </span>
        </div>

        <h2
          className={`mt-3 text-xl sm:text-2xl font-extrabold tracking-tight leading-tight ${
            isExecutive ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          {copy.docTitle}
        </h2>
        <p className={`mt-1 text-xs ${isExecutive ? 'text-slate-300' : 'text-[#64748B]'}`}>
          {displayEngineer} · {copy.preparedFor}{' '}
          <strong className={isExecutive ? 'text-white' : 'text-[#0F172A]'}>
            {displayClient}
          </strong>
        </p>
      </div>

      <div className={`flex sm:flex-col items-center ${isAr ? 'sm:items-start' : 'sm:items-end'} gap-2 shrink-0`}>
        <div className={`${isAr ? 'sm:text-left' : 'sm:text-right'} font-mono text-[10px] space-y-0.5 tabular-nums`}>
          <div dir="ltr" className="font-bold text-[#0EA5E9]">{docRef}</div>
          <div dir="ltr" className={isExecutive ? 'text-slate-400' : 'text-[#64748B]'}>{dateStr}</div>
          <div className={isExecutive ? 'text-slate-400' : 'text-[#64748B]'}>{regionLabel}</div>
        </div>
      </div>
    </header>
  );
}
