import { AlertTriangle } from 'lucide-react';

interface ScrubberLabelRowProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  valueDisplay?: string;
  valueToneClass: string;
  draft: string;
  focused: boolean;
  rangeError: string | null;
  setFocused: (v: boolean) => void;
  onCommitDraft: () => void;
  onRawChange: (raw: string) => void;
  actionLabel?: string;
  onAction?: () => void;
  valueBadge?: string;
  valueBadgeTone?: 'amber' | 'cyan';
  valueTooltip?: string;
}

export function ScrubberLabelRow({
  id,
  label,
  min,
  max,
  step,
  unit,
  valueDisplay,
  valueToneClass,
  draft,
  focused,
  rangeError,
  setFocused,
  onCommitDraft,
  onRawChange,
  actionLabel,
  onAction,
  valueBadge,
  valueBadgeTone,
  valueTooltip,
}: ScrubberLabelRowProps) {
  const showDisplayButton = Boolean(valueDisplay) && !focused && !rangeError;

  return (
    <div className="flex items-center justify-between gap-1.5 min-w-0">
      <div className="flex items-center gap-1.5 min-w-0">
        <label htmlFor={id} className="text-[12.5px] font-semibold text-[#0F172A] dark:text-slate-200 whitespace-nowrap">
          {label}
        </label>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="font-mono text-[10px] font-semibold text-[#C2410C] dark:text-[#FFA233] hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {actionLabel}
          </button>
        )}
      </div>

      <div className={`flex items-center gap-1.5 font-mono text-[12px] font-bold tabular-nums shrink-0 ${valueToneClass}`} title={valueTooltip}>
        {valueBadge && (
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border whitespace-nowrap ${
              valueBadgeTone === 'amber'
                ? 'bg-amber-500/15 border-amber-500/45 text-[#B45309] dark:text-[#FFA233] animate-amber-alert-pulse'
                : 'bg-sky-500/12 border-sky-500/30 text-[#0284C7] dark:text-[#38BDF8]'
            }`}
            title={valueTooltip}
          >
            {valueBadgeTone === 'amber' && <AlertTriangle className="w-2.5 h-2.5 shrink-0" />}
            <span>{valueBadge}</span>
          </span>
        )}
        {showDisplayButton ? (
          <button
            type="button"
            onClick={() => {
              setFocused(true);
              window.setTimeout(() => document.getElementById(id)?.focus(), 0);
            }}
            className="hover:underline cursor-text whitespace-nowrap"
            title={valueTooltip ?? `Edit ${label}`}
          >
            {valueDisplay}
          </button>
        ) : (
          <div className="inline-flex items-center gap-1">
            <input
              id={id}
              aria-label={`${label} numeric input`}
              aria-invalid={Boolean(rangeError)}
              aria-describedby={rangeError ? `${id}-error` : undefined}
              type="number"
              min={min}
              max={max}
              step={step}
              value={draft}
              onFocus={() => setFocused(true)}
              onBlur={onCommitDraft}
              onChange={(e) => onRawChange(e.target.value)}
              className={`bg-transparent text-end font-mono text-[12px] font-bold tabular-nums focus:outline-none focus:underline ${
                unit.length > 3 ? 'w-12' : 'w-11'
              } [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
            />
            <span className="whitespace-nowrap">{unit}</span>
          </div>
        )}
        {showDisplayButton && (
          <input
            id={id}
            aria-label={`${label} numeric input`}
            type="number"
            min={min}
            max={max}
            step={step}
            value={draft}
            onFocus={() => setFocused(true)}
            onChange={(e) => onRawChange(e.target.value)}
            className="sr-only"
          />
        )}
      </div>
    </div>
  );
}
