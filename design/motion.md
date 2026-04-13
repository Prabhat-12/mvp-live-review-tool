# OrbitfyVIEW — Motion & Animation

> Extracted from all CSS transitions, animations, keyframes, and JS-driven motion
> in the OrbitfyVIEW codebase. No framer-motion is used — all animation is via
> Tailwind utilities, CSS properties, and one `requestAnimationFrame` loop.

---

## Easing Curves

The codebase uses **Tailwind's default `transition` easing**, which maps to CSS `ease` (`cubic-bezier(0.25, 0.1, 0.25, 1.0)`). No custom `cubic-bezier` values are defined anywhere in the project.

| Label | Value | Source |
|-------|-------|--------|
| Ease (default) | `cubic-bezier(0.25, 0.1, 0.25, 1.0)` | Tailwind `transition` class default |
| Linear | `linear` | `animate-spin` (Tailwind built-in) |

**Not defined (recommendations for future use):**

| Label | Recommended Value | When to Use |
|-------|-------------------|-------------|
| Ease-out | `cubic-bezier(0, 0, 0.2, 1)` | Elements entering the viewport |
| Ease-in | `cubic-bezier(0.4, 0, 1, 1)` | Elements exiting the viewport |
| Spring | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful interactive feedback |

---

## Duration Scale

All durations extracted from explicit Tailwind `duration-*` classes in the codebase:

| Label | Duration | Tailwind | Files / Context |
|-------|----------|----------|-----------------|
| Fast | 150ms | `duration-150` | Docs sidebar panel collapse/expand (`TaskingDocsMain.jsx`) |
| Base | 200ms | `duration-200` | App layout grid column resize (`AppLayout.jsx`) |
| Slow | 500ms | `duration-500` | Workflow timeline active step transitions — border color, background, text color (`OrbitfyWorkflowTimeline.jsx`) |

### Implicit Durations

Tailwind's bare `transition` class (without a `duration-*` companion) defaults to **150ms**. This is used across many components:

| Component | What transitions | Implicit duration |
|-----------|-----------------|-------------------|
| Cards | Border color + shadow on hover | 150ms |
| Buttons | Background color on hover | 150ms |
| Nav items | Background + text color on hover | 150ms |
| Accordion chevron | Rotation (rotate-180) | 150ms |
| Tab buttons | Background color on selection | 150ms |
| Dropdown items | Background color on hover | 150ms |

### Duration Not Defined (recommendations)

| Label | Recommended | When to Use |
|-------|-------------|-------------|
| Instant | 0ms | Disabled transitions under reduced motion |
| Micro | 100ms | Tooltip fade, focus ring appearance |
| Modal enter | 200ms | Modal scale-up and fade-in |
| Modal exit | 150ms | Modal scale-down and fade-out |
| Page transition | 300ms | Full page crossfade if implemented |

---

## Transition Rules by Context

### Layout Transitions

| Element | Property | Duration | Easing | Tailwind Classes |
|---------|----------|----------|--------|-----------------|
| App layout grid | `grid-template-columns` | 200ms | ease | `transition-[grid-template-columns] duration-200` |
| Docs sidebar | Panel width/visibility | 150ms | ease | `transition-[...] duration-150` |

Rationale: Grid column transitions provide smooth sidebar collapse/expand without layout jumps. 200ms is perceptible but not sluggish.

### Button Interactions

| Element | What Changes | Duration | Tailwind |
|---------|-------------|----------|----------|
| Primary button | Background color (amber-400 → amber-500) | 150ms (implicit) | `transition` |
| Icon toggle | Background + border + text color | 150ms (implicit) | `transition` |
| Ghost button | Background (transparent → slate-100) | 150ms (implicit) | `transition` |
| Header toggle | Opacity | 150ms (implicit) | `transition hover:opacity-90` |

### Card Interactions

