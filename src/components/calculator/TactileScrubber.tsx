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
  const decimals = step < 1 ? (step < 0.1 ? 2 : 1) : 0;

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const clampStep = (next: number) => {
    if (!Number.isFinite(next)) return Math.min(max, Math.max(min, value));
    const rounded = Number(next.toFixed(decimals));
    return Math.min(max, Math.max(min, rounded));
  };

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
        setDraft={setDraft}
        setFocused={setFocused}
        clampStep={clampStep}
        onChange={onChange}
        actionLabel={actionLabel}
        onAction={onAction}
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
      setDraft={setDraft}
      setFocused={setFocused}
      clampStep={clampStep}
      onChange={onChange}
      actionLabel={actionLabel}
      onAction={onAction}
    />
  );
}
