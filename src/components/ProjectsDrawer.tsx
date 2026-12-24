import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, FolderOpen, Save, Sun, Moon, Crown } from 'lucide-react';
import { Lang, TRANSLATIONS } from '../utils/i18n';
import { SavedProject, ThemeMode } from '../utils/storage';
import { calculateSolarPumping, SizingInputs } from '../utils/solarMath';
import { FREE_PROJECT_LIMIT, sanitizeInputText } from '../utils/security';
import { useUser } from '../context/UserContext';

interface ProjectsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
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
  lang,
  theme,
  onToggleTheme,
  projects,
  currentInputs,
  onSaveProject,
  onLoadProject,
  onDeleteProject,
}: ProjectsDrawerProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const isDark = theme === 'dark';
  const { canUse, openPricingModal } = useUser();
  const hasUnlimited = canUse('unlimited_projects');
  const atLimit = !hasUnlimited && projects.length >= FREE_PROJECT_LIMIT;
  const [nameInput, setNameInput] = useState(currentInputs.projectName);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeInputText(nameInput, 80) || sanitizeInputText(currentInputs.projectName, 80) || 'Untitled Project';
    const isOverwrite = projects.some((p) => p.name === cleaned);
    if (atLimit && !isOverwrite) {
      openPricingModal('unlimited_projects');
      return;
    }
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
            className="no-print fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/65 backdrop-blur-sm"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.projects.title}
            initial={{ x: isRtl ? '-105%' : '105%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-105%' : '105%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className={`no-print fixed top-3 bottom-3 z-50 w-[calc(100%-1.5rem)] max-w-md bg-white/95 dark:bg-[#0D1117]/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 flex flex-col overflow-hidden text-[#0F172A] dark:text-slate-100 ${
              isRtl ? 'left-3' : 'right-3'
            }`}
          >
            <div className="px-6 py-5 border-b border-slate-200 dark:border-white/[0.08] flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#0284C7] dark:text-[#06B6D4] mb-1 font-semibold flex items-center gap-2">
                  <span>Workspace Vault</span>
                  <span className="text-[#64748B] dark:text-slate-400 tabular-nums">
                    {hasUnlimited ? `(${projects.length})` : `(${projects.length}/${FREE_PROJECT_LIMIT})`}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">{t.projects.title}</h2>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{t.projects.subtitle}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#334155] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {isDark ? <Sun className="w-4 h-4 text-[#FF9E2C]" /> : <Moon className="w-4 h-4 text-[#0284C7]" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.projects.close}
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSave} className="px-6 py-4 bg-[#F1F5F9]/80 dark:bg-[#121824]/80 border-b border-slate-200 dark:border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="save-project-name"
                  className="block font-mono text-[11px] uppercase tracking-wider font-semibold text-[#64748B] dark:text-slate-400"
                >
                  {t.projects.saveCurrent}
                </label>
                {atLimit && (
                  <button
                    type="button"
                    onClick={() => openPricingModal('unlimited_projects')}
                    className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold text-[#B45309] dark:text-[#FF9E2C] hover:underline cursor-pointer"
                  >
                    <Crown className="w-3 h-3" />
                    <span>{isRtl ? 'الترقية لحفظ المزيد' : 'Upgrade for unlimited'}</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="save-project-name"
                  type="text"
                  maxLength={80}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={t.projects.namePlaceholder}
                  className="flex-1 min-h-[42px] px-4 py-2 text-sm text-[#0F172A] dark:text-white bg-white dark:bg-[#080B10] border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97706]/25 dark:focus:ring-[#FF9E2C]/35 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all"
                />
                <button
                  type="submit"
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#D97706] hover:bg-[#B45309] dark:bg-[#FF9E2C] dark:hover:bg-[#FDBA74] text-white dark:text-[#080B10] text-xs font-bold shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{t.calculator.saveProject}</span>
                </button>
              </div>
            </form>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {projects.length === 0 ? (
                <div className="py-16 text-center">
                  <FolderOpen className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-200">{t.projects.emptyTitle}</h3>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-500 max-w-xs mx-auto">
                    {t.projects.emptyDesc}
                  </p>
                </div>
              ) : (
                projects.map((proj) => {
                  const summary = calculateSolarPumping(proj.inputs);
                  const dateLabel = new Date(proj.updatedAt).toLocaleDateString(
                    lang === 'ar' ? 'ar-EG' : 'en-US',
                    { month: 'short', day: 'numeric', year: 'numeric' }
                  );
                  return (
                    <div
                      key={proj.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-[#121824] hover:border-[#0284C7]/50 dark:hover:border-[#06B6D4]/40 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                            {proj.name}
                          </h3>
                          <p className="mt-1 font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums" dir="ltr">
                            <span className="text-[#D97706] dark:text-[#FF9E2C] font-semibold">{summary.arrayKw.toFixed(2)} kWp</span> · {summary.pumpHp} HP · <span className="text-[#0284C7] dark:text-[#06B6D4] font-semibold">{summary.tdhM.toFixed(0)} m</span> · {dateLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(proj.id)}
                          aria-label={`${t.projects.delete} ${proj.name}`}
                          className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-full hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-white/[0.06]">
                        <span className="font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums" dir="ltr">
                          {summary.panelCount} × {summary.panelSpec.watt}W ({summary.stringsCount}S×{summary.panelsPerString}P)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onLoadProject(proj);
                            onClose();
                          }}
                          className="px-4 py-1.5 rounded-full bg-slate-200 dark:bg-white/[0.08] hover:bg-[#0284C7] dark:hover:bg-[#06B6D4] hover:text-white dark:hover:text-[#080B10] text-xs font-semibold text-[#0F172A] dark:text-white transition-colors cursor-pointer"
                        >
                          {t.projects.load}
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
