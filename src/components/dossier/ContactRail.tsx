import { ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

interface ContactRailProps {
  icon: ReactNode;
  iconBgClass: string;
  label: ReactNode;
  value: string;
  href: string;
  valueClass: string;
  actionLabel: string;
  actionIcon?: ReactNode;
  actionClass: string;
  external?: boolean;
  onCopy?: () => void;
  copied?: boolean;
}

export function ContactRail({
  icon,
  iconBgClass,
  label,
  value,
  href,
  valueClass,
  actionLabel,
  actionIcon,
  actionClass,
  external = false,
  onCopy,
  copied = false,
}: ContactRailProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B]">
      <div className="flex items-center gap-3 min-w-0">
        <span className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${iconBgClass}`}>
          {icon}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#64748B] dark:text-slate-400">
            {label}
          </div>
          <a
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={valueClass}
          >
            {value}
          </a>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="h-9 px-3 rounded-full bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-mono font-semibold text-[#334155] dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
        <a
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={actionClass}
        >
          {actionIcon}
          <span>{actionLabel}</span>
        </a>
      </div>
    </div>
  );
}
