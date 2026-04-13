# OrbitfyVIEW Design System

> Extracted from the live OrbitfyVIEW codebase (Vite 6 + React 18 + Tailwind CSS 3).
> Every value below is sourced from actual source files — nothing is invented.

---

## How to use this design system

1. **Attach as Cursor context.** Add the entire `/design` folder to your Cursor workspace rules or reference it with `@design/` when prompting. The AI will use these files as ground truth for all styling decisions.

2. **Start with this file** (`design.md`) when building a new page. It covers color, typography, spacing, layout, borders, and iconography — everything you need for structural decisions.

3. **Reference `tokens.json`** in new projects. Import it into Tailwind config extensions, CSS custom properties, or any token pipeline. It is the single source of truth for raw values.

4. **Use `components.md`** when assembling UI. It documents every component pattern, its variants, sizes, states, and code examples.

5. **Use `motion.md`** for any interactive state, transition, or animation. It lists every easing curve, duration, and transition rule extracted from the codebase.

6. **Use `dataviz.md`** for charts, graphs, and data displays. It documents chart types, color assignment, axis rules, tooltip styling, and empty states.

**Reading order:** `design.md` → `tokens.json` → `components.md` → `motion.md` → `dataviz.md`

---

## 1. Color System

### Brand / Accent Palette

OrbitfyVIEW uses **Tailwind's default Slate** for neutrals and **Amber** as the primary brand accent. No custom color scales are defined in `tailwind.config.js` — all colors come from Tailwind defaults or inline hex values.

| Role | Token | Hex | Usage |
|------|-------|-----|-------|
| Brand accent | `amber-400` | `#fbbf24` | Primary CTAs, active nav, pagination active, toggle on-state, chart bar fill |
| Brand accent hover | `amber-500` | `#f59e0b` | Hover state for primary buttons and active nav items |
| Brand accent light | `amber-100` | `#fef3c7` | Active tab background, step number badges, badge default variant |
| Brand accent subtle | `amber-50` | `#fffbeb` | Warning callout background, selected card highlight, active workflow step |
| Brand warm | `amber-300` | `#fcd34d` | Hover border on cards |
| Brand deep | `amber-700` | — | Link text in docs PDF fallback |
| Workflow accent | — | `#FDB022` | Workflow timeline dot, active step glow, icon container borders |
| CTA orange | — | `#f97316` | Tasking CTA buttons, dashboard accent dots |

### Neutral Palette (Slate)

| Role | Token | Hex | Context |
|------|-------|-----|---------|
| Page background | `slate-100` | `#f1f5f9` | Main content area (`AppLayout`) |
| Page background (alt) | — | `#f5f5f7` | Body background (`index.css`) |
| Surface / Card | `white` / `bg-white` | `#ffffff` | Cards, sidebar, header, panels, tooltips, dropdowns |
| Surface muted | `slate-50` | `#f8fafc` | Input backgrounds, code blocks, empty states, icon containers |
| Dark surface | `slate-950` | `#020617` | Auth right panel, body text color |
| Dark surface secondary | — | `#0f172a` | Auth page gradient start, dashboard module CSS background |
| Dark surface tertiary | — | `#1e293b` | Auth page gradient end |
| Elevated overlay | `black/50` | — | Modal backdrop |
| Elevated overlay dark | `black/60` | — | Insights modal backdrops |

### Text Colors

| Role | Token | Hex | Context |
|------|-------|-----|---------|
| Primary text | `slate-900` | `#0f172a` | Headings, card titles, button text on amber, strong text |
| Secondary text | `slate-800` | `#1e293b` | H3 headings, warning callout text, inline code |
| Body text | `slate-700` | `#334155` | Paragraph body, tooltip text, dropdown items, input text |
| Body text light | `slate-600` | `#475569` | Description text, nav items, accordion body, step descriptions |
| Muted text | `slate-500` | `#64748b` | Captions, subtitles, placeholder-like labels, timestamps |
| Placeholder text | `slate-400` | `#94a3b8` | Input placeholders, disabled icons, "thinking" text, attach label |
| Disabled text | `slate-400` | `#94a3b8` | Disabled tab text, disabled button opacity overlay |
| Inverse text (dark bg) | `white` | `#ffffff` | Text on dark backgrounds (auth pages, active amber buttons) |
| Inverse muted (dark bg) | `slate-300` | `#cbd5e1` | Subtitle on dark auth panels |
| Inverse secondary (dark bg) | — | `#94a3b8` | Auth subtitle, user info text on dark dashboard |
| Inverse placeholder (dark bg) | — | `#64748b` | Input placeholder on dark auth forms |

