# Cursor Prompt Library — MVP Live Review Tool
> Copy-paste these prompts directly into Cursor at the start of each phase.
> Always start by saying: "Read CLAUDE.md first, then do the following:"

---

## Designer / micro-UX pass (all phases)

Apply a short **designer lens** alongside each slice — without blocking core delivery on polish.

**Checklist (pick what fits the slice):**

- **Empty and error states:** Clear copy plus one obvious next action (retry, create first item, open docs).
- **Loading:** Skeletons for lists when cheap; spinners for short or blocking operations.
- **Modals and overlays:** Escape to close, backdrop click, sensible focus; `aria-labelledby` / `aria-label` on icon-only controls.
- **Feedback:** Toasts and inline errors that say *what* failed, not only "Error".
- **Time:** Relative labels (`2h ago`) with full datetime in a `title` tooltip when useful.
- **Portal consistency:** SOP shell (header, nav, breadcrumbs), card patterns (`rounded-xl border-slate-200`, `hover:border-amber-300 hover:shadow-sm`), **amber-400** primary CTAs per design system.
- **Tokens and icons:** Follow `/design` and `.cursor/rules/design-system.mdc` — no raw hex when a Tailwind token exists; Lucide icons use `strokeWidth={1.75}`.
- **Motion:** Respect `prefers-reduced-motion`; keep transitions subtle for tool UI.

**Agent behaviour:** When you spot a low-risk micro-UX win (keyboard affordance, truncation, hover state, empty state copy), mention it to the user or implement it if it fits the current task. Do not expand scope into large redesigns mid-slice.

---

## PHASE 1 — Supabase Setup (Hours 0–1)
```
Read CLAUDE.md first, then do the following:

Using the Supabase MCP, create these three tables in my Supabase project:

1. projects table:
   - id: uuid, primary key, default gen_random_uuid()
   - name: text, not null
   - url: text, not null
   - description: text
   - created_by: text
   - status: text, default 'active'
   - invite_token: text, unique
   - created_at: timestamptz, default now()

2. comments table:
   - id: uuid, primary key, default gen_random_uuid()
   - project_id: uuid, foreign key → projects.id, on delete cascade
   - author_name: text, not null
   - text: text, not null
   - x_percent: float8
   - y_percent: float8
   - page_url: text
   - status: text, default 'open'
   - annotation_data: jsonb
   - created_at: timestamptz, default now()

3. reactions table:
   - id: uuid, primary key, default gen_random_uuid()
   - comment_id: uuid, foreign key → comments.id, on delete cascade
   - author_name: text, not null
   - emoji: text, not null
   - created_at: timestamptz, default now()

After creating tables, enable Realtime on the comments and reactions tables.
Disable RLS on all three tables (internal tool, hackathon build).
```

---

## PHASE 2 — Project Scaffold + Routing (Hours 1–3)
```
Read CLAUDE.md first, then do the following:

Set up the base React project structure for the MVP Live Review Tool.

1. Install dependencies:
   npm install @supabase/supabase-js motion lucide-react react-hot-toast clsx

2. Create src/lib/supabase.js — initialise the Supabase client using VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.

3. Create the folder structure exactly as defined in CLAUDE.md — all component files as empty stubs with a basic "ComponentName placeholder" render.

4. Set up React Router with these routes:
   - / → MVPReviewHome
   - /mvp-review → MVPReviewHome  
   - /mvp-review/project/:projectId → ReviewSession
   - /mvp-review/join/:projectId/:token → MagicLinkJoin

5. Create a basic layout wrapper that matches the SOP portal style — white background, clean sans-serif font, amber accent colour (#F59E0B).

Do not build any features yet — just scaffold and routing.
```

---

## PHASE 3 — Project Dashboard + Create Modal (Hours 3–5)
```
Read CLAUDE.md first, then do the following:

Build the MVPReviewHome page and CreateProjectModal component.

MVPReviewHome should:
- Fetch all projects from Supabase on mount (use a useProject hook)
- Display projects in a responsive grid of ProjectCard components
- Show an empty state if no projects exist: "No projects yet. Create your first review."
- Have a "New Project" button in the top right that opens CreateProjectModal

ProjectCard should display:
- Project name (bold)
- Truncated URL (gray, small)
- Comment count badge (amber)
- Created date (gray, small)
- Status badge (green for active, gray for archived)
- Entire card is clickable → navigates to /mvp-review/project/:id
- Hover state: subtle shadow lift (shadow-md transition)

CreateProjectModal should:
- Be a centered modal with backdrop
- Fields: Project Name (required), Live URL (required, validate as URL), Description (optional)
- Submit creates record in Supabase projects table with a random invite_token (use crypto.randomUUID())
- On success: close modal, navigate to the new project's ReviewSession
- Loading state on submit button
- Error handling with toast notification

Use Motion for modal enter/exit animation: fade + scale from 0.95 to 1.

Create all new files as .tsx, not .jsx.
```

