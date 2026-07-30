import { useEffect, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, ExternalLink, Globe, RotateCcw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";
import type { Project } from "../hooks/useProject";
import { formatRelative } from "../lib/formatRelative";

type ProjectCardProps = {
  project: Project;
  onProjectUpdated: (nextAction: "archived" | "restored" | "removed") => void;
};

function extractDomain(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function isSameOriginPreview(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (typeof window !== "undefined" && parsed.origin === window.location.origin) {
      return true;
    }
    const host = parsed.hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  } catch {
    return true;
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
  const { user } = useAuth();
  const [commentCount, setCommentCount] = useState<number | null>(null);
  const [authorStack, setAuthorStack] = useState<string[]>([]);
  const [extraAuthors, setExtraAuthors] = useState(0);
  const [actionBusy, setActionBusy] = useState(false);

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
  const showIframePreview = !isSameOriginPreview(project.url);
  const meta = user?.user_metadata as Record<string, unknown> | undefined;
  const creatorLabel =
    (typeof meta?.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta?.name === "string" && meta.name.trim()) ||
    user?.email?.split("@")[0] ||
    "You";

  const openUrl = () => {
    window.open(project.url, "_blank", "noopener,noreferrer");
  };

  const setProjectStatus = async (next: "active" | "archived") => {
    setActionBusy(true);
    const { error } = await supabase
      .from("projects")
      .update({ status: next })
      .eq("id", project.id);
    setActionBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(next === "archived" ? "Project archived" : "Project restored");
    onProjectUpdated(next === "archived" ? "archived" : "restored");
  };

  const deleteProject = async () => {
    const ok = window.confirm(
      "Remove this archived project permanently? This also deletes its comments and reactions.",
    );
    if (!ok) return;
    setActionBusy(true);
    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id);
    setActionBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Archived project removed");
    onProjectUpdated("removed");
  };

  return (
    <div className="group relative flex h-full w-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-amber-300">
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/project/${project.id}`)}
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigate(`/project/${project.id}`);
          }
        }}
        className="flex flex-1 cursor-pointer flex-col gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        <div className="relative h-[120px] overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
          <div className="pointer-events-none absolute right-2 top-2 z-10 flex items-center gap-1">
            {!isActive ? (
              <button
                type="button"
                aria-label="Remove archived project"
                title="Remove archived project"
                disabled={actionBusy}
                onClick={(e) => {
                  e.stopPropagation();
                  void deleteProject();
                }}
                className="pointer-events-auto rounded-lg border border-slate-200 bg-white/95 p-1.5 text-slate-500 transition hover:bg-white hover:text-red-600 disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
            ) : null}
            <button
              type="button"
              aria-label={isActive ? "Archive project" : "Restore project"}
              title={isActive ? "Archive project" : "Restore project"}
              disabled={actionBusy}
              onClick={(e) => {
                e.stopPropagation();
                void setProjectStatus(isActive ? "archived" : "active");
              }}
              className="pointer-events-auto rounded-lg border border-slate-200 bg-white/95 p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-800 disabled:opacity-40"
            >
              {isActive ? (
                <Archive className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
          {showIframePreview ? (
            <iframe
              src={project.url}
              title={`Preview of ${project.name}`}
              aria-hidden
              tabIndex={-1}
              loading="lazy"
              className="pointer-events-none border-0"
              style={{
                width: "400%",
                height: "400%",
                transform: "scale(0.25)",
                transformOrigin: "top left",
              }}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
              <Globe
                className="h-6 w-6 text-slate-300"
                strokeWidth={1.75}
                aria-hidden
              />
              <p className="text-[11px] text-slate-400">
                Live preview unavailable for local URLs
              </p>
              <p className="truncate text-xs font-medium text-slate-500">
                {extractDomain(project.url)}
              </p>
            </div>
          )}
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
          <span title={formatRelative(project.created_at).full}>
            {formatRelative(project.created_at).label}
          </span>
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
