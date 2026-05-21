---
name: MVP Review Standalone
overview: "Carve the repo into a review-only standalone app named \"MVP Live Review Tool\": new routes at `/`, email/password + magic-link auth (no Google), fresh Supabase schema (MVP tables only), single-layer app shell, delete all SpaceStation/LPL portal code, and document current vs future multi-tenant/RBAC scope."
todos:
  - id: routes-shell
    content: Restructure routes (/ , /project/:id, /join/...) and build AppShell with single-layer nav (Projects, Team, Profile)
    status: completed
  - id: auth-rebrand
    content: Remove Google OAuth; add magic link OTP; rebrand LoginPage/AuthPageLayout; fix post-login redirects to /
    status: completed
  - id: delete-portal
    content: Delete SopHome, ServiceStatus, SystemTools, StatusUpdateTool, TaskHistoryLog, toolsRegistry, and unused LPL components
    status: completed
  - id: team-profile
    content: Wire Accounts as Team placeholder + Profile under AppShell; remove portal_users UI dependency
    status: completed
  - id: supabase-migrations
    content: Remove portal_users migration; add consolidated MVP-only migration; update apply_all_migrations.sql; document push steps for new Supabase project
    status: completed
  - id: path-updates
    content: Update all /mvp-review path references, invite URLs, breadcrumbs, index.html title
    status: completed
  - id: roadmap-doc
    content: Add docs/mvp-review-roadmap.md (orgs, RBAC, RLS, nav growth) + trim README/CLAUDE.md
    status: completed
  - id: verify-e2e
    content: Manual verify auth flows, project/review/realtime/guest join, production env badge behavior
    status: completed
isProject: false
---

# MVP Live Review — Standalone Product Plan

## Goal

Transform [this repo](.) from the SpaceStation LPL portal into a **personal, portfolio-ready** product: **MVP Live Review Tool** only. Users sign in → land on **Projects** immediately. Review session + guest magic links unchanged in behavior. Org/multi-tenant/RBAC is **out of scope for this slice** but structured so nav and `/accounts` can grow into it.

```mermaid
flowchart TD
  subgraph public [Public]
    login["/login"]
    join["/join/:projectId/:token"]
    callback["/auth/callback"]
  end
  subgraph protected [Protected - creators]
    projects["/ Projects list"]
    review["/project/:projectId Review session"]
    team["/accounts Team placeholder"]
    profile["/profile Account"]
  end
  login --> callback
  callback --> projects
  projects --> review
  join --> review
```

---

## What exists today (baseline)

| Area | Location | Notes |
|------|----------|-------|
| Review UI | [`src/screens/MvpLiveReview/`](src/screens/MvpLiveReview/) | Complete: projects, iframe pins, comments, draw, realtime, invites, AI mock |
| Routing | [`src/index.tsx`](src/index.tsx) | Portal routes + `/mvp-review/*` nested |
| Shell | [`MvpLiveReview.tsx`](src/screens/MvpLiveReview/MvpLiveReview.tsx) | Reuses LPL header + [`NavigationSection`](src/screens/SopHome/sections/NavigationSection/NavigationSection.tsx) (4 portal pages + System Tools sub-nav) |
| Auth | [`AuthContext.tsx`](src/contexts/AuthContext.tsx), [`LoginPage.tsx`](src/screens/LoginPage/LoginPage.tsx) | Google OAuth + email/password |
| DB | [`supabase/migrations/`](supabase/migrations/) | 1 LPL-only migration + 5 MVP migrations |
| Future product docs | [`docs/mvp-review-jira-handoff-future-state.md`](docs/mvp-review-jira-handoff-future-state.md) | Jira handoff only — **no org/RBAC doc yet** (add in this effort) |

**Repo gap:** Multi-tenant org hierarchy is discussed in your answers but **not written down** yet. This plan adds a new doc: `docs/mvp-review-roadmap.md` (orgs, RBAC, RLS, nav growth).

---

## Phase 1 — Current scope (implement now)

### 1. Route and URL restructure

| Old path | New path |
|----------|----------|
| `/mvp-review` | `/` |
| `/mvp-review/project/:projectId` | `/project/:projectId` |
| `/mvp-review/join/:projectId/:token` | `/join/:projectId/:token` |
| `/` (SopHome) | **removed** — redirect N/A |
| `/login` | `/login` (unchanged) |

