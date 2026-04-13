# OrbitfyVIEW — Component Patterns

> Every component documented below is extracted from the live OrbitfyVIEW codebase.
> The portal does **not** use a shared component library (no shadcn/ui, Radix, MUI, or Chakra).
> All UI is built with **inline Tailwind classes** on native HTML elements + React.
> Reusable components exist in `src/components/` and `src/features/*/components/`.

---

## Button

There is no shared `<Button>` component. Buttons are `<button>` elements with Tailwind classes. The following variants are consistently used:

### Variants

| Variant | Classes | Usage |
|---------|---------|-------|
| **Primary (Amber CTA)** | `bg-amber-400 text-slate-900 font-medium rounded-md` | Main form submissions, "Apply", "Create Task" |
| **Primary hover** | `hover:bg-amber-500` | — |
| **Secondary (Outline)** | `border border-slate-300 bg-white text-slate-700 rounded-md` | "Cancel", secondary actions |
| **Secondary hover** | `hover:bg-slate-50` | — |
| **Ghost** | `text-slate-600 hover:bg-slate-100 rounded-lg` | Nav items, toolbar actions, dropdown triggers |
| **Icon toggle (active)** | `border-amber-400 bg-amber-400 text-slate-900 rounded-lg` | Header Orbi/Bell toggle ON |
| **Icon toggle (inactive)** | `border-slate-200 bg-white text-slate-500 rounded-lg` | Header Orbi/Bell toggle OFF |
| **Auth submit (Blue)** | `bg-[#3b82f6] text-white font-medium rounded-lg` | Auth form submit (login, signup) |
| **Destructive** | Not defined — recommend `bg-red-500 text-white rounded-md` | — |
| **Link** | `text-slate-400 hover:text-slate-600 text-xs` | Inline text links, "Close" in popups |

### Sizes

| Size | Padding | Text | Icon | Context |
|------|---------|------|------|---------|
| XS | `px-2.5 py-1.5` | `text-xs` | `h-3.5 w-3.5` | Pagination, compact buttons |
| SM | `px-3 py-2` | `text-xs` | `h-4 w-4` | Modal actions, filters, cancel/apply |
| MD | `px-3 py-1.5` | `text-xs` | `h-4 w-4` | Sign-out button, toolbar buttons |
| LG | `px-4 py-2.5` | `text-sm` | `h-5 w-5` | Not commonly used — recommend for hero CTAs |

### States

| State | Pattern |
|-------|---------|
| Default | Base variant classes |
| Hover | `hover:bg-*` color shift (amber-400→amber-500, white→slate-50) |
| Active/Pressed | No explicit `:active` styles defined |
| Focus | `focus:outline-none` (most buttons remove default outline) |
| Disabled | `disabled:cursor-not-allowed disabled:opacity-40` or `disabled:opacity-50` |
| Loading | Not implemented — recommend adding `animate-spin` spinner inside button |

### Code Example — Primary Button

```jsx
<button
  type="button"
  onClick={handleAction}
  disabled={isDisabled}
  className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
>
  Apply
</button>
```

### Code Example — Icon Toggle Button

```jsx
<button
  type="button"
  onClick={toggle}
  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition hover:opacity-90 ${
    isActive
      ? 'border-amber-400 bg-amber-400 text-slate-900'
      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
  }`}
  aria-label="Toggle panel"
>
  <Sparkles className="h-4 w-4" strokeWidth={1.75} />
</button>
```

---

## Input

No shared `<Input>` component. Inputs are native `<input>` elements with Tailwind.

### Default Pattern (Light)

```jsx
<input
  type="text"
  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
  placeholder="Search..."
/>
```

### With Icon (Search)

```jsx
<div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
  <Search className="h-4 w-4 shrink-0" strokeWidth={1.75} />
  <input
    type="text"
    className="w-full border-none bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
    placeholder="Search..."
  />
