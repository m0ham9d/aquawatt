import { useMemo } from 'react';

export function QrSeal({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 15;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid: Array<{ x: number; y: number }> = [];
    const inFinder = (x: number, y: number) =>
      (x < 4 && y < 4) || (x >= size - 4 && y < 4) || (x < 4 && y >= size - 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (inFinder(x, y)) continue;
        hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619);
        if ((hash >>> 0) % 100 < 48) {
          grid.push({ x, y });
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 15 15"
      className="w-12 h-12 text-[#0F172A] shrink-0"
      role="img"
      aria-label={`Verification QR seal for ${seed}`}
    >
      <rect width="15" height="15" fill="#FFFFFF" rx="1" />
      <rect x="0.5" y="0.5" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <rect x="1.5" y="1.5" width="1" height="1" fill="currentColor" />
      <rect x="11.5" y="0.5" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <rect x="12.5" y="1.5" width="1" height="1" fill="currentColor" />
      <rect x="0.5" y="11.5" width="3" height="3" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <rect x="1.5" y="12.5" width="1" height="1" fill="currentColor" />
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width="0.92" height="0.92" fill="currentColor" />
      ))}
    </svg>
  );
}
