import type { ReportSettings, SavedProject, SizingInputs, ThemeMode } from '../types/solar';
import {
  validateReportSettings,
  validateSavedProjects,
  validateSizingInputs,
  validateThemeMode,
} from '../lib/validation/sizingSchema';
import {
  migrateSavedProjects,
  stripLegacyBomOverrides,
} from '../lib/validation/bomOverrideState';

const PROJECTS_KEY = 'aquawatt_saved_projects_v1';
const REPORT_KEY = 'aquawatt_report_settings_v1';
const CURRENT_INPUTS_KEY = 'aquawatt_current_inputs_v1';
const BOM_OVERRIDES_KEY = 'aquawatt_bom_overrides_v1';
const THEME_KEY = 'aquawatt_theme_v1';

export const DEFAULT_REPORT_SETTINGS: ReportSettings = {
  engineerName: '',
  clientName: '',
  logoDataUrl: null,
  reportLang: 'en',
  showTopology: true,
  showCost: true,
  showRoiChart: true,
  showFormulas: true,
  minimalTemplate: false,
};

export function loadSavedProjects(): SavedProject[] {
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    const { projects, migrated } = migrateSavedProjects(parsed);
    if (migrated) {
      saveProjectsList(projects);
    }
    return projects;
  } catch {
    return [];
  }
}

export function saveProjectsList(projects: SavedProject[]): void {
  try {
    const clean = validateSavedProjects(projects);
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(clean));
  } catch {
    // ignore quota errors
  }
}

export function loadCurrentInputs(): SizingInputs | null {
  try {
    const raw = window.localStorage.getItem(CURRENT_INPUTS_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return validateSizingInputs(parsed).data;
  } catch {
    return null;
  }
}

export function saveCurrentInputs(inputs: SizingInputs): void {
  try {
    const clean = validateSizingInputs(inputs).data;
    window.localStorage.setItem(CURRENT_INPUTS_KEY, JSON.stringify(clean));
  } catch {
    // ignore quota errors
  }
}

export function loadReportSettings(): ReportSettings {
  try {
    const raw = window.localStorage.getItem(REPORT_KEY);
    if (!raw) return DEFAULT_REPORT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    return validateReportSettings(parsed, DEFAULT_REPORT_SETTINGS);
  } catch {
    return DEFAULT_REPORT_SETTINGS;
  }
}

export function saveReportSettings(settings: ReportSettings): void {
  try {
    const clean = validateReportSettings(settings, DEFAULT_REPORT_SETTINGS);
    window.localStorage.setItem(REPORT_KEY, JSON.stringify(clean));
  } catch {
    // ignore quota errors
  }
}

export function loadBomOverrides(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(BOM_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    const { clean, removedLegacyKeys } = stripLegacyBomOverrides(parsed);
    if (removedLegacyKeys.length > 0) {
      saveBomOverrides(clean);
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveBomOverrides(overrides: Record<string, number>): void {
  try {
    const { clean } = stripLegacyBomOverrides(overrides);
    window.localStorage.setItem(BOM_OVERRIDES_KEY, JSON.stringify(clean));
  } catch {
    // ignore quota errors
  }
}

export function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return validateThemeMode(raw);
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, validateThemeMode(theme));
  } catch {
    // ignore quota errors
  }
}