</div>
```

### Auth Input (Dark)

Defined in `AuthPages.module.css`:

| Property | Value |
|----------|-------|
| Padding | `0.625rem 0.75rem` |
| Border | `1px solid rgba(255,255,255,0.12)` |
| Border radius | `8px` |
| Background | `rgba(15,23,42,0.5)` |
| Text color | `#f8fafc` |
| Font size | `1rem` |
| Placeholder | `#64748b` |
| Focus border | `#3b82f6` |
| Focus shadow | `0 0 0 3px rgba(59,130,246,0.2)` |

### States

| State | Pattern |
|-------|---------|
| Default | `border-slate-200 bg-slate-50` |
| Focus | `focus:border-slate-300` or `focus:ring-1 ring-amber-400` |
| Error | Not defined — recommend `border-red-300 focus:ring-red-400/25` |
| Disabled | `disabled:opacity-50 disabled:cursor-not-allowed` |

---

## Select

Native `<select>` with Tailwind (used in `AddReportsPage.jsx`).

```jsx
<select className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
  <option value="">Choose...</option>
</select>
```

No custom select/combobox component exists. Recommend building one if needed.

---

## Textarea

Native `<textarea>` with Tailwind (used in Orbi chat).

```jsx
<textarea
  rows={2}
  className="min-h-[44px] w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:border-slate-300"
  placeholder="Ask a follow-up question"
  disabled={isDisabled}
/>
```

| Property | Value |
|----------|-------|
| Min height | `44px` |
| Resize | `none` |
| Border radius | `rounded-lg` (8px) |
| Text size | `text-xs` (12px) |

---

## Checkbox

No shared component. Custom checkbox pattern used in `SubtypeSelectionModal`:

```jsx
<span
  className={`mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded border ${
    isChecked
      ? 'border-amber-500 bg-amber-500 text-white'
      : 'border-slate-300 text-transparent'
  }`}
>
  <Check className="h-3.5 w-3.5" />
</span>
```

| State | Background | Border | Icon |
|-------|------------|--------|------|
| Unchecked | transparent | `border-slate-300` | transparent |
| Checked | `bg-amber-500` | `border-amber-500` | white check |

---

## Radio

Not defined — recommend following the checkbox pattern with `rounded-full` and a center dot.

---

## Toggle / Switch

Custom toggle pattern used in Insights and Dashboard for map layer toggles.

```jsx
<button
  type="button"
  onClick={toggle}
  className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
    isOn ? 'bg-amber-400' : 'bg-slate-300'
  }`}
>
  <span
    className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition ${
      isOn ? 'translate-x-4' : 'translate-x-0.5'
    }`}
  />
</button>
```

| State | Track bg | Thumb position |
|-------|----------|----------------|
| Off | `bg-slate-300` | `translate-x-0.5` |
| On | `bg-amber-400` | `translate-x-4` |

---

## Card

### Standard Card (UI docs)

```jsx
<div className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-amber-300 hover:shadow-sm">
  <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
  <div className="mt-2 text-xs leading-relaxed text-slate-600">{children}</div>
</div>
```

| Property | Value |
|----------|-------|
| Border radius | `rounded-xl` (12px) |
| Border | `border-slate-200` |
| Padding | `p-4` (16px) |
| Background | `bg-white` |
| Hover border | `hover:border-amber-300` |
| Hover shadow | `hover:shadow-sm` |
| Title | `text-sm font-semibold text-slate-900` |
| Body | `text-xs leading-relaxed text-slate-600` |

### Card Group (Grid)

```jsx
<div className="mb-6 grid gap-3 sm:grid-cols-2">{children}</div>
// or sm:grid-cols-3 for 3-column
```

### Insight Card (Orbi Chat)

```jsx
<div className="relative mt-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
  {/* Copy button top-right */}
  <div className="pr-8 text-xs text-slate-700">
    {/* Key-value pairs */}
  </div>
</div>
```

---

## Modal / Dialog

Pattern from `SubtypeSelectionModal` and `TaskInsightsMain` modals.

### Structure

```jsx
<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
  <div className="w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl">
    {/* Header */}
    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
      <div>
        <h3 className="text-base font-semibold text-slate-900">Title</h3>
        <p className="text-xs text-slate-500">Subtitle</p>
      </div>
      <button className="rounded p-1 text-slate-500 hover:bg-slate-100">
        <X className="h-4 w-4" />
      </button>
    </div>

    {/* Body */}
    <div className="max-h-[60vh] overflow-auto p-5">
      {children}
    </div>

    {/* Footer */}
    <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4">
      <button className="rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700">Cancel</button>
      <button className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900">Apply</button>
    </div>
  </div>
</div>
```

