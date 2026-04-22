# Contributing to the SpaceStation - LPL's Operations Portal

This guide is everything you need to work on your assigned tool. Read it once before you start — it covers setup, daily workflow, database changes, testing, and how to open a PR.

## Basics

- Right now this SpaceStation application is hosted on **Netlify** (hosting as a service) with database on **Supabase** (database as a service). 
- Code is stored on **GitHub** - LPL's Code Repository
- It is mandatory to develop new functionality and features using Cursor or Cusrosr Code. In case there is an exception needed, please speak to Gaurav B.

---

## Branch Structure

There are four tiers. Code flows upward — never skip a tier.


| Branch                   | Type                     | Purpose                                                 |
| ------------------------ | ------------------------ | ------------------------------------------------------- |
| `main`                   | Production               | What stakeholders see. Never push here directly.        |
| `staging`                | Persistent (shared)      | Pre-production. Final review before going live.         |
| `develop`                | Persistent (shared)      | Integration branch. All tool PRs merge here first.      |
| `feature/[initials]/[name]` | Persistent (per feature) | Your working branch. One per tool, one per team member. |


**Persistent vs Preview — what this means for you:**

- `main`, `staging`, and `develop` are long-lived shared branches. They each have their own permanent Supabase database that accumulates changes over time.
- Your `feature/`* branch gets a temporary **preview database** automatically created by Supabase whenever you open a Pull Request. It is isolated — your changes never touch anyone else's data. When your PR is merged, the preview database is deleted and your migrations are promoted to `develop`'s database.

---

## Tool Branch Assignments

**Branch Naming Convention**

Implement a clear naming convention for new branches: The branch name should start with `feature`, followed by the person's initials, and then the feature name

 (e.g., `feature/GB/config-file-builder`)


| Tool                     | Owner   | Branch                        |
| ------------------------ | ------- | ----------------------------- |
| Orbitfy PrepStream       | Abbas   | `feature/an/orbitfy-prepstream`  |
| Orbitfy QLock            | TBD     | `feature/xx/orbitfy-qlock`       |
| Orbitfy Zip              | Ayush   | `feature/am/orbitfy-zip`         |
| Model Conversion Tool    | TBD     | `feature/xx/model-conversion`    |
| Model Creation Tool      | TBD     | `feature/xx/model-creation`      |
| MVP Live Review Tool     | Prabhat | `feature/pm/mvp-live-review`     |
| Onboarding Chatbot Tool  | TBD     | `feature/xx/onboarding-chatbot`  |
| Config File Builder Tool | TBD     | `feature/xx/config-file-builder` |


---

## Prerequisites

Before you start, make sure you have the following installed on your machine:

