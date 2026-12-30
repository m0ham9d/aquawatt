import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Calculating engineering parameters…' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[220px] flex flex-col items-center justify-center gap-3 p-6 text-[#64748B] dark:text-slate-400"
    >
      <Loader2 className="w-7 h-7 animate-spin text-[#F97316]" />
      <p className="font-mono text-xs uppercase tracking-wider">{label}</p>
    </div>
  );
}