### Semantic Colors

| Role | Light bg | Light text | Dark bg text | Context |
|------|----------|------------|--------------|---------|
| Success | `emerald-100` / `emerald-50/80` | `emerald-800` | `#86efac` | Approved/completed status pills, success messages, Tip callout |
| Error | `red-100` / `red-200` | `red-800` | `#fca5a5` | Rejected/failed status pills, error messages, error callout |
| Warning | `amber-50` / `amber-100` | `slate-800` / `slate-700` | — | Warning callout, alert banner |
| Info | `sky-50/90` | `slate-700` | — | Info callout |
| Info (status) | `blue-100` | `blue-800` | — | Under review status pill |
| Link / Action | `blue-700` | — | `#3b82f6` | Doc links, auth form submit button, focus ring on auth inputs |

### Border Colors

| Role | Token | Hex | Context |
|------|-------|-----|---------|
| Default border | `slate-200` | `#e2e8f0` | Cards, inputs, table headers, dividers, sidebar borders |
| Subtle border | `slate-100` | `#f1f5f9` | Table cell bottom borders, inner section dividers |
| Hover border | `slate-300` | `#cbd5e1` | Input focus secondary, button hover borders |
| Focus border | `amber-400` | `#fbbf24` | Active pagination, selected checkbox, focus rings |
| Focus border (auth) | — | `#3b82f6` | Auth input focus border |
| Error border | `red-200` | — | Error callout border |
| Success border | `emerald-200` | — | Tip callout border, success message border |
| Warning border | `amber-200` | — | Warning/alert callout borders |
| Info border | `sky-200` | — | Info callout border |
| Dark surface border | `white/0.08` | — | Auth card border, dark dashboard header border |
| Dark surface border hover | `white/0.12` | — | Auth input border |
| Dark surface border hover2 | `white/0.2` | — | Dashboard sign out button border |

### Google Brand Colors (OAuth buttons only)

| Color | Hex |
|-------|-----|
| Google Blue | `#4285F4` |
| Google Green | `#34A853` |
| Google Yellow | `#FBBC05` |
| Google Red | `#EA4335` |

### Dark Mode

**Dark mode is NOT implemented** as a toggle or system preference. The codebase has no `dark:` Tailwind variants, no `data-theme` attributes, and no `prefers-color-scheme` media queries.

However, two contexts use dark backgrounds by design:

1. **Auth pages** (`AuthPages.module.css`): Full-screen dark gradient (`#0f172a` → `#1e293b`) with glass-morphism cards (`rgba(255,255,255,0.03)` background, `rgba(255,255,255,0.08)` borders).

2. **Legacy dashboard module** (`DashboardPage.module.css`): Dark slate background (`#0f172a`), light text (`#f8fafc`), muted labels (`#94a3b8`).

The main application shell is entirely **light mode**: white sidebars, `slate-100` content background, `slate-900` text.

**Recommendation:** If dark mode is needed in the future, implement it as a CSS class strategy (`class="dark"` on `<html>`) with Tailwind's `darkMode: 'class'` config. Map every color pair listed above to its dark equivalent.

---

## 2. Typography

### Font Family

