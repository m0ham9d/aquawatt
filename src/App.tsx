import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';
import { calculateSolarPumping, DEFAULT_INPUTS } from './lib/calculations';
import {
  computeBomItemSignatures,
  reconcileBomOverrides,
  sanitizeBomOverride,
  validateSizingInputs,
} from './lib/validation';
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
  const [bomItemSignatures, setBomItemSignatures] = useState<Record<string, string>>(() => {
    const storedInputs = loadCurrentInputs();
    const initialInputs = storedInputs ? validateSizingInputs(storedInputs).data : DEFAULT_INPUTS;
    const initialOverrides = loadBomOverrides();
    return computeBomItemSignatures(calculateSolarPumping(initialInputs, initialOverrides));
  });
  const [bomOverrideNotice, setBomOverrideNotice] = useState<string | null>(null);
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

  const handleChangeInputs = useCallback(
    (nextInputs: SizingInputs) => {
      const outcome = validateSizingInputs(nextInputs);
      const nextResult = calculateSolarPumping(outcome.data, bomOverrides);
      const rec = reconcileBomOverrides(bomOverrides, bomItemSignatures, nextResult);
      setInputs(outcome.data);
      setValidationIssues(outcome.valid ? [] : outcome.issues);
      setBomItemSignatures(rec.nextSignatures);
      if (
        rec.clearedIds.length > 0 ||
        rec.removedLegacyKeys.length > 0 ||
        Object.keys(rec.nextOverrides).length !== Object.keys(bomOverrides).length
      ) {
        setBomOverrides(rec.nextOverrides);
      }
      if (rec.clearedItemsEn.length > 0) {
        setBomOverrideNotice(
          `Custom price override cleared because model or size changed: ${rec.clearedItemsEn.join(', ')}. / تم مسح السعر المخصص لتغير الطراز أو المقاس: ${rec.clearedItemsAr.join('، ')}.`
        );
      }
    },
    [bomItemSignatures, bomOverrides]
  );

  const handleSaveProject = useCallback(
    (name: string) => {
      const cleanName =
        sanitizeInputText(name, 80) ||
        sanitizeInputText(inputs.projectName, 80) ||
        DEFAULT_INPUTS.projectName;
      const outcome = validateSizingInputs({ ...inputs, projectName: cleanName });
      const nextResult = calculateSolarPumping(outcome.data, bomOverrides);
      const rec = reconcileBomOverrides(bomOverrides, bomItemSignatures, nextResult);
      const entry: SavedProject = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        updatedAt: new Date().toISOString(),
        inputs: outcome.data,
        bomOverrides: rec.nextOverrides,
        bomItemSignatures: rec.nextSignatures,
      };
      const next = [entry, ...savedProjects.filter((p) => p.name !== cleanName)].slice(0, 50);
      setSavedProjects(next);
      saveProjectsList(next);
      setInputs(outcome.data);
      setBomOverrides(rec.nextOverrides);
      setBomItemSignatures(rec.nextSignatures);
      setValidationIssues(outcome.valid ? [] : outcome.issues);
    },
    [bomItemSignatures, bomOverrides, inputs, savedProjects]
  );

  const handleLoadProject = useCallback((project: SavedProject) => {
    const outcome = validateSizingInputs({ ...DEFAULT_INPUTS, ...project.inputs });
    const storedOverrides = project.bomOverrides ?? {};
    const nextResult = calculateSolarPumping(outcome.data, storedOverrides);
    const rec = reconcileBomOverrides(
      storedOverrides,
      project.bomItemSignatures,
      nextResult
    );
    setInputs(outcome.data);
    setValidationIssues(outcome.valid ? [] : outcome.issues);
    setBomOverrides(rec.nextOverrides);
    setBomItemSignatures(rec.nextSignatures);
    if (rec.clearedItemsEn.length > 0) {
      setBomOverrideNotice(
        `Saved price override cleared because model or size changed: ${rec.clearedItemsEn.join(', ')}. / تم مسح السعر المخصص المحفوظ لتغير الطراز أو المقاس: ${rec.clearedItemsAr.join('، ')}.`
      );
    } else {
      setBomOverrideNotice(null);
    }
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

  const handleChangeBomOverride = useCallback(
    (itemId: string, unitPriceEgp: number) => {
      const safePrice = sanitizeBomOverride(unitPriceEgp);
      if (safePrice === null) return;
      const currentSigs = computeBomItemSignatures(result);
      setBomOverrides((prev) => ({ ...prev, [itemId]: safePrice }));
      setBomItemSignatures(currentSigs);
    },
    [result]
  );

  const handleResetBomOverrides = useCallback(() => {
    setBomOverrides({});
    setBomOverrideNotice(null);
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
            exportDisabled={!result.feasible || result.validation.level === 'critical'}
            exportBlockedReason={
              !result.feasible
                ? 'PDF export is blocked because the current design is infeasible.'
                : 'PDF export is disabled while critical validation warnings exist.'
            }
          />

          <ValidationAlertBanner
            issues={validationIssues}
            onDismiss={() => setValidationIssues([])}
          />

          {bomOverrideNotice && (
            <div
              role="status"
              data-testid="bom-override-notice"
              className="no-print max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 pt-3"
            >
              <div className="flex items-start justify-between gap-3 rounded-xl border border-sky-400/40 bg-sky-50 dark:bg-sky-950/30 px-4 py-2.5 text-xs text-sky-900 dark:text-sky-100">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <p className="leading-snug">{bomOverrideNotice}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBomOverrideNotice(null)}
                  aria-label="Dismiss price override notice"
                  className="p-1 rounded-lg hover:bg-sky-200/50 dark:hover:bg-sky-900/40 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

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
