ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS checklist_checked_ids text[] NOT NULL DEFAULT '{}';
