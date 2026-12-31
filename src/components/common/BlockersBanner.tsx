import { ShieldAlert } from 'lucide-react';

interface BlockersBannerProps {
  blockers: string[];
  title?: string;
  dir?: 'ltr' | 'rtl';
  className?: string;
  testId?: string;
}

export function BlockersBanner({
  blockers,
  title = 'Infeasible Design — Resolve Blockers Before Exporting',
  dir = 'ltr',
  className = '',
  testId = 'design-blockers-banner',
}: BlockersBannerProps) {
  if (blockers.length === 0) return null;

  return (
    <div
      role="alert"
      dir={dir}
      data-testid={testId}
      className={`rounded-2xl bg-rose-50 dark:bg-rose-950/60 border-2 border-rose-300 dark:border-rose-600/70 px-4 py-3.5 text-rose-900 dark:text-rose-100 shadow-sm ${
        dir === 'rtl' ? 'font-arabic' : ''
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-xs sm:text-sm font-bold">{title}</div>
          <ul className="list-disc ps-5 space-y-1 text-xs leading-snug text-rose-800 dark:text-rose-200">
            {blockers.map((blocker, idx) => (
              <li key={idx}>{blocker}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
