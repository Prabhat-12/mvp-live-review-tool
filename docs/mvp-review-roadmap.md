# Markd — Product Roadmap

## Phase 1 (current)

Standalone personal MVP:

- Email/password + magic-link auth (creators only)
- Guest reviewers via `/join/:projectId/:token` (name only, no account)
- Projects list at `/`, review at `/project/:projectId`
- Single-layer nav: Projects, Team (placeholder), Profile
- Supabase tables: `projects`, `comments`, `reactions` (RLS off)
- Env badge for `local` / `preview`; hidden in `production`

### Sign-up policy

- **Open registration** with **email confirmation** recommended in Supabase Auth settings.
- When organizations ship, add “Join org via invite” as the primary B2B path; keep “Create organization” for new companies.

---

## Phase 2 — Organizations and multi-tenant isolation

### Data model

```mermaid
erDiagram
  organizations ||--o{ organization_members : has
  organizations ||--o{ projects : owns
  auth_users ||--o{ organization_members : belongs
  projects ||--o{ comments : contains
  comments ||--o{ reactions : has
```

| Table | Columns (core) |
|-------|----------------|
| `organizations` | `id`, `name`, `slug`, `created_at` |
| `organization_members` | `org_id`, `user_id`, `role`, `created_at` |
| `projects` | add `organization_id` FK |
| `profiles` | optional `id` → `auth.users`, `display_name` |

### RBAC roles

| Role | Capabilities |
|------|----------------|
| Owner | Delete org, manage billing, all projects |
| Admin | Invite/remove members, all org projects |
| Member | Create projects, comment, invite guests |
| Viewer | Read-only review (optional) |

### RLS (when enabled)

- `projects`: user’s `organization_id` must match membership
- `comments` / `reactions`: scoped via `project_id` → org
- Guests: token-validated read/write via RPC or edge function (no broad anon access)

### Onboarding flow

1. Sign up → create organization or accept invite
2. Owner invites members with roles
3. All projects created under `organization_id`
4. Team nav (`/accounts`) becomes member list + invites

### Recommended build order

1. `organizations` + `organization_members` + signup “Create org”
2. `projects.organization_id` + query filters in app
3. Enable RLS + isolation tests
4. Team page: invites + role management
5. RBAC in UI (who can create/delete/approve)
6. Metrics, Settings, Documentation nav items
7. Jira handoff (see `mvp-review-jira-handoff-future-state.md`)

---

## Phase 3 — Integrations and polish

- Jira: approved suggestions → tickets ([spec](./mvp-review-jira-handoff-future-state.md))
- Google OAuth (optional Workspace domain restriction)
- Guest join page: org-branded header
- Metrics: comment volume, resolution rate, active reviewers
- Settings: Jira config, default roles, embed docs
- Documentation: iframe URL sync protocol (`mvp-review-embed-url-sync.md`)

---

## Navigation growth

| Item | Route | Phase |
|------|-------|-------|
| Projects | `/` | 1 |
| Team | `/accounts` | 1 placeholder → 2 |
| Profile | `/profile` | 1 |
| Metrics | `/metrics` | 3 |
| Settings | `/settings` | 3 |
| Documentation | `/docs` | 3 |

---

## Supabase setup (new project)

1. Copy `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the new project.
2. Run [`supabase/apply_all_migrations.sql`](../supabase/apply_all_migrations.sql) in SQL Editor, **or** `supabase db push` after `supabase link --project-ref <ref>`.
3. Auth: enable Email; disable Google; set Site URL + redirect URLs (`/auth/callback`).
4. Enable Realtime on `comments` and `reactions` (included in migration).

Do **not** apply legacy `portal_users` or other pre-standalone portal migrations.
