import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../../types/solar';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  isLanding?: boolean;
  idSuffix?: string;
  subtleBorder?: boolean;
}

export function ThemeToggle({
  theme,
  onToggleTheme,
  isLanding = false,
  idSuffix = '',
  subtleBorder = false,
}: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <div
      role="group"
      aria-label="Color Theme"
      className={
        subtleBorder
          ? 'inline-flex items-center p-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#0B1120]/85 border border-[#E2E8F0] dark:border-white/10'
          : 'inline-flex items-center p-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B]'
      }
    >
      <button
        type="button"
        onClick={() => {
          if (!isDark) onToggleTheme();
        }}
        aria-label="Dark Mode"
        aria-pressed={isDark}
        data-testid={`theme-dark-btn${idSuffix}`}
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          isDark
            ? 'bg-[#1E293B] text-[#F97316] shadow-xs'
            : 'text-[#64748B] hover:text-[#0F172A]'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => {
          if (isDark) onToggleTheme();
        }}
        aria-label="Light Mode"
        aria-pressed={!isDark}
        data-testid={`theme-light-btn${idSuffix}`}
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          !isDark
            ? isLanding
              ? 'bg-[#FFF1E6] text-[#EA580C] shadow-xs'
              : 'bg-white text-[#F97316] shadow-xs border border-[#E2E8F0]'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
