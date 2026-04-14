-- Isolation test migration: feature2_isolation_test
-- Purpose: verify this table appears ONLY on test/feature2 preview DB
-- Check: should NOT exist on develop, test/base, or production
-- Safe to delete after isolation is confirmed

create table if not exists public.feature2_isolation_test (
  id          bigint primary key generated always as identity,
  created_at  timestamptz default now(),
  branch_name text default 'test/feature2',
  message     text
);

insert into public.feature2_isolation_test (message) values
  ('If you see this on develop or production, isolation is broken'),
  ('This row should only exist on test/feature2 preview DB');