| Property | Value |
|----------|-------|
| Backdrop | `bg-black/50` or `bg-black/60` |
| Panel max-width | `max-w-3xl` (768px) or `max-w-lg` (512px) |
| Border radius | `rounded-xl` (12px) |
| Shadow | `shadow-xl` or `shadow-2xl` |
| Header padding | `px-5 py-4` |
| Body padding | `p-5` |
| Body max-height | `max-h-[60vh]` with `overflow-auto` |
| Footer padding | `px-5 py-4` |
| Z-index | `z-50` (standard) or `z-[10000]` (portal-based) |

### Usage Rules

- Modals use `fixed inset-0` positioning, no animation on enter/exit
- Portal-based modals (`createPortal`) use `z-[10000]`
- Always include a close button (X icon) in header
- Footer actions: Cancel (outline) + Primary (amber CTA) aligned right

---

## Drawer / Sheet (Side Panel)

No formal `<Sheet>` component. Right-side panels are implemented as grid columns or absolute-positioned `<aside>` elements.

### Orbi Panel (Right)

```jsx
<aside className="relative z-[1] col-start-4 row-start-2 flex w-[340px] flex-shrink-0 flex-col border-l border-slate-200 bg-white">
  {/* Panel content */}
</aside>
```

| Property | Value |
|----------|-------|
| Width | `340px` |
| Border | `border-l border-slate-200` |
| Background | `bg-white` |
| Z-index | `z-[1]` |

### Detail/Insights Panel (Right)

```jsx
<aside className="w-[360px] border-l border-slate-200 bg-white overflow-y-auto">
  {/* Panel content */}
</aside>
```

Width is `340px` or `360px` depending on context.

---

## Dropdown Menu

Custom dropdown pattern using state toggling + absolute positioning.

### Structure

```jsx
<div className="relative" ref={dropdownRef}>
  <button onClick={toggleDropdown} className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
    Label <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
  </button>
  {isOpen && (
    <div className="absolute left-0 top-full z-50 mt-1 min-w-[240px] overflow-hidden rounded-lg border border-slate-200 bg-white py-2 shadow-xl">
      <ul className="max-h-72 overflow-y-auto py-1">
        <li>
          <button className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50">
            Item
          </button>
        </li>
      </ul>
    </div>
  )}
</div>
```

| Property | Value |
|----------|-------|
| Container | `absolute top-full mt-1` |
| Min width | `min-w-[240px]` |
| Border radius | `rounded-lg` |
| Shadow | `shadow-xl` |
| Max height | `max-h-72` with `overflow-y-auto` |
| Item padding | `px-3 py-2` |
| Item hover | `hover:bg-slate-50` |
| Z-index | `z-50` or `z-[9999]` |

---

## Tooltip

### HoverTooltip (Rich Tooltip)

Portal-based, fixed positioning, supports left/right side placement.

```jsx
<div className="fixed rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] leading-snug text-slate-700 shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
  {content}
</div>
```

| Property | Value |
|----------|-------|
| Delay | `250ms` default |
| Background | `bg-white` |
| Border | `border-slate-200` |
| Shadow | `0 2px 8px rgba(0,0,0,0.1)` |
| Text | `text-[11px] text-slate-700` |
| Max width | `320px` default |
| Z-index | `9999` |

### NavItemWithTooltip (Dark Tooltip)

Portal-based, appears on collapsed sidebar hover.

```jsx
<div className="fixed rounded bg-slate-800 px-2 py-1 text-xs text-white shadow-lg whitespace-nowrap">
  {label}
</div>
```

| Property | Value |
|----------|-------|
| Delay | `400ms` |
| Background | `bg-slate-800` |
| Text | `text-xs text-white` |
| Border radius | `rounded` (4px) |
| Shadow | `shadow-lg` |
| Z-index | `9999` |

---

## Badge / Tag

### Badge (MDX Docs)

