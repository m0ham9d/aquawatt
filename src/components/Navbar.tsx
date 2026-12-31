import { useState } from 'react';
import type { ScreenId, ThemeMode } from '../types/solar';
import { LandingHeader } from './navbar/LandingHeader';
import { AppHeader } from './navbar/AppHeader';
import { NavbarMobileDrawer } from './navbar/NavbarMobileDrawer';

interface NavbarProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  projectName: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  savedCount: number;
  onOpenProjects: () => void;
  onOpenDossier: () => void;
  isLanding?: boolean;
  exportDisabled?: boolean;
  exportBlockedReason?: string;
}

export function Navbar({
  activeScreen,
  onSelectScreen,
  projectName,
  theme,
  onToggleTheme,
  savedCount,
  onOpenProjects,
  onOpenDossier,
  isLanding = false,
  exportDisabled = false,
  exportBlockedReason,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isReport = activeScreen === 'report';
  const isHome = activeScreen === 'home';

  const handleNavClick = (id: ScreenId) => {
    setMobileMenuOpen(false);
    onSelectScreen(id);
  };

  const handlePrimaryCta = () => {
    if (isReport && exportDisabled) return;
    setMobileMenuOpen(false);
    if (isReport) {
      window.print();
    } else if (isHome) {
      onSelectScreen('calculator');
    } else {
      onSelectScreen('report');
    }
  };

  const ctaLabel = isReport
    ? 'Export A4 PDF'
    : isHome
    ? 'Launch Cockpit'
    : 'Open PDF Studio';

  return (
    <>
      {isLanding ? (
        <LandingHeader
          theme={theme}
          ctaLabel={ctaLabel}
          onNavClick={handleNavClick}
          onToggleTheme={onToggleTheme}
          onPrimaryCta={handlePrimaryCta}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
      ) : (
        <AppHeader
          activeScreen={activeScreen}
          projectName={projectName}
          theme={theme}
          savedCount={savedCount}
          ctaLabel={ctaLabel}
          isReport={isReport}
          exportDisabled={isReport && exportDisabled}
          exportBlockedReason={exportBlockedReason}
          onNavClick={handleNavClick}
          onToggleTheme={onToggleTheme}
          onOpenProjects={onOpenProjects}
          onPrimaryCta={handlePrimaryCta}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
      )}

      <NavbarMobileDrawer
        isOpen={mobileMenuOpen}
        isLanding={isLanding}
        activeScreen={activeScreen}
        savedCount={savedCount}
        ctaLabel={ctaLabel}
        exportDisabled={isReport && exportDisabled}
        exportBlockedReason={exportBlockedReason}
        onClose={() => setMobileMenuOpen(false)}
        onNavClick={handleNavClick}
        onOpenProjects={onOpenProjects}
        onOpenDossier={onOpenDossier}
        onPrimaryCta={handlePrimaryCta}
      />
    </>
  );
}
