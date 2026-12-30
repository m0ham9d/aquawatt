import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import {
  normalizePlan,
  sanitizeAvatarUrl,
  sanitizeInputText,
  SubscriptionPlan,
} from '../utils/security';

export interface SupabaseProfileRow {
  id: string;
  email: string;
  plan: 'free' | 'pro' | 'enterprise';
  updated_at: string;
}

export interface MappedAuthIdentity {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  company?: string;
  phone?: string;
  provider: 'email' | 'google';
  createdAt: string;
}

function isValidSupabaseUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return true;
    // Allow plain HTTP only for local Supabase CLI development
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const validUrl = isValidSupabaseUrl(rawSupabaseUrl) ? rawSupabaseUrl.trim() : '';
const validAnonKey =
  typeof rawSupabaseAnonKey === 'string' && rawSupabaseAnonKey.trim().length > 0
    ? rawSupabaseAnonKey.trim()
    : '';

// Public anon key only — relies on server-side Supabase RLS policies for tenant isolation.
export const isSupabaseConfigured = Boolean(validUrl && validAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(validUrl, validAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/** Extract sanitized display name, email, avatar, and provider from a Supabase User object. */
export function mapSupabaseUser(authUser: User): MappedAuthIdentity | null {
  const email = sanitizeInputText(authUser.email ?? '', 160).toLowerCase();
  if (!email) return null;

  const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  const appMeta = (authUser.app_metadata ?? {}) as Record<string, unknown>;

  const rawName =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    email.split('@')[0] ||
    'Engineer';

  const name = sanitizeInputText(rawName, 80) || 'Engineer';
  const avatarUrl = sanitizeAvatarUrl(meta.avatar_url ?? meta.picture);
  const company = typeof meta.company === 'string' ? sanitizeInputText(meta.company, 80) : undefined;
  const phone = typeof meta.phone === 'string' ? sanitizeInputText(meta.phone, 32) : undefined;

  const provider: 'email' | 'google' =
    appMeta.provider === 'google' ||
    (Array.isArray(appMeta.providers) && appMeta.providers.includes('google'))
      ? 'google'
      : 'email';

  return {
    id: authUser.id,
    name,
    email,
    avatarUrl,
    company: company || undefined,
    phone: phone || undefined,
    provider,
    createdAt: authUser.created_at || new Date().toISOString(),
  };
}

/**
 * Load the authenticated user's subscription plan from the Supabase `profiles` table
 * (`id`, `email`, `plan`, `updated_at`). Brand-new users without a row are initialized
 * strictly to `'free'` (with ignoreDuplicates so an existing paid plan can never be overwritten).
 */
export async function fetchOrCreateUserPlan(authUser: User): Promise<SubscriptionPlan> {
  if (!supabase) return 'FREE';

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, plan, updated_at')
      .eq('id', authUser.id)
      .maybeSingle<SupabaseProfileRow>();

    if (error) {
      console.warn('Unable to read Supabase profile plan; defaulting to free:', error.message);
      return 'FREE';
    }

    if (data) {
      return normalizePlan(data.plan);
    }

    const email = sanitizeInputText(authUser.email ?? '', 160).toLowerCase();
    const { error: insertError } = await supabase.from('profiles').upsert(
      {
        id: authUser.id,
        email,
        plan: 'free',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id', ignoreDuplicates: true }
    );

    if (insertError) {
      console.warn('Unable to create default Supabase profile row:', insertError.message);
    }

    return 'FREE';
  } catch (err) {
    console.warn('Supabase profile lookup failed:', err);
    return 'FREE';
  }
}
