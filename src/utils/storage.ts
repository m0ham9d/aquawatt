// Backwards-compatible barrel re-exporting storage service & domain types.
export type { ReportSettings, SavedProject, ScreenId, ThemeMode } from '../types/solar';
export {
  DEFAULT_REPORT_SETTINGS,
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
} from '../services/storage';
