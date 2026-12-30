import { useMemo, useState } from 'react';
import type { ScreenId, SizingResult, ThemeMode } from '../types/solar';
import { formatTelemetryProject, getLandingStatusMeta } from './landing/landingHelpers';
import { LandingDesktop } from './landing/LandingDesktop';
import { LandingMobile } from './landing/LandingMobile';

interface LandingScreenProps {
  theme: ThemeMode;
  result: SizingResult;
  projectName: string;
  onNavigate: (screen: ScreenId) => void;
  onOpenDossier: () => void;
}

export function LandingScreen({
  theme,
  result,
  projectName,
  onNavigate,
  onOpenDossier,
}: LandingScreenProps) {
  const isDark = theme === 'dark';
  const [imgError, setImgError] = useState(false);

  const telemetryTitle = useMemo(() => formatTelemetryProject(projectName), [projectName]);
  const status = useMemo(() => getLandingStatusMeta(result), [result]);

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      <LandingDesktop
        isDark={isDark}
        imgError={imgError}
        onImgError={() => setImgError(true)}
        telemetryTitle={telemetryTitle}
        result={result}
        status={status}
        onNavigate={onNavigate}
        onOpenDossier={onOpenDossier}
      />
      <LandingMobile
        isDark={isDark}
        imgError={imgError}
        onImgError={() => setImgError(true)}
        result={result}
        status={status}
        onNavigate={onNavigate}
        onOpenDossier={onOpenDossier}
      />
    </div>
  );
}