- **Node.js 18 or higher** (Node 20 LTS recommended) — [nodejs.org](https://nodejs.org)
- **Git**
- **Supabase CLI**

---

## Getting Started (One-Time Setup)

### Step 1 — Clone the repo and install dependencies

```bash
# Clone the develop branch from the repo
git clone -b develop https://github.com/LittlePlaceLabs/lpl-sop-portal.git
cd lpl-sop-portal

# Install dependencies
npm install

# Switch to your assigned branch
git checkout feature/<initials>/<tool-name>

# Create your local environment file from the template
cp .env.example .env.local
```

> **What does `cp .env.example .env.local` do?**
> It copies the committed template file (`.env.example`) into a new file called `.env.local`. The `.env.local` file is where you store your actual credentials. It is listed in `.gitignore` so it is never accidentally committed to the repo.

### Step 2 — Get credentials from Prabhat and fill in `.env.local`

Ask Prabhat for the following before continuing:


| What                     | Where it goes | How to get it |
| ------------------------ | ------------- | ------------- |
| `VITE_SUPABASE_URL`      | `.env.local`  | Ask Prabhat   |
| `VITE_SUPABASE_ANON_KEY` | `.env.local`  | Ask Prabhat   |
| `SUPABASE_ACCESS_TOKEN`  | `.env.local`  | Ask Gaurav    |


Once you have the URL and anon key, token open `.env.local` and fill them in:

```
VITE_SUPABASE_URL=https://[project-id].supabase.co
VITE_SUPABASE_ANON_KEY=[anon-key]
SUPABASE_ACCESS_TOKEN=[token]
VITE_APP_ENV=local
VITE_DB_ENV=local
```

### Step 3 — Install the Supabase CLI

> **Note:** `npm install -g supabase` is not supported. Use your platform's package manager instead.

```bash
# Windows (winget)
winget install Supabase.CLI

# macOS (Homebrew)
brew install supabase/tap/supabase

# Linux / manual install
# Download the binary from: https://github.com/supabase/cli/releases
# Extract it and add its folder to your PATH

# Verify the install
supabase --version
```

You only need to do this once per machine.

### Step 4 — Start the dev server

```bash
npm run dev
```

Open the portal in your browser. You should see two green pills in the bottom-right corner — **"local"** (Netlify deploy) and **"local"** (database). This confirms your environment is set up correctly and you are connected to the right database.

---

## Day-to-Day Workflow

### 1. Sync with develop before starting work

```bash
git checkout feature/your-tool-name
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


| File / Folder               | What to do                                        |
| --------------------------- | ------------------------------------------------- |
| `src/screens/YourToolName/` | Build everything for your tool here               |
| `src/data/toolsRegistry.ts` | Update your tool's entry only                     |
| `supabase/migrations/`      | Add migration files if your tool needs a database |


Do not modify other team members' folders or registry entries. Do not modify `src/index.tsx` directly — routing for your tool is already pre-configured.

### 3. Commit your changes regularly

```bash
git add -A
git commit -m "feat: [short description of what you built]"
git push origin feature/your-tool-name
```

Push often. Small, frequent commits are easier to review and safer to merge.

### 4. Open a Pull Request when your tool is ready

1. Go to [github.com/LittlePlaceLabs/lpl-sop-portal](https://github.com/LittlePlaceLabs/lpl-sop-portal)
2. Click **"Compare & pull request"** for your branch
3. Ensure the base branch is set to `**develop`** (not `main`)
4. Write a short description of what your tool does and any database changes it makes
5. Request a review from Prabhat/Gaurav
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

## Database Enviroment

Your local `.env.local` always points at your feature branch on Supabase using the credentials Prabhat shared with you. The preview database for your PR is automatically created and connected by the Supabase + Netlify integration — you do not need to configure anything for it.

### How the database environment works


| Where you are                                           | Which database you are connected to                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Local development (`npm run dev`) - your feature branch | Supabase feature branch                                                             |
| Netlify preview deploy (your PR)                        | Your tool's isolated preview database (auto-created by Supabase when you open a PR) |
| `develop` Netlify deploy                                | `develop` persistent database                                                       |
| `main` / production                                     | Production database                                                                 |


### Creating a migration

> Make sure you have completed the Supabase CLI setup in [Getting Started](#getting-started-one-time-setup) (Steps 3 and 4) before running these commands.

Create a migration file from the project root:

```bash
supabase migration new your_migration_name

# This creates: supabase/migrations/[timestamp]_your_migration_name.sql
# Open that file and write your SQL (CREATE TABLE, ALTER TABLE, etc.)
```

---

## Testing

The portal has automated unit tests and a CI pipeline. Every Pull Request must pass three checks before it can be merged.

### What the CI checks


| Check          | What it verifies                  |
| -------------- | --------------------------------- |
| **Type Check** | No TypeScript errors in your code |
| **Build**      | The app compiles successfully     |
| **Unit Tests** | All 11 automated tests pass       |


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

Two small pills appear in the bottom-right corner of the portal — one for the Netlify deploy context (which branch is deployed) and one for the database it is connected to. They are visible on both the login page and the dashboard.


| Colour | Environments                                     |
| ------ | ------------------------------------------------ |
| Green  | `local` — running on your machine                |
| Blue   | `develop`, `preview`, `branch` — non-production  |
| Amber  | `staging` — pre-production, treat data with care |
| Hidden | `production` — clean UI, no badge shown          |


The **deploy pill** (globe icon) shows the git branch name that Netlify built from (e.g. `develop`, `feature/an/orbitfy-prepstream`). Locally it shows `local` as a fallback.

The **database pill** (database icon) shows the Supabase branch/project the app is connected to (set via `VITE_DB_ENV` in `.env.local` or `netlify.toml`).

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

Reach out to Gaurav/Prabhat or drop a slack message on #AI-Hackathon-2026