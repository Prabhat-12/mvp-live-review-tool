-- Threaded replies on comments

ALTER TABLE public.comments
  ADD COLUMN IF NOT EXISTS parent_comment_id uuid
    REFERENCES public.comments(id) ON DELETE CASCADE;

-- Refresh PostgREST schema cache (run this migration in the Supabase SQL editor if the app still errors until cache catches up)
NOTIFY pgrst, 'reload schema';
