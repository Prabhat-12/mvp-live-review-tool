# LPL SOP Portal

Internal Standard Operating Procedure (SOP) portal for LPL, built with React, TypeScript, Vite, and Tailwind CSS.

## Getting started

Install dependencies:

```
npm install
```

Run the development server:

```
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

Build for production:

```
npm run build
```

## Project structure

```
src/
  components/       Shared UI components (shadcn/ui base + custom modals)
  contexts/         React context providers
  data/             Static/mock data
  lib/              Utility functions
  screens/          Page-level screen components
    Accounts/
    Profile/
    ServiceStatus/
    SopHome/
    StatusUpdateTool/
    TaskHistoryLog/
design/             Design system documentation and tokens
public/             Static assets
```

## Design system

All UI decisions follow the guidelines in the `/design` folder:

- `design/design.md` — overview and principles
- `design/tokens.json` — color, spacing, typography tokens
- `design/components.md` — component patterns
- `design/motion.md` — animation and transition guidelines
- `design/dataviz.md` — chart and data visualization guidelines

**Primary accent:** `amber-400` · **Font:** Inter · **Background:** `slate-100`
