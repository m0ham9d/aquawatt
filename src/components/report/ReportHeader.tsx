import { AnimatePresence, motion } from 'framer-motion';
import type { ReportTranslation } from '../../lib/i18n/reportTranslations';
import type { ReportSettings, SizingInputs } from '../../types/solar';
import { AquaWattLogo } from '../AquaWattLogo';
import { QrSeal } from './QrSealBadge';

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
              alt={settings.engineerName}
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
          {settings.engineerName} · {copy.preparedFor}{' '}
          <strong className={isExecutive ? 'text-white' : 'text-[#0F172A]'}>
            {settings.clientName || inputs.projectName}
          </strong>
        </p>
      </div>

      <div className={`flex sm:flex-col items-center ${isAr ? 'sm:items-start' : 'sm:items-end'} gap-2 shrink-0`}>
        <AnimatePresence initial={false}>
          {settings.showQrSeal && (
            <motion.div
              key="holo-qr-stamp"
              initial={{ opacity: 0, scale: 0.88, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -4 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="holo-stamp-card relative p-1.5 rounded-xl bg-white border border-sky-200/80 shadow-[0_6px_20px_-6px_rgba(14,165,233,0.35),0_0_0_1px_rgba(255,255,255,0.6)_inset] overflow-hidden print:shadow-none print:border-[#E2E8F0]"
              title={copy.iecVerifiedTitle}
            >
              <div
                aria-hidden="true"
                className="no-print pointer-events-none absolute inset-0 rounded-xl opacity-45"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(6,182,212,0.18) 0%, rgba(16,185,129,0.12) 45%, rgba(255,122,0,0.18) 100%)',
                }}
              />
              <div className="relative z-10 flex flex-col items-center gap-1 bg-white rounded-lg p-1">
                <QrSeal seed={docRef} />
                <span
                  className={
                    isAr
                      ? 'font-arabic text-[7.5px] font-extrabold tracking-normal text-[#0369A1] leading-none'
                      : 'font-mono text-[6.5px] font-extrabold uppercase tracking-[0.1em] text-[#0369A1] leading-none'
                  }
                >
                  {copy.verifiedSeal}
                </span>
              </div>
              <div
                aria-hidden="true"
                className="holo-sheen-layer animate-holo-sheen no-print pointer-events-none absolute inset-y-0 left-0 w-1/2"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(56,189,248,0.35) 35%, rgba(255,255,255,0.85) 50%, rgba(255,162,51,0.35) 65%, transparent 100%)',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
        <div className={`${isAr ? 'sm:text-left' : 'sm:text-right'} font-mono text-[10px] space-y-0.5 tabular-nums`}>
          <div dir="ltr" className="font-bold text-[#0EA5E9]">{docRef}</div>
          <div dir="ltr" className={isExecutive ? 'text-slate-400' : 'text-[#64748B]'}>{dateStr}</div>
          <div className={isExecutive ? 'text-slate-400' : 'text-[#64748B]'}>{regionLabel}</div>
        </div>
      </div>
    </header>
  );
}
