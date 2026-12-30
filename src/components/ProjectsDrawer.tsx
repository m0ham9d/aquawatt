import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, FolderOpen, Save, Sun, Moon } from 'lucide-react';
import { SavedProject, ThemeMode } from '../utils/storage';
import { calculateSolarPumping, SizingInputs } from '../utils/solarMath';
import { sanitizeInputText } from '../utils/security';

interface ProjectsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  projects: SavedProject[];
  currentInputs: SizingInputs;
  onSaveProject: (name: string) => void;
  onLoadProject: (project: SavedProject) => void;
  onDeleteProject: (id: string) => void;
}

export function ProjectsDrawer({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  projects,
  currentInputs,
  onSaveProject,
  onLoadProject,
  onDeleteProject,
}: ProjectsDrawerProps) {
  const isDark = theme === 'dark';
  const [nameInput, setNameInput] = useState(currentInputs.projectName);

  useEffect(() => {
    setNameInput(currentInputs.projectName);
  }, [currentInputs.projectName, isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned =
      sanitizeInputText(nameInput, 80) ||
      sanitizeInputText(currentInputs.projectName, 80) ||
      'Untitled Project';
    onSaveProject(cleaned);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Saved Projects"
            initial={{ x: '105%' }}
            animate={{ x: 0 }}
            exit={{ x: '105%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 36 }}
            className="no-print fixed top-3 bottom-3 right-3 z-50 w-[calc(100%-1.5rem)] max-w-md bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col overflow-hidden text-[#0F172A] dark:text-slate-100"
          >
            <div className="px-6 py-5 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#0EA5E9] font-semibold mb-1">
                  Local Workspace Vault ({projects.length})
                </div>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">Saved Projects</h2>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  Stored locally in your browser — unlimited projects.
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                >
                  {isDark ? <Sun className="w-4 h-4 text-[#F97316]" /> : <Moon className="w-4 h-4 text-[#0EA5E9]" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Saved Projects"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] dark:text-slate-400 hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form
              onSubmit={handleSave}
              className="px-6 py-4 bg-[#F8FAFC] dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-[#1E293B] space-y-2.5"
            >
              <label
                htmlFor="save-project-name"
                className="block font-mono text-[10.5px] uppercase tracking-wider font-semibold text-[#64748B] dark:text-slate-400"
              >
                Save Current Sizing
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="save-project-name"
                  type="text"
                  maxLength={80}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Toshka Farm — Well #2"
                  className="flex-1 h-10 px-3.5 text-sm bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl text-[#0F172A] dark:text-white focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </form>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {projects.length === 0 ? (
                <div className="py-16 text-center">
                  <FolderOpen className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-200">
                    No saved projects yet
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-500 max-w-xs mx-auto">
                    Save your current sizing configuration above to reload and compare designs anytime.
                  </p>
                </div>
              ) : (
                projects.map((proj) => {
                  const summary = calculateSolarPumping(proj.inputs);
                  const dateLabel = new Date(proj.updatedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                  return (
                    <div
                      key={proj.id}
                      className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] hover:border-[#0EA5E9]/60 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#0F172A] dark:text-white truncate">
                            {proj.name}
                          </h3>
                          <p className="mt-1 font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                            <span className="text-[#F97316] font-semibold">
                              {summary.arrayKw.toFixed(2)} kWp
                            </span>{' '}
                            · {summary.pumpHp} HP ·{' '}
                            <span className="text-[#0EA5E9] font-semibold">
                              {summary.tdhM.toFixed(0)} m
                            </span>{' '}
                            · {dateLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(proj.id)}
                          aria-label={`Delete ${proj.name}`}
                          className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                          {summary.panelCount} × {summary.panelSpec.watt}W ({summary.stringsCount}S×{summary.panelsPerString}P)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onLoadProject(proj);
                            onClose();
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] hover:bg-[#F97316] hover:text-white text-xs font-bold text-[#0F172A] dark:text-white transition-colors cursor-pointer"
                        >
                          Load
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
