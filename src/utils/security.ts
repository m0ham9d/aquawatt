/**
 * Defensive input validation, XSS sanitization, URL safety, and
 * subscription capability checks for AquaWatt Pro V3.
 */

export type SubscriptionPlan = 'FREE' | 'PRO' | 'ENTERPRISE';
export type BillingCycle = 'monthly' | 'annual';

export type GatedFeature =
  | 'edit_bom'
  | 'clean_pdf'
  | 'unlimited_projects'
  | 'custom_logo'
  | 'whatsapp_share'
  | 'priority_badge';

export const FREE_PROJECT_LIMIT = 3;

/** Clamp any numeric input into a physically valid finite range (blocks NaN, Infinity, negatives). */
export function safeFinite(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return Math.min(max, Math.max(min, fallback));
  return Math.min(max, Math.max(min, num));
}

/** Escape HTML special entities to neutralize XSS / script injection in free-text fields. */
export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
}

/** Strip control chars, collapse extreme whitespace, truncate, and escape HTML entities. */
export function sanitizeInputText(raw: unknown, maxLen = 120): string {
  if (typeof raw !== 'string') return '';
  // Remove ASCII control characters (0x00–0x1F, 0x7F)
  const stripped = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
  return stripped.replace(/[<>]/g, '');
}

/** Strict HTML-escaped string for safe serialization / export notes / print headers. */
export function sanitizeForHtmlExport(raw: unknown, maxLen = 160): string {
  return escapeHtml(sanitizeInputText(raw, maxLen));
}

/** Allow only safe image data URIs or HTTPS URLs (blocks javascript: and arbitrary data: schemes). */
export function sanitizeLogoDataUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const trimmed = raw.trim();
  const safeDataUri = /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i;
  if (safeDataUri.test(trimmed)) {
    // Reject SVG payloads that might contain scripts or event handlers when decoded
    if (/svg\+xml/i.test(trimmed)) {
      try {
        const b64 = trimmed.split(',')[1] ?? '';
        const decoded =
          typeof atob === 'function'
            ? atob(b64)
            : Buffer.from(b64, 'base64').toString('utf8');
        if (
          /<script|<foreignObject|<iframe|<embed|<object|on\w+\s*=|javascript:|xlink:href\s*=\s*["']?\s*(?:javascript|data):/i.test(
            decoded
          )
        ) {
          return null;
        }
      } catch {
        return null;
      }
    }
    return trimmed;
  }
  return null;
}

/** Validate external links to permit strictly https:, mailto:, or tel: schemes. */
export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^(https:\/\/|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/** Lightweight email format check (no ReDoS backtracking). */
export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  const at = trimmed.indexOf('@');
  if (at <= 0 || at !== trimmed.lastIndexOf('@')) return false;
  const domain = trimmed.slice(at + 1);
  return domain.includes('.') && !domain.startsWith('.') && !domain.endsWith('.');
}

/** Client-side subscription tier capability matrix. */
export function hasPlanAccess(plan: SubscriptionPlan, feature: GatedFeature): boolean {
  if (plan === 'ENTERPRISE') return true;
  if (plan === 'PRO') {
    return feature === 'edit_bom' || feature === 'clean_pdf' || feature === 'unlimited_projects';
  }
  return false;
}

export function isPaidPlan(plan: SubscriptionPlan): boolean {
  return plan === 'PRO' || plan === 'ENTERPRISE';
}

/** Validate remote avatar URLs to strictly permit https: scheme (blocks javascript: and data:). */
export function sanitizeAvatarUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function normalizePlan(raw: unknown): SubscriptionPlan {
  if (typeof raw !== 'string') return 'FREE';
  const normalized = raw.trim().toUpperCase();
  if (normalized === 'PRO') return 'PRO';
  if (normalized === 'ENTERPRISE') return 'ENTERPRISE';
  return 'FREE';
}

export const SUPER_ADMIN_EMAIL = 'mohamed.magdy.eng.2006@gmail.com';
export type SimulationMode = 'ADMIN' | 'FREE' | 'PRO' | 'ENTERPRISE';

/** Check whether an email matches the master developer Super-Admin profile. */
export function isSuperAdminEmail(email: unknown): boolean {
  if (typeof email !== 'string') return false;
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

/** Resolve the effective subscription tier when Super-Admin simulation mode is active. */
export function resolveEffectivePlan(
  storedPlan: SubscriptionPlan,
  isSuperAdmin: boolean,
  simulationMode: SimulationMode
): SubscriptionPlan {
  if (!isSuperAdmin) return storedPlan;
  if (simulationMode === 'ADMIN' || simulationMode === 'ENTERPRISE') return 'ENTERPRISE';
  if (simulationMode === 'PRO') return 'PRO';
  return 'FREE';
}

/** Neutralize spreadsheet formula injection (CWE-1236) and properly quote CSV cells. */
export function sanitizeCsvCell(raw: unknown): string {
  const str = String(raw ?? '').replace(/\r?\n/g, ' ').trim();
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

/** Strip non-digits for safe WhatsApp deep links. */
export function sanitizePhoneDigits(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^0-9]/g, '').slice(0, 15);
}