```jsx
<span className="mb-2 inline-block rounded-md border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide border-amber-200 bg-amber-100 text-slate-900">
  Badge Label
</span>
```

| Variant | Border | Background | Text |
|---------|--------|------------|------|
| Default | `border-amber-200` | `bg-amber-100` | `text-slate-900` |
| Secondary | `border-slate-200` | `bg-slate-100` | `text-slate-700` |

### Status Pill

```jsx
<span className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-emerald-100 text-emerald-800">
  Approved
</span>
```

| Status | Background | Text |
|--------|------------|------|
| Pending | `bg-slate-100` | `text-slate-700` |
| Under Review | `bg-blue-100` | `text-blue-800` |
| Approved / Completed | `bg-emerald-100` | `text-emerald-800` |
| Rejected / Failed | `bg-red-100` | `text-red-800` |
| Default fallback | `bg-slate-100` | `text-slate-700` |

### Priority Pill

| Priority | Background | Text |
|----------|------------|------|
| High | `bg-red-200` | `text-red-800` |
| Standard / Low | `bg-slate-100` | `text-slate-700` |

---

## Alert / Callout

### AlertBanner (MDX)

```jsx
<div className="mb-4 rounded-lg border px-3 py-2 text-sm leading-relaxed border-amber-200 bg-amber-100 text-slate-700">
  {children}
</div>
```

| Type | Border | Background | Text |
|------|--------|------------|------|
| Info | `border-amber-200` | `bg-amber-100` | `text-slate-700` |
| Warning | `border-amber-200` | `bg-amber-50` | `text-slate-800` |
| Error | `border-red-200` | `bg-red-50` | `text-slate-800` |

### Semantic Callouts

| Component | Border | Background | Text |
|-----------|--------|------------|------|
| `<Info>` | `border-sky-200` | `bg-sky-50/90` | `text-slate-700` |
| `<Warning>` | `border-amber-200` | `bg-amber-50` | `text-slate-800` |
| `<Tip>` | `border-emerald-200` | `bg-emerald-50/80` | `text-slate-700` |

### Auth Error / Success Messages (Dark bg)

| Type | Background | Border | Text |
|------|------------|--------|------|
| Error | `rgba(239,68,68,0.15)` | `rgba(239,68,68,0.3)` | `#fca5a5` |
| Success | `rgba(34,197,94,0.15)` | `rgba(34,197,94,0.3)` | `#86efac` |

---

## Toast

**Not implemented.** No toast library or `<Toast>` component exists.

**Recommendation:** Add a toast system using `sonner` or a custom portal-based component, following the callout color scheme above.

---

## Table

### Standard Table (Tailwind)

```jsx
<div className="overflow-x-auto rounded-lg border border-slate-200">
  <table className="min-w-full border-collapse text-left text-sm text-slate-600">
    <thead>
      <tr>
        <th className="border-b border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-800">
          Header
        </th>
      </tr>
    </thead>
    <tbody>
      <tr className="hover:bg-slate-50/80">
        <td className="border-b border-slate-100 px-3 py-2">
          Cell
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

| Property | Value |
|----------|-------|
| Container | `rounded-lg border border-slate-200 overflow-x-auto` |
| Header bg | `bg-slate-50` |
| Header text | `font-semibold text-slate-800` |
| Cell text | `text-sm text-slate-600` |
| Cell padding | `px-3 py-2` |
| Cell border | `border-b border-slate-100` |
| Row hover | `hover:bg-slate-50/80` |

---

## Pagination

### TaskingPagination

```jsx
<div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3">
  <p className="text-xs text-slate-500">Showing 1 to 10 of 42 results</p>
  <div className="flex items-center gap-1">
    {/* Page number buttons */}
    <button className={`min-w-[2rem] rounded border px-2.5 py-1.5 text-xs font-medium ${
      isActive
        ? 'border-amber-400 bg-amber-400 text-slate-900'
        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
    }`}>
      {pageNum}
    </button>
  </div>
