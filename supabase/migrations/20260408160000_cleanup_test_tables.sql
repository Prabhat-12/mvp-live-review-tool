-- Drops test tables created during Supabase branch isolation testing.
-- These were never meant to reach production.
DROP TABLE IF EXISTS public.feature2_isolation_test;
DROP TABLE IF EXISTS public.portal_env_check;
