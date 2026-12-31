-- ============================================================================
-- PROPOSAL ONLY — NOT APPLIED
-- AquaWatt Pro — Proposed Supabase Schema & Row Level Security (RLS) Policies
-- ============================================================================
-- Status: DRAFT PROPOSAL. This script has NOT been executed against any database.
-- Review, test in a staging Supabase project, and adjust column names before use.
--
-- Security goals enforced by this proposal:
--   1. Authenticated users can SELECT only their own row in public.profiles.
--   2. Client roles (anon, authenticated) CANNOT INSERT, UPDATE, or DELETE rows
--      in public.profiles and CANNOT modify the `plan` column directly.
--   3. New profile rows are created automatically with plan = 'free' by a
--      database trigger when a user is created in auth.users.
--   4. Only trusted server-side code (service_role) may update `plan`
--      (e.g., from a signature-verified payment webhook).
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  plan text not null default 'free' check (plan in ('free', 'pro', 'enterprise')),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Keep RLS enabled and enforced even for table owners unless bypassed by service_role
alter table public.profiles enable row level security;
alter table public.profiles force row level security;

-- Lock down table privileges: read-only for authenticated users, none for anon
revoke all on table public.profiles from public;
revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;
grant select on table public.profiles to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;

-- Drop existing policies before recreating (idempotent proposal script)
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_deny_clients" on public.profiles;
drop policy if exists "profiles_update_deny_clients" on public.profiles;
drop policy if exists "profiles_delete_deny_clients" on public.profiles;

-- 1. Users can read ONLY their own profile row
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- 2. Explicit deny-all write policies for client roles (defense in depth alongside REVOKE)
create policy "profiles_insert_deny_clients"
  on public.profiles
  for insert
  to anon, authenticated
  with check (false);

create policy "profiles_update_deny_clients"
  on public.profiles
  for update
  to anon, authenticated
  using (false)
  with check (false);

create policy "profiles_delete_deny_clients"
  on public.profiles
  for delete
  to anon, authenticated
  using (false);

-- 3. Defense-in-depth trigger: block any `plan` mutation outside service_role,
--    even if future policies allow users to update non-billing profile columns.
create or replace function public.protect_profile_plan_column()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.plan is distinct from old.plan
     and current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    raise exception 'Only server-side billing workflows may modify profiles.plan';
  end if;
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_plan on public.profiles;
create trigger trg_protect_profile_plan
  before update on public.profiles
  for each row
  execute function public.protect_profile_plan_column();

-- 4. Automatically provision a 'free' profile row when a new auth user signs up.
--    Note: Remove the client-side `profiles.upsert(...)` fallback in
--    src/services/supabase.ts before applying this proposal.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, plan, updated_at)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    'free',
    timezone('utc', now())
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================================================
-- Staging verification checks (run as test users AFTER applying in staging)
-- ============================================================================
-- 1. As authenticated user A: SELECT * FROM public.profiles; -> returns ONLY row A.
-- 2. As authenticated user A: SELECT * FROM public.profiles WHERE id = '<user-B-id>'; -> 0 rows.
-- 3. As authenticated user A: INSERT INTO public.profiles (id, email, plan) VALUES (...); -> permission denied / RLS error.
-- 4. As authenticated user A: UPDATE public.profiles SET plan = 'enterprise' WHERE id = auth.uid(); -> permission denied / RLS error.
-- 5. Create a new test user via Supabase Auth: confirm public.profiles row appears with plan = 'free'.
-- 6. Using service_role on a backend endpoint: confirm plan update succeeds and updates updated_at.
