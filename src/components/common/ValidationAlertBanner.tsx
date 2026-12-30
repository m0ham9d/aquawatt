import { AlertTriangle, X } from 'lucide-react';

interface ValidationAlertBannerProps {
  issues: string[];
  onDismiss: () => void;
}

export function ValidationAlertBanner({ issues, onDismiss }: ValidationAlertBannerProps) {
  if (issues.length === 0) return null;

  return (
    <div
      role="alert"
      data-testid="validation-alert-banner"
      className="no-print max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-3"
    >
      <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-400/40 bg-amber-50 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold">Input adjusted to safe engineering bounds</p>
            <p className="text-amber-800/90 dark:text-amber-200/80">{issues.slice(0, 3).join(' ')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss validation notice"
          className="p-1 rounded-lg hover:bg-amber-200/50 dark:hover:bg-amber-900/40 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
