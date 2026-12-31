import type { SavedProject, SizingResult } from '../../types/solar';
import {
  savedProjectSchema,
  validateBomOverrides,
} from './sizingSchema';

/** Legacy BOM override IDs removed after splitting DC & AC cables. */
export const LEGACY_BOM_OVERRIDE_KEYS = new Set<string>(['dc-submersible-cable']);

export const BOM_ITEM_LABELS_EN: Record<string, string> = {
  'pv-modules': 'Solar Modules',
  'submersible-pump': 'Submersible Pump & Motor',
  'vfd-inverter': 'VFD Inverter',
  'mounting-structure': 'Mounting Structure',
  'dc-combiner': 'DC Combiner Box',
  'dc-cable': 'DC Solar Cable',
  'ac-cable': 'AC Submersible Cable',
  'earthing-installation': 'Earthing & Commissioning',
};

export const BOM_ITEM_LABELS_AR: Record<string, string> = {
  'pv-modules': 'الألواح الشمسية',
  'submersible-pump': 'المضخة الغاطسة والمحرك',
  'vfd-inverter': 'عاكس المضخة VFD',
  'mounting-structure': 'هياكل التثبيت',
  'dc-combiner': 'لوحة التجميع والحماية DC',
  'dc-cable': 'كابل الطاقة الشمسية DC',
  'ac-cable': 'كابل المضخة الغاطس AC',
  'earthing-installation': 'التأريض والتركيب',
};

/**
 * Allows spaces and an empty string while the user is actively typing a project name.
 * Strips control characters and angle brackets only; trimming/defaulting happens on blur/save.
 */
export function sanitizeProjectNameDraft(raw: unknown, maxLen = 80): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .slice(0, maxLen);
}

/**
 * Computes a deterministic model/size signature for each BOM line item so unit price
 * overrides can be cleared automatically whenever the selected equipment changes.
 */
export function computeBomItemSignatures(result: SizingResult): Record<string, string> {
  return {
    'pv-modules': `${result.panelSpec.watt}W`,
    'submersible-pump': `${result.pumpKw}kW-${result.pumpHp}HP`,
    'vfd-inverter': `${result.vfdKw}kW`,
    'mounting-structure': `${result.panelCount}slots`,
    'dc-combiner': `${result.stringsCount}in`,
    'dc-cable': `${result.cableAreaMm2}mm2`,
    'ac-cable': `${result.acCableAreaMm2}mm2`,
    'earthing-installation': result.feasible ? `lot-${result.pumpKw}kW` : 'none',
  };
}

export interface ReconcileBomOverridesResult {
  nextOverrides: Record<string, number>;
  nextSignatures: Record<string, string>;
  clearedIds: string[];
  clearedItemsEn: string[];
  clearedItemsAr: string[];
  removedLegacyKeys: string[];
}

/**
 * Reconciles stored BOM unit-price overrides against the latest sizing result.
 * - Drops legacy or unknown BOM keys (e.g. 'dc-submersible-cable').
 * - Clears any override whose item model/size signature changed from prevSignatures.
 * - Preserves overrides whose model/size signature is unchanged (or unrecorded during migration).
 */
export function reconcileBomOverrides(
  overrides: Record<string, number>,
  prevSignatures: Record<string, string> | undefined,
  nextResult: SizingResult
): ReconcileBomOverridesResult {
  const nextSignatures = computeBomItemSignatures(nextResult);
  const validItemIds = new Set(Object.keys(nextSignatures));
  const cleanOverrides = validateBomOverrides(overrides);

  const nextOverrides: Record<string, number> = {};
  const clearedIds: string[] = [];
  const clearedItemsEn: string[] = [];
  const clearedItemsAr: string[] = [];
  const removedLegacyKeys: string[] = [];

  for (const [itemId, price] of Object.entries(cleanOverrides)) {
    if (LEGACY_BOM_OVERRIDE_KEYS.has(itemId)) {
      removedLegacyKeys.push(itemId);
      continue;
    }
    if (!validItemIds.has(itemId)) {
      continue;
    }
    const prevSig = prevSignatures?.[itemId];
    const nextSig = nextSignatures[itemId];
    if (prevSig !== undefined && prevSig !== nextSig) {
      clearedIds.push(itemId);
      clearedItemsEn.push(BOM_ITEM_LABELS_EN[itemId] ?? itemId);
      clearedItemsAr.push(BOM_ITEM_LABELS_AR[itemId] ?? itemId);
      continue;
    }
    nextOverrides[itemId] = price;
  }

  return {
    nextOverrides,
    nextSignatures,
    clearedIds,
    clearedItemsEn,
    clearedItemsAr,
    removedLegacyKeys,
  };
}

/** Strip legacy/unknown BOM override keys while preserving valid numeric prices. */
export function stripLegacyBomOverrides(raw: unknown): {
  clean: Record<string, number>;
  removedLegacyKeys: string[];
} {
  const validated = validateBomOverrides(raw);
  const clean: Record<string, number> = {};
  const removedLegacyKeys: string[] = [];

  for (const [key, val] of Object.entries(validated)) {
    if (LEGACY_BOM_OVERRIDE_KEYS.has(key)) {
      removedLegacyKeys.push(key);
      continue;
    }
    clean[key] = val;
  }

  return { clean, removedLegacyKeys };
}

/**
 * Migrates saved project lists from older versions safely without losing valid projects.
 * - Projects lacking bomOverrides / bomItemSignatures receive safe empty defaults.
 * - Legacy BOM override keys (such as 'dc-submersible-cable') are stripped safely.
 * - Malformed individual entries are skipped without dropping valid sibling projects.
 */
export function migrateSavedProjects(raw: unknown): {
  projects: SavedProject[];
  migrated: boolean;
} {
  if (!Array.isArray(raw)) {
    return { projects: [], migrated: false };
  }

  let migrated = false;
  const projects: SavedProject[] = [];

  for (const item of raw.slice(0, 50)) {
    if (!item || typeof item !== 'object') {
      migrated = true;
      continue;
    }
    const rec = item as Record<string, unknown>;
    const normalized: Record<string, unknown> = { ...rec };

    if (rec.bomOverrides === undefined) {
      normalized.bomOverrides = {};
      migrated = true;
    } else {
      const { clean, removedLegacyKeys } = stripLegacyBomOverrides(rec.bomOverrides);
      normalized.bomOverrides = clean;
      if (removedLegacyKeys.length > 0) migrated = true;
    }

    if (rec.bomItemSignatures === undefined) {
      normalized.bomItemSignatures = {};
      migrated = true;
    } else if (rec.bomItemSignatures && typeof rec.bomItemSignatures === 'object') {
      const cleanSigs: Record<string, string> = {};
      for (const [k, v] of Object.entries(rec.bomItemSignatures as Record<string, unknown>)) {
        if (k && k.length <= 64 && typeof v === 'string' && v.length <= 120) {
          cleanSigs[k] = v;
        } else {
          migrated = true;
        }
      }
      normalized.bomItemSignatures = cleanSigs;
    } else {
      normalized.bomItemSignatures = {};
      migrated = true;
    }

    const parsed = savedProjectSchema.safeParse(normalized);
    if (parsed.success) {
      projects.push(parsed.data);
    } else {
      migrated = true;
    }
  }

  return { projects, migrated };
}
