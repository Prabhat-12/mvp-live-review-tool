-- Run once in Supabase Dashboard → SQL Editor (new standalone project)
-- Or: supabase link --project-ref <YOUR-REF> && supabase db push

-- Markd — full schema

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

-- RLS toggled + policies applied at end of this file (enable_rls_policies).
-- Do not ENABLE here without policies.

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

-- Organizations + team invites (Phase 1, RLS off)

CREATE TABLE IF NOT EXISTS public.organizations (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text        NOT NULL,
  created_by   text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.organization_members (
  org_id       uuid        NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id      text        NOT NULL,
  email        text,
  role         text        NOT NULL DEFAULT 'member'
               CHECK (role IN ('owner', 'member')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.organization_invites (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id       uuid        NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  email        text        NOT NULL,
  token        text        NOT NULL UNIQUE,
  status       text        NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'accepted', 'revoked')),
  invited_by   text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS organization_members_user_id_idx
  ON public.organization_members (user_id);

CREATE INDEX IF NOT EXISTS organization_invites_token_idx
  ON public.organization_invites (token);

CREATE INDEX IF NOT EXISTS organization_invites_org_id_idx
  ON public.organization_invites (org_id);

-- RLS enabled in 20260804120000_enable_rls_policies.sql (do not leave these off).

-- Markd — enable RLS on all public API tables
-- Clears Supabase Security Advisor: "RLS Disabled in Public" + "Sensitive Columns Exposed"
-- Guest reviewers stay on the anon key (magic-link join); creators use authenticated.

CREATE SCHEMA IF NOT EXISTS private;

CREATE OR REPLACE FUNCTION private.is_org_member(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members m
    WHERE m.org_id = p_org_id
      AND m.user_id = (SELECT auth.uid()::text)
  );
$$;

CREATE OR REPLACE FUNCTION private.is_org_owner(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members m
    WHERE m.org_id = p_org_id
      AND m.user_id = (SELECT auth.uid()::text)
      AND m.role = 'owner'
  );
$$;

REVOKE ALL ON FUNCTION private.is_org_member(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_org_owner(uuid) FROM PUBLIC;

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "projects_select" ON public.projects;
DROP POLICY IF EXISTS "projects_insert_own" ON public.projects;
DROP POLICY IF EXISTS "projects_update" ON public.projects;
DROP POLICY IF EXISTS "projects_delete_own" ON public.projects;

-- Guests load / join by project id; dashboard still filters by created_by in app.
CREATE POLICY "projects_select"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "projects_insert_own"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = (SELECT auth.uid()::text));

-- Owners manage; anon can update during guest review (checklist / rename).
CREATE POLICY "projects_update"
  ON public.projects
  FOR UPDATE
  TO anon, authenticated
  USING (
    (SELECT auth.uid()) IS NULL
    OR created_by = (SELECT auth.uid()::text)
  )
  WITH CHECK (
    (SELECT auth.uid()) IS NULL
    OR created_by = (SELECT auth.uid()::text)
  );

CREATE POLICY "projects_delete_own"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (created_by = (SELECT auth.uid()::text));

-- ---------------------------------------------------------------------------
-- comments (guest + creator realtime review)
-- ---------------------------------------------------------------------------
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "comments_select" ON public.comments;
DROP POLICY IF EXISTS "comments_insert" ON public.comments;
DROP POLICY IF EXISTS "comments_update" ON public.comments;
DROP POLICY IF EXISTS "comments_delete" ON public.comments;

CREATE POLICY "comments_select"
  ON public.comments
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "comments_insert"
  ON public.comments
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "comments_update"
  ON public.comments
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "comments_delete"
  ON public.comments
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- reactions
-- ---------------------------------------------------------------------------
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reactions_select" ON public.reactions;
DROP POLICY IF EXISTS "reactions_insert" ON public.reactions;
DROP POLICY IF EXISTS "reactions_delete" ON public.reactions;

CREATE POLICY "reactions_select"
  ON public.reactions
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "reactions_insert"
  ON public.reactions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "reactions_delete"
  ON public.reactions
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- organizations
-- ---------------------------------------------------------------------------
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "organizations_select_member" ON public.organizations;
DROP POLICY IF EXISTS "organizations_insert_own" ON public.organizations;
DROP POLICY IF EXISTS "organizations_update_owner" ON public.organizations;
DROP POLICY IF EXISTS "organizations_delete_owner" ON public.organizations;

CREATE POLICY "organizations_select_member"
  ON public.organizations
  FOR SELECT
  TO authenticated
  USING (
    private.is_org_member(id)
    OR created_by = (SELECT auth.uid()::text)
  );

CREATE POLICY "organizations_insert_own"
  ON public.organizations
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = (SELECT auth.uid()::text));

CREATE POLICY "organizations_update_owner"
  ON public.organizations
  FOR UPDATE
  TO authenticated
  USING (private.is_org_owner(id))
  WITH CHECK (private.is_org_owner(id));

CREATE POLICY "organizations_delete_owner"
  ON public.organizations
  FOR DELETE
  TO authenticated
  USING (private.is_org_owner(id));

-- ---------------------------------------------------------------------------
-- organization_members
-- ---------------------------------------------------------------------------
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "organization_members_select" ON public.organization_members;
DROP POLICY IF EXISTS "organization_members_insert_self" ON public.organization_members;
DROP POLICY IF EXISTS "organization_members_delete_owner_or_self" ON public.organization_members;

CREATE POLICY "organization_members_select"
  ON public.organization_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid()::text)
    OR private.is_org_member(org_id)
  );

