import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BadgeCheck } from 'lucide-react';
import { calculateSolarPumping, DEFAULT_INPUTS, SizingInputs } from './utils/solarMath';
import { Lang, ScreenId } from './utils/i18n';
import {
  loadBomOverrides,
  loadCurrentInputs,
  loadReportSettings,
  loadSavedProjects,
  loadTheme,
  ReportSettings,
  saveBomOverrides,
  saveCurrentInputs,
  SavedProject,
  saveProjectsList,
  saveReportSettings,
  saveTheme,
  ThemeMode,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { LandingScreen } from './components/LandingScreen';
import { CalculatorScreen } from './components/CalculatorScreen';
import { BreakdownScreen } from './components/BreakdownScreen';
import { ReportScreen } from './components/ReportScreen';
import { ProjectsDrawer } from './components/ProjectsDrawer';
import { ArchitectDossierModal } from './components/ArchitectDossierModal';
import { AuthModal } from './components/AuthModal';
import { PricingModal } from './components/PricingModal';
import { AdminSimulationBar } from './components/AdminSimulationBar';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { UserProvider, useUser } from './context/UserContext';
import { sanitizeInputText } from './utils/security';
import { REGION_PRESETS, RegionId } from './utils/solarMath';

function getInitialScreen(): ScreenId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'calculator';
    const screen = params.get('screen');
    if (screen === 'calculator' || screen === 'breakdown' || screen === 'report') {
      return screen;
    }
  }
  return 'home';
}

