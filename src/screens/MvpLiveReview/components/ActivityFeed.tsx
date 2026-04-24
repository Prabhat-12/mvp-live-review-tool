import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type { Project } from "../hooks/useProject";
import { formatRelative } from "../lib/formatRelative";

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


export function ActivityFeed({ isOpen, onClose, projects }: ActivityFeedProps) {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const projectNameById = new Map(projects.map((p) => [p.id, p.name]));

  const retry = useCallback(() => setRetryCount((n) => n + 1), []);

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, retryCount]);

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
          <ul className="flex flex-col gap-3">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="animate-pulse border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <div className="flex gap-2">
                  <div className="h-7 w-7 shrink-0 rounded-full bg-slate-100" />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex gap-2">
                      <div className="h-2.5 w-16 rounded bg-slate-100" />
                      <div className="h-2 w-10 rounded bg-slate-100" />
                    </div>
                    <div className="h-2 w-full rounded bg-slate-100" />
                    <div className="h-2 w-3/4 rounded bg-slate-100" />
                    <div className="h-4 w-20 rounded-full bg-slate-100" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {!loading && error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-800">
            <p className="font-medium">Could not load activity</p>
            <p className="mt-0.5 text-red-700">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-2 text-xs font-medium text-red-800 underline underline-offset-2 transition hover:text-red-900"
            >
              Try again
            </button>
          </div>
        ) : null}

        {!loading && !error && rows.length === 0 ? (
          <p className="text-xs text-slate-500">No comments yet across your projects.</p>
        ) : null}

        {!loading && !error && rows.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <li key={row.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Go to project: ${projectNameById.get(row.project_id) ?? "Project"}`}
                  onClick={() => navigate(`/mvp-review/project/${row.project_id}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(`/mvp-review/project/${row.project_id}`);
                    }
                  }}
                  className="flex cursor-pointer gap-2 rounded-lg p-1 outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-1"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[10px] font-medium text-white">
                    {initialsFromName(row.author_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-xs font-semibold text-slate-900">
                        {row.author_name}
                      </span>
                      <span
                        className="text-[10px] text-slate-400"
                        title={formatRelative(row.created_at).full}
                      >
                        {formatRelative(row.created_at).label}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{row.text}</p>
                    <span className="mt-1 inline-block max-w-full truncate rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 transition group-hover:bg-amber-100">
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
