# MVP Live Review Tool — Project Context

> Read this file at the start of every session. This is the source of truth.

## What we're building

An internal feedback and annotation tool for the Solidify Operations Portal (SOP). Team members can share live deployed URLs as reviewable projects. Reviewers interact with the running app inside an iframe viewer and leave contextual comments, annotations, and emoji reactions pinned to exact screen coordinates — in real time.

This lives as a new tab experience launched from the SOP portal's "MVP Live Review Tool" card.

## Stack
- **Frontend:** React + Tailwind CSS
- **Database:** Supabase (Realtime enabled on comments + reactions tables)
- **Hosting:** Netlify
- **Animations:** Motion (framer-motion)
- **Icons:** Lucide React
- **Toasts:** React Hot Toast
- **State:** React useState/useContext (no Redux — keep it simple)

## Folder structure
```
src/
  pages/
    MVPReviewHome.jsx        # Project dashboard
    ReviewSession.jsx        # Core review screen
    MagicLinkJoin.jsx        # Guest reviewer join page
  components/
    mvp-review/
      ProjectCard.jsx
      CreateProjectModal.jsx
      AppViewer.jsx          # iframe + overlay + pin layer — most complex
      PinMarker.jsx
      CommentPopover.jsx
      FeedbackSidebar.jsx
      CommentCard.jsx
      ReactionBar.jsx
      AISummaryPanel.jsx
      InviteButton.jsx
      AnnotationCanvas.jsx   # SVG freehand draw layer (stretch goal)
  lib/
    supabase.js
    mockAISummary.js
  hooks/
    useComments.js
    useReactions.js
    useProject.js
```

## Database schema (Supabase)

### projects
- id: uuid PK
- name: text (required)
- url: text (the live URL to review)
- description: text (optional)
- created_by: text
- status: text — 'active' | 'archived' (default: 'active')
- invite_token: text (unique, for magic links)
- created_at: timestamp

### comments
- id: uuid PK
- project_id: uuid FK → projects.id
- author_name: text
- text: text
- x_percent: float (pin X as % of iframe width)
- y_percent: float (pin Y as % of iframe height)
- page_url: text (URL inside iframe)
- status: text — 'open' | 'resolved' (default: 'open')
- annotation_data: jsonb (SVG path data, nullable)
- created_at: timestamp

### reactions
- id: uuid PK
- comment_id: uuid FK → comments.id
- author_name: text
- emoji: text — one of: 👍 ❌ ❓ 💡
- created_at: timestamp

## Key behaviours

### AppViewer (most important component)
- Renders project URL in an `<iframe>`
- Transparent `<div>` overlay sits on top to capture clicks
- On click: drop a numbered pin at (x%, y%) coordinates + open CommentPopover
- Pin coordinates stored as percentages (not px) for responsiveness
- SVG `<canvas>` layer on top for freehand annotations (draw mode)
- Pins link bidirectionally with sidebar: hover pin → highlight comment, hover comment → highlight pin

### Realtime
- Subscribe to Supabase Realtime on `comments` and `reactions` for the current project_id
- New comments slide in from right in sidebar (Motion animation)
- Reactions update count immediately (optimistic UI — don't wait for Supabase)

### Magic link flow
- Creator clicks "Invite Reviewers" → generates /mvp-review/join/{projectId}/{token}
- Reviewer opens link → enters name → stored in localStorage → redirected to ReviewSession
- No account needed for guest reviewers

### AI Summary (MOCKED — not a live API call)
- Button triggers 1.5s loading spinner
- Returns hardcoded but realistic formatted summary
- Staggered fade-in per section (Critical Issues → Suggestions → Positives)
- Architecture is API-ready: the mock lives in lib/mockAISummary.js and can be swapped for a real fetch() in one line

## Design principles
- Match SOP portal aesthetic: clean white, minimal borders, card-based
- Amber/orange accent colour for pins and active states (matches SOP brand)
- Tool-like feel, not marketing-site feel — think Linear, Figma, Raycast
- Micro-animations on: pin drop (spring scale), comment arrival (slide from right), resolve (fade + strikethrough), AI summary sections (staggered fade)
- All animations wrap in `prefers-reduced-motion` media query

## What's NOT in scope (do not build)
- Session replay
- Browser extension
- Real AI API integration
- Email notifications
- Mobile responsiveness
- User authentication (use SOP portal session — don't rebuild auth)

## Build order
1. Supabase tables + Realtime setup
2. Project scaffold + routing
3. Project dashboard + Create modal
4. AppViewer: iframe + overlay + click-to-pin + CommentPopover
5. FeedbackSidebar: comment list + Realtime sync + resolve toggle
6. Magic link: invite generation + guest join flow
7. Emoji reactions
8. AI Summary mock
9. Pin ↔ sidebar hover linking + visual polish
10. Freehand annotations (if time permits)

## Hackathon scoring weights
- Innovation & Creativity: 25%
- Technical Implementation: 20%
- Business Impact: 20%
- Use of AI Tools: 20%
- Presentation & Demo: 15%

## Demo showstopper moment
Open two browser tabs — one as creator, one as guest via magic link. Drop a comment in one tab. Watch it appear instantly in the other. This is the moment that wins the room.
