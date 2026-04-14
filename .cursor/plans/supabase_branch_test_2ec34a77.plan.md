---
name: Supabase Branch Test
overview: Run a contained end-to-end test of the Supabase branching + Netlify preview workflow using two throwaway test branches, an environment indicator badge, and a simple migration — before rolling the pattern out to all 8 tool branches.
todos:
  - id: fix-gitignore
    content: Add .env and .env.local to .gitignore, create .env.example template
    status: completed
  - id: env-badge
    content: Create src/components/EnvBadge.tsx and add it to src/index.tsx
    status: completed
  - id: test-migration
    content: Create supabase/migrations/[timestamp]_portal_env_check.sql
    status: completed
  - id: test-branches
    content: Create test/base and test/feature branches from develop, push to GitHub
    status: in_progress
  - id: contributing-update
    content: Add Supabase local setup section to CONTRIBUTING.md
    status: completed
isProject: false
---

# Supabase + Netlify Branch Test Plan

## What This Test Proves

If the test passes, it confirms:
- Pushing a branch to GitHub → Supabase automatically creates an isolated preview database
- Opening a PR → Netlify automatically posts a preview URL
- The environment indicator shows team members which database they are connected to locally
- A migration on `test/feature` exists only on that branch's database, not on production

---

## Part 1 — Security Fix

### Edit [`.gitignore`](.gitignore)

Add `.env` so credentials can never be accidentally committed:

```
# Environment variables
.env
.env.local
```

### Create [`.env.example`](.env.example)

A safe, committed template so every team member knows what to fill in:

```
# Copy this file to .env.local and fill in your values
# Never commit .env or .env.local

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Set this to: local | preview | production
# This controls the environment indicator badge shown in the portal
VITE_APP_ENV=local
```

---

## Part 2 — Environment Indicator Badge

### New file: [`src/components/EnvBadge.tsx`](src/components/EnvBadge.tsx)

A fixed-position pill badge, bottom-right corner of every page. Only renders when `VITE_APP_ENV` is set to `local` or `preview` — invisible in production.

```
local   → green pill   "Local DB"
preview → blue pill    "Preview DB"
production / not set   → hidden (clean production UI)
```

### Edit [`src/index.tsx`](src/index.tsx)

Add `<EnvBadge />` once, inside `<BrowserRouter>`, outside `<Routes>` — so it appears on every page with zero changes to individual screens.

```tsx
<BrowserRouter>
  <EnvBadge />
  <Routes>...</Routes>
</BrowserRouter>
```

---

## Part 3 — Test Migration

### New file: `supabase/migrations/[timestamp]_portal_env_check.sql`

A minimal migration that creates one table. Its only purpose is to verify that:
- The migration ran on `test/feature`'s Supabase preview branch
- The same table does NOT exist on production (confirming isolation)

```sql
create table if not exists public.portal_env_check (
  id bigint primary key generated always as identity,
  created_at timestamptz default now(),
  note text
);
```

---

## Part 4 — Test Branches

Create two branches from `develop` and push to GitHub:

- `test/base` — acts as the stable integration point
- `test/feature` — contains the migration change; a PR from this to `test/base` triggers both Netlify and Supabase

---

## Part 5 — CONTRIBUTING.md Update

Add a new section: **Setting Up Your Local Supabase Connection**

Covers:
- Install Supabase CLI
- `supabase login`
- `supabase link --project-ref [ref]`
- `supabase branches list` to find your branch URL
- Copy URL + key into `.env.local`
- Set `VITE_APP_ENV=local` in `.env.local`
- How to verify: check the green badge in the bottom-right of the portal

---

## What You Do After Agent Mode Runs

Once Agent mode completes all the above, you do these steps (no code needed):

**Step 1 — Fill in your local `.env.local`** with your production Supabase URL + anon key + `VITE_APP_ENV=local`. Run the app (`npm run dev`) and confirm the green "Local DB" badge appears.

**Step 2 — Open a PR on GitHub:** `test/feature` → `test/base`. Within 2-3 minutes:
- Netlify posts a preview URL comment on the PR
- Supabase dashboard → Branches shows `test/feature` as a preview database

**Step 3 — Check Supabase branch isolation:** In Supabase dashboard → `test/feature` branch → Table Editor → confirm `portal_env_check` table exists. Then check the production branch — the table should NOT be there.

**Step 4 — Click the Netlify preview link** from the PR comment. Confirm the app loads. If `VITE_APP_ENV` is set in Netlify's environment variables for branch deploys, the blue "Preview DB" badge will show.

**Step 5 — Report back.** If all four checks pass, we roll this pattern out to all 8 tool branches.

---

## Files to Create / Edit

- **Edit:** [`.gitignore`](.gitignore) — add `.env` and `.env.local`
- **New:** [`.env.example`](.env.example) — committed template
- **New:** [`src/components/EnvBadge.tsx`](src/components/EnvBadge.tsx) — environment indicator
- **Edit:** [`src/index.tsx`](src/index.tsx) — add `<EnvBadge />` once
- **New:** `supabase/migrations/[timestamp]_portal_env_check.sql` — test migration
- **Edit:** [`CONTRIBUTING.md`](CONTRIBUTING.md) — add Supabase local setup section
- **Git:** create and push `test/base` and `test/feature` branches
