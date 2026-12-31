# Account, Billing & Admin Layer — Server-Side Security Requirements

> **Status: Dormant / Not Enabled.**  
> The auth, pricing, and admin UI components (`AuthModal`, `PricingModal`, `AdminDashboardModal`, `AdminSimulationBar`, and `UserProvider`) are **not mounted** in the application.  
> The SQL file `docs/supabase-rls.sql` is a **draft proposal only** and has **not been applied** to any database.

Client-side overrides (`aquawatt_admin_override_v1`, hardcoded super-admin email checks, and plan simulation helpers) have been removed from the client codebase. Any future re-enablement of accounts, paid tiers, or admin tools requires the server-side controls below to be implemented and verified first.

---

## 1. Profile Storage & Row Level Security (Database Layer)
- Apply and staging-test `docs/supabase-rls.sql`:
  - `public.profiles` must have RLS enabled and forced.
  - Authenticated users may `SELECT` only their own row (`auth.uid() = id`).
  - Client roles (`anon`, `authenticated`) must have no `INSERT`, `UPDATE`, or `DELETE` access to `public.profiles`, and must never be able to change `plan`.
  - New profile rows must be created exclusively by the `on_auth_user_created` database trigger with `plan = 'free'`.
- Remove the client-side `supabase.from('profiles').upsert(...)` fallback in `src/services/supabase.ts` (`fetchOrCreateUserPlan`) so the browser only reads the profile row created by the trigger.
- Maintain a separate immutable audit table (written only by `service_role`) recording every `plan` or role transition (who/what triggered it, old value, new value, timestamp, webhook/event ID).

## 2. Admin & Role Verification (No Client Trust)
- Never identify admins using a hardcoded email, `localStorage` flag, URL parameter, or client-side React state.
- Assign admin roles exclusively server-side (e.g., a protected `user_roles` table or signed JWT `app_metadata` claim editable only via `service_role`).
- Every admin API route or Edge Function must:
  - Verify the caller's Supabase JWT on the server.
  - Check the caller's server-stored role before reading or mutating any record.
  - Return `403 Forbidden` for any non-admin caller, even if UI buttons are bypassed.
- Remove hardcoded personal names/emails from dormant UI files (e.g. header label in `src/components/AdminDashboardModal.tsx`) before mounting.

## 3. Billing, Plans & Feature Enforcement
- Treat `hasPlanAccess()` in `src/utils/security.ts` as a **UI display hint only**, never as security enforcement.
- Enforce plan entitlements server-side on every paid capability (e.g., cloud project sync, team seats, server-generated exports, custom logo storage).
- Update `profiles.plan` only from a backend webhook handler / Edge Function that:
  - Verifies the payment provider's cryptographic webhook signature over the raw request body.
  - Maps provider price/product IDs to `'free' | 'pro' | 'enterprise'` strictly on the server (never trusting client checkout query params or redirects).
  - Enforces idempotency using the provider's event ID so replayed webhooks cannot corrupt billing state.
  - Validates subscription lifecycle transitions (active, past_due, canceled, refunded).

## 4. Admin Data (Leads, Telemetry, White-Label Config)
- `src/utils/adminStore.ts` currently stores sample leads, telemetry counts, and white-label config in browser `localStorage`. Before enabling an admin dashboard:
  - Move leads and usage telemetry into server-side database tables protected by RLS (admin-only `SELECT`/`DELETE`, validated server-side `INSERT`).
  - Remove seeded sample leads so production analytics never mix fake records with real customer data.
  - Store white-label logos and branding in private/tenant-scoped server storage with server-side file type/size validation (never trusting client MIME headers or unvalidated query parameters).
- Rate-limit lead submission / OTP sign-in endpoints and protect CSV exports with authorization checks and formula neutralization.

## 5. Secrets, Sessions & Auth Configuration
- Keep `SUPABASE_SERVICE_ROLE_KEY`, payment provider secret keys, and webhook signing secrets strictly in server-side environment variables (never prefixed with `VITE_`).
- Keep only the public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the browser bundle.
- Configure strict OAuth and magic-link redirect URL allowlists in Supabase Auth settings (no wildcard domains).
- Enable email confirmation, reasonable OTP/session lifetimes, and server-side rate limiting on auth routes.

## 6. Pre-Enablement Checklist (Must Pass in Staging)
- [ ] `docs/supabase-rls.sql` applied in staging and all 6 verification queries at the bottom of the file pass.
- [ ] Client-side `profiles.upsert` removed from `src/services/supabase.ts`.
- [ ] Confirmed via browser DevTools that editing `localStorage`, session state, or network requests cannot view another user's profile, alter `profiles.plan`, or invoke any admin endpoint.
- [ ] Payment webhook signature verification and replay/idempotency tests pass in staging.
- [ ] Admin dashboard reads real server-authorized data with zero seeded sample leads and no hardcoded admin identities.
- [ ] All server secrets verified absent from built client bundle (`dist/`).
