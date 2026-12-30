interface ReportToggleRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

export function ReportToggleRow({ label, checked, onToggle }: ReportToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-xs font-medium text-[#334155] dark:text-slate-200">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={`relative inline-flex h-5.5 w-10 shrink-0 rounded-full transition-all cursor-pointer ${
          checked
            ? 'bg-[#F97316] shadow-[0_0_12px_rgba(255,122,0,0.45)]'
            : 'bg-[#CBD5E1] dark:bg-[#1E293B]'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-[3px] ${
            checked ? 'translate-x-5' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );
}