**Files to update** (grep for `/mvp-review` — ~15 references): [`index.tsx`](src/index.tsx), [`MvpLiveReview.tsx`](src/screens/MvpLiveReview/MvpLiveReview.tsx), [`InviteModal.tsx`](src/screens/MvpLiveReview/components/InviteModal.tsx), [`MagicLinkJoin.tsx`](src/screens/MvpLiveReview/pages/MagicLinkJoin.tsx), [`ReviewSession.tsx`](src/screens/MvpLiveReview/pages/ReviewSession.tsx), [`ProjectCard.tsx`](src/screens/MvpLiveReview/components/ProjectCard.tsx), [`ActivityFeed.tsx`](src/screens/MvpLiveReview/components/ActivityFeed.tsx), [`MVPReviewHome.tsx`](src/screens/MvpLiveReview/pages/MVPReviewHome.tsx), [`docs/mvp-review-embed-url-sync.md`](docs/mvp-review-embed-url-sync.md) (optional rename of `lpl-sop-mvp-review` message source to neutral `mvp-live-review`).

**Auth redirects:**
- [`LoginPage.tsx`](src/screens/LoginPage/LoginPage.tsx): authenticated user → `/` (not `/`)
- [`AuthCallbackWrapper`](src/index.tsx): default `fromPath` → `/`
- [`ProtectedRoute`](src/components/ProtectedRoute.tsx): unchanged

**Router shape** in [`index.tsx`](src/index.tsx):

```tsx
// Public
/login, /auth/callback, /join/:projectId/:token

// Protected — single shell
/*  → AppShell
     /           → MVPReviewHome
     /project/:id → ReviewSession
     /accounts   → TeamPage (rebranded Accounts)
     /profile    → Profile (rebranded)
*/
```

Collapse `MvpLiveReview` route wrapper into `AppShell` at root `/*` so the app is not nested under `/mvp-review`.

---

### 2. New app shell (single-layer nav)

Create [`src/components/AppShell.tsx`](src/components/AppShell.tsx) (or `src/layouts/ReviewAppLayout.tsx`):

- **Header:** product name **MVP Live Review Tool** + logo slot (`/public/logo.svg` placeholder until you provide asset); remove LPL image and “SpaceStation” copy
- **Sidebar (single strip, ~48px):** no secondary System Tools panel
  - **Projects** → `/` (Home icon)
  - **Team** → `/accounts` (Users icon) — placeholder for org/RBAC
  - **Profile** → `/profile` (User icon)
- **Main:** children + optional breadcrumb (Projects → Project name only; drop “System Tools”)

Retire dependency on [`NavigationSection`](src/screens/SopHome/sections/NavigationSection/NavigationSection.tsx) from review flows. [`NavigationContext`](src/contexts/NavigationContext.tsx) can stay for collapse state or be inlined into shell.

**Suggested nav roadmap** (implement labels as disabled/“Soon” only if you want visual future structure; otherwise add pages when built):

| Nav item | Route | Phase |
|----------|-------|-------|
| Projects | `/` | **Now** |
| Activity | inline on Projects page | **Now** (toggle, not separate route) |
| Team | `/accounts` | **Now** placeholder → **Future** org members + invites |
| Profile | `/profile` | **Now** |
| Metrics | `/metrics` | Future — org/project review stats |
| Settings | `/settings` | Future — org name, integrations (Jira), defaults |
| Documentation | `/docs` | Future — embed protocol, guest flow |

---

### 3. Branding and login

| Asset / copy | Action |
|--------------|--------|
| [`index.html`](index.html) title | `MVP Live Review Tool` |
| [`AuthPageLayout.tsx`](src/components/AuthPageLayout.tsx) | Remove LPL logo, SpaceStation image/copy; product name + neutral gradient/panel (keep amber CTAs per design system) |
| [`LoginPage.tsx`](src/screens/LoginPage/LoginPage.tsx) | Remove Google button + `signInWithOAuth` usage |
| Public images | Stop referencing `/LPL Black logo.png`, `/auth-space-station.jpg` in app code; optional delete from `public/` after grep |
| [`Profile.tsx`](src/screens/Profile/Profile.tsx) | Remove “LPL Google account” copy; use Supabase user email/metadata |
| Guest [`MagicLinkJoin.tsx`](src/screens/MvpLiveReview/pages/MagicLinkJoin.tsx) | Light product header (“MVP Live Review Tool”); keep name-only join; update navigate targets to new paths |

**Logo (when ready):** drop file in `public/`, wire in shell + login + `index.html` favicon.

---

### 4. Authentication (creators only)

**Remove:** `signInWithOAuth` from [`AuthContext.tsx`](src/contexts/AuthContext.tsx) and Google UI.

**Keep:** `signInWithPassword`, `signUpWithPassword`, `signOut`.

**Add:** `signInWithMagicLink(email)` → `supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: origin + '/auth/callback' } })`.

**Login UX** ([`LoginPage.tsx`](src/screens/LoginPage/LoginPage.tsx)):
1. Email + password (sign in / sign up tabs — existing)
2. Divider “or”
3. **Send magic link** — email field + button; success message “Check your email”

