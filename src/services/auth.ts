import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, mapSupabaseUser, MappedAuthIdentity, supabase } from './supabase';
import { isValidEmail, sanitizeInputText } from '../utils/security';

export interface AuthResult<T> {
  data: T | null;
  error: string | null;
}

/**
 * Isolated auth service wrapping Supabase Auth (public anon key + RLS).
 * Never exposes service-role keys or throws raw internal errors into UI components.
 */
export async function getCurrentSession(): Promise<AuthResult<Session>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: null };
  }
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return { data: null, error: 'Unable to verify active session.' };
    return { data: data.session, error: null };
  } catch {
    return { data: null, error: 'Unable to reach authentication service.' };
  }
}

export async function getCurrentIdentity(): Promise<AuthResult<MappedAuthIdentity>> {
  const sessionRes = await getCurrentSession();
  if (sessionRes.error) return { data: null, error: sessionRes.error };
  const user = sessionRes.data?.user;
  if (!user) return { data: null, error: null };
  return { data: mapSupabaseUser(user), error: null };
}

export async function signInWithEmailPassword(
  emailRaw: string,
  password: string
): Promise<AuthResult<MappedAuthIdentity>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Cloud authentication is not configured for this deployment.' };
  }
  const email = sanitizeInputText(emailRaw, 160).toLowerCase();
  if (!isValidEmail(email)) {
    return { data: null, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { data: null, error: 'Password must be at least 6 characters.' };
  }
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { data: null, error: error?.message || 'Sign-in failed. Please check your credentials.' };
    }
    return { data: mapSupabaseUser(data.user), error: null };
  } catch {
    return { data: null, error: 'Network error during sign-in. Please try again.' };
  }
}

export async function signOutCurrentUser(): Promise<AuthResult<boolean>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: true, error: null };
  }
  try {
    const { error } = await supabase.auth.signOut();
    if (error) return { data: false, error: 'Sign-out failed. Please refresh and retry.' };
    return { data: true, error: null };
  } catch {
    return { data: false, error: 'Network error during sign-out.' };
  }
}
