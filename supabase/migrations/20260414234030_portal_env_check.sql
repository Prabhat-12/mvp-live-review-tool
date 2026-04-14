-- Test migration: portal_env_check
-- Purpose: verify Supabase branch isolation during the test/feature → test/base PR test
-- This table should exist ONLY on the test/feature preview branch, not on production
-- Safe to delete after the branching test is confirmed working

create table if not exists public.portal_env_check (
  id        bigint primary key generated always as identity,
  created_at timestamptz default now(),
  note      text
);

comment on table public.portal_env_check is
  'Branching verification table — created on test/feature, confirms Supabase preview branch isolation';
