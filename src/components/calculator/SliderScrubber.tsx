import { Minus, Plus } from 'lucide-react';
import { ScrubberLabelRow } from './ScrubberLabelRow';

interface SliderScrubberProps {
  id: string;
  sliderId?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  valueDisplay?: string;
  tone: 'orange' | 'cyan' | 'neutral';
  draft: string;
  focused: boolean;
  rangeError: string | null;
  setFocused: (v: boolean) => void;
  onRawChange: (raw: string) => void;
  onCommitDraft: () => void;
  onDirectChange: (value: number) => void;
  clampStep: (n: number) => number;
  actionLabel?: string;
  onAction?: () => void;
  valueBadge?: string;
  valueBadgeTone?: 'amber' | 'cyan';
  valueTooltip?: string;
}

export function SliderScrubber({
  id,
  sliderId,
  label,
  value,
  min,
  max,
  step,
  unit,
  valueDisplay,
  tone,
  draft,
  focused,
  rangeError,
  setFocused,
  onRawChange,
  onCommitDraft,
  onDirectChange,
  clampStep,
  actionLabel,
  onAction,
  valueBadge,
  valueBadgeTone,
  valueTooltip,
}: SliderScrubberProps) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const trackFill =
    valueBadgeTone === 'amber' ? '#F59E0B' : tone === 'cyan' ? '#0284C7' : '#EA580C';
  const focusCls = rangeError
    ? 'border-rose-500/80 dark:border-rose-500/70 ring-1 ring-rose-500/20'
    : tone === 'cyan'
    ? 'border-[#CBD5E1]/90 dark:border-[#1E293B] focus-within:border-[#0EA5E9] focus-within:ring-2 focus-within:ring-[#0EA5E9]/20'
    : 'border-[#CBD5E1]/90 dark:border-[#1E293B] focus-within:border-[#F97316] focus-within:ring-2 focus-within:ring-[#F97316]/20';
  const valueToneClass = rangeError
    ? 'text-rose-600 dark:text-rose-400'
    : valueBadgeTone === 'amber'
    ? 'text-[#D97706] dark:text-[#FFA233]'
    : tone === 'cyan'
    ? 'text-[#0284C7] dark:text-[#38BDF8]'
    : tone === 'neutral'
    ? 'text-[#0F172A] dark:text-slate-100'
    : 'text-[#C2410C] dark:text-[#FFA233]';

  return (
    <div className="space-y-1.5 min-w-0">
      <ScrubberLabelRow
        id={id}
        label={label}
        min={min}
        max={max}
        step={step}
        unit={unit}
        valueDisplay={valueDisplay}
        valueToneClass={valueToneClass}
        draft={draft}
        focused={focused}
        rangeError={rangeError}
        setFocused={setFocused}
        onCommitDraft={onCommitDraft}
        onRawChange={onRawChange}
        actionLabel={actionLabel}
        onAction={onAction}
        valueBadge={valueBadge}
        valueBadgeTone={valueBadgeTone}
        valueTooltip={valueTooltip}
      />

      <div className={`h-[44px] px-1.5 rounded-[11px] bg-[#F8FAFC] dark:bg-[#0B101A] border flex items-center gap-2.5 transition-all ${focusCls}`}>
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onDirectChange(clampStep(value - step))}
          disabled={value <= min}
          className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 min-w-0 flex items-center">
          <input
            id={sliderId ?? `${id}-slider`}
            aria-label={label}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const parsed = parseFloat(e.target.value);
              if (Number.isFinite(parsed)) onDirectChange(parsed);
            }}
            className={`aqua-slider ${tone === 'cyan' ? 'hydro-slider' : ''}`}
            style={{ background: `linear-gradient(to right, ${trackFill} ${pct}%, var(--slider-track) ${pct}%)` }}
          />
        </div>

        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onDirectChange(clampStep(value + step))}
          disabled={value >= max}
          className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {rangeError && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-[10.5px] font-medium text-rose-600 dark:text-rose-400 leading-snug"
        >
          {rangeError}
        </p>
      )}
    </div>
  );
}
