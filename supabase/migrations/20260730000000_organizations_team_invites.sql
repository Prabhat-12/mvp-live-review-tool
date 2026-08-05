-- Markd — organizations + team invites
-- RLS policies: see 20260804120000_enable_rls_policies.sql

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

-- RLS policies applied in 20260804120000_enable_rls_policies.sql
ALTER TABLE public.organizations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_invites DISABLE ROW LEVEL SECURITY;