**Sign-up policy (recommendation for personal MVP / portfolio):**

- **Open registration** with **email confirmation** enabled in Supabase (Settings → Auth → confirm email ON). Low friction for demos; reduces spam vs fully open instant access.
- **Defer** invite-only / org-gated signup until org creation ships (Phase 2).
- Document in `docs/mvp-review-roadmap.md` that B2B mode may switch to “invite via org admin only.”

**Supabase dashboard checklist (new project):**
- Site URL + Redirect URLs: `http://localhost:5173`, production Netlify URL
- Redirect paths: `/auth/callback`
- Enable Email provider; configure SMTP or Supabase built-in mail for magic links
- Disable Google provider
- Confirm email: recommended ON for signup

**Guests:** unchanged — no Supabase account; [`MagicLinkJoin`](src/screens/MvpLiveReview/pages/MagicLinkJoin.tsx) + `localStorage` reviewer name.

**Link `created_by` to auth (small schema tweak in Phase 1):** On project create, set `created_by` to `user.id` or `user.email` from `useAuth()` instead of free text only — prepares for RLS later.

---

### 5. Delete portal / other tools (repo cleanup)

**Delete screen folders:**
- [`src/screens/SopHome/`](src/screens/SopHome/) (entire tree including `NavigationSection` once shell exists)
- [`src/screens/ServiceStatus/`](src/screens/ServiceStatus/)
- [`src/screens/SystemTools/`](src/screens/SystemTools/)
- [`src/screens/StatusUpdateTool/`](src/screens/StatusUpdateTool/)
- [`src/screens/TaskHistoryLog/`](src/screens/TaskHistoryLog/)

**Delete data / registry:**
- [`src/data/toolsRegistry.ts`](src/data/toolsRegistry.ts) + [`toolsRegistry.test.ts`](src/data/toolsRegistry.test.ts)
- [`src/data/taskData.ts`](src/data/taskData.ts) if only used by removed screens (verify grep)

**Delete or gut LPL-only UI:**
- [`AddUserModal.tsx`](src/components/AddUserModal.tsx), [`UpdateUserRoleModal.tsx`](src/components/UpdateUserRoleModal.tsx) — only if nothing imports them after Team placeholder
- [`StatusUpdateModal.tsx`](src/components/StatusUpdateModal.tsx) if unused

**Refactor keepers:**
- [`Accounts.tsx`](src/screens/Accounts/Accounts.tsx) → rebrand as **Team** under `AppShell`; replace [`UserManagementSection`](src/screens/Accounts/sections/UserManagementSection/UserManagementSection.tsx) LPL `portal_users` table UI with a **placeholder**: “Organization & team management coming soon” + optional list showing current signed-in user from `useAuth()`. Remove LPL mock users and `has_nat_sec_access` concepts.
- [`Profile.tsx`](src/screens/Profile/Profile.tsx) → use `AppShell`, product branding

**Docs cleanup:** Trim [`README.md`](README.md), [`CONTRIBUTING.md`](CONTRIBUTING.md) (LPL org/branch workflow), update [`CLAUDE.md`](CLAUDE.md) to standalone product context. Leave [`.cursor/plans/`](.cursor/plans/) as archive or delete LPL-specific plans.

**Tests:** Update/remove [`Breadcrumb.test.tsx`](src/components/Breadcrumb.test.tsx) if breadcrumb paths change.

---

### 6. Supabase — fresh project, migrations only for MVP

**Remove from repo (do not apply to new project):**
- [`supabase/migrations/20260421000000_create_portal_users.sql`](supabase/migrations/20260421000000_create_portal_users.sql)
- LPL seed data in [`supabase/apply_all_migrations.sql`](supabase/apply_all_migrations.sql) — replace with MVP-only script

**Keep / consolidate into one initial migration** (e.g. `supabase/migrations/20260521000000_mvp_review_initial.sql`):

1. `projects`, `comments`, `reactions` — from [`20260423102931_create_mvp_review_tables.sql`](supabase/migrations/20260423102931_create_mvp_review_tables.sql)
2. `comment_type` — [`20260423143000_add_comment_type.sql`](supabase/migrations/20260423143000_add_comment_type.sql)
3. `parent_comment_id` — [`20260423200000_add_parent_comment.sql`](supabase/migrations/20260423200000_add_parent_comment.sql)
4. `checklist_checked_ids` — [`20260424000000_add_checklist_to_projects.sql`](supabase/migrations/20260424000000_add_checklist_to_projects.sql)
5. Optional data cleanup — [`20260423210000_cleanup_example_com_page_urls.sql`](supabase/migrations/20260423210000_cleanup_example_com_page_urls.sql) (safe no-op on empty DB)
6. Realtime publication for `comments` + `reactions`
7. **RLS:** leave **disabled** for Phase 1 (same as today) with a SQL comment + roadmap note to enable with `org_id` policies