</div>
```

| Property | Value |
|----------|-------|
| Position | Below table, `border-t` separator |
| Active page | `bg-amber-400 border-amber-400 text-slate-900` |
| Inactive page | `border-slate-200 text-slate-700 hover:bg-slate-50` |
| Button size | `min-w-[2rem]` |
| Disabled state | `disabled:cursor-not-allowed disabled:opacity-40` |
| Nav symbols | `«` `‹` `›` `»` for first/prev/next/last |
| Summary text | `text-xs text-slate-500` |

---

## Avatar

No formal `<Avatar>` component. The Orbi identity icon serves as the pattern:

```jsx
<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50">
  <Sparkles className="h-5 w-5 text-slate-600" strokeWidth={1.75} />
</div>
```

| Size | Container | Icon |
|------|-----------|------|
| SM | `h-7 w-7` | `h-3.5 w-3.5` |
| MD | `h-10 w-10` | `h-5 w-5` |
| LG | `h-16 w-16` | `h-8 w-8` |

---

## Navigation

### Header (Top Bar)

```
[Logo + Brand] [Search bar (centered, max-w-xl)] [Orbi | Bell | Sign out]
```

| Property | Value |
|----------|-------|
| Height | `64px` (grid row) |
| Background | `bg-white` |
| Border | `border-b border-slate-200` |
| Padding | `px-4` |
| Logo size | `h-10 w-10` |
| Brand text | `text-base font-semibold tracking-tight text-slate-800` |

### Global Menu (Icon Rail)

Vertical column on the far left.

| Property | Value |
|----------|-------|
| Width | `64px` |
| Background | `bg-white` |
| Border | `border-r border-slate-200` |
| Item size | `h-10 w-10` |
| Item radius | `rounded-xl` |
| Active style | `bg-amber-400 text-slate-900 shadow-sm` |
| Inactive style | `text-slate-400 hover:bg-slate-100 hover:text-slate-900` |
| Icon size | `h-4 w-4` |
| Stroke width | `1.75` |

### Primary Sidebar (Expandable)

| Property | Collapsed | Expanded |
|----------|-----------|----------|
| Width | `64px` | `200px` |
| Item layout | Icon only, centered | Icon + label, flex row |
| Item height | `h-10` | `h-10` |
| Gap | `gap-2` | `gap-2` |
| Active | `bg-amber-400 text-slate-900 shadow-sm hover:bg-amber-500` | `bg-amber-400 text-slate-900 hover:bg-amber-500` |
| Inactive | `text-slate-400 hover:bg-slate-100 hover:text-slate-900` | `text-slate-600 hover:bg-slate-100 hover:text-slate-900` |
| Label text | hidden | `text-sm` |

### Tabs

```jsx
<div className="flex flex-wrap gap-1 border-b border-slate-200 p-2">
  <button className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
    isActive ? 'bg-amber-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100'
  }`}>
    Tab Label
  </button>
</div>
```

| State | Background | Text |
|-------|------------|------|
| Active | `bg-amber-100` | `text-slate-900` |
| Inactive | transparent | `text-slate-600` |
| Inactive hover | `bg-slate-100` | `text-slate-900` |
| Disabled | transparent | `text-slate-400` + `cursor-not-allowed` |

---

## Breadcrumb

**Not implemented.** No breadcrumb component exists.

**Recommendation:** Build with `ChevronRight` separators, `text-xs text-slate-500` for inactive crumbs, `text-slate-900 font-medium` for current.

---

## Divider / Separator

| Pattern | Tailwind | Context |
|---------|----------|---------|
| Horizontal rule | `<hr className="my-6 border-slate-200">` | MDX content divider |
| Section border | `border-b border-slate-200` | Table header bottom, panel section dividers |
| Subtle border | `border-b border-slate-100` | Between dropdown sections, inner table cell borders |
| Footer separator | `border-t border-slate-200` | Pagination top, modal footer top |
| Accent rule | `h-px bg-amber-400` | Docs sidebar active indicator |
| Sidebar border | `border-r border-slate-200` | Sidebar right edge in layout |

---

## Loading States

### Spinner

```jsx
<div className="flex h-full items-center justify-center">
  <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
</div>
```

| Property | Value |
|----------|-------|
| Size | `h-8 w-8` (32px) |
| Border | `border-b-2 border-amber-500` |
| Animation | `animate-spin` |

