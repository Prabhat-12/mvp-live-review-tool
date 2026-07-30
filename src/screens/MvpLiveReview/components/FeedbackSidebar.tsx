import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckSquare,
  ChevronDown,
  Download,
  ExternalLink,
  ListFilter,
  PanelRightClose,
  PanelRightOpen,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import type { Comment, CommentType, Reaction } from "../types";
import { AISummaryPanel } from "./AISummaryPanel";
import { CommentCard } from "./CommentCard";
import { InviteModal } from "./InviteModal";

export type CommentFilter = "all" | "open" | "resolved";
type CommentTypeFilter = "all" | CommentType;
type ChecklistItem = { id: string; label: string; checked: boolean };

const FALLBACK_HOSTS_SB = new Set(["example.com", "www.example.com"]);
function isFallbackPageUrl(u: string): boolean {
  if (!u) return true;
  try {
    return FALLBACK_HOSTS_SB.has(new URL(u).hostname);
  } catch {
    return false;
  }
}

export interface FeedbackSidebarProps {
  projectId: string;
  currentUser: string;
  projectName: string;
  liveUrl: string;
  currentPageUrl: string;
  screenOnlyMode: boolean;
  onToggleScreenOnlyMode: () => void;
  inviteToken: string | null;
  presenceUsers: string[];
  checklistItems: ChecklistItem[];
  onToggleChecklistItem: (id: string) => void;
  comments: Comment[];
  loading: boolean;
  error: string | null;
  onResolveComment: (id: string) => void;
  onEditComment?: (id: string, text: string) => void | Promise<void>;
  getReplies: (parentId: string) => Comment[];
  hoveredCommentId: string | null;
  onHoverComment: (id: string | null) => void;
  registerCardRef: (id: string, el: HTMLDivElement | null) => void;
  getReactions: (commentId: string) => Reaction[];
  onToggleEmoji: (commentId: string, emoji: string) => void;
  onActivatePin: (id: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onCopyCommentLink: (
    comment: Comment,
  ) => "success" | "manual" | "error" | Promise<"success" | "manual" | "error">;
  onProjectNameChange?: (name: string) => void | Promise<void>;
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function FeedbackSidebar({
  projectId,
  currentUser,
  projectName,
  liveUrl,
  currentPageUrl,
  screenOnlyMode,
  onToggleScreenOnlyMode,
  inviteToken,
  presenceUsers,
  checklistItems,
  onToggleChecklistItem,
  comments,
  loading,
  error,
  onResolveComment,
  onEditComment,
  getReplies,
  hoveredCommentId,
  onHoverComment,
  registerCardRef,
  getReactions,
  onToggleEmoji,
  onActivatePin,
  isCollapsed,
  onToggleCollapse,
  onCopyCommentLink,
  onProjectNameChange,
}: FeedbackSidebarProps) {
  const [filter, setFilter] = useState<CommentFilter>("all");
  const [typeFilter, setTypeFilter] = useState<CommentTypeFilter>("all");
  const [showTypeMenu, setShowTypeMenu] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [editingProjectName, setEditingProjectName] = useState(false);
  const [projectNameDraft, setProjectNameDraft] = useState(projectName);
  const projectNameInputRef = useRef<HTMLInputElement>(null);
  const typeMenuRef = useRef<HTMLDivElement>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editingProjectName) setProjectNameDraft(projectName);
  }, [projectName, editingProjectName]);

  useEffect(() => {
    if (!editingProjectName) return;
    projectNameInputRef.current?.select();
  }, [editingProjectName]);

  const commitProjectName = () => {
    const trimmed = projectNameDraft.trim();
    setEditingProjectName(false);
    if (!trimmed || trimmed === projectName) return;
    void Promise.resolve(onProjectNameChange?.(trimmed));
  };

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (
        typeMenuRef.current &&
        !typeMenuRef.current.contains(event.target as Node)
      ) {
        setShowTypeMenu(false);
      }
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(event.target as Node)
      ) {
        setShowDownloadMenu(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const filtered = useMemo(() => {
    const top = comments.filter((c) => !c.parent_comment_id);
    const normalizedCurrent = currentPageUrl.trim().replace(/\/$/, "");
    const normalizedBase = liveUrl.trim().replace(/\/$/, "");
    const pageFiltered = !screenOnlyMode
      ? top
      : top.filter((c) => {
          const raw = (c.page_url ?? "").trim();
          // Legacy comments saved with example.com are treated as untagged (root-level).
          const tagged = raw && !isFallbackPageUrl(raw) ? raw.replace(/\/$/, "") : normalizedBase;
          return tagged === normalizedCurrent;
        });
    return pageFiltered.filter((c) => {
      if (filter === "open" && c.status !== "open") return false;
      if (filter === "resolved" && c.status !== "resolved") return false;
      if (typeFilter !== "all" && c.comment_type !== typeFilter) return false;
      return true;
    });
  }, [
    comments,
    filter,
    typeFilter,
    currentPageUrl,
    liveUrl,
    screenOnlyMode,
  ]);

  const pageFilteredTopLevel = useMemo(() => {
    const normalizedCurrent = currentPageUrl.trim().replace(/\/$/, "");
    const normalizedBase = liveUrl.trim().replace(/\/$/, "");
    const top = comments.filter((c) => !c.parent_comment_id);
    if (!screenOnlyMode) return top;
    return top.filter((c) => {
      const raw = (c.page_url ?? "").trim();
      // Legacy comments saved with example.com are treated as untagged (root-level).
      const tagged = raw && !isFallbackPageUrl(raw) ? raw.replace(/\/$/, "") : normalizedBase;
      return tagged === normalizedCurrent;
    });
  }, [comments, currentPageUrl, liveUrl, screenOnlyMode]);

  const topLevel = comments.filter((c) => !c.parent_comment_id);
  const topLevelCount = topLevel.length;
  const filteredCount = filtered.length;
  const openChecklistCount = checklistItems.filter((x) => !x.checked).length;

  const filterCounts = {
    all: pageFilteredTopLevel.length,
    open: pageFilteredTopLevel.filter((c) => c.status === "open").length,
    resolved: pageFilteredTopLevel.filter((c) => c.status === "resolved").length,
  };

  const exportRows = filtered.map((c) => ({
    id: c.id,
    type: c.comment_type ?? "",
    status: c.status,
    author: c.author_name,
    page: c.page_url ?? "",
    text: c.text,
    createdAt: c.created_at,
  }));

  const downloadText = (filename: string, text: string, mimeType: string) => {
    const blob = new Blob([text], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    if (exportRows.length === 0) {
      toast.error("No comments to export in current view.");
      return;
    }
    const escapeCsv = (value: string) =>
      `"${value.replace(/"/g, '""').replace(/\n/g, " ")}"`;
    const lines = [
      "comment_id,type,status,author,page_url,text,created_at",
      ...exportRows.map((row) =>
        [
          row.id,
          row.type,
          row.status,
          row.author,
          row.page,
          row.text ?? "",
          row.createdAt ?? "",
        ]
          .map((v) => escapeCsv(v))
          .join(","),
      ),
    ];
    downloadText(
      `${projectName.replace(/\s+/g, "-").toLowerCase()}-review-export.csv`,
      lines.join("\n"),
      "text/csv;charset=utf-8",
    );
    toast.success("CSV export downloaded");
  };

  const exportMarkdown = () => {
    if (exportRows.length === 0) {
      toast.error("No comments to export in current view.");
      return;
    }
    const lines = [
      `# ${projectName} - Review Export`,
      "",
      `Generated: ${new Date().toISOString()}`,
      `Total comments: ${exportRows.length}`,
      "",
      "## Items",
      "",
      ...exportRows.map(
        (row, i) =>
          `${i + 1}. **${row.type || "untyped"}** · **${row.status}** · ${row.author}\n   - Screen: ${row.page || "n/a"}\n   - Created: ${row.createdAt}\n   - Comment: ${row.text}`,
      ),
      "",
    ];
    downloadText(
      `${projectName.replace(/\s+/g, "-").toLowerCase()}-review-export.md`,
      lines.join("\n"),
      "text/markdown;charset=utf-8",
    );
    toast.success("Markdown export downloaded");
  };

  return (
    <aside
      className={[
        "flex h-full min-h-0 flex-shrink-0 flex-col border-l border-slate-200 bg-white transition-[width] duration-200",
        isCollapsed ? "w-10" : "w-80",
      ].join(" ")}
    >
      {isCollapsed ? (
        <div className="p-1.5">
          <button
            type="button"
            aria-label="Expand sidebar"
            onClick={onToggleCollapse}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <PanelRightOpen className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      ) : (
        <>
          <div className="flex-shrink-0 border-b border-slate-200 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {editingProjectName && onProjectNameChange ? (
                  <input
                    ref={projectNameInputRef}
                    type="text"
                    value={projectNameDraft}
                    onChange={(e) => setProjectNameDraft(e.target.value)}
                    onBlur={commitProjectName}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitProjectName();
                      if (e.key === "Escape") {
                        setProjectNameDraft(projectName);
                        setEditingProjectName(false);
                      }
                    }}
                    aria-label="Edit project name"
                    className="w-full rounded-lg border border-amber-400 bg-white px-2 py-1 text-sm font-semibold text-slate-900 outline-none"
                  />
                ) : (
                  <h2
                    className={[
                      "truncate text-sm font-semibold text-slate-900",
                      onProjectNameChange ? "cursor-pointer rounded px-1 hover:bg-slate-50" : "",
                    ].join(" ")}
                    onClick={() => {
                      if (!onProjectNameChange) return;
                      setEditingProjectName(true);
                    }}
                    onKeyDown={(e) => {
                      if (!onProjectNameChange) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setEditingProjectName(true);
                      }
                    }}
                    role={onProjectNameChange ? "button" : undefined}
                    tabIndex={onProjectNameChange ? 0 : undefined}
                  >
                    {projectName}
                  </h2>
                )}
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 text-xs text-slate-500 transition hover:text-amber-500"
                >
                  <ExternalLink
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  <span className="truncate">{liveUrl}</span>
                </a>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <div className="relative" ref={downloadMenuRef}>
                  <button
                    type="button"
                    onClick={() => setShowDownloadMenu((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Download
                    <ChevronDown className="h-3 w-3" strokeWidth={1.75} />
                  </button>
                  {showDownloadMenu ? (
                    <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                      <button
                        type="button"
                        onClick={() => {
                          exportCsv();
                          setShowDownloadMenu(false);
                        }}
                        className="w-full rounded-md px-2 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                      >
                        Export as CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportMarkdown();
                          setShowDownloadMenu(false);
                        }}
                        className="w-full rounded-md px-2 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                      >
                        Export as Markdown
                      </button>
                    </div>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label="Collapse sidebar"
                  onClick={onToggleCollapse}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 transition hover:bg-slate-50"
                >
                  <PanelRightClose className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <InviteModal projectId={projectId} inviteToken={inviteToken} />
              <AISummaryPanel comments={comments} />
              <div className="flex items-center gap-2 px-3 py-1.5">
                <Users
                  className="h-3.5 w-3.5 shrink-0 text-slate-500"
                  strokeWidth={1.75}
                />
                <span className="text-[11px] text-slate-500">Live now:</span>
                {presenceUsers.length === 0 ? (
                  <span className="text-[11px] text-slate-400">No one</span>
                ) : (
                  <div className="flex items-center">
                    {presenceUsers.slice(0, 4).map((name, index) => (
                      <span
                        key={`${name}-${index}`}
                        title={name}
                        className="-ml-2 first:ml-0 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[10px] font-medium text-white ring-2 ring-white"
                      >
                        {initialsFromName(name)}
                      </span>
                    ))}
                    {presenceUsers.length > 4 ? (
                      <span className="-ml-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-500 text-[10px] font-medium text-white ring-2 ring-white">
                        +{presenceUsers.length - 4}
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onToggleScreenOnlyMode}
                  title={
                    screenOnlyMode
                      ? "Showing comments pinned to this URL only — click to show all screens"
                      : "Showing comments from all screens — click to filter to this screen only"
                  }
                  className={[
                    "flex-1 rounded-md border px-2 py-1.5 text-xs font-medium transition",
                    screenOnlyMode
                      ? "border-amber-400 bg-amber-100 text-slate-900"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
                  ].join(" ")}
                >
                  {screenOnlyMode ? "This screen only" : "All screens"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowChecklist((v) => !v)}
                  title="Manual review checklist - tracks heuristics per project"
                  className={[
                    "inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs transition",
                    openChecklistCount === 0 && checklistItems.length > 0
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
                  ].join(" ")}
                >
                  <CheckSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {openChecklistCount === 0 && checklistItems.length > 0
                    ? "Checklist ✓"
                    : `Checklist (${openChecklistCount})`}
                </button>
              </div>
              {showChecklist ? (
                <div className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2">
                  {checklistItems.map((item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-xs text-slate-700 hover:bg-white"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => onToggleChecklistItem(item.id)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-shrink-0 items-center gap-1 border-b border-slate-100 px-2 py-2">
            {(
              [
                ["all", "All"],
                ["open", "Open"],
                ["resolved", "Resolved"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={[
                  "flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition",
                  filter === key
                    ? "bg-amber-100 text-slate-900"
                    : "text-slate-600 hover:bg-slate-100",
                ].join(" ")}
              >
                {label}
                {filterCounts[key] > 0 ? (
                  <span
                    className={[
                      "ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                      filter === key
                        ? "bg-amber-200 text-slate-800"
                        : "bg-slate-100 text-slate-500",
                    ].join(" ")}
                  >
                    {filterCounts[key]}
                  </span>
                ) : null}
              </button>
            ))}
            <div className="relative ml-auto" ref={typeMenuRef}>
              <button
                type="button"
                aria-label="Filter by type"
                onClick={() => setShowTypeMenu((v) => !v)}
                className="relative rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100"
              >
                <ListFilter className="h-4 w-4" strokeWidth={1.75} />
                {typeFilter !== "all" ? (
                  <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-amber-400" />
                ) : null}
              </button>
              {showTypeMenu ? (
                <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
                  {(
                    [
                      ["all", "All types"],
                      ["bug", "Bug"],
                      ["suggestion", "Suggestion"],
                      ["question", "Question"],
                      ["blocker", "Blocker"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setTypeFilter(key);
                        setShowTypeMenu(false);
                      }}
                      className={[
                        "mb-1 w-full rounded-md px-2 py-1.5 text-left text-xs font-medium transition last:mb-0",
                        typeFilter === key
                          ? "bg-amber-100 text-slate-900"
                          : "text-slate-600 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="mb-2 flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="h-2.5 w-20 rounded bg-slate-100" />
                    <div className="h-2 w-12 rounded bg-slate-100" />
                  </div>
                  <div className="flex gap-1">
                    <div className="h-7 w-7 rounded-lg bg-slate-100" />
                    <div className="h-7 w-7 rounded-lg bg-slate-100" />
                  </div>
                </div>
                <div className="mb-1.5 h-2.5 w-full rounded bg-slate-100" />
                <div className="h-2.5 w-4/5 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : null}
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-800">
            {error}
          </p>
        ) : null}
        {!loading && !error && topLevelCount === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No comments yet. Click on the app to get started.
          </p>
        ) : null}
        {!loading && !error && topLevelCount > 0 && filteredCount === 0 ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <p className="text-xs text-slate-500">
              No comments match the active filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setTypeFilter("all");
              }}
              className="text-xs font-medium text-amber-600 transition hover:text-amber-700"
            >
              Clear filters
            </button>
          </div>
        ) : null}
        <AnimatePresence initial={false} mode="popLayout">
          {filtered.map((c) => (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.15 }}
            >
              <CommentCard
                comment={c}
                currentUser={currentUser}
                reactions={getReactions(c.id)}
                repliesCount={getReplies(c.id).length}
                onToggleEmoji={onToggleEmoji}
                onCopyCommentLink={onCopyCommentLink}
                onResolve={onResolveComment}
                onEditComment={onEditComment}
                onActivatePin={() => onActivatePin(c.id)}
                isHighlighted={hoveredCommentId === c.id}
                onMouseEnter={() => onHoverComment(c.id)}
                onMouseLeave={() => onHoverComment(null)}
                cardRef={(el) => registerCardRef(c.id, el)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
          </div>
        </>
      )}
    </aside>
  );
}
