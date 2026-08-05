# Markd — Project Context

> Read this file at the start of every session. This is the source of truth.

## What we're building

A standalone live review product. Creators sign in, create projects with live URLs, and run review sessions with pins, comments, drawings, and realtime sync. Guest reviewers join via magic link without an account.

## Stack

- **Frontend:** React + TypeScript + Tailwind CSS + Vite
- **Database:** Supabase (Realtime on `comments` + `reactions`)
- **Hosting:** Netlify
- **Animations:** Motion (framer-motion) in review UI
- **Icons:** Lucide React
- **Toasts:** React Hot Toast
- **State:** React useState/useContext

## Folder structure

```
src/
  components/
    AppShell.tsx           # Header + single-layer nav + outlet
    AuthPageLayout.tsx
    ProtectedRoute.tsx
  screens/
    LoginPage/
    Profile/
    Accounts/TeamPage.tsx  # Org/team placeholder
    MvpLiveReview/
      pages/               # MVPReviewHome, ReviewSession, MagicLinkJoin
      components/          # AppViewer, FeedbackSidebar, etc.
      hooks/
  contexts/AuthContext.tsx
  lib/supabase.ts
```

## Routes

- `/` — project dashboard
- `/project/:projectId` — review session
- `/join/:projectId/:token` — guest join (public)
- `/accounts` — team placeholder (future org/RBAC)
- `/profile` — account
- `/login`, `/auth/callback`

## Database schema (Supabase)

### projects

- id, name, url, description, created_by, status, invite_token, checklist_checked_ids, created_at

### comments

- id, project_id, author_name, text, x_percent, y_percent, page_url, status, comment_type, parent_comment_id, annotation_data, created_at

### reactions

- id, comment_id, author_name, emoji, created_at

RLS is **enabled** on all public tables. Guest review still uses the anon key for comments/reactions; org tables are membership-scoped. Invite token lookup uses `get_organization_invite_by_token`.

## Auth

- Creators: email/password + magic link (Supabase OTP)
- Guests: name on join page → `localStorage.reviewer_name` → review session
- No Google OAuth in Phase 1

## Build order (historical)

1. Supabase schema
2. Routing + AppShell
3. Projects dashboard + create modal
4. AppViewer + pins + comments
5. Realtime sidebar
6. Magic link guests
7. Reactions, AI summary mock, polish

## Future scope

See `docs/mvp-review-roadmap.md` and `docs/mvp-review-jira-handoff-future-state.md`.

## Demo moment

Two tabs: creator signed in, guest via `/join/...`. Drop a comment in one tab; it appears in the other via Realtime.
