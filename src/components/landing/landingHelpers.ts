import type { SizingResult } from '../../types/solar';

export const HERO_IMAGE = '/src/assets/images/hero_solar_farm_1798135838330.jpg';

export function formatTelemetryProject(name: string): string {
  const cleaned = (name || 'Toshka Well #2').trim();
  if (cleaned.toLowerCase().includes('toshka') && cleaned.toLowerCase().includes('well')) {
    const wellMatch = cleaned.match(/well\s*#?\s*\d+/i);
    return `TOSHKA ${wellMatch ? wellMatch[0].toUpperCase() : 'WELL #2'}`;
  }
  return cleaned.length > 22 ? `${cleaned.slice(0, 20).toUpperCase()}…` : cleaned.toUpperCase();
}

export interface LandingStatusMeta {
  statusLabelDesktop: string;
  statusLabelMobile: string;
  statusPillClass: string;
  statusDotClass: string;
  dvBadgeClass: string;
}

export function getLandingStatusMeta(result: SizingResult): LandingStatusMeta {
  const validationLevel = result.validation.level;
  const isOptimal = validationLevel === 'optimal';
  const isCritical = validationLevel === 'critical';

  return {
    statusLabelDesktop: isOptimal
      ? 'Preliminary Estimate'
      : isCritical
      ? 'Check Constraints'
      : 'Review Warnings',
    statusLabelMobile: isOptimal ? 'Optimal' : isCritical ? 'Alert' : 'Review',
    statusPillClass: isOptimal
      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857] dark:bg-[#052E23]/80 dark:border-[#10B981]/30 dark:text-[#34D399]'
      : isCritical
      ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/60 dark:border-rose-500/35 dark:text-rose-300'
      : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-500/35 dark:text-amber-300',
    statusDotClass: isOptimal ? 'bg-[#10B981]' : isCritical ? 'bg-rose-500' : 'bg-amber-500',
    dvBadgeClass: !result.voltageDropWarning
      ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-[#052E23]/75 dark:text-[#34D399] dark:border-[#10B981]/30'
      : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-500/35',
  };
}
