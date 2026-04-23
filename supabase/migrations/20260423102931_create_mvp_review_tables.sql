-- MVP Live Review Tool: projects, comments, reactions

-- ─── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.projects (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text        NOT NULL,
  url          text        NOT NULL,
  description  text,
  created_by   text,
  status       text        NOT NULL DEFAULT 'active',
  invite_token text        UNIQUE,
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
  annotation_data jsonb,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reactions (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id   uuid        NOT NULL REFERENCES public.comments(id) ON DELETE CASCADE,
  author_name  text        NOT NULL,
  emoji        text        NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ─── Row Level Security (disabled — internal hackathon build) ─────────────────

ALTER TABLE public.projects  DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments  DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions DISABLE ROW LEVEL SECURITY;

-- ─── Realtime ─────────────────────────────────────────────────────────────────

ALTER PUBLICATION supabase_realtime ADD TABLE public.comments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.reactions;
