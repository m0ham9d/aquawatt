import type { ReportLang } from '../../types/solar';

interface ReportLangToggleProps {
  value: ReportLang;
  onChange: (lang: ReportLang) => void;
  compact?: boolean;
}

export function ReportLangToggle({ value, onChange, compact = false }: ReportLangToggleProps) {
  const padCls = compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';

  return (
    <div
      role="group"
      aria-label="PDF report language"
      data-testid="report-lang-toggle"
      className="inline-flex items-center p-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#0B1120] border border-[#CBD5E1] dark:border-[#1E293B] shrink-0"
    >
      <button
        type="button"
        aria-pressed={value === 'ar'}
        data-testid="report-lang-ar"
        onClick={() => onChange('ar')}
        className={`${padCls} rounded-full font-arabic font-bold transition-colors cursor-pointer whitespace-nowrap ${
          value === 'ar'
            ? 'bg-[#C2410C] text-white dark:bg-[#FFA233] dark:text-[#0B1120] shadow-xs'
            : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
        }`}
      >
        العربية
      </button>
      <button
        type="button"
        aria-pressed={value === 'en'}
        data-testid="report-lang-en"
        onClick={() => onChange('en')}
        className={`${padCls} rounded-full font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          value === 'en'
            ? 'bg-[#C2410C] text-white dark:bg-[#FFA233] dark:text-[#0B1120] shadow-xs'
            : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
        }`}
      >
        English
      </button>
    </div>
  );
}