| Element | What Changes | Duration | Tailwind |
|---------|-------------|----------|----------|
| Card hover | Border color (slate-200 → amber-300) + shadow appearance | 150ms (implicit) | `transition hover:border-amber-300 hover:shadow-sm` |
| Suggested question | Background (slate-50 → slate-100) | 150ms (implicit) | `transition hover:bg-slate-100` |
| Dropdown item | Background (white → slate-50) | 150ms (implicit) | `hover:bg-slate-50` (no explicit transition class on some) |

### Modal / Drawer

| Behavior | Implementation |
|----------|----------------|
| Enter | **Instant mount** — no transition, no animation |
| Exit | **Instant unmount** — no transition |
| Backdrop | Static `bg-black/50` — no fade |

**Not defined — recommend adding:**

```jsx
// Enter: scale-95 opacity-0 → scale-100 opacity-100 (200ms ease-out)
// Exit:  scale-100 opacity-100 → scale-95 opacity-0  (150ms ease-in)
```

### Dropdown / Tooltip

| Element | Behavior | Timing |
|---------|----------|--------|
| HoverTooltip | Appears after delay, no transition | `250ms` delay (JS `setTimeout`) |
| NavItemWithTooltip | Appears after delay, no transition | `400ms` delay (JS `setTimeout`) |
| Search dropdown | Instant mount on focus/input | No delay, no animation |
| Orbi chat dropdown | Instant mount on click | No delay, no animation |

Tooltip delay uses JS-based timers, not CSS `transition-delay`.

### Accordion / Disclosure

| Element | What Changes | Duration |
|---------|-------------|----------|
| Chevron rotation | `rotate-180` | 150ms (implicit) via `transition` class |
| Content | Instant mount/unmount (conditional render) | No animation |

**Recommendation:** Add `max-height` or `grid-rows` transition for accordion body expand/collapse.

### Toggle / Switch

| Element | What Changes | Duration |
|---------|-------------|----------|
| Track color | `bg-slate-300` ↔ `bg-amber-400` | 150ms (implicit) via `transition` |
| Thumb position | `translate-x-0.5` ↔ `translate-x-4` | 150ms (implicit) via `transition` |

### Scroll Behavior

| Element | Behavior | Implementation |
|---------|----------|----------------|
| Orbi chat | Auto-scroll to bottom on new message | `scrollTo({ behavior: 'smooth' })` — browser-native smooth scroll |

---

## CSS Animations (Keyframes)

### Spinner (`animate-spin`)

The only CSS animation used. Comes from Tailwind's built-in keyframes:

```css
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

| Property | Value |
|----------|-------|
| Duration | `1s` |
| Timing | `linear` |
| Iteration | `infinite` |
| Usage | Loading spinners: `h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500` |
| Files | `TaskingQueueMain.jsx`, `TaskingDetailsMain.jsx`, `TaskingDashboardMain.jsx` |

### Workflow Timeline Dot (`requestAnimationFrame`)

Not a CSS animation. A JS `requestAnimationFrame` loop moves an SVG `<circle>` along a `<path>`:

| Property | Value |
|----------|-------|
| Cycle duration (vertical) | 20,000ms (20 seconds) |
| Cycle duration (horizontal) | 18,000ms (18 seconds) |
| Interpolation | Linear `t = (now % cycleMs) / cycleMs`, then `path.getPointAtLength(t * totalLength)` |
| Dot color | `#FDB022` (brand accent) |
| Dot radius | `6px` (horizontal) / `7px` (vertical) |
| Glow filter | `feGaussianBlur stdDeviation=2` |

The active step index updates based on the dot's progress along the path, triggering color transitions (`duration-500`) on the corresponding step card.

---

## Hover States Summary

