import { BadgeCheck, MessageSquare } from 'lucide-react';

interface AppFooterProps {
  onOpenDossier: () => void;
}

export function AppFooter({ onOpenDossier }: AppFooterProps) {
  return (
    <footer className="no-print border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0B1120] pb-20 lg:pb-0">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <span>Designed &amp; Engineered by</span>
          <strong className="text-[#0F172A] dark:text-white font-semibold inline-flex items-center gap-1">
            <span>Mohamed Magdy — Lead Product Architect</span>
            <BadgeCheck className="w-3.5 h-3.5 text-[#0EA5E9] shrink-0" />
          </strong>
        </div>

        <button
          type="button"
          onClick={onOpenDossier}
          data-testid="contact-architect-btn"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#F97316] text-xs font-semibold text-[#0F172A] dark:text-slate-200 hover:text-[#F97316] transition-colors cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#F97316]" />
          <span>Contact Architect</span>
        </button>
      </div>
    </footer>
  );
}
