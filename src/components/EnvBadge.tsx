/// <reference types="vite/client" />

const env = import.meta.env.VITE_APP_ENV as string | undefined;

const config: Record<string, { label: string; className: string }> = {
  local: {
    label: "Local DB",
    className: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  },
  preview: {
    label: "Preview DB",
    className: "bg-blue-100 text-blue-800 border border-blue-200",
  },
};

export const EnvBadge = (): JSX.Element | null => {
  if (!env || !config[env]) return null;

  const { label, className } = config[env];

  return (
    <div className="fixed bottom-4 right-4 z-50 pointer-events-none">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ${className}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
        {label}
      </span>
    </div>
  );
};