| Element | Property Changed | From | To |
|---------|-----------------|------|----|
| Primary button | `background` | `amber-400` | `amber-500` |
| Auth submit button | `background` | `#3b82f6` | `#2563eb` |
| Outline button | `background` | `white` | `slate-50` |
| Ghost nav item | `background` + `color` | `transparent` + `slate-400` | `slate-100` + `slate-900` |
| Card | `border-color` + `shadow` | `slate-200` + none | `amber-300` + `shadow-sm` |
| Table row | `background` | transparent | `slate-50/80` |
| Dropdown item | `background` | `white` | `slate-50` |
| Link text | `text-decoration` | none | `underline` |
| Map pin | `background` + `box-shadow` | `#ef4444` + `3px` ring | `#dc2626` + `4px` ring |
| Toggle text link | `color` | `slate-400` | `slate-600` |
| Icon button | `opacity` | `1` | `0.9` |
| Icon button (alt) | `background` | `white` | `slate-50` |

---

## Focus States Summary

| Element | Focus Pattern | Rationale |
|---------|--------------|-----------|
| Inputs (general) | `focus:outline-none` only | Relies on border-color change for visual cue |
| Inputs (tasking) | `focus:ring-1 ring-amber-400` | Brand-colored ring |
| Inputs (insights) | `focus:ring-2 ring-slate-300` | Subtle neutral ring |
| Inputs (docs) | `focus:ring-2 ring-amber-400/25` | Translucent brand ring |
| Auth inputs | CSS `box-shadow: 0 0 0 3px rgba(59,130,246,0.2)` | Blue focus glow |
| Image lightbox | `focus-visible:ring-2 ring-amber-400 ring-offset-2` | Keyboard-only visible ring |
| Most buttons | `focus:outline-none` | No visible focus indicator (accessibility gap) |

**Recommendation:** Add `focus-visible:ring-2 ring-amber-400 ring-offset-2` to all interactive elements for keyboard accessibility.

---

## Loading States Summary

| Pattern | Animation | Where Used |
|---------|-----------|------------|
| Spinner | `animate-spin` (CSS) | Task queue, task details, task dashboard |
| Text indicator | None (static text) | "Loading…", "Orbi is thinking…", auth redirects |
| Skeleton | **Not implemented** | — |
| Progress bar | **Not implemented** | — |

**Recommendations:**

1. Add `animate-pulse` skeleton loaders for card grids, table rows, and chart containers.
2. Add a determinate progress bar for file uploads and long operations.
3. Add a button loading state: replace button text with spinner + "Saving…".

---

## Page Transitions

**Not implemented.** Route changes are instant (React Router DOM v7 SPA navigation).

**Recommendation:** Add a subtle crossfade (`opacity 0→1, 150ms ease-out`) on route mount using React Router's `useNavigation` or a wrapping `<motion.div>` from framer-motion if added.

---

## Accessibility — Reduced Motion

**`prefers-reduced-motion` is not implemented anywhere in the codebase.**

**Recommendation:** Add the following to `index.css`:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Additionally, the workflow timeline `requestAnimationFrame` loop should check `window.matchMedia('(prefers-reduced-motion: reduce)')` and either freeze the dot at step 0 or disable the loop entirely.

---

## Motion Design Principles (Extracted)

Based on the patterns observed across the codebase:

1. **Minimal motion.** The portal favors subtle color/background transitions over scale, slide, or bounce animations. This is appropriate for a professional data/analytics tool.

2. **Consistent 150ms default.** Nearly all interactive transitions use Tailwind's implicit 150ms. This is fast enough to feel responsive without drawing attention.

3. **500ms for emphasis.** Only the workflow timeline uses a longer duration, because those transitions are decorative and meant to draw the eye to the active step.

4. **No entrance/exit animations.** Modals, dropdowns, tooltips, and conditional content mount/unmount instantly. This is a gap — adding 150–200ms fade/scale transitions would improve perceived quality.

5. **Delays for tooltips.** HoverTooltip (250ms) and NavItemWithTooltip (400ms) both use intentional delays to prevent accidental activation. The nav tooltip delay is longer because the sidebar is always visible and false-positive hovers are more likely.