function AquaWattAppShell() {
  const {
    toggleSuperAdminSecret,
    toastMessage,
    clearToast,
    trackCalculation,
    whiteLabel,
  } = useUser();

  const [activeScreen, setActiveScreen] = useState<ScreenId>(getInitialScreen);
  const [lang, setLang] = useState<Lang>('en');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [inputs, setInputs] = useState<SizingInputs>(() => loadCurrentInputs() ?? DEFAULT_INPUTS);
  const [bomOverrides, setBomOverrides] = useState<Record<string, number>>(() => loadBomOverrides());
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => loadSavedProjects());
  const [reportSettings, setReportSettings] = useState<ReportSettings>(() => loadReportSettings());
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);

  // Secret Super-Admin keyboard trigger: Ctrl + Shift + A (or Cmd + Shift + A)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        toggleSuperAdminSecret();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleSuperAdminSecret]);

  // Apply White-Label branding overrides cleanly when active
  useEffect(() => {
    if (!whiteLabel) return;
    setReportSettings((prev) => ({
      ...prev,
      engineerName: whiteLabel.companyName,
      logoDataUrl: whiteLabel.logoDataUrl ?? prev.logoDataUrl,
    }));
  }, [whiteLabel]);

  // Single reactive calculation engine powering ALL 4 screens identically (including live BOM overrides)
  const result = useMemo(
    () => calculateSolarPumping(inputs, bomOverrides),
    [inputs, bomOverrides]
  );

  // Sync Tailwind v4 `.dark` class on <html> and persist theme preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  // Sync document direction & language attribute cleanly for RTL/LTR bilingual flip
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Persist current inputs, BOM unit overrides, & report settings to localStorage
  useEffect(() => {
    saveCurrentInputs(inputs);
  }, [inputs]);

  useEffect(() => {
    saveBomOverrides(bomOverrides);
  }, [bomOverrides]);

  useEffect(() => {
    saveReportSettings(reportSettings);
  }, [reportSettings]);

  const handleSaveProject = (name: string) => {
    const cleanName = sanitizeInputText(name, 80) || sanitizeInputText(inputs.projectName, 80) || 'AquaWatt Project';
    const now = new Date().toISOString();
    const projectInputs: SizingInputs = { ...inputs, projectName: cleanName };
    const entry: SavedProject = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      updatedAt: now,
      inputs: projectInputs,
    };
    const next = [entry, ...savedProjects.filter((p) => p.name !== cleanName)].slice(0, 50);
    setSavedProjects(next);
    saveProjectsList(next);
    setInputs(projectInputs);
    const regionLabel =
      REGION_PRESETS.find((r) => r.id === projectInputs.regionId)?.nameEn.split(',')[0] ?? 'Aswan';
    trackCalculation(regionLabel, result.arrayKw);
  };

  const handlePreviewWhiteLabel = (screen: ScreenId, regionId: string) => {
    const preset = REGION_PRESETS.find((r) => r.id === (regionId as RegionId));
    if (preset) {
      setInputs((prev) => ({
        ...prev,
        regionId: preset.id,
        psh: preset.psh,
        ambientTempC: preset.ambientTempC,
        minMorningTempC: preset.minMorningTempC,
      }));
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadProject = (project: SavedProject) => {
    setInputs({ ...DEFAULT_INPUTS, ...project.inputs });
    setBomOverrides({});
    setActiveScreen('calculator');
  };

  const handleDeleteProject = (id: string) => {
    const next = savedProjects.filter((p) => p.id !== id);
    setSavedProjects(next);
    saveProjectsList(next);
  };

  const handleChangeBomOverride = (itemId: string, unitPriceEgp: number) => {
    setBomOverrides((prev) => ({ ...prev, [itemId]: unitPriceEgp }));
  };

  const handleResetBomOverrides = () => {
    setBomOverrides({});
  };

  const handleNavigate = (screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#080B10] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
        <Navbar
          activeScreen={activeScreen}
          onSelectScreen={handleNavigate}
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          savedCount={savedProjects.length}
          onOpenProjects={() => setProjectsOpen(true)}
          onOpenDossier={() => setDossierOpen(true)}
        />

        <AdminSimulationBar />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeScreen === 'home' && (
                <LandingScreen
                  lang={lang}
                  theme={theme}
                  result={result}
                  onNavigate={handleNavigate}
                />
              )}
              {activeScreen === 'calculator' && (
                <CalculatorScreen
                  lang={lang}
                  inputs={inputs}
                  result={result}
                  onChangeInputs={setInputs}
                  onSaveProject={handleSaveProject}
                  onNavigate={handleNavigate}
                  savedCount={savedProjects.length}
                />
              )}
              {activeScreen === 'breakdown' && (
                <BreakdownScreen
                  lang={lang}
                  theme={theme}
                  result={result}
                  bomOverrides={bomOverrides}
                  onChangeBomOverride={handleChangeBomOverride}
                  onResetBomOverrides={handleResetBomOverrides}
                  onNavigate={handleNavigate}
                />
              )}
              {activeScreen === 'report' && (
                <ReportScreen
                  lang={lang}
                  inputs={inputs}
                  result={result}
                  settings={reportSettings}
                  onChangeSettings={setReportSettings}
                  onSaveProject={handleSaveProject}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Executive Footer with Lead Product Architect Trigger Badge */}
        <footer className="no-print border-t border-slate-200/90 dark:border-white/[0.08] bg-[#F1F5F9]/80 dark:bg-[#0D1117]/70 pb-24 lg:pb-6">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs text-[#64748B] dark:text-slate-400">
              <span className="font-semibold text-[#0F172A] dark:text-slate-200">AquaWatt Pro</span>
              <span aria-hidden="true">·</span>
              <span>
                {lang === 'ar'
                  ? 'هندسة الضخ الشمسي وفق معايير IEC 61724'
                  : 'Solar Pumping Engineering · IEC 61724 & Hazen-Williams'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDossierOpen(true)}
              className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white dark:bg-[#121824]/90 border border-slate-200/90 dark:border-white/10 hover:border-[#D97706]/60 dark:hover:border-[#FF9E2C]/50 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.65)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-[#FF9E2C]"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs text-[#334155] dark:text-slate-300">
                {lang === 'ar' ? 'تصميم وهندسة' : 'Architected by'}{' '}
                <strong className="text-[#0F172A] dark:text-white font-semibold group-hover:text-[#D97706] dark:group-hover:text-[#FF9E2C] transition-colors">
                  Mohamed Magdy
                </strong>
              </span>
              <BadgeCheck className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#06B6D4] shrink-0" />
            </button>
          </div>
        </footer>

        <ProjectsDrawer
          isOpen={projectsOpen}
          onClose={() => setProjectsOpen(false)}
          lang={lang}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          projects={savedProjects}
          currentInputs={inputs}
          onSaveProject={handleSaveProject}
          onLoadProject={handleLoadProject}
          onDeleteProject={handleDeleteProject}
        />

        <ArchitectDossierModal
          isOpen={dossierOpen}
          onClose={() => setDossierOpen(false)}
          lang={lang}
        />

        <AuthModal lang={lang} />
        <PricingModal lang={lang} />
        <AdminDashboardModal lang={lang} onPreviewWhiteLabel={handlePreviewWhiteLabel} />

        {/* Global Cloud Telemetry Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={clearToast}
              className="no-print fixed bottom-20 lg:bottom-6 right-4 z-[80] max-w-sm px-4 py-3 rounded-2xl bg-[#0F172A]/95 dark:bg-[#141A23]/95 backdrop-blur-xl border border-emerald-400/40 text-white shadow-2xl flex items-center gap-2.5 text-xs font-semibold cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <UserProvider>
      <AquaWattAppShell />
    </UserProvider>
  );
}
