import { Minus, Plus } from 'lucide-react';

interface StepperScrubberProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  tone: 'orange' | 'cyan' | 'neutral';
  draft: string;
  setDraft: (v: string) => void;
  setFocused: (v: boolean) => void;
  clampStep: (n: number) => number;
  onChange: (value: number) => void;
  actionLabel?: string;
  onAction?: () => void;
}

export function StepperScrubber({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  tone,
  draft,
  setDraft,
  setFocused,
  clampStep,
  onChange,
  actionLabel,
  onAction,
}: StepperScrubberProps) {
  const focusCls =
    tone === 'cyan'
      ? 'focus-within:border-[#0EA5E9] focus-within:ring-2 focus-within:ring-[#0EA5E9]/20'
      : 'focus-within:border-[#F97316] focus-within:ring-2 focus-within:ring-[#F97316]/20';

  return (
    <div className="space-y-1.5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[11.5px] font-semibold text-[#334155] dark:text-slate-300 truncate">
          {label}
        </label>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="font-mono text-[10px] font-semibold text-[#C2410C] dark:text-[#FFA233] hover:underline transition-colors cursor-pointer whitespace-nowrap"
          >
            {actionLabel}
          </button>
        )}
      </div>

      <div className={`h-[42px] px-1 rounded-[11px] bg-[#F8FAFC] dark:bg-[#0B101A] border border-[#CBD5E1]/90 dark:border-[#1E293B] flex items-center gap-1 transition-all ${focusCls}`}>
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onChange(clampStep(value - step))}
          disabled={value <= min}
          className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 min-w-0 flex items-center justify-center gap-1.5 px-1.5">
          <input
            id={id}
            aria-label={`${label} numeric input`}
            type="number"
            min={min}
            max={max}
            step={step}
            value={draft}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              const parsed = parseFloat(draft);
              if (Number.isFinite(parsed)) {
                const clamped = clampStep(parsed);
                setDraft(String(clamped));
                onChange(clamped);
              } else {
                setDraft(String(value));
              }
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setDraft(raw);
              const parsed = parseFloat(raw);
              if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
                onChange(clampStep(parsed));
              }
            }}
            className="w-full min-w-0 text-center bg-transparent font-mono text-[13px] font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className={`font-mono text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${tone === 'cyan' ? 'text-[#0284C7] dark:text-[#38BDF8]' : 'text-[#C2410C] dark:text-[#FFA233]'}`}>
            {unit}
          </span>
        </div>

        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onChange(clampStep(value + step))}
          disabled={value >= max}
          className="w-8 h-8 rounded-lg bg-[#EDF2F7] dark:bg-[#1A2232] hover:bg-[#E2E8F0] dark:hover:bg-[#243044] text-[#0F172A] dark:text-slate-200 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
