import { useEffect, useState } from 'react';
import { SliderScrubber } from './SliderScrubber';
import { StepperScrubber } from './StepperScrubber';

export interface TactileScrubberProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  valueDisplay?: string;
  tone?: 'orange' | 'cyan' | 'neutral';
  onChange: (value: number) => void;
  actionLabel?: string;
  onAction?: () => void;
  withSlider?: boolean;
  sliderId?: string;
  valueBadge?: string;
  valueBadgeTone?: 'amber' | 'cyan';
  valueTooltip?: string;
}

export function TactileScrubber({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  valueDisplay,
  tone = 'orange',
  onChange,
  actionLabel,
  onAction,
  withSlider = false,
  sliderId,
  valueBadge,
  valueBadgeTone,
  valueTooltip,
}: TactileScrubberProps) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const decimals = step < 1 ? (step < 0.1 ? 2 : 1) : 0;

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
      setRangeError(null);
    }
    // Intentionally sync only when external `value` changes so an out-of-range
    // draft + error message remain visible after blur instead of snapping back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const formatAllowedRangeError = () =>
    unit ? `Allowed range: ${min} to ${max} ${unit}` : `Allowed range: ${min} to ${max}`;

  const clampStep = (next: number) => {
    if (!Number.isFinite(next)) return Math.min(max, Math.max(min, value));
    const rounded = Number(next.toFixed(decimals));
    return Math.min(max, Math.max(min, rounded));
  };

  const handleDirectChange = (next: number) => {
    const clamped = clampStep(next);
    setRangeError(null);
    setDraft(String(clamped));
    onChange(clamped);
  };

  const handleRawChange = (raw: string) => {
    setDraft(raw);
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
      setRangeError(formatAllowedRangeError());
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
      setRangeError(formatAllowedRangeError());
      return;
    }
    const rounded = Number(parsed.toFixed(decimals));
    setRangeError(null);
    onChange(rounded);
  };

  const handleCommitDraft = () => {
    setFocused(false);
    const trimmed = draft.trim();
    const parsed = trimmed === '' ? Number.NaN : Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
      setRangeError(formatAllowedRangeError());
      return;
    }
    const rounded = Number(parsed.toFixed(decimals));
    setRangeError(null);
    setDraft(String(rounded));
    onChange(rounded);
  };

  const handleAction = onAction
    ? () => {
        setRangeError(null);
        onAction();
      }
    : undefined;

  if (withSlider) {
    return (
      <SliderScrubber
        id={id}
        sliderId={sliderId}
        label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        unit={unit}
        valueDisplay={valueDisplay}
        tone={tone}
        draft={draft}
        focused={focused}
        rangeError={rangeError}
        setFocused={setFocused}
        onRawChange={handleRawChange}
        onCommitDraft={handleCommitDraft}
        onDirectChange={handleDirectChange}
        clampStep={clampStep}
        actionLabel={actionLabel}
        onAction={handleAction}
        valueBadge={valueBadge}
        valueBadgeTone={valueBadgeTone}
        valueTooltip={valueTooltip}
      />
    );
  }

  return (
    <StepperScrubber
      id={id}
      label={label}
      value={value}
      min={min}
      max={max}
      step={step}
      unit={unit}
      tone={tone}
      draft={draft}
      rangeError={rangeError}
      setFocused={setFocused}
      onRawChange={handleRawChange}
      onCommitDraft={handleCommitDraft}
      onDirectChange={handleDirectChange}
      clampStep={clampStep}
      actionLabel={actionLabel}
      onAction={handleAction}
    />
  );
}
