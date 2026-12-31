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

export const SIZING_FIELD_LIMITS = {
  psh: { min: 2.0, max: 8.5, step: 0.1, label: 'Peak Sun Hours (PSH)' },
  deratingFactor: { min: 0.55, max: 0.95, step: 0.01, label: 'Array performance ratio' },
  dailyFlowM3: { min: 1, max: 2000, step: 5, label: 'Daily water volume (m³/day)' },
  staticHeadM: { min: 5, max: 400, step: 1, label: 'Static water level (m)' },
  drawdownM: { min: 0, max: 100, step: 1, label: 'Dynamic drawdown (m)' },
  frictionLossPct: { min: 0, max: 45, step: 1, label: 'Friction loss (%)' },
  pumpEfficiencyPct: { min: 30, max: 88, step: 1, label: 'Pump efficiency (%)' },
  auxLoadKwh: { min: 0, max: 100, step: 0.5, label: 'Auxiliary load (kWh/day)' },
  cableRunM: { min: 5, max: 300, step: 5, label: 'Cable run (m)' },
  surfaceCableRunM: { min: 0, max: 500, step: 5, label: 'Surface AC cable run (m)' },
  dieselPriceEgp: { min: 5, max: 60, step: 0.5, label: 'Diesel price (EGP/L)' },
  pipeLengthM: { min: 5, max: 2000, step: 10, label: 'Pipe length (m)' },
  pipeDiameterMm: { min: 25, max: 315, step: 1, label: 'Pipe inner diameter (mm)' },
  dischargeHeadM: { min: 0, max: 100, step: 1, label: 'Discharge head (m)' },
  ambientTempC: { min: -10, max: 60, step: 1, label: 'Ambient temperature (°C)' },
  minMorningTempC: { min: -20, max: 35, step: 1, label: 'Min morning temperature (°C)' },
} as const;

export const sizingInputsSchema = z.object({
  projectName: z
    .string()
    .transform((v) => sanitizeInputText(v, 80) || DEFAULT_INPUTS.projectName),
  regionId: regionIdSchema,
  psh: finiteNumber(SIZING_FIELD_LIMITS.psh.min, SIZING_FIELD_LIMITS.psh.max, SIZING_FIELD_LIMITS.psh.label),
  deratingFactor: finiteNumber(SIZING_FIELD_LIMITS.deratingFactor.min, SIZING_FIELD_LIMITS.deratingFactor.max, SIZING_FIELD_LIMITS.deratingFactor.label),
  dailyFlowM3: finiteNumber(SIZING_FIELD_LIMITS.dailyFlowM3.min, SIZING_FIELD_LIMITS.dailyFlowM3.max, SIZING_FIELD_LIMITS.dailyFlowM3.label),
  staticHeadM: finiteNumber(SIZING_FIELD_LIMITS.staticHeadM.min, SIZING_FIELD_LIMITS.staticHeadM.max, SIZING_FIELD_LIMITS.staticHeadM.label),
  drawdownM: finiteNumber(SIZING_FIELD_LIMITS.drawdownM.min, SIZING_FIELD_LIMITS.drawdownM.max, SIZING_FIELD_LIMITS.drawdownM.label),
  frictionLossPct: finiteNumber(SIZING_FIELD_LIMITS.frictionLossPct.min, SIZING_FIELD_LIMITS.frictionLossPct.max, SIZING_FIELD_LIMITS.frictionLossPct.label),
  pumpEfficiencyPct: finiteNumber(SIZING_FIELD_LIMITS.pumpEfficiencyPct.min, SIZING_FIELD_LIMITS.pumpEfficiencyPct.max, SIZING_FIELD_LIMITS.pumpEfficiencyPct.label),
  panelWatt: panelWattageSchema,
  includeAuxLoads: z.boolean(),
  auxLoadKwh: finiteNumber(SIZING_FIELD_LIMITS.auxLoadKwh.min, SIZING_FIELD_LIMITS.auxLoadKwh.max, SIZING_FIELD_LIMITS.auxLoadKwh.label),
  cableRunM: finiteNumber(SIZING_FIELD_LIMITS.cableRunM.min, SIZING_FIELD_LIMITS.cableRunM.max, SIZING_FIELD_LIMITS.cableRunM.label),
  dieselPriceEgp: finiteNumber(SIZING_FIELD_LIMITS.dieselPriceEgp.min, SIZING_FIELD_LIMITS.dieselPriceEgp.max, SIZING_FIELD_LIMITS.dieselPriceEgp.label),
  useHazenWilliams: z.boolean().optional(),
  pipeMaterial: pipeMaterialSchema.optional(),
  pipeLengthM: finiteNumber(SIZING_FIELD_LIMITS.pipeLengthM.min, SIZING_FIELD_LIMITS.pipeLengthM.max, SIZING_FIELD_LIMITS.pipeLengthM.label).optional(),
  pipeDiameterMm: finiteNumber(SIZING_FIELD_LIMITS.pipeDiameterMm.min, SIZING_FIELD_LIMITS.pipeDiameterMm.max, SIZING_FIELD_LIMITS.pipeDiameterMm.label).optional(),
  dischargeHeadM: finiteNumber(SIZING_FIELD_LIMITS.dischargeHeadM.min, SIZING_FIELD_LIMITS.dischargeHeadM.max, SIZING_FIELD_LIMITS.dischargeHeadM.label).optional(),
  ambientTempC: finiteNumber(SIZING_FIELD_LIMITS.ambientTempC.min, SIZING_FIELD_LIMITS.ambientTempC.max, SIZING_FIELD_LIMITS.ambientTempC.label).optional(),
  minMorningTempC: finiteNumber(SIZING_FIELD_LIMITS.minMorningTempC.min, SIZING_FIELD_LIMITS.minMorningTempC.max, SIZING_FIELD_LIMITS.minMorningTempC.label).optional(),
  surfaceCableRunM: finiteNumber(SIZING_FIELD_LIMITS.surfaceCableRunM.min, SIZING_FIELD_LIMITS.surfaceCableRunM.max, SIZING_FIELD_LIMITS.surfaceCableRunM.label).optional(),
});

export const bomOverridesSchema = z.record(
  z.string().min(1).max(64),
  finiteNumber(0, 5_000_000, 'BOM unit price (EGP)')
);

export const bomItemSignaturesSchema = z.record(
  z.string().min(1).max(64),
  z.string().max(120)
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
  minimalTemplate: z.boolean(),
});

export const savedProjectSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().transform((v) => sanitizeInputText(v, 80) || 'Untitled Project'),
  updatedAt: z.string().min(1).max(64),
  inputs: sizingInputsSchema,
  bomOverrides: bomOverridesSchema.optional(),
  bomItemSignatures: bomItemSignaturesSchema.optional(),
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
