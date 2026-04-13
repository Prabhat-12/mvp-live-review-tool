---
name: System Tools Branch Strategy
overview: Add 8 placeholder tool cards to the System Tools page and establish a single-repo Git workflow where each team member works on a dedicated branch, merges to develop (staging), and then to main (production).
todos:
  - id: create-registry
    content: Create src/data/toolsRegistry.ts with 2 active tools + 8 placeholder tools with real names
    status: completed
  - id: update-systemtools
    content: Update SystemTools.tsx to read from registry and render placeholder cards with owner + badge
    status: completed
  - id: create-branches
    content: Create develop branch + 8 tool/* branches from develop, push all to GitHub
    status: completed
  - id: branch-protection
    content: Set GitHub branch protection rules on main and develop (require PR + review before merge)
    status: completed
  - id: add-collaborators
    content: Add team members as collaborators on LPL-WEB-APPS-ORG/lpl-sop-portal with Write access
    status: completed
  - id: contributing-guide
    content: Create CONTRIBUTING.md with branch workflow guide for team members
    status: completed
isProject: false
---

# System Tools — Team Branch Development Plan

## Current Git State

- Git initialized on `main` ✓
- Remote connected to `github.com/LPL-WEB-APPS-ORG/lpl-sop-portal` ✓
- Latest local code pushed to `main` on GitHub ✓
- `develop` branch — **not created yet**
- `tool/*` branches — **not created yet**

---

## Architecture Decision

Introduce a single **Tool Registry** file (`src/data/toolsRegistry.ts`) that is the single source of truth for all tools — both live and in-development. `SystemTools.tsx` reads from this registry and renders cards differently based on status. Each team member's branch only touches their own tool folder and one line in this registry.

```mermaid
flowchart TD
    Registry["src/data/toolsRegistry.ts\n(central config)"]
    SystemTools["SystemTools.tsx\n(reads registry)"]
    ActiveCard["Active Card\n(clickable, navigates)"]
    PlaceholderCard["Placeholder Card\n(disabled, shows owner + badge)"]

    Registry --> SystemTools
    SystemTools --> ActiveCard
    SystemTools --> PlaceholderCard
```

---

## Part 1 — Tool Registry & Updated System Tools Page

### New file: `src/data/toolsRegistry.ts`

Each tool entry has:

- `id`, `label`, `description`, `icon`, `path`
- `status`: `"active"` | `"in-development"` | `"coming-soon"`
- `owner`: name of the team member building it (shown on placeholder cards)

**2 active tools (already exist):**

| Label | Status |
| --- | --- |
| Status Update Tool | active |
| Task History Log | active |

**8 placeholder tools to add:**

| # | Label | Owner | Branch |
| --- | --- | --- | --- |
| 1 | Orbitfy PrepStream | Abbas | tool/orbitfy-prepstream |
| 2 | Orbitfy QLock | TBD | tool/orbitfy-qlock |
| 3 | Orbitfy Zip | Ayush | tool/orbitfy-zip |
| 4 | Model Conversion Tool | TBD | tool/model-conversion |
| 5 | Model Creation Tool | TBD | tool/model-creation |
| 6 | MVP Live Review Tool | Prabhat | tool/mvp-live-review |
| 7 | Onboarding Chatbot Tool | TBD | tool/onboarding-chatbot |
| 8 | Config File Builder Tool | TBD | tool/config-file-builder |

### Updated [`src/screens/SystemTools/SystemTools.tsx`](src/screens/SystemTools/SystemTools.tsx)

- Import tools from `toolsRegistry.ts`
- Render `active` tools exactly as today (clickable cards)
- Render `in-development` tools as **disabled placeholder cards**:
  - Same card shape, slightly muted (`bg-slate-50`)
  - `"In Development"` badge (blue pill, top-right corner)
  - Owner name shown in small muted text at bottom
  - Not clickable (`disabled`, `cursor-not-allowed`)

---

## Part 2 — Git Branching Strategy (Single Repo, Approach A)

One repo under `LPL-WEB-APPS-ORG`. Team members are added as collaborators with Write access and clone directly.

### Branch model

```mermaid
gitGraph
   commit id="Portal on main"
   branch develop
   checkout develop
   commit id="Tool registry + placeholders"
   branch tool/orbitfy-prepstream
   branch tool/mvp-live-review
   branch tool/orbitfy-zip
   checkout tool/orbitfy-prepstream
   commit id="Abbas builds PrepStream"
   checkout develop
   merge tool/orbitfy-prepstream id="PR reviewed + merged"
   checkout main
   merge develop id="Release to production"
```

- `main` — production; stakeholders see this; **protected** (no direct push, PR only)
- `develop` — staging; all tool branches merge here first; **protected** (PR + review required)
- `tool/[tool-slug]` — one branch per tool, per team member; created from `develop`

### Branch creation (runs once, in Agent mode)

```bash
git checkout main
git checkout -b develop
git push origin develop

# Create each tool branch from develop
git checkout -b tool/orbitfy-prepstream develop && git push origin tool/orbitfy-prepstream
git checkout -b tool/orbitfy-qlock develop && git push origin tool/orbitfy-qlock
git checkout -b tool/orbitfy-zip develop && git push origin tool/orbitfy-zip
git checkout -b tool/model-conversion develop && git push origin tool/model-conversion
git checkout -b tool/model-creation develop && git push origin tool/model-creation
git checkout -b tool/mvp-live-review develop && git push origin tool/mvp-live-review
git checkout -b tool/onboarding-chatbot develop && git push origin tool/onboarding-chatbot
git checkout -b tool/config-file-builder develop && git push origin tool/config-file-builder

git checkout develop
```

### GitHub branch protection (manual step — done in GitHub settings)

Go to: `github.com/LPL-WEB-APPS-ORG/lpl-sop-portal/settings/branches`

Set rules for both `main` and `develop`:
- Require a pull request before merging
- Require at least 1 approval
- Do not allow direct pushes

### Adding team members (manual step — done in GitHub settings)

Go to: `github.com/orgs/LPL-WEB-APPS-ORG/teams` or repo Settings → Collaborators  
Add each team member's GitHub username with **Write** access.

---

## Part 3 — Each Team Member's Workflow

```bash
# 1. Clone the repo (one time only)
git clone https://github.com/LPL-WEB-APPS-ORG/lpl-sop-portal.git
cd lpl-sop-portal

# 2. Checkout their assigned branch
git checkout tool/their-tool-name

# 3. Build their tool in their own folder
# src/screens/TheirTool/TheirTool.tsx

# 4. When ready — push and open a PR to develop
git add -A
git commit -m "feat: build [tool name]"
git push origin tool/their-tool-name
# Then open PR on GitHub: tool/their-tool → develop
```

When their PR is reviewed and merged to `develop` → staging is updated.  
When `develop` is merged to `main` → card goes live on the portal.

---

## Part 4 — Merge = Card Goes Live

The registry `status` field is what controls the card:

```typescript
// On tool branch (in-development state)
{ status: "in-development", owner: "Abbas" }

// Before opening PR to develop (tool is complete)
{ status: "active", owner: "Abbas" }
```

---

## Files to Change / Create

- **New:** [`src/data/toolsRegistry.ts`](src/data/toolsRegistry.ts) — central tool config with 2 active + 8 placeholder entries
- **Edit:** [`src/screens/SystemTools/SystemTools.tsx`](src/screens/SystemTools/SystemTools.tsx) — read from registry, render placeholder cards
- **New:** [`CONTRIBUTING.md`](CONTRIBUTING.md) — branch workflow guide for team members

