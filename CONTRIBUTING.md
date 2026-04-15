# Contributing to the LPL SOP Portal

This guide is everything you need to work on your assigned tool. Read it once before you start — it covers setup, daily workflow, database changes, testing, and how to open a PR.

---

## Branch Structure

There are four tiers. Code flows upward — never skip a tier.

| Branch        | Type                  | Purpose                                                                 |
| ------------- | --------------------- | ----------------------------------------------------------------------- |
| `main`        | Production            | What stakeholders see. Never push here directly.                        |
| `staging`     | Persistent (shared)   | Pre-production. Final review before going live.                         |
| `develop`     | Persistent (shared)   | Integration branch. All tool PRs merge here first.                      |
| `tool/[name]` | Preview (per PR)      | Your working branch. One per tool, one per team member.                 |

**Persistent vs Preview — what this means for you:**

- `main`, `staging`, and `develop` are long-lived shared branches. They each have their own permanent Supabase database that accumulates changes over time.
- Your `tool/*` branch gets a temporary **preview database** automatically created by Supabase whenever you open a Pull Request. It is isolated — your changes never touch anyone else's data. When your PR is merged, the preview database is deleted and your migrations are promoted to `develop`'s database.

---

## Tool Branch Assignments

| Tool                     | Owner   | Branch                     |
| ------------------------ | ------- | -------------------------- |
| Orbitfy PrepStream       | Abbas   | `tool/orbitfy-prepstream`  |
| Orbitfy QLock            | TBD     | `tool/orbitfy-qlock`       |
| Orbitfy Zip              | Ayush   | `tool/orbitfy-zip`         |
| Model Conversion Tool    | TBD     | `tool/model-conversion`    |
| Model Creation Tool      | TBD     | `tool/model-creation`      |
| MVP Live Review Tool     | Prabhat | `tool/mvp-live-review`     |
| Onboarding Chatbot Tool  | TBD     | `tool/onboarding-chatbot`  |
| Config File Builder Tool | TBD     | `tool/config-file-builder` |

---

## Getting Started (One-Time Setup)

```bash
# 1. Clone the repo
git clone https://github.com/LPL-WEB-APPS-ORG/lpl-sop-portal.git
cd lpl-sop-portal

# 2. Install dependencies
npm install

# 3. Switch to your assigned branch
git checkout tool/your-tool-name

# 4. Create your local environment file from the template
cp .env.example .env.local
```

> **What does `cp .env.example .env.local` do?**
> It copies the committed template file (`.env.example`) into a new file called `.env.local`. The `.env.local` file is where you store your actual credentials. It is listed in `.gitignore` so it is never accidentally committed to the repo.

After copying, open `.env.local` and fill in the credentials (ask Prabhat):

```
VITE_SUPABASE_URL=https://[project-id].supabase.co
VITE_SUPABASE_ANON_KEY=[anon-key]
VITE_APP_ENV=local
```

Then start the dev server:

```bash
npm run dev
```

Open the portal in your browser. You should see a green **"Local DB"** badge in the bottom-right corner. This confirms your environment is set up correctly and you are connected to the right database.

---

## Day-to-Day Workflow

### 1. Sync with develop before starting work

```bash
git checkout tool/your-tool-name
git fetch origin
git merge origin/develop
```

Do this at the start of every work session. It ensures your branch stays up to date if the shared portal code has changed.

### 2. Build your tool

Create your tool's files inside a dedicated folder:

```
src/screens/YourToolName/
  YourToolName.tsx          ← main page component
  sections/                 ← sub-sections of your tool's UI (optional)
    YourSection/
      YourSection.tsx
```

Your tool appears on the System Tools page as an **"In Development"** placeholder card while you work. This is controlled by the `status` field in `src/data/toolsRegistry.ts`.

**Files you are allowed to edit:**

| File / Folder | What to do |
| --- | --- |
| `src/screens/YourToolName/` | Build everything for your tool here |
| `src/data/toolsRegistry.ts` | Update your tool's entry only |
| `supabase/migrations/` | Add migration files if your tool needs a database |

Do not modify other team members' folders or registry entries. Do not modify `src/index.tsx` directly — routing for your tool is already pre-configured.

### 3. Commit your changes regularly

```bash
git add -A
git commit -m "feat: [short description of what you built]"
git push origin tool/your-tool-name
```

Push often. Small, frequent commits are easier to review and safer to merge.

### 4. Open a Pull Request when your tool is ready

