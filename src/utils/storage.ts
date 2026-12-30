import { SizingInputs } from './solarMath';

export type ScreenId = 'home' | 'calculator' | 'topology' | 'breakdown' | 'report';

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  inputs: SizingInputs;
}

export interface ReportSettings {
  engineerName: string;
  clientName: string;
  logoDataUrl: string | null;
  showTopology: boolean;
  showCost: boolean;
  showRoiChart: boolean;
  showFormulas: boolean;
  showQrSeal: boolean;
  minimalTemplate: boolean;
}

const PROJECTS_KEY = 'aquawatt_saved_projects_v1';
const REPORT_KEY = 'aquawatt_report_settings_v1';
const CURRENT_INPUTS_KEY = 'aquawatt_current_inputs_v1';
const BOM_OVERRIDES_KEY = 'aquawatt_bom_overrides_v1';
const THEME_KEY = 'aquawatt_theme_v1';

export const DEFAULT_REPORT_SETTINGS: ReportSettings = {
  engineerName: 'Nile AgTech Engineering',
  clientName: 'Toshka Farm — Well #2',
  logoDataUrl: null,
  showTopology: true,
  showCost: true,
  showRoiChart: true,
  showFormulas: true,
  showQrSeal: true,
  minimalTemplate: false,
};

export function loadSavedProjects(): SavedProject[] {
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjectsList(projects: SavedProject[]): void {
  try {
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // ignore quota errors
  }
}

export function loadCurrentInputs(): SizingInputs | null {
  try {
    const raw = window.localStorage.getItem(CURRENT_INPUTS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SizingInputs;
  } catch {
    return null;
  }
}

export function saveCurrentInputs(inputs: SizingInputs): void {
  try {
    window.localStorage.setItem(CURRENT_INPUTS_KEY, JSON.stringify(inputs));
  } catch {
    // ignore quota errors
  }
}

export function loadReportSettings(): ReportSettings {
  try {
    const raw = window.localStorage.getItem(REPORT_KEY);
    if (!raw) return DEFAULT_REPORT_SETTINGS;
    return { ...DEFAULT_REPORT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_REPORT_SETTINGS;
  }
}

export function saveReportSettings(settings: ReportSettings): void {
  try {
    window.localStorage.setItem(REPORT_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadBomOverrides(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(BOM_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function saveBomOverrides(overrides: Record<string, number>): void {
  try {
    window.localStorage.setItem(BOM_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // ignore quota errors
  }
}

export type ThemeMode = 'dark' | 'light';

export function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
    return 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore quota errors
  }
}
