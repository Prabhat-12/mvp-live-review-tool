# OrbitfyVIEW — Data Visualization

> Extracted from all chart, graph, table, and data display components in the codebase.
> The portal uses **Recharts** (`^3.7.0`) for charts and **Leaflet / react-leaflet** for maps.
> Only one chart type (BarChart) is currently implemented. Map visualization is extensive.

---

## Chart Types Used

### 1. Bar Chart — Detections Timeline

| Property | Value |
|----------|-------|
| Component | `DetectionsTimelineChart` (inline in `TaskInsightsMain.jsx`) |
| Library | Recharts (`BarChart`, `Bar`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `ResponsiveContainer`) |
| Data shape | `[{ reportLabel: "R001", detections: 42 }, ...]` |
| What it displays | Number of detections per report, ordered chronologically |
| Bar fill | `#fbbf24` (amber-400, brand accent) |
| Bar radius | `[3, 3, 0, 0]` — rounded top corners only |
| Default height | `160px` (inline panel) |
| Expanded height | `400px` (modal view) |
| Responsive | `<ResponsiveContainer width="100%" height={height}>` |

#### Full Implementation Reference

```jsx
const CHART_BAR_FILL = '#fbbf24'

function DetectionsTimelineChart({ data = [], height = 160, className = '' }) {
  const chartData = Array.isArray(data) ? data : []
  return (
    <div className={className}>
      <h3 className="text-sm font-semibold text-slate-800">Detections Timeline</h3>
      <p className="mb-2 text-xs text-slate-500">Detections per report</p>
      {chartData.length === 0 ? (
        <div className="flex h-[120px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50/50 text-xs text-slate-500">
          No report data
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
            <CartesianGrid strokeDasharray="0" stroke="#e2e8f0" horizontal vertical={false} />
            <XAxis
              dataKey="reportLabel"
              tick={{ fontSize: 10, fill: '#475569' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
              label={{ value: 'Report', position: 'insideBottom', offset: -8, style: { fontSize: 10, fill: '#64748b' } }}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#475569' }}
              axisLine={false}
              tickLine={false}
              label={{ value: 'Detections', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: '#64748b', textAnchor: 'middle' } }}
            />
            <Tooltip
              contentStyle={{ fontSize: 11, borderRadius: 6, border: '1px solid #e2e8f0' }}
              formatter={(value) => [value, 'Detections']}
            />
            <Bar dataKey="detections" fill={CHART_BAR_FILL} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
```

### Chart Types NOT Used (but available in Recharts)

The following Recharts components are **not imported** anywhere in the codebase:

- `LineChart` / `Line`
- `AreaChart` / `Area`
- `PieChart` / `Pie`
- `ComposedChart`
- `ScatterChart` / `Scatter`
- `RadarChart` / `Radar`
- `Legend`

**Recommendation for future charts:**

| Chart Type | Use Case | Suggested Color |
|------------|----------|-----------------|
| Line chart | Trend over time (weekly detections) | `#fbbf24` (primary), `#94a3b8` (comparison) |
| Area chart | Cumulative data (total detections) | `#fbbf24` fill at 20% opacity |
| Pie/Donut | Category breakdown (detection types) | Multi-series palette below |
| Stacked bar | Category comparison per report | Multi-series palette below |

---

## Color Usage in Data Viz

### Single Series (Primary Data Color)

| Role | Hex | Tailwind | Rationale |
|------|-----|----------|-----------|
| Primary bar fill | `#fbbf24` | `amber-400` | Brand accent; high contrast against `slate-50` chart background |

### Multi-Series Color Sequence

Not defined — only one bar series exists. **Recommended palette** based on the portal's color language:

| Order | Hex | Name | Source |
|-------|-----|------|--------|
| 1 | `#fbbf24` | Amber 400 | Brand primary |
| 2 | `#3b82f6` | Blue 500 | Info/link color |
| 3 | `#10b981` | Emerald 500 | Success green |
| 4 | `#f97316` | Orange 500 | CTA orange (already used for accents) |
| 5 | `#8b5cf6` | Violet 500 | Contrast hue |
| 6 | `#ec4899` | Pink 500 | Differentiation |
| 7 | `#06b6d4` | Cyan 500 | Cool accent |
| 8 | `#94a3b8` | Slate 400 | Neutral fallback |

### Positive / Negative Colors

| Role | Hex | Tailwind | Context |
|------|-----|----------|---------|
| Positive (up/growth) | `#10b981` | `emerald-500` | Not used in charts yet; used in status pills |
| Negative (down/loss) | `#ef4444` | `red-500` | Not used in charts yet; used for map pins and error states |
| Neutral / Comparison | `#94a3b8` | `slate-400` | Recommended for baseline/comparison series |