1. Go to [github.com/LPL-WEB-APPS-ORG/lpl-sop-portal](https://github.com/LPL-WEB-APPS-ORG/lpl-sop-portal)
2. Click **"Compare & pull request"** for your branch
3. Set the base branch to **`develop`** (not `main`)
4. Write a short description of what your tool does and any database changes it makes
5. Request a review from Prabhat
6. **Wait for CI to pass** — three automated checks must go green before the PR can be merged (see Testing section below)
7. Once approved and merged to `develop` → your tool is live in the staging environment
8. When `develop` is merged to `staging` and then to `main` → your tool is live in production

---

## Making Your Card Go Live

While you are building, your tool shows as an "In Development" placeholder. When it is ready, find your entry in `src/data/toolsRegistry.ts` and update the `status` field:

```typescript
// While building (placeholder card)
{
  id: "your-tool-id",
  status: "in-development",
  owner: "Your Name",
}

// When ready (live, clickable card)
{
  id: "your-tool-id",
  status: "active",
  owner: "Your Name",
}
```

Include this change in your PR. Once merged to `main`, the card becomes clickable on the System Tools page.

---

## Database Changes (Migrations)

If your tool needs to store or read data from the database, you need to create a migration file. **Never make schema changes directly in the Supabase dashboard** — those changes are lost when the preview branch is deleted. Migration files travel through Git and are automatically applied at each tier as your branch is merged.

### How the database environment works

| Where you are | Which database you are connected to |
| --- | --- |
| Local development (`npm run dev`) | Main Supabase project (shared dev database) |
| Netlify preview deploy (your PR) | Your tool's isolated preview database (auto-created by Supabase when you open a PR) |
| `develop` Netlify deploy | `develop` persistent database |
| `main` / production | Production database |

Your local `.env.local` always points at the main project credentials Prabhat shared with you. The preview database for your PR is automatically created and connected by the Supabase + Netlify integration — you do not need to configure anything for it.

### Creating a migration

Install the Supabase CLI if you don't have it:

```bash
npm install -g supabase
```

Then create a migration file:

```bash
# Run this from the project root
supabase migration new your_migration_name

# This creates: supabase/migrations/[timestamp]_your_migration_name.sql
# Open that file and write your SQL (CREATE TABLE, ALTER TABLE, etc.)
```

Commit the migration file and push:

```bash
git add supabase/migrations/
git commit -m "feat: add [table/feature name] migration"
git push origin tool/your-tool-name
```

When you open a PR, Supabase automatically applies the migration to your preview database. When the PR is merged to `develop`, it applies to `develop`'s database. When eventually merged to `main`, it applies to production.

---

## Testing

The portal has automated unit tests and a CI pipeline. Every Pull Request must pass three checks before it can be merged.

### What the CI checks

| Check | What it verifies |
| --- | --- |
| **Type Check** | No TypeScript errors in your code |
| **Build** | The app compiles successfully |
| **Unit Tests** | All 11 automated tests pass |

These run automatically on GitHub when you open or update a PR. You can see the results in the **Checks** tab of your PR. If any check fails, the PR is blocked until it is fixed.

### Running tests locally

Before opening a PR, run the tests yourself to catch issues early:

```bash
# Run all tests once
npm run test

# Run tests in watch mode while developing (re-runs on file save)
npm run test:watch

# Check for TypeScript errors
npm run type-check
```

### If you add new features

If your tool includes logic that can be tested (data transformations, conditional rendering, utility functions), add a test file alongside your component:

```
src/screens/YourToolName/YourToolName.test.tsx
```

Tests are written using [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/). Look at `src/components/EnvBadge.test.tsx` or `src/data/toolsRegistry.test.ts` for examples of how tests are structured.

---

## Environment Indicator

A small badge appears in the bottom-right corner of the portal to show which database you are connected to.

| Badge      | Colour | Meaning                                          |
| ---------- | ------ | ------------------------------------------------ |
| Local DB   | Green  | Running locally, connected to the shared dev DB  |
| Preview DB | Blue   | Running on a Netlify preview deploy (PR preview) |
| No badge   | —      | Production — never make test changes here        |

---

## Rules

- Never push directly to `main`, `staging`, or `develop` — always use a Pull Request
- Only modify files inside your tool's folder (`src/screens/YourTool/`) and your own entry in `src/data/toolsRegistry.ts`
- Do not edit other team members' registry entries
- Do not modify `src/index.tsx` — routing is already pre-configured for all tools
- Always use migration files for database changes — never the Supabase dashboard directly
- Always sync with `develop` before starting a new work session

---

## Questions?

Reach out to Prabhat or open a GitHub issue on the repo.
