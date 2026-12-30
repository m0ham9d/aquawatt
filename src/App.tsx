import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { calculateSolarPumping, DEFAULT_INPUTS } from './lib/calculations';
import { sanitizeBomOverride, validateSizingInputs } from './lib/validation';
import type {
  ReportSettings,
  SavedProject,
  ScreenId,
  SizingInputs,
  ThemeMode,
} from './types/solar';
import {
  loadBomOverrides,
  loadCurrentInputs,
  loadReportSettings,
  loadSavedProjects,
  loadTheme,
  saveBomOverrides,
  saveCurrentInputs,
  saveProjectsList,
  saveReportSettings,
  saveTheme,
} from './services/storage';
import { Navbar } from './components/Navbar';
import { AppFooter } from './components/AppFooter';
import { LandingScreen } from './components/LandingScreen';
import { CalculatorScreen } from './components/CalculatorScreen';
import { TopologyScreen } from './components/TopologyScreen';
import { BreakdownScreen } from './components/BreakdownScreen';
import { ReportScreen } from './components/ReportScreen';
import { ProjectsDrawer } from './components/ProjectsDrawer';
import { ArchitectDossierModal } from './components/ArchitectDossierModal';
import { ErrorBoundary, ValidationAlertBanner } from './components/common';
import { sanitizeInputText } from './utils/security';

function getInitialScreen(): ScreenId {
  if (typeof window === 'undefined') return 'home';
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
  return 'home';
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>(getInitialScreen);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [inputs, setInputs] = useState<SizingInputs>(() => {
    const stored = loadCurrentInputs();
    return stored ? validateSizingInputs(stored).data : DEFAULT_INPUTS;
  });
  const [validationIssues, setValidationIssues] = useState<string[]>([]);
  const [bomOverrides, setBomOverrides] = useState<Record<string, number>>(() =>
    loadBomOverrides()
  );
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => loadSavedProjects());
  const [reportSettings, setReportSettings] = useState<ReportSettings>(() => loadReportSettings());
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);

  const result = useMemo(
    () => calculateSolarPumping(inputs, bomOverrides),
    [inputs, bomOverrides]
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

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

  const handleChangeInputs = useCallback((nextInputs: SizingInputs) => {
    const outcome = validateSizingInputs(nextInputs);
    setInputs(outcome.data);
    setValidationIssues(outcome.valid ? [] : outcome.issues);
  }, []);

  const handleSaveProject = useCallback(
    (name: string) => {
      const cleanName =
        sanitizeInputText(name, 80) ||
        sanitizeInputText(inputs.projectName, 80) ||
        'AquaWatt Project';
      const outcome = validateSizingInputs({ ...inputs, projectName: cleanName });
      const entry: SavedProject = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        updatedAt: new Date().toISOString(),
        inputs: outcome.data,
      };
      const next = [entry, ...savedProjects.filter((p) => p.name !== cleanName)].slice(0, 50);
      setSavedProjects(next);
      saveProjectsList(next);
      setInputs(outcome.data);
      setValidationIssues(outcome.valid ? [] : outcome.issues);
    },
    [inputs, savedProjects]
  );

  const handleLoadProject = useCallback((project: SavedProject) => {
    const outcome = validateSizingInputs({ ...DEFAULT_INPUTS, ...project.inputs });
    setInputs(outcome.data);
    setValidationIssues(outcome.valid ? [] : outcome.issues);
    setBomOverrides({});
    setActiveScreen('calculator');
  }, []);

  const handleDeleteProject = useCallback(
    (id: string) => {
      const next = savedProjects.filter((p) => p.id !== id);
      setSavedProjects(next);
      saveProjectsList(next);
    },
    [savedProjects]
  );

  const handleChangeBomOverride = useCallback((itemId: string, unitPriceEgp: number) => {
    const safePrice = sanitizeBomOverride(unitPriceEgp);
    if (safePrice === null) return;
    setBomOverrides((prev) => ({ ...prev, [itemId]: safePrice }));
  }, []);

  const handleResetBomOverrides = useCallback(() => {
    setBomOverrides({});
  }, []);

  const handleNavigate = useCallback((screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <ErrorBoundary>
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

          <ValidationAlertBanner
            issues={validationIssues}
            onDismiss={() => setValidationIssues([])}
          />

          <main className="flex-1">
            <ErrorBoundary>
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
                      onChangeInputs={handleChangeInputs}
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
                      inputs={inputs}
                      result={result}
                      reportSettings={reportSettings}
                      onChangeReportSettings={setReportSettings}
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
            </ErrorBoundary>
          </main>

          {activeScreen !== 'home' && <AppFooter onOpenDossier={() => setDossierOpen(true)} />}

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

          <ArchitectDossierModal isOpen={dossierOpen} onClose={() => setDossierOpen(false)} />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
