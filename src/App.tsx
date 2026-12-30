import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BadgeCheck, MessageSquare } from 'lucide-react';
import { calculateSolarPumping, DEFAULT_INPUTS, SizingInputs } from './utils/solarMath';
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
  ScreenId,
  ThemeMode,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { LandingScreen } from './components/LandingScreen';
import { CalculatorScreen } from './components/CalculatorScreen';
import { TopologyScreen } from './components/TopologyScreen';
import { BreakdownScreen } from './components/BreakdownScreen';
import { ReportScreen } from './components/ReportScreen';
import { ProjectsDrawer } from './components/ProjectsDrawer';
import { ArchitectDossierModal } from './components/ArchitectDossierModal';
import { sanitizeInputText } from './utils/security';

function getInitialScreen(): ScreenId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'calculator';
    const screen = params.get('screen');
    if (
      screen === 'calculator' ||
      screen === 'topology' ||
      screen === 'breakdown' ||
      screen === 'report'
    ) {
      return screen;
    }
  }
  return 'home';
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>(getInitialScreen);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [inputs, setInputs] = useState<SizingInputs>(() => loadCurrentInputs() ?? DEFAULT_INPUTS);
  const [bomOverrides, setBomOverrides] = useState<Record<string, number>>(() => loadBomOverrides());
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => loadSavedProjects());
  const [reportSettings, setReportSettings] = useState<ReportSettings>(() => loadReportSettings());
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);

  const result = useMemo(
    () => calculateSolarPumping(inputs, bomOverrides),
    [inputs, bomOverrides]
  );

  // Sync Tailwind v4 `.dark` class on <html> and persist preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  // Enforce strict technical English LTR
  useEffect(() => {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
  }, []);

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
    const cleanName =
      sanitizeInputText(name, 80) ||
      sanitizeInputText(inputs.projectName, 80) ||
      'AquaWatt Project';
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
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
        <Navbar
          activeScreen={activeScreen}
          onSelectScreen={handleNavigate}
          projectName={inputs.projectName}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          savedCount={savedProjects.length}
          onOpenProjects={() => setProjectsOpen(true)}
          onOpenDossier={() => setDossierOpen(true)}
          isLanding={activeScreen === 'home'}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeScreen === 'home' && (
                <LandingScreen
                  theme={theme}
                  result={result}
                  projectName={inputs.projectName}
                  onNavigate={handleNavigate}
                  onOpenDossier={() => setDossierOpen(true)}
                />
              )}
              {activeScreen === 'calculator' && (
                <CalculatorScreen
                  inputs={inputs}
                  result={result}
                  onChangeInputs={setInputs}
                  onSaveProject={handleSaveProject}
                  onNavigate={handleNavigate}
                />
              )}
              {activeScreen === 'topology' && (
                <TopologyScreen
                  inputs={inputs}
                  result={result}
                  onNavigate={handleNavigate}
                />
              )}
              {activeScreen === 'breakdown' && (
                <BreakdownScreen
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
                  inputs={inputs}
                  result={result}
                  settings={reportSettings}
                  onChangeSettings={setReportSettings}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer attributing AquaWatt to Mohamed Magdy — Lead Product Architect (inner screens; Landing renders its own matching footer pill) */}
        {activeScreen !== 'home' && (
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
                onClick={() => setDossierOpen(true)}
                data-testid="contact-architect-btn"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#F97316] text-xs font-semibold text-[#0F172A] dark:text-slate-200 hover:text-[#F97316] transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Contact Architect</span>
              </button>
            </div>
          </footer>
        )}

        <ProjectsDrawer
          isOpen={projectsOpen}
          onClose={() => setProjectsOpen(false)}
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
        />
      </div>
    </MotionConfig>
  );
}
