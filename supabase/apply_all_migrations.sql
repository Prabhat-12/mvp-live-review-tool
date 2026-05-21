-- Run once in Supabase Dashboard → SQL Editor (new standalone project)
-- Or: supabase link --project-ref <YOUR-REF> && supabase db push

-- MVP Live Review Tool — full schema

CREATE TABLE IF NOT EXISTS public.projects (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text        NOT NULL,
  url          text        NOT NULL,
  description  text,
  created_by   text,
  status       text        NOT NULL DEFAULT 'active',
  invite_token text        UNIQUE,
  checklist_checked_ids text[] NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.comments (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      uuid        NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  author_name     text        NOT NULL,
  text            text        NOT NULL,
  x_percent       float8,
  y_percent       float8,
  page_url        text,
  status          text        NOT NULL DEFAULT 'open',
  comment_type    text,
  parent_comment_id uuid REFERENCES public.comments(id) ON DELETE CASCADE,
  annotation_data jsonb,
  created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.comments
  DROP CONSTRAINT IF EXISTS comments_comment_type_check;

ALTER TABLE public.comments
  ADD CONSTRAINT comments_comment_type_check
  CHECK (
    comment_type IS NULL
    OR comment_type IN ('bug', 'suggestion', 'question', 'blocker')
  );

CREATE INDEX IF NOT EXISTS comments_comment_type_idx
  ON public.comments (comment_type);

CREATE TABLE IF NOT EXISTS public.reactions (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id   uuid        NOT NULL REFERENCES public.comments(id) ON DELETE CASCADE,
  author_name  text        NOT NULL,
  emoji        text        NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.projects  DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments  DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions DISABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'comments'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.comments;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'reactions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.reactions;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
