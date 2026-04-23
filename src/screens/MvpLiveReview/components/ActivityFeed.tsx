import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type { Project } from "../hooks/useProject";

type ActivityFeedProps = {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
};

type ActivityRow = {
  id: string;
  author_name: string;
  text: string;
  created_at: string;
  project_id: string;
};

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatRelative(iso: string) {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  if (Number.isNaN(diffMs)) return "";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(d);
  } catch {
    return iso;
  }
}

export function ActivityFeed({ isOpen, onClose, projects }: ActivityFeedProps) {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const projectNameById = new Map(projects.map((p) => [p.id, p.name]));

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      const { data, error: qErr } = await supabase
        .from("comments")
        .select("id, author_name, text, created_at, project_id")
        .order("created_at", { ascending: false })
        .limit(8);

      if (cancelled) return;
      if (qErr) {
        setError(qErr.message);
        setRows([]);
      } else {
        setRows((data as ActivityRow[]) ?? []);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-slate-200 bg-white pl-4">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Recent activity
        </h2>
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close activity panel"
          onClick={onClose}
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-3 pr-1">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-amber-400" />
          </div>
        ) : null}

        {!loading && error ? (
          <p className="text-xs text-red-800">{error}</p>
        ) : null}

        {!loading && !error && rows.length === 0 ? (
          <p className="text-xs text-slate-500">No comments yet across your projects.</p>
        ) : null}

        {!loading && !error && rows.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <li
                key={row.id}
                className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
              >
                <div className="flex gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[10px] font-medium text-white">
                    {initialsFromName(row.author_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-xs font-semibold text-slate-900">
                        {row.author_name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatRelative(row.created_at)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{row.text}</p>
                    <span className="mt-1 inline-block max-w-full truncate rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {projectNameById.get(row.project_id) ?? "Project"}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </aside>
  );
}
