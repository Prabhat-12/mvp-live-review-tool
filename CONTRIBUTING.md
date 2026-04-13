# Contributing to the LPL SOP Portal

This guide explains how to work on your assigned tool without disrupting the main portal.

---

## Branch Structure

| Branch | Purpose |
| --- | --- |
| `main` | Production — what stakeholders see. Never push here directly. |
| `develop` | Staging — tools are reviewed and tested here before going live. |
| `tool/[name]` | Your working branch. One branch per tool, one per team member. |

---

## Tool Branch Assignments

| Tool | Owner | Branch |
| --- | --- | --- |
| Orbitfy PrepStream | Abbas | `tool/orbitfy-prepstream` |
| Orbitfy QLock | TBD | `tool/orbitfy-qlock` |
| Orbitfy Zip | Ayush | `tool/orbitfy-zip` |
| Model Conversion Tool | TBD | `tool/model-conversion` |
| Model Creation Tool | TBD | `tool/model-creation` |
| MVP Live Review Tool | Prabhat | `tool/mvp-live-review` |
| Onboarding Chatbot Tool | TBD | `tool/onboarding-chatbot` |
| Config File Builder Tool | TBD | `tool/config-file-builder` |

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
3. Set the base branch to **`develop`** (not `main`)
4. Write a short description of what your tool does
5. Request a review from Prabhat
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

## Questions?

Reach out to Prabhat or open a GitHub issue on the repo.
