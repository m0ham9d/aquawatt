import { z } from 'zod';
import { DEFAULT_INPUTS } from '../calculations/constants';
import { sanitizeInputText, sanitizeLogoDataUrl } from '../../utils/security';
import type { ReportSettings, SavedProject, SizingInputs, ThemeMode } from '../../types/solar';

const finiteNumber = (min: number, max: number, label: string) =>
  z
    .number({ message: `${label} must be a valid number.` })
    .finite(`${label} must be finite.`)
    .min(min, `${label} must be at least ${min}.`)
    .max(max, `${label} must be at most ${max}.`);

export const regionIdSchema = z.enum([
  'aswan',
  'toshka',
  'minya',
  'cairo',
  'siwa',
  'farafra',
  'alexandria',
  'custom',
]);

export const panelWattageSchema = z.union([z.literal(550), z.literal(600), z.literal(650)]);
export const pipeMaterialSchema = z.enum(['pvc', 'steel']);
export const themeModeSchema = z.enum(['dark', 'light']);

export const sizingInputsSchema = z.object({
  projectName: z
    .string()
    .transform((v) => sanitizeInputText(v, 80) || DEFAULT_INPUTS.projectName),
  regionId: regionIdSchema,
  psh: finiteNumber(2.0, 8.5, 'Peak Sun Hours (PSH)'),
  deratingFactor: finiteNumber(0.55, 0.95, 'Derating factor'),
  dailyFlowM3: finiteNumber(1, 2000, 'Daily water volume (m³/day)'),
  staticHeadM: finiteNumber(5, 400, 'Static water level (m)'),
  drawdownM: finiteNumber(0, 100, 'Dynamic drawdown (m)'),
  frictionLossPct: finiteNumber(0, 45, 'Friction loss (%)'),
  pumpEfficiencyPct: finiteNumber(30, 88, 'Pump efficiency (%)'),
  panelWatt: panelWattageSchema,
  includeAuxLoads: z.boolean(),
  auxLoadKwh: finiteNumber(0, 100, 'Auxiliary load (kWh/day)'),
  cableRunM: finiteNumber(5, 300, 'Cable run (m)'),
  dieselPriceEgp: finiteNumber(5, 60, 'Diesel price (EGP/L)'),
  useHazenWilliams: z.boolean().optional(),
  pipeMaterial: pipeMaterialSchema.optional(),
  pipeLengthM: finiteNumber(5, 2000, 'Pipe length (m)').optional(),
  pipeDiameterMm: finiteNumber(25, 315, 'Pipe inner diameter (mm)').optional(),
  dischargeHeadM: finiteNumber(0, 100, 'Discharge head (m)').optional(),
  ambientTempC: finiteNumber(-10, 60, 'Ambient temperature (°C)').optional(),
  minMorningTempC: finiteNumber(-20, 35, 'Min morning temperature (°C)').optional(),
});

export const bomOverridesSchema = z.record(
  z.string().min(1).max(64),
  finiteNumber(0, 5_000_000, 'BOM unit price (EGP)')
);

export const reportSettingsSchema = z.object({
  engineerName: z.string().transform((v) => sanitizeInputText(v, 80)),
  clientName: z.string().transform((v) => sanitizeInputText(v, 80)),
  logoDataUrl: z
    .string()
    .nullable()
    .transform((v) => (v ? sanitizeLogoDataUrl(v) : null)),
  reportLang: z.enum(['ar', 'en']).default('en'),
  showTopology: z.boolean(),
  showCost: z.boolean(),
  showRoiChart: z.boolean(),
  showFormulas: z.boolean(),
  showQrSeal: z.boolean(),
  minimalTemplate: z.boolean(),
});

export const savedProjectSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().transform((v) => sanitizeInputText(v, 80) || 'Untitled Project'),
  updatedAt: z.string().min(1).max(64),
  inputs: sizingInputsSchema,
});

export const savedProjectsListSchema = z.array(savedProjectSchema).max(50);

export interface ValidationOutcome<T> {
  data: T;
  issues: string[];
  valid: boolean;
}

/**
 * Validates numeric and textual sizing inputs strictly with Zod.
 * Never throws; returns sanitized fallback values plus human-readable issues.
 */
export function validateSizingInputs(raw: unknown): ValidationOutcome<SizingInputs> {
  if (!raw || typeof raw !== 'object') {
    return {
      data: { ...DEFAULT_INPUTS },
      issues: ['Invalid sizing configuration detected; restored safe defaults.'],
      valid: false,
    };
  }

  const merged = { ...DEFAULT_INPUTS, ...(raw as Record<string, unknown>) };
  const parsed = sizingInputsSchema.safeParse(merged);
  if (parsed.success) {
    return { data: parsed.data, issues: [], valid: true };
  }

  const issues = parsed.error.issues.map((i) => i.message);
  const safe: SizingInputs = { ...DEFAULT_INPUTS };
  const record = merged as Record<string, unknown>;
  const shape = sizingInputsSchema.shape;

  (Object.keys(shape) as Array<keyof SizingInputs>).forEach((key) => {
    const fieldResult = shape[key].safeParse(record[key]);
    if (fieldResult.success) {
      Object.assign(safe, { [key]: fieldResult.data });
    }
  });

  return { data: safe, issues, valid: false };
}

export function sanitizeBomOverride(unitPrice: unknown): number | null {
  if (typeof unitPrice === 'string' && unitPrice.trim() === '') return null;
  const num = typeof unitPrice === 'string' ? Number(unitPrice) : unitPrice;
  const parsed = finiteNumber(0, 5_000_000, 'Unit price').safeParse(num);
  return parsed.success ? Math.round(parsed.data) : null;
}

export function validateBomOverrides(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!key || key.length > 64) continue;
    const clean = sanitizeBomOverride(val);
    if (clean !== null) result[key] = clean;
  }
  return result;
}

export function validateSavedProjects(raw: unknown): SavedProject[] {
  const parsed = savedProjectsListSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  if (!Array.isArray(raw)) return [];
  const validItems: SavedProject[] = [];
  for (const item of raw.slice(0, 50)) {
    const p = savedProjectSchema.safeParse(item);
    if (p.success) validItems.push(p.data);
  }
  return validItems;
}

export function validateReportSettings(
  raw: unknown,
  defaults: ReportSettings
): ReportSettings {
  if (!raw || typeof raw !== 'object') return defaults;
  const parsed = reportSettingsSchema.safeParse({
    ...defaults,
    ...(raw as Record<string, unknown>),
  });
  return parsed.success ? parsed.data : defaults;
}

export function validateThemeMode(raw: unknown): ThemeMode {
  const parsed = themeModeSchema.safeParse(raw);
  return parsed.success ? parsed.data : 'dark';
}