---

## PHASE 4 — AppViewer: iframe + Pins (Hours 5–10)
```
Read CLAUDE.md first, then do the following:

Build the AppViewer component. This is the most important component in the whole tool.

AppViewer receives: projectUrl (string), comments (array), onCommentAdd (function)

Structure:
- Outer container: relative, full height
- iframe: src={projectUrl}, w-full h-full, border-none, pointer-events set based on mode
- Overlay div: absolute inset-0, transparent, captures clicks when in comment mode
- PinMarker components: absolutely positioned for each existing comment
- CommentPopover: appears near click point when adding a new comment
- (Stretch) AnnotationCanvas: SVG layer for freehand drawing

Click handling on overlay:
- Get click coordinates relative to overlay container
- Convert to percentages: x% = (clickX / containerWidth) * 100
- Store as x_percent, y_percent
- Show CommentPopover at click location

PinMarker component:
- Positioned with style={{ left: `${x_percent}%`, top: `${y_percent}%` }}
- Numbered circle, amber fill, white number
- Entry animation: spring scale from 0 to 1 (stiffness: 400, damping: 17)
- Hover: scale to 1.2, show tooltip with comment preview
- Resolved pins: gray fill, reduced opacity

CommentPopover component:
- Small card that appears near the click point
- Textarea for comment text
- Submit and Cancel buttons
- Auto-focuses textarea on open
- Escape key closes it
- Submits: { text, x_percent, y_percent, author_name from localStorage or "Anonymous" }

Do NOT connect to Supabase yet in this phase — use mock data passed as props. We'll wire Supabase in Phase 5.

Create all new files as .tsx, not .jsx.
```

---

## PHASE 5 — FeedbackSidebar + Realtime (Hours 10–14)
```
Read CLAUDE.md first, then do the following:

Build the FeedbackSidebar component and wire everything to Supabase Realtime.

FeedbackSidebar receives: projectId, currentUser (name string)

Build useComments hook (src/hooks/useComments.js):
- Fetch all comments for projectId on mount
- Subscribe to Supabase Realtime INSERT on comments table filtered by project_id
- New comments prepend to list with Motion slide-in animation
- Expose: comments, loading, error, addComment(commentData), resolveComment(id)

Build useReactions hook (src/hooks/useReactions.js):
- Expose: addReaction(commentId, emoji), removeReaction(id), getReactions(commentId)
- Use optimistic UI — update local state immediately, sync to Supabase in background

FeedbackSidebar layout:
- Fixed right panel, scrollable comments list
- Header: project name, Live URL link (external), "Invite Reviewers" button, "AI Summary" button
- Filter tabs: All | Open | Resolved
- CommentCard list (AnimatePresence for enter/exit)

CommentCard component:
- Author name + timestamp
- Comment text
- Page URL indicator (small, gray)  
- ReactionBar: four emoji buttons (👍 ❌ ❓ 💡) with counts
- Resolve toggle button (checkmark icon)
- Resolved state: opacity-50, strikethrough on text, gray pin on viewer

Wire AppViewer and FeedbackSidebar together in ReviewSession:
- Shared comments state
- Hover on CommentCard → highlight corresponding PinMarker (use hoveredCommentId state)
- Hover on PinMarker → highlight corresponding CommentCard (scroll into view)

Create all new files as .tsx, not .jsx.
```

---

## PHASE 6 — Magic Link (Hours 14–16)
```
Read CLAUDE.md first, then do the following:

Build the magic link invite flow.

InviteButton component:
- "Invite Reviewers" button in sidebar header
- On click: constructs URL = window.location.origin + /mvp-review/join/ + projectId + / + project.invite_token
- Copies to clipboard using navigator.clipboard.writeText()
- Shows success toast: "Invite link copied to clipboard!"

MagicLinkJoin page (/mvp-review/join/:projectId/:token):
- Fetches project by projectId from Supabase
- Validates token matches project.invite_token — if not, show error state
- Shows: project name, description, "You've been invited to review [project name]"
- Single input: "Your name" 
- "Start Reviewing" button
- On submit: saves { name, projectId } to localStorage as 'reviewerSession'
- Redirects to /mvp-review/project/:projectId

In ReviewSession: check localStorage for reviewerSession. If present, use that name as author_name for comments. If not, use SOP portal user name.

Create all new files as .tsx, not .jsx.
```

---

