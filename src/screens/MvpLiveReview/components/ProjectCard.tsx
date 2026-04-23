import { useEffect, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, ExternalLink, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "../../../lib/supabase";
import type { Project } from "../hooks/useProject";

type ProjectCardProps = {
  project: Project;
  onProjectUpdated: () => void;
};

function extractDomain(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function formatCreatedAt(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ProjectCard({ project, onProjectUpdated }: ProjectCardProps) {
  const navigate = useNavigate();
  const [commentCount, setCommentCount] = useState<number | null>(null);
  const [authorStack, setAuthorStack] = useState<string[]>([]);
  const [extraAuthors, setExtraAuthors] = useState(0);
  const [statusBusy, setStatusBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { count, error } = await supabase
        .from("comments")
        .select("*", { count: "exact", head: true })
        .eq("project_id", project.id);
      if (!cancelled && !error) {
        setCommentCount(count ?? 0);
      } else if (!cancelled) {
        setCommentCount(0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [project.id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("author_name, created_at")
        .eq("project_id", project.id)
        .order("created_at", { ascending: false });

      if (cancelled || error || !data) {
        if (!cancelled) {
          setAuthorStack([]);
          setExtraAuthors(0);
        }
        return;
      }

      const seen = new Set<string>();
      const ordered: string[] = [];
      for (const row of data) {
        const n = row.author_name?.trim();
        if (!n || seen.has(n)) continue;
        seen.add(n);
        ordered.push(n);
      }
      setAuthorStack(ordered.slice(0, 3));
      setExtraAuthors(Math.max(0, ordered.length - 3));
    })();
    return () => {
      cancelled = true;
    };
  }, [project.id]);

  const isActive = project.status === "active";
  const creatorLabel = project.created_by?.trim() || "Unknown";

  const openUrl = () => {
    window.open(project.url, "_blank", "noopener,noreferrer");
  };

  const setProjectStatus = async (next: "active" | "archived") => {
    setStatusBusy(true);
    const { error } = await supabase
      .from("projects")
      .update({ status: next })
      .eq("id", project.id);
    setStatusBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(next === "archived" ? "Project archived" : "Project restored");
    onProjectUpdated();
  };

  return (
    <div className="relative flex h-full w-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-amber-300 hover:shadow-sm">
      <button
        type="button"
        aria-label={isActive ? "Archive project" : "Restore project"}
        disabled={statusBusy}
        onClick={(e) => {
          e.stopPropagation();
          void setProjectStatus(isActive ? "archived" : "active");
        }}
        className="absolute right-3 top-3 z-10 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:opacity-40"
      >
        {isActive ? (
          <Archive className="h-4 w-4" strokeWidth={1.75} />
        ) : (
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
        )}
      </button>

      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/mvp-review/project/${project.id}`)}
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigate(`/mvp-review/project/${project.id}`);
          }
        }}
        className="flex flex-1 cursor-pointer flex-col gap-3 pr-11 text-left outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        <div
          className="overflow-hidden rounded-lg border border-slate-100 bg-slate-50"
          style={{ height: 120 }}
        >
          <iframe
            src={project.url}
            title={`Preview of ${project.name}`}
            aria-hidden
            tabIndex={-1}
            className="pointer-events-none border-0"
            style={{
              width: "400%",
              height: "400%",
              transform: "scale(0.25)",
              transformOrigin: "top left",
            }}
          />
        </div>

        <div className="flex w-full flex-col gap-1.5">
          <span className="text-sm font-semibold text-slate-900">{project.name}</span>
          <span
            className={
              isActive
                ? "inline-flex w-fit rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                : "inline-flex w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500"
            }
          >
            {isActive ? "Active" : "Archived"}
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Added by <span className="font-medium text-slate-600">{creatorLabel}</span>
          {" · "}
          {formatCreatedAt(project.created_at)}
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openUrl();
          }}
          className="inline-flex max-w-full items-center gap-1.5 rounded-lg text-left text-xs text-slate-400 transition hover:text-amber-500"
        >
          <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          <span className="truncate">{extractDomain(project.url)}</span>
        </button>

        <div className="mt-auto flex w-full items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex items-center pl-0.5">
            {authorStack.length === 0 ? (
              <span className="text-xs text-slate-400">No reviewers yet</span>
            ) : (
              <div className="flex items-center">
                {authorStack.map((name, i) => (
                  <span
                    key={`${name}-${i}`}
                    className="-ml-1.5 first:ml-0 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[10px] font-medium text-white ring-2 ring-white"
                    title={name}
                  >
                    {initialsFromName(name)}
                  </span>
                ))}
                {extraAuthors > 0 ? (
                  <span className="-ml-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-500 text-[10px] font-medium text-white ring-2 ring-white">
                    +{extraAuthors}
                  </span>
                ) : null}
              </div>
            )}
          </div>
          <span className="inline-flex shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {commentCount === null ? "…" : `${commentCount} comments`}
          </span>
        </div>
      </div>
    </div>
  );
}
