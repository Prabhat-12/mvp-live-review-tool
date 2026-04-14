-- Test migration: seed dummy data into portal_env_check
-- Purpose: verify that data inserted via migration appears only on this branch's preview DB
-- Safe to delete after branching test is confirmed working

insert into public.portal_env_check (note) values
  ('Branch isolation test — row 1: test/feature branch'),
  ('Branch isolation test — row 2: Supabase preview DB only'),
  ('Branch isolation test — row 3: production should not have this');