**Optional Phase 1 add-on:** `profiles` table (`id` → `auth.users`, `display_name`, `created_at`) for Profile page — not required if using `auth.users` metadata only.

**Your action after implementation:** In Supabase SQL Editor (new project), run the consolidated script OR `supabase db push` after linking CLI to the **new** project ref (must match `VITE_SUPABASE_URL` subdomain in [`.env.local`](.env.local)).

**Verify:** Confirm `.env.local` points at the **new** project (not `anhpnzxifpaynddvomah` unless that IS the new one).

---

### 7. Env badge

Keep [`EnvBadge`](src/components/EnvBadge.tsx): show for `local` / `preview`; hidden when `VITE_APP_ENV=production` (existing behavior per CONTRIBUTING).

---

### 8. Verification checklist (before calling Phase 1 done)

- Sign up / sign in with email+password → lands on `/` Projects
- Magic link email → callback → `/`
- Create project → open review → pin + comment + draw
- Invite URL uses `/join/...` and works in second browser without login
- Realtime comment sync across two tabs
- `/accounts` and `/profile` render inside new shell, no LPL copy
- `npm run build` passes; no imports from deleted screens
- Production: no env badge; auth redirect URLs include Netlify domain

---

## Phase 2 — Future scope (document + build next)

Add [`docs/mvp-review-roadmap.md`](docs/mvp-review-roadmap.md) capturing:

### Multi-tenant data model (target hierarchy)

```mermaid
erDiagram
  organizations ||--o{ organization_members : has
  organizations ||--o{ projects : owns
  auth_users ||--o{ organization_members : belongs
  projects ||--o{ comments : contains
  comments ||--o{ reactions : has
```

**Proposed tables:**

| Table | Purpose |
|-------|---------|
| `organizations` | `id`, `name`, `slug`, `created_at` |
| `organization_members` | `org_id`, `user_id`, `role` (`owner` \| `admin` \| `member` \| `viewer`) |
| `projects` | add `organization_id` FK, keep `invite_token` |
| `profiles` | optional display name avatar |

**RLS pattern (when enabled):**
- `projects`: SELECT/INSERT/UPDATE where `organization_id` in (user’s org memberships)
- `comments` / `reactions`: via `project_id` join to org
- Guest access: separate policy using `invite_token` validation RPC or service role for join page only

**Creator onboarding flow (future):**
1. Sign up → create or join organization (invite code)
2. Org owner invites members → roles
3. Projects scoped to `organization_id`
4. Team nav becomes real member table + invite emails

### RBAC (future)

| Role | Capabilities |
|------|----------------|
| Owner | Delete org, billing, all projects |
| Admin | Manage members, all projects in org |
| Member | Create/edit projects, comment |
| Viewer | Read-only review (optional) |

Map to Supabase RLS + optional `auth.jwt()` custom claims later.

### Features already spec’d elsewhere

- **Jira handoff** — [`docs/mvp-review-jira-handoff-future-state.md`](docs/mvp-review-jira-handoff-future-state.md): suggestion approval → Jira ticket (post-org, post-owner role)
- **Google OAuth** — re-enable when org domains matter; optional Workspace restriction
- **Guest join branding** — match login shell + org name on invite page
- **Metrics nav** — comments per project, resolution rate, active reviewers
- **Settings** — Jira config, default invite role, embed docs link

### Recommended build sequence (after Phase 1)

1. `organizations` + `organization_members` + signup “create org”
2. `projects.organization_id` + backfill + app filters
3. Enable RLS policies + test isolation
4. Team page: invites + role management
5. RBAC enforcement in UI (create project, delete, approve suggestions)
6. Metrics + Settings + Documentation pages
7. Jira integration per existing doc

---

## Sign-up policy answer (Q6)

For a **shareable personal MVP**: **open signup + email confirmation** is the best fit now — judges and visitors can register without you pre-provisioning. When **organizations** launch, add **“Join existing org via invite”** as the primary path for companies and keep open signup only for “Create new organization” (first user becomes owner). No need for invite-only until you have org admin UX.

---

## Risk notes

- **Breaking invite links** if you already shared `/mvp-review/join/...` — add Netlify redirects old → new paths if needed
- **Accounts page** currently depends on `portal_users` — must stub before deleting that migration on new DB
- **iframe postMessage** `lpl-sop-mvp-review` — rename only if embedded apps updated; otherwise keep constant for backward compatibility and document alias in embed doc
