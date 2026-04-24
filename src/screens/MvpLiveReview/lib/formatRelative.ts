/**
 * Returns a human-readable relative label (e.g. "3m ago", "2h ago", "5d ago")
 * with a full locale datetime string suitable for a title/tooltip attribute.
 */
export function formatRelative(iso: string): { label: string; full: string } {
  let d: Date;
  try {
    d = new Date(iso);
    if (Number.isNaN(d.getTime())) throw new Error("invalid");
  } catch {
    return { label: iso, full: iso };
  }

  const full = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);

  const diffMs = Date.now() - d.getTime();
  if (Number.isNaN(diffMs)) return { label: iso, full };

  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return { label: "just now", full };
  if (mins < 60) return { label: `${mins}m ago`, full };

  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return { label: `${hrs}h ago`, full };

  const days = Math.floor(hrs / 24);
  if (days < 7) return { label: `${days}d ago`, full };

  // Older than a week — fall back to a short absolute date
  const short = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(d);
  return { label: short, full };
}