### Map-Specific Colors

| Element | Color | Context |
|---------|-------|---------|
| Active task pin | `#ef4444` (red-500) | Map dot marker |
| Task pin hover | `#dc2626` (red-600) | Hover state with larger glow |
| AOI boundary | `amber-400` opacity variations | Task area rectangle on map |
| Workflow dot | `#FDB022` | Animated progress indicator |
| Path line | `#E2E8F0` (slate-200) | Workflow timeline connector |

---

## Axis & Grid Rules

### Grid

| Property | Value | Rationale |
|----------|-------|-----------|
| Stroke color | `#e2e8f0` (slate-200) | Matches the default border color; subtle, not distracting |
| Stroke dash | `"0"` (solid) | Clean, professional appearance |
| Horizontal lines | `true` | Helps read bar heights |
| Vertical lines | `false` | Bars already provide vertical reference |

### X Axis

| Property | Value |
|----------|-------|
| Tick font size | `10px` |
| Tick fill color | `#475569` (slate-600) |
| Axis line stroke | `#cbd5e1` (slate-300) |
| Tick line | `false` (hidden) |
| Label text | `'Report'` |
| Label position | `insideBottom` |
| Label offset | `-8` (pulls label closer to axis) |
| Label font size | `10px` |
| Label fill | `#64748b` (slate-500) |

### Y Axis

| Property | Value |
|----------|-------|
| Tick font size | `10px` |
| Tick fill color | `#475569` (slate-600) |
| Axis line | `false` (hidden) |
| Tick line | `false` (hidden) |
| Label text | `'Detections'` |
| Label angle | `-90` (vertical) |
| Label position | `insideLeft` |
| Label font size | `10px` |
| Label fill | `#64748b` (slate-500) |
| Label text-anchor | `middle` |

### Axis Design Rules (Extracted)

1. **Hide tick marks** — both axes use `tickLine={false}` for a cleaner look.
2. **Y axis has no axis line** — relies on grid lines for reference.
3. **X axis retains axis line** — acts as the baseline for the bar chart.
4. **Axis labels use `insideBottom` / `insideLeft`** — keeps labels within the chart area, saving margin space.
5. **Consistent 10px tick font** — small enough not to compete with data, large enough to read.
6. **Muted label colors** — `slate-500` for labels, `slate-600` for tick values. Labels are less prominent than data.

---

## Chart Margins

```js
margin={{ top: 8, right: 8, left: 0, bottom: 24 }}
```

| Side | Value | Rationale |
|------|-------|-----------|
| Top | `8px` | Small breathing room above tallest bar |
| Right | `8px` | Prevents last bar from touching edge |
| Left | `0px` | Y axis labels are positioned `insideLeft` |
| Bottom | `24px` | Room for X axis label ("Report") below tick labels |

---

## Tooltip Design

### Chart Tooltip

| Property | Value |
|----------|-------|
| Font size | `11px` |
| Border radius | `6px` |
| Border | `1px solid #e2e8f0` (slate-200) |
| Background | White (Recharts default) |
| Shadow | Recharts default |
| Formatter | `(value) => [value, 'Detections']` — shows value + label |
| Cursor | Default Recharts cursor (translucent vertical band) |

### Map Tooltip / Popup

See **components.md → Map Popup** for the Leaflet popup design.

### UI Tooltip (HoverTooltip)

| Property | Value |
|----------|-------|
| Background | `bg-white` |
| Border | `border-slate-200` |
| Shadow | `0 2px 8px rgba(0,0,0,0.1)` |
| Font size | `11px` |
| Text color | `text-slate-700` |
| Border radius | `rounded-lg` (8px) |
| Delay | `250ms` |

---

## Legend Rules

### Chart Legend

**Not implemented.** No `<Legend>` component is used in any Recharts chart.

For single-series charts, a legend is unnecessary since the chart title and Y-axis label identify the data.

**Recommendation for multi-series charts:**

| Property | Recommended Value |
|----------|-------------------|
| Position | Below chart (`verticalAlign="bottom"`) |
| Alignment | Left |
| Font size | `11px` |
| Font color | `#64748b` (slate-500) |
| Icon shape | Circle (12px diameter) |
| Gap between items | `16px` |
| Click behavior | Toggle series visibility on click |
| Margin top | `8px` from chart body |

### Map Legend

A custom map legend exists in `DashboardMain.jsx`:

```
● Active tasks (red dot)
■ Task area AOI (amber square)
```

| Property | Value |
|----------|-------|
| Position | Bottom-left of map |
| Background | `bg-white/95` with `shadow-sm` |
| Font size | `text-xs` |
| Color indicators | Inline colored spans |

---

## Empty States for Charts

### No Data

```jsx
<div className="flex h-[120px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50/50 text-xs text-slate-500">
  No report data
</div>
```

| Property | Value |
|----------|-------|
| Height | `120px` |
| Background | `bg-slate-50/50` |
| Border | `border-slate-200` |
| Border radius | `rounded-lg` |
| Text | `text-xs text-slate-500` |
| Message | "No report data" |

### Loading State for Charts

**Not implemented.** Charts show nothing while data is loading — the parent component shows a full-page spinner or "Loading task…" text.

**Recommendation:**

```jsx
<div className="flex h-[160px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
  <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-amber-500" />
</div>
```

Or use a skeleton pulse:

```jsx
<div className="h-[160px] animate-pulse rounded-lg bg-slate-200" />
```

---

## Data Display Components

### Detection Summary Table

Found in `TaskInsightsMain.jsx` — inline table showing detection counts by type.

| Property | Value |
|----------|-------|
| Table style | `text-xs text-slate-700` |
| Header | `font-medium text-slate-500 uppercase tracking-wide` |
| Cell padding | `px-2 py-1.5` |
| Border | `border-b border-slate-100` |
| Zebra striping | Not used |

### Task Status Display

Task metadata is shown in key-value layouts:

```jsx
<div className="space-y-1 text-xs text-slate-600">
  <div><span className="font-medium text-slate-500">Status:</span> <StatusPill status={task.status} /></div>
  <div><span className="font-medium text-slate-500">Priority:</span> <PriorityPill priority={task.priority} /></div>
  <div><span className="font-medium text-slate-500">Created:</span> {formatCreated(task.created)}</div>
</div>
```

### Upcoming Reports (Forecast)

Shows projected future report dates:

| Property | Value |
|----------|-------|
| Container | `rounded-lg border border-slate-200 bg-slate-50 p-3` |
| Date text | `text-xs text-slate-600` |
| Label text | `text-xs font-medium text-slate-700` |
| Icon | Calendar or Clock at `h-3.5 w-3.5` |

---

## Map Visualization

### Map Container

| Property | Value |
|----------|-------|
| Library | react-leaflet (`MapContainer`) with Leaflet |
| Tile layer | OpenStreetMap or satellite imagery |
| Default bounds padding | `[24, 24]` |
| Z-index context | Map controls at `z-[400]`–`z-[1000]` |

### Map Controls

Custom `MapZoomControl` with Lucide icons:

```jsx
<div className="flex flex-col gap-0.5">
  <button className="flex h-7 w-7 items-center justify-center rounded bg-white shadow-sm border border-slate-200 hover:bg-slate-50">
    <Plus className="h-4 w-4" />
  </button>
  <button className="flex h-7 w-7 items-center justify-center rounded bg-white shadow-sm border border-slate-200 hover:bg-slate-50">
    <Minus className="h-4 w-4" />
  </button>
</div>
```

### AOI (Area of Interest) Rectangle

| Property | Value |
|----------|-------|
| Component | `<Rectangle>` from react-leaflet |
| Color | Amber/orange stroke (context-dependent) |
| Fill opacity | Low (translucent overlay) |
| Popup | AOI info popup with name + area in sq km |

### Detection Markers

| Property | Value |
|----------|-------|
| Marker type | `L.divIcon` custom HTML markers |
| Size | Varies by detection type |
| Color coding | Based on classification/status |

---

## Data Viz Design Principles (Extracted)

1. **Brand-consistent colors.** The chart bar uses `amber-400` (`#fbbf24`), matching the portal's primary accent. All charts should use the brand palette first.

2. **Minimal chrome.** No tick marks, hidden Y-axis line, solid (not dashed) grid. The goal is to let data speak without visual clutter.

3. **Small, muted labels.** `10px` font in `slate-500`/`slate-600` keeps axis labels subordinate to the data bars.

4. **Consistent border language.** Chart empty states and tooltip borders use `#e2e8f0` (slate-200), the same as card borders throughout the portal.

5. **Compact default, expandable.** Charts render at `160px` height by default, expandable to `400px` in a modal. This allows charts to live in side panels without dominating the view.

6. **Empty states match UI patterns.** The chart empty state uses the same `rounded-lg border bg-slate-50` pattern as other empty states in the portal.
