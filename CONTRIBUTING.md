# Contributing to the LPL SOP Portal

This guide explains how to work on your assigned tool without disrupting the main portal.

---

## Branch Structure


| Branch        | Purpose                                                         |
| ------------- | --------------------------------------------------------------- |
| `main`        | Production — what stakeholders see. Never push here directly.   |
| `develop`     | Staging — tools are reviewed and tested here before going live. |
| `tool/[name]` | Your working branch. One branch per tool, one per team member.  |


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
# Clone the repo
git clone https://github.com/LPL-WEB-APPS-ORG/lpl-sop-portal.git
cd lpl-sop-portal

# Install dependencies
npm install

# Switch to your assigned branch
git checkout tool/your-tool-name

# Set up your local environment file (see Supabase section below)
cp .env.example .env.local

# Start the dev server
npm run dev
```

---

## Day-to-Day Workflow

### 1. Start your work session — sync with develop first

```bash
git checkout tool/your-tool-name
git fetch origin
git merge origin/develop
```

This keeps your branch up to date if the main portal has changed.

### 2. Build your tool

Create your tool's files in a new folder:

```
src/screens/YourToolName/
  YourToolName.tsx        # main component
  sections/               # sub-sections if needed
```

Your tool will be visible in the System Tools page as an "In Development" card while you build. When it is ready to go live, update the `status` field in `src/data/toolsRegistry.ts` from `"in-development"` to `"active"`.

### 3. Commit your changes regularly

```bash
git add -A
git commit -m "feat: [short description of what you built]"
git push origin tool/your-tool-name
```

### 4. When your tool is complete — open a Pull Request

1. Go to [github.com/LPL-WEB-APPS-ORG/lpl-sop-portal](https://github.com/LPL-WEB-APPS-ORG/lpl-sop-portal)
2. Click **"Compare & pull request"** for your branch
3. Set the base branch to `**develop`** (not `main`)
4. Write a short description of what your tool does
5. Request a review from Gaurav
6. Once approved and merged to `develop` → your card is live in staging
7. When `develop` is merged to `main` → your tool is live in production

---

## Rules

- Never push directly to `main` or `develop` — always use a Pull Request
- Only modify files inside your tool's folder (`src/screens/YourTool/`) and your registry entry in `src/data/toolsRegistry.ts`
- Do not change other team members' registry entries
- Do not modify `src/index.tsx` routing until your tool is ready to go active (discuss with Prabhat first)

---

## Making Your Card Go Live

In `src/data/toolsRegistry.ts`, find your tool's entry and change `status`:

```typescript
// Before (placeholder card — in development)
{
  id: "your-tool-id",
  status: "in-development",
  owner: "Your Name",
}

// After (live card — tool is ready)
{
  id: "your-tool-id",
  status: "active",
  owner: "Your Name",
}
```

Include this change in your PR. Once merged to `main`, the card becomes clickable on the System Tools page.

---

---

## Setting Up Your Local Supabase Connection

Every team member gets an isolated Supabase preview database for their branch. This means your schema changes, test data, and migrations never touch production or anyone else's work.

### How it works

When you push your branch to GitHub, Supabase automatically creates a preview database for it. You need to point your local `.env.local` at that preview database URL — not at production.

### Step-by-step

**1. Install the Supabase CLI**

```bash
npm install -g supabase
```

**2. Log in**

```bash
supabase login
```

This opens a browser window. Authenticate with your Supabase account.

**3. Link to the project**

```bash
supabase link --project-ref [ask Prabhat for the project ref]
```

**4. Find your branch's preview URL and keys**

```bash
supabase branches list
```

Find your branch in the list (e.g. `tool/orbitfy-prepstream`). Copy the connection string URL and anon key shown for your branch.

**5. Fill in your `.env.local`**

Open the `.env.local` file you created earlier (from `.env.example`) and fill in:

```
VITE_SUPABASE_URL=https://[your-branch-specific-url].supabase.co
VITE_SUPABASE_ANON_KEY=[your-branch-anon-key]
VITE_APP_ENV=local
```

**6. Verify it is working**

Run `npm run dev` and open the portal. You should see a green **"Local DB"** badge in the bottom-right corner of every page. This confirms you are connected to your own preview database, not production.

If the badge is missing, check that `VITE_APP_ENV=local` is set in your `.env.local`.

### Making schema changes (migrations)

**Always use the Supabase CLI — never make schema changes directly in the Supabase dashboard.**

Changes made in the dashboard stay only in that preview database and are lost when the branch is deleted. Changes made as migration files travel through git and automatically apply to each database tier as your branch is merged.

```bash
# Create a new migration file
supabase migration new your_migration_name

# This creates: supabase/migrations/[timestamp]_your_migration_name.sql
# Write your SQL in that file, then apply it locally:
supabase db push

# Commit the migration file
git add supabase/migrations/
git commit -m "feat: add [table/feature name] migration"
git push origin tool/your-tool-name
```

Once pushed, Supabase automatically applies the migration to your preview database. When your PR is merged to `develop`, it applies to the `develop` preview database. When merged to `main`, it applies to production.

### Environment indicator reference

| Badge | Colour | Meaning |
| --- | --- | --- |
| Local DB | Green | Running locally, connected to your preview branch |
| Preview DB | Blue | Running on a Netlify branch deploy |
| No badge | — | Production — never make test changes here |

---

## Questions?

Reach out to Prabhat or open a GitHub issue on the repo.