-- First owner after org create, or accept-invite self-join.
CREATE POLICY "organization_members_insert_self"
  ON public.organization_members
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()::text));

CREATE POLICY "organization_members_delete_owner_or_self"
  ON public.organization_members
  FOR DELETE
  TO authenticated
  USING (
    user_id = (SELECT auth.uid()::text)
    OR private.is_org_owner(org_id)
  );

-- ---------------------------------------------------------------------------
-- organization_invites (emails + tokens are sensitive)
-- ---------------------------------------------------------------------------
ALTER TABLE public.organization_invites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "organization_invites_select_member" ON public.organization_invites;
DROP POLICY IF EXISTS "organization_invites_select_pending_token" ON public.organization_invites;
DROP POLICY IF EXISTS "organization_invites_insert_member" ON public.organization_invites;
DROP POLICY IF EXISTS "organization_invites_update" ON public.organization_invites;
DROP POLICY IF EXISTS "organization_invites_delete_member" ON public.organization_invites;

-- Members manage invites in Team UI. Public join uses RPC (no broad SELECT).
CREATE POLICY "organization_invites_select_member"
  ON public.organization_invites
  FOR SELECT
  TO authenticated
  USING (private.is_org_member(org_id));

CREATE POLICY "organization_invites_insert_member"
  ON public.organization_invites
  FOR INSERT
  TO authenticated
  WITH CHECK (private.is_org_member(org_id));

CREATE POLICY "organization_invites_update"
  ON public.organization_invites
  FOR UPDATE
  TO authenticated
  USING (
    private.is_org_member(org_id)
    OR status = 'pending'
  )
  WITH CHECK (true);

CREATE POLICY "organization_invites_delete_member"
  ON public.organization_invites
  FOR DELETE
  TO authenticated
  USING (private.is_org_member(org_id));

-- Token lookup for /accounts/join/:token (avoids exposing all invite emails/tokens via SELECT).
CREATE OR REPLACE FUNCTION public.get_organization_invite_by_token(p_token text)
RETURNS TABLE (
  id uuid,
  org_id uuid,
  email text,
  status text,
  org_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    i.id,
    i.org_id,
    i.email,
    i.status,
    o.name AS org_name
  FROM public.organization_invites i
  JOIN public.organizations o ON o.id = i.org_id
  WHERE i.token = p_token
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_organization_invite_by_token(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_organization_invite_by_token(text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';