## PHASE 7 — Emoji Reactions (Hours 16–18)
```
Read CLAUDE.md first, then do the following:

Complete the ReactionBar component and wire it fully to Supabase.

ReactionBar receives: commentId, currentUser

Behaviour:
- Four emoji buttons: 👍 ❌ ❓ 💡
- Each shows count if > 0
- Click adds your reaction — if you've already reacted with that emoji, clicking again removes it
- Optimistic UI: update count immediately in local state, then sync to Supabase
- On Supabase error: revert and show error toast

Supabase logic:
- To add: INSERT into reactions (comment_id, author_name, emoji)
- To remove: DELETE from reactions where comment_id = X and author_name = Y and emoji = Z
- Check if current user has reacted: reactions.some(r => r.author_name === currentUser && r.emoji === emoji)

Visual: 
- Reacted emoji button: amber background, amber text
- Unreacted: gray background
- Count appears as small number next to emoji
- Hover: scale 1.1 (Motion whileHover)

Create all new files as .tsx, not .jsx.
```

---

## PHASE 8 — AI Summary Mock (Hours 18–20)
```
Read CLAUDE.md first, then do the following:

Build the AI Summary feature as a polished mock.

Create src/lib/mockAISummary.js:
- Export a function: generateSummary(comments) 
- Returns a hardcoded but realistic summary object:
  {
    criticalIssues: ["Checkout button not visible on mobile viewports", "Navigation breaks when accessing /dashboard directly"],
    suggestions: ["Make the logo clickable to return home", "Add loading states to the data table", "Consider darker background for better contrast"],
    positives: ["Clean layout on the main dashboard is well received"],
    mostCommentedPage: "/checkout",
    totalComments: comments.length,
    generatedAt: new Date().toISOString()
  }
- The function should take 1500ms to "resolve" (use setTimeout wrapped in a Promise) to simulate API latency

AISummaryPanel component:
- Triggered by "AI Summary" button in sidebar
- Shows loading spinner for the 1500ms delay
- Renders summary with staggered Motion fade-in per section:
  - "Critical Issues" section fades in at 0ms delay
  - "Suggestions" section fades in at 150ms delay  
  - "Positives" section fades in at 300ms delay
  - "Stats" section fades in at 450ms delay
- Header: "AI Summary · Generated just now"
- Small disclaimer: "Powered by AI · For demo purposes"
- Each issue/suggestion as a bullet point with coloured left border (red for critical, amber for suggestions, green for positives)

This is intentionally mocked. The component is built API-ready — swapping mockAISummary.js for a real fetch() is the only change needed post-hackathon.

Create all new files as .tsx, not .jsx.
```

---

## PHASE 9 — Polish + Integration (Hours 20–23)
```
Read CLAUDE.md first, then do the following:

Final polish pass — make everything feel cohesive and demo-ready.

1. Thumbnail preview on project cards:
   - Add a screenshot-style preview using a scaled-down iframe
   - Inside ProjectCard: a div with overflow-hidden, fixed height ~120px
   - Inside: iframe with src={project.url}, transform: scale(0.25), transform-origin: top left, pointer-events: none, width: 400%, height: 400%
   - This creates a live miniature preview of the project URL

2. Pin ↔ sidebar hover linking:
   - hoveredCommentId state in ReviewSession (shared between AppViewer and FeedbackSidebar)
   - Hovering a PinMarker: sets hoveredCommentId, FeedbackSidebar scrolls that card into view
   - Hovering a CommentCard: sets hoveredCommentId, PinMarker pulses (scale animation)

3. Empty states:
   - AppViewer: "Click anywhere on the app to leave a comment" hint overlay (fades out after first comment)
   - FeedbackSidebar: "No comments yet. Click on the app to get started."

4. Page title and favicon: set document.title to project name when inside ReviewSession

5. Final animation pass:
   - Verify all Motion animations work correctly
   - Add prefers-reduced-motion check: if reduced motion, set all transition durations to 0

6. Deploy to Netlify:
   - Set environment variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
   - Test magic link flow end-to-end on the live URL
   - Test two-tab realtime demo on the live URL — this MUST work before you present

Create all new files as .tsx, not .jsx.
```

---

## STRETCH — Freehand Annotations (If time remains)
```
Read CLAUDE.md first, then do the following:

Build the AnnotationCanvas component as an optional draw layer on AppViewer.

AnnotationCanvas:
- SVG element absolutely positioned over the iframe, same dimensions, pointer-events: none by default
- When draw mode is active: pointer-events: all
- Track mousedown, mousemove, mouseup to build SVG path d string
- On mousedown: start new path at (x%, y%)
- On mousemove: append L commands to path
- On mouseup: finalise path, save to Supabase as annotation_data on a new comment with empty text

Toolbar:
- Small floating toolbar above the viewer: Comment mode | Draw mode | Navigate mode
- Comment mode (default): overlay captures clicks for pins
- Draw mode: annotation canvas active, overlay disabled
- Navigate mode: iframe fully interactive (pointer-events: all on iframe, overlay hidden)

Colours for draw: red (#EF4444), yellow (#F59E0B), blue (#3B82F6)
Stroke width: 3px, opacity: 0.8, linecap: round, linejoin: round

Create all new files as .tsx, not .jsx.
```
