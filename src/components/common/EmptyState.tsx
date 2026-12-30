import { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="py-14 px-6 text-center">
      <div className="mx-auto mb-3 flex items-center justify-center text-slate-400 dark:text-slate-600">
        {icon}
      </div>
      <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-200">{title}</h3>
      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-500 max-w-xs mx-auto">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