### Text Loading

```jsx
<p className="text-xs text-slate-400">Orbi is thinking…</p>
```

Used in Orbi chat while awaiting response.

### Skeleton

**Not implemented.** No `animate-pulse` skeleton components exist.

**Recommendation:** Add skeleton loaders using `animate-pulse bg-slate-200 rounded` for card placeholders, table rows, and chart containers.

---

## Empty States

### Table / List Empty

```jsx
<p className="text-xs text-slate-500">No tasks match the current filters.</p>
```

### Chart Empty

```jsx
<div className="flex h-[120px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50/50 text-xs text-slate-500">
  No report data
</div>
```

### Chat Empty (Orbi)

Displays suggested question buttons:

```jsx
<p className="mb-3 text-xs font-medium text-slate-500">Here are few things you can do?</p>
<ul className="space-y-2">
  <li>
    <button className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs text-slate-700 transition hover:bg-slate-100">
      {question}
    </button>
  </li>
</ul>
```

---

## Accordion

```jsx
<div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
  <button className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-medium text-slate-900 hover:bg-slate-50">
    <span>{title}</span>
    <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition ${open ? 'rotate-180' : ''}`} strokeWidth={2} />
  </button>
  {open && (
    <div className="border-t border-slate-100 px-3 py-2 text-sm leading-relaxed text-slate-600">
      {children}
    </div>
  )}
</div>
```

---

## Steps

```jsx
<ol className="mb-6 list-none space-y-4 pl-0">
  <li className="flex gap-3">
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-semibold text-slate-900">
      1
    </span>
    <div className="min-w-0 flex-1 text-sm text-slate-600">
      <p className="mb-1 font-semibold text-slate-900">{title}</p>
      <div className="leading-relaxed">{body}</div>
    </div>
  </li>
</ol>
```

| Property | Value |
|----------|-------|
| Number badge | `h-7 w-7 rounded-full bg-amber-100 text-slate-900 text-xs font-semibold` |
| Title | `font-semibold text-slate-900` |
| Body | `text-sm text-slate-600 leading-relaxed` |
| Spacing | `space-y-4` between steps, `gap-3` between badge and text |

---

## Video / Media Placeholder

```jsx
<div className="mb-6 flex aspect-video max-w-2xl flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center">
  <p className="text-sm font-medium text-slate-700">{title}</p>
  <p className="mt-1 max-w-sm px-4 text-xs leading-relaxed text-slate-500">
    {subtitle || 'Video walkthrough coming soon'}
  </p>
</div>
```

When a video source is available:

```jsx
<video
  className="aspect-video w-full rounded-xl border border-slate-200 bg-black object-contain shadow-sm"
  controls playsInline preload="metadata"
/>
```

---

## Map Popup (Leaflet)

```jsx
<div className="min-w-[260px] max-w-[260px] rounded-xl bg-white text-left shadow-xl">
  <div className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500">AOI</div>
  <div className="space-y-1 px-3 py-2 text-xs text-slate-700">
    <div className="font-medium text-slate-900">{name}</div>
    <div>Area: {area} sq. km</div>
  </div>
  <div className="flex justify-end border-t border-slate-100 px-3 py-2">
    <button className="text-xs text-slate-400 hover:text-slate-600">Close</button>
  </div>
</div>
```

---

## Map Pin

Defined in `index.css`:

```css
.task-pin-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.5);
}
.task-pin-dot:hover {
  background: #dc2626;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.6);
}
```

---

## Workflow Timeline

An animated SVG + HTML component (`OrbitfyWorkflowTimeline`).

| Variant | Layout | Max width |
|---------|--------|-----------|
| Vertical | Zig-zag cards with SVG path | `max-w-2xl` |
| Horizontal | Single row, icon + title | `max-w-5xl` |

Active step highlight: `border-[#FDB022]/50 bg-amber-50/60` with glow shadow.

---

## Code Block (MDX)

### Inline Code

```jsx
<code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.8125rem] text-slate-800">
  code
</code>
```

### Code Block

```jsx
<pre className="mb-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
  {code}
</pre>
```
