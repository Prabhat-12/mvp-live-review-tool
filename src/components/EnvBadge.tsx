/// <reference types="vite/client" />

import type { LucideIcon } from "lucide-react";
import { Database, Globe } from "lucide-react";

// Colour scheme follows the design-system semantic palette.
const PILL_CLASSES: Record<string, string> = {
  local:   "bg-emerald-100 text-emerald-800 border-emerald-200",
  develop: "bg-blue-100 text-blue-800 border-blue-200",
  staging: "bg-amber-50 text-amber-800 border-amber-200",
  preview: "bg-blue-100 text-blue-800 border-blue-200",
  branch:  "bg-blue-100 text-blue-800 border-blue-200",
};

function Pill({
  icon: Icon,
  label,
  pillClass,
  title,
}: {
  icon: LucideIcon;
  label: string;
  pillClass: string;
  title: string;
}) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium shadow-sm ${pillClass}`}
    >
      <Icon className="h-3 w-3 flex-shrink-0" strokeWidth={1.75} />
      <span className="max-w-[140px] truncate">{label}</span>
    </span>
  );
}

export const EnvBadge = (): JSX.Element | null => {
  const appEnv = import.meta.env.VITE_APP_ENV as string | undefined;
  const dbEnv = import.meta.env.VITE_DB_ENV as string | undefined;

  // Hide entirely on production — keep the UI clean for stakeholders.
  if (!appEnv || appEnv === "production") return null;

  const pillClass = PILL_CLASSES[appEnv] ?? "bg-slate-100 text-slate-600 border-slate-200";

  // __NETLIFY_BRANCH__ is injected at build time from Netlify's process.env.BRANCH.
  // It is empty string when running locally, so we fall back to appEnv.
  const deployLabel = __NETLIFY_BRANCH__ || appEnv;
  const dbLabel = dbEnv || appEnv;

  return (
    <div className="fixed bottom-4 right-4 z-50 pointer-events-none flex items-center gap-1.5">
      <Pill
        icon={Globe}
        label={deployLabel}
        pillClass={pillClass}
        title={`Netlify deploy: ${deployLabel}`}
      />
      <Pill
        icon={Database}
        label={dbLabel}
        pillClass={pillClass}
        title={`Database: ${dbLabel}`}
      />
    </div>
  );
};