| Role | Stack | Source |
|------|-------|--------|
| Primary (all text) | `Inter`, `system-ui`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif` | Google Fonts import in `index.html`, Tailwind `fontFamily.sans` |
| Monospace (code) | System default (`font-mono` Tailwind utility) | Used in inline `<code>` elements |

**Loaded weights:** 400 (Regular), 500 (Medium), 600 (SemiBold), 700 (Bold) via `family=Inter:wght@400;500;600;700&display=swap`.

No secondary heading font or display font is used — Inter handles everything.

### Type Scale

| Level | Tailwind Class | Size | Usage |
|-------|---------------|------|-------|
| Display | `text-3xl` | 1.875rem / 30px | Auth branding title (responsive, `sm:text-3xl`) |
| H1 | `text-xl` | 1.25rem / 20px | Page titles, auth form headings, MDX h1 |
| H1 (auth CSS) | — | 1.75rem / 28px | Auth card heading (`AuthPages.module.css`) |
| H2 | `text-base` | 1rem / 16px | MDX h2, section headings, modal titles |
| H3 | `text-sm` | 0.875rem / 14px | Card titles, MDX h3, sidebar section labels |
| H4 (dashboard header) | — | 1.25rem / 20px | Dashboard header h1 (`DashboardPage.module.css`) |
| Body large | `text-lg` | 1.125rem / 18px | Feature section titles, task detail headings |
| Body | `text-sm` | 0.875rem / 14px | Default body text, nav labels, form labels, paragraph text |
| Body small | `text-xs` | 0.75rem / 12px | Most UI text: pills, badges, captions, table cells, button labels, input text |
| Caption | `text-[11px]` | 11px | Tooltip text, chart tooltip, small labels, video error hints |
| Micro | `text-[10px]` | 10px | Chart axis ticks, very small labels, map pin captions |
| Nano | `text-[0.625rem]` | 10px | Compact timeline titles (horizontal variant) |
| Code inline | `text-[0.8125rem]` | 13px | Inline code blocks in MDX |
| Code block | `text-xs` | 12px | Pre/code blocks in docs |

### Font Weights

| Weight | Tailwind | Numeric | Usage |
|--------|----------|---------|-------|
| Extra Light | `font-extralight` | 200 | Decorative large numbers (tasking form) |
| Light | `font-light` | 300 | Large metric values, decorative text |
| Regular | `font-normal` | 400 | Body text, auth branding subtitle |
| Medium | `font-medium` | 500 | Links, buttons, nav labels, form labels, search results |
| SemiBold | `font-semibold` | 600 | Headings (h1–h3), card titles, section headers, logo text, bold inline |
| Bold | `font-bold` | 700 | Auth logo text, active workflow step title, docs tracking labels |

### Line Height

| Token | Tailwind | Value | Context |
|-------|----------|-------|---------|
| None | `leading-none` | 1 | Large metric numbers (tight stacking) |
| Snug | `leading-snug` | 1.375 | Tooltip content, timeline titles, compact descriptions |
| Relaxed | `leading-relaxed` | 1.625 | Body paragraphs in docs/MDX, callout text, accordion content, step descriptions |
| Default | (Tailwind default) | ~1.5 | Most inline text where no explicit leading is set |

### Letter Spacing

| Token | Tailwind | Value | Context |
|-------|----------|-------|---------|
| Tight | `tracking-tight` | -0.025em | Logo text ("OrbitfyVIEW"), auth branding, compact timeline titles |
| Normal | (default) | 0 | All standard text |
| Wide | `tracking-wide` | 0.025em | Uppercase badge labels, section labels, chart section headers |
| Custom wide | `tracking-[0.14em]` | 0.14em | Docs category labels |
| Custom wider | `tracking-[0.16em]` | 0.16em | Dashboard section header labels |

### Responsive Typography

| Breakpoint | Change |
|------------|--------|
| `sm:` (640px) | Auth branding: `text-xl` → `sm:text-3xl`; body subtitle: `text-sm` → `sm:text-base` |

No other responsive font-size changes are used. The portal is primarily a desktop application.

---

## 3. Spacing System

The project uses **Tailwind's default spacing scale** (1 unit = 4px / 0.25rem). No custom spacing tokens are defined.

### Spacing Scale (used values extracted from codebase)

| Token | Value | Tailwind | Common Usage |
|-------|-------|----------|-------------|
| 0 | 0px | `p-0`, `m-0`, `gap-0` | Reset padding/margin |
| 0.5 | 2px | `py-0.5`, `gap-0.5`, `mt-0.5` | Badge vertical padding, icon gap, micro offset |
| 1 | 4px | `p-1`, `gap-1`, `mt-1`, `mb-1`, `space-y-1` | Icon button padding, tight gaps |
| 1.5 | 6px | `px-1.5`, `py-1.5`, `gap-1.5`, `space-y-1.5` | Tab button padding, icon+text gap |
| 2 | 8px | `p-2`, `px-2`, `py-2`, `gap-2`, `mt-2`, `mb-2`, `space-y-2` | Inner padding, form gaps, table cell padding |
| 2.5 | 10px | `px-2.5`, `py-2.5`, `gap-2.5` | Pill horizontal padding, accordion button padding |
| 3 | 12px | `p-3`, `px-3`, `py-3`, `gap-3`, `mb-3`, `space-y-3` | Card inner padding, nav gaps, chat message spacing |
| 3.5 | 14px | `px-3.5` | Workflow card padding (responsive) |
| 4 | 16px | `p-4`, `px-4`, `py-4`, `gap-4`, `mt-4`, `mb-4`, `space-y-4` | Standard card padding, header horizontal padding, grid gaps |
| 5 | 20px | `p-5`, `px-5`, `py-5`, `gap-5`, `mt-5`, `mb-5` | Modal content padding, list padding |
| 6 | 24px | `p-6`, `px-6`, `py-6`, `mt-6`, `mb-6`, `my-6` | Section padding, figure margins, horizontal rule margin |
| 8 | 32px | `p-8`, `py-8`, `mt-8`, `mb-8` | Page-level padding, auth form wrapper, section spacing |
| 10 | 40px | `py-10` | Auth right panel bottom padding (responsive) |
| 11 | 44px | `pl-11` | Timeline card offset (left padding for marker) |
| 12 | 48px | `pb-12` | Auth layout bottom padding |

### Common Padding Patterns

| Component Type | Padding |
|----------------|---------|
| Card | `p-3` (12px) or `p-4` (16px) |
| Modal header/footer | `px-5 py-4` (20px / 16px) |
| Modal body | `p-5` (20px) |
| Table cell | `px-3 py-2` (12px / 8px) |
| Button (small) | `px-2.5 py-1.5` (10px / 6px) |
| Button (medium) | `px-3 py-2` (12px / 8px) |
| Tab button | `px-3 py-1.5` (12px / 6px) |
| Input | `px-3 py-2` (12px / 8px) |
| Pill/Badge | `px-2.5 py-0.5` (10px / 2px) |
| Callout/Alert | `px-3 py-2` (12px / 8px) |
| Header bar | `px-4` (16px) |
| Page section | `p-6` (24px) or `p-8` (32px) |
| Sidebar | `py-4` (16px), `px-2` when expanded |

### Gap Values

| Gap | Context |
|-----|---------|
| `gap-0` | Split pane layouts |
| `gap-0.5` | Map zoom button stack |
| `gap-1` | Pagination buttons, tab bar, icon+text tight |
| `gap-1.5` | Icon + label (small) |
| `gap-2` | Form fields, dropdown items, button groups, icon+text medium |
| `gap-3` | Nav items, header sections, card grids, icon+label in sidebar, Orbi identity |
| `gap-4` | Grid layouts, step lists |
| `gap-5` | Data display grids (insights) |

---

## 4. Layout & Grid

### App Shell Grid

The main application layout (`AppLayout.jsx`) uses CSS Grid:

```
grid-template-rows: 64px 1fr
grid-template-columns: 64px [200px|64px] 1fr [340px]
```

| Region | Width | Notes |
|--------|-------|-------|
| Header | full width | `64px` tall, spans all columns |
| Global menu (rail) | `64px` | Fixed icon rail, left-most column |
| Primary sidebar (expanded) | `200px` | Nav labels visible, collapsible |
| Primary sidebar (collapsed) | `64px` | Icon-only nav |
| Main content | `1fr` | Fills remaining space, `overflow-hidden` |
| Orbi panel (when open) | `340px` | Right-side AI chat panel, conditionally rendered |

### Content Widths

| Context | Width | Tailwind |
|---------|-------|----------|
| Auth form | `400px` max | `max-w-sm` (384px inner), CSS `max-width: 400px` on card |
| Auth left panel | `48%` of viewport | `sm:w-[48%]` |
| Search dropdown | `max-w-xl` (576px) | Header search bar |
| Docs content | `max-w-none` | Full available width in content column |
| Docs sidebar | `260px` | `lg:grid-cols-[260px,minmax(0,1fr)]` |
| Workflow timeline (vertical) | `max-w-2xl` (672px) | Centered with `mx-auto` |
| Workflow timeline (horizontal) | `max-w-5xl` (1024px) | Centered with `mx-auto` |
| Video/figure | `max-w-2xl` (672px) or `max-w-4xl` (896px) | Content images/PDFs |
| Detail side panel | `340px` – `360px` | `w-[340px]`, `w-[360px]` on detail panels |
| Map popup | `260px` | `min-width: 260px; max-width: 260px` |
| Dropdown menu | `min-w-[240px]` | Orbi chat history dropdown |

### Responsive Breakpoints

Tailwind defaults (no custom breakpoints defined):

| Token | Width | Usage |
|-------|-------|-------|
| `sm` | `640px` | Auth layout split, responsive text sizes, timeline layout, sign-out button visibility |
| `md` | `768px` | Grid column changes (2-col forms), modal grid |
| `lg` | `1024px` | Docs sidebar layout, 4/5-col form grids |
| `xl` | `1280px` | Not commonly used |
| `2xl` | `1536px` | Not used |

The portal is **desktop-first**. Most responsive utilities address tablet breakdowns (`sm:`, `md:`). Mobile is minimally supported.

### Common Layout Patterns

1. **Sidebar + Content** — The primary pattern. Global rail + primary nav + scrollable content area.
2. **Content + Detail Panel** — Map or list on left, detail/insights panel on right (`w-[340px]`).
3. **Full-width map** — Map fills entire content area with overlay controls.
4. **Centered narrow** — Auth pages use centered card (`max-w-sm`) on dark background.
5. **Two-column split** — Auth layout: 48% form + 52% branding image.
6. **Docs: sidebar + article** — `260px` sidebar + fluid content.

---

## 5. Border & Shape

### Border Radius Scale

| Label | Tailwind | Value | Context |
|-------|----------|-------|---------|
| None | `rounded-none` | 0px | Rarely used |
| Small | `rounded-sm` | 2px | Rare |
| Default | `rounded` | 4px | Pagination buttons, nav tooltip, code inline |
| Medium | `rounded-md` | 6px | Badges, modal action buttons, error/message alerts (CSS `6px`) |
| Large | `rounded-lg` | 8px | Inputs, buttons, search bar, accordions, code blocks, tooltip, dropdown menus, auth inputs (CSS `8px`) |
| XL | `rounded-xl` | 12px | Cards, modals, nav items, timeline containers, map popups, auth card (CSS `12px`), video players |
| Full / Pill | `rounded-full` | 9999px | Status pills, priority pills, avatar circles, send button, close button, spinner, map pin dot |

### Border Width

| Width | Tailwind | Context |
|-------|----------|---------|
| 1px | `border` | Default — cards, inputs, table cells, dividers, sidebar edges |
| 2px | `border-2` / `border-l-2` / `border-b-2` | Blockquote accent, active tab indicator, spinner border |

### Box Shadow Scale

| Label | Value | Context |
|-------|-------|---------|
| Small | `shadow-sm` | Cards, active nav items, image borders, sign-out button |
| Default | `shadow` | Not commonly used |
| Large | `shadow-lg` | Nav tooltip (dark bg) |
| XL | `shadow-xl` | Search dropdown, Orbi dropdown, modal panels, map popup |
| 2XL | `shadow-2xl` | Insights modal panels (portal) |
| Custom tooltip | `0 2px 8px rgba(0,0,0,0.1)` | HoverTooltip component |
| Custom popup | `0 25px 50px -12px rgba(0,0,0,0.25)` | Leaflet task-info-popup |
| Custom focus (auth) | `0 0 0 3px rgba(59,130,246,0.2)` | Auth input focus ring |
| Custom focus (map pin) | `0 0 0 3px rgba(239,68,68,0.5)` | Map pin dot glow |
| Custom inset | `inset 0 0 0 1px rgba(245,158,11,0.12)` | Docs sidebar active highlight |
| Custom glow | `0 0 0 1px rgba(253,176,34,0.2)` | Workflow active step ring |

### Focus / Outline Styles

| Pattern | Context |
|---------|---------|
| `focus:outline-none` | Inputs and buttons globally — removes default outline |
| `focus:ring-1 ring-amber-400` | Tasking inputs, dashboard inputs |
| `focus:ring-2 ring-amber-400/25` | Docs search input |
| `focus:ring-2 ring-slate-300` | Insights inputs |
| `focus-visible:ring-2 ring-amber-400 ring-offset-2` | Image lightbox links |
| CSS `outline: none` + `box-shadow` | Auth inputs use shadow-based focus ring |

---

## 6. Dark Mode

**Implementation:** Not implemented as a toggleable feature.

Two isolated sections use dark backgrounds by design — they are not "dark mode" but rather dark-themed fixed layouts:

### Auth Pages (Dark Glass-morphism)

| Layer | Background | Border |
|-------|------------|--------|
| Page | `linear-gradient(135deg, #0f172a, #1e293b)` | — |
| Card | `rgba(255,255,255,0.03)` | `rgba(255,255,255,0.08)` |
| Input | `rgba(15,23,42,0.5)` | `rgba(255,255,255,0.12)` |
| Footer divider | — | `rgba(255,255,255,0.08)` |

Text on dark: `#f8fafc` (headings), `#94a3b8` (subtitle/muted), `#cbd5e1` (labels), `#64748b` (placeholder).

### Legacy Dashboard Module

| Layer | Background |
|-------|------------|
| Page | `#0f172a` |
| Text | `#f8fafc` |
| Muted text | `#94a3b8` |
| Button border | `rgba(255,255,255,0.2)` |
| Button hover bg | `rgba(255,255,255,0.05)` |

### Recommendation

To add proper dark mode:

1. Set `darkMode: 'class'` in `tailwind.config.js`
2. Define background layering: page `slate-950` → surface `slate-900` → card `slate-800` → elevated `slate-700`
3. Invert text: primary `slate-50`, body `slate-300`, muted `slate-500`
4. Border: `slate-700` default, `slate-600` hover
5. Preserve amber accent — it works on both light and dark backgrounds

---

## 7. Iconography

### Icon Library

**lucide-react** (`^0.575.0`) — the only icon library used. No Heroicons, React Icons, Phosphor, or custom SVG icon sprites.

Additionally:
- Inline SVG for Google "G" logo on OAuth buttons (custom, 4 paths with Google brand colors).
- PNG images used as use-case icons in tasking forms (`<img className="h-5 w-5 object-contain">`).

### Icon Sizes

| Label | Tailwind | Pixels | Context |
|-------|----------|--------|---------|
| XS | `h-3 w-3` | 12px | Checkbox checkmark |
| Small | `h-3.5 w-3.5` | 14px | Inline icons (dropdown items, copy button, attach, sign-out, chevrons in compact UI) |
| Default | `h-4 w-4` | 16px | Most icons: nav items, search, header toggles, input icons, close buttons, accordion chevron |
| Medium | `h-5 w-5` | 20px | Orbi identity icon, use-case images, checkbox containers |
| Large | `h-7 w-7` | 28px | Panel close buttons, map control buttons |
| XL | `h-8 w-8` | 32px | Header toggle buttons (Orbi/Bell), spinner loading |
| 2XL | `h-10 w-10` | 40px | Nav icon containers (collapsed sidebar), Orbi avatar, send button |
| Display | `h-16 w-16` | 64px | Decorative (large check icons in empty states) |

### Stroke Width

| Value | Context |
|-------|---------|
| `1.75` | Default for most UI icons (nav, header, inputs, tooltips) |
| `2` | Workflow timeline step icons, accordion chevron |
| `2.5` | Not commonly used (rare emphasis) |

Rationale: `1.75` gives a slightly lighter, more refined look than the Lucide default of `2`. The timeline uses `2` for visual weight at the icon container's scale.

### Icon Color Rules

| Rule | Example |
|------|---------|
| Icons inherit parent text color by default | Nav icons use `text-slate-400` from parent, become `text-slate-900` when active |
| Muted state: `text-slate-400` or `text-slate-500` | Default inactive icons, placeholder icons |
| Active/Interactive: `text-slate-600` or `text-slate-700` | Icons in body text, clickable icon buttons |
| On accent: `text-slate-900` | Icons on `bg-amber-400` (active nav, active toggle) |
| On white: `text-slate-500` | Default icon buttons on white surfaces |
| Semantic: matches semantic color | Red icons for error, emerald for success, etc. |

### Icon + Text Gap

| Gap | Context |
|-----|---------|
| `gap-1` | Tight pairing: pagination buttons, attach label |
| `gap-1.5` | Small icon + label: dropdown chevron + text |
| `gap-2` | Standard pairing: search icon + input, dropdown items, button icon + label |
| `gap-3` | Sidebar nav items (expanded), Orbi identity block |

### Icon-Only Button Guidelines

- Always include `aria-label` and `title` attributes for accessibility
- Use `inline-flex items-center justify-center` for centering
- Size the container: `h-7 w-7` (small), `h-8 w-8` (medium), `h-10 w-10` (large)
- Apply `rounded-lg` (square-ish) or `rounded-full` (circle) depending on context
- Include `border border-slate-200` for visual boundary
- Add `hover:bg-slate-50` for hover state

---

## 8. Do's and Don'ts

### Color

- **DO** use `amber-400` for primary CTAs and active states — it is the brand signature.
- **DO** use `slate-*` neutrals for all structural UI (backgrounds, borders, text).
- **DON'T** mix amber with blue for CTA buttons — amber is for primary actions, blue is reserved for links and auth form submissions.
- **DON'T** use raw hex colors when a Tailwind token exists — prefer `text-slate-700` over `color: #334155`.
- **DON'T** use `red-500` for non-error UI — red is exclusively semantic (error, destructive, map pin).

### Typography

- **DO** keep body text at `text-sm` (14px) — the portal is information-dense and needs compact text.
- **DO** use `text-xs` (12px) for secondary information, table cells, and controls.
- **DON'T** use font sizes larger than `text-xl` in the application shell — large display text is only for auth branding.
- **DON'T** mix weight styles arbitrarily — headings are `font-semibold`, body is `font-normal` or `font-medium`.
- **DON'T** use `font-extralight` or `font-light` for readable body text — reserve for decorative metrics.

### Spacing

- **DO** use `p-3` or `p-4` for card inner padding consistently.
- **DO** use `gap-2` or `gap-3` for standard flex layouts.
- **DON'T** use pixel values in inline styles when a Tailwind utility exists.
- **DON'T** mix `margin` and `gap` on the same container — prefer `gap` for flex/grid children.

### Icons

- **DO** set `strokeWidth={1.75}` on all Lucide icons for visual consistency.
- **DO** pair icons with `aria-label` on icon-only buttons.
- **DON'T** use icons larger than `h-5 w-5` (20px) inline with body text.
- **DON'T** use colored icons in neutral UI — icons should be `text-slate-400` to `text-slate-600` unless semantic.

### Components

- **DO** use `rounded-xl` for card containers and `rounded-lg` for interactive elements (buttons, inputs).
- **DO** use `border border-slate-200` as the default card/container border.
- **DON'T** use `shadow-md` or heavier shadows on cards — prefer `shadow-sm` or no shadow.
- **DON'T** nest modals — the codebase uses single-level overlays only.

### Accessibility

- **DO** include `aria-label` on every icon-only button.
- **DO** use `role="listbox"` and `role="option"` on custom dropdown menus.
- **DON'T** rely on color alone for status — always pair with text labels (pills include text).
- **DON'T** remove focus indicators without providing an alternative — use `focus:ring-*` or `focus-visible:ring-*`.
- **Recommendation:** Add `prefers-reduced-motion` support (not yet implemented).

---

## File Links Index

| File | Purpose |
|------|---------|
| [`tokens.json`](./tokens.json) | Raw design token values (JSON) |
| [`components.md`](./components.md) | Component patterns, variants, code examples |
| [`motion.md`](./motion.md) | Transitions, animations, interaction timing |
| [`dataviz.md`](./dataviz.md) | Chart types, data colors, axis/tooltip/legend rules |
