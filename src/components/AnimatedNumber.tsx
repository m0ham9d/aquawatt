import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

/**
 * Spring-physics odometer counter with strict tabular lining numerals.
 * Smoothly rolls toward updated slider/telemetry targets with damped physics.
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  className = '',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const from = currentRef.current;
    const to = value;
    if (from === to) return;

    const controls = animate(from, to, {
      type: 'spring',
      stiffness: 185,
      damping: 26,
      mass: 0.65,
      restDelta: decimals > 0 ? Math.pow(10, -(decimals + 1)) : 0.05,
      onUpdate: (latest) => {
        currentRef.current = latest;
        setDisplay(latest);
      },
      onComplete: () => {
        currentRef.current = to;
        setDisplay(to);
      },
    });
    return () => controls.stop();
  }, [value, decimals]);

  const formatted = display.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
