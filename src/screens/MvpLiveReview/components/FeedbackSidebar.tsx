import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckSquare, Download, ExternalLink, Users } from "lucide-react";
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
  onThreadReply: (parent: Comment, text: string) => void | Promise<void>;
  getReplies: (parentId: string) => Comment[];
  hoveredCommentId: string | null;
  onHoverComment: (id: string | null) => void;
  registerCardRef: (id: string, el: HTMLDivElement | null) => void;
  getReactions: (commentId: string) => Reaction[];
  onToggleEmoji: (commentId: string, emoji: string) => void;
  onCopyCommentLink: (
    comment: Comment,
  ) => "success" | "manual" | "error" | Promise<"success" | "manual" | "error">;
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
  onThreadReply,
  getReplies,
  hoveredCommentId,
  onHoverComment,
  registerCardRef,
  getReactions,
  onToggleEmoji,
  onCopyCommentLink,
}: FeedbackSidebarProps) {
  const [filter, setFilter] = useState<CommentFilter>("all");
  const [typeFilter, setTypeFilter] = useState<CommentTypeFilter>("all");
  const [replyDraftId, setReplyDraftId] = useState<string | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);

  const filtered = useMemo(() => {
    const normalizedCurrent = currentPageUrl.trim().replace(/\/$/, "");
    const top = comments.filter((c) => !c.parent_comment_id);
    return top.filter((c) => {
      if (screenOnlyMode) {
        const raw = (c.page_url ?? "").trim();
        // Legacy comments saved with example.com are treated as untagged (root-level).
        const tagged = raw && !isFallbackPageUrl(raw) ? raw.replace(/\/$/, "") : normalizedCurrent;
        if (tagged !== normalizedCurrent) return false;
      }
      if (filter === "open" && c.status !== "open") return false;
      if (filter === "resolved" && c.status !== "resolved") return false;
      if (typeFilter !== "all" && c.comment_type !== typeFilter) return false;
      return true;
    });
  }, [comments, filter, typeFilter, currentPageUrl, screenOnlyMode]);

  const topLevelCount = comments.filter((c) => !c.parent_comment_id).length;
  const filteredCount = filtered.length;
  const openChecklistCount = checklistItems.filter((x) => !x.checked).length;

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
          row.text,
          row.createdAt,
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
    <aside className="flex h-full min-h-0 w-80 flex-shrink-0 flex-col border border-slate-200 bg-white shadow-sm">
      <div className="flex-shrink-0 border-b border-slate-200 p-4">
        <h2 className="text-sm font-semibold text-slate-900">{projectName}</h2>
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex max-w-full items-center gap-1 text-xs text-slate-500 transition hover:text-amber-500"
        >
          <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          <span className="truncate">{liveUrl}</span>
        </a>
        <div className="mt-3 flex flex-col gap-2">
          <InviteModal projectId={projectId} inviteToken={inviteToken} />
          <AISummaryPanel comments={comments} />
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] text-slate-600">
            <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="truncate">
              {presenceUsers.length > 0
                ? `Live now: ${presenceUsers.join(", ")}`
                : "No active reviewers detected"}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onToggleScreenOnlyMode}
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
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50"
            >
              <CheckSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
              QA ({openChecklistCount})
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
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              CSV
            </button>
            <button
              type="button"
              onClick={exportMarkdown}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              Markdown
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 gap-1 border-b border-slate-100 px-2 py-2">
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
          </button>
        ))}
      </div>
      <div className="flex flex-shrink-0 gap-1 border-b border-slate-100 px-2 py-2">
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
            onClick={() => setTypeFilter(key)}
            className={[
              "rounded-md px-2 py-1 text-[11px] font-medium transition",
              typeFilter === key
                ? "bg-amber-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-100",
            ].join(" ")}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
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
          <p className="py-6 text-center text-xs text-slate-500">
            No comments match the active filters.
          </p>
        ) : null}
        <AnimatePresence initial={false} mode="popLayout">
          {filtered.map((c) => (
            <motion.div
              key={c.id}
              layout
              className="mb-2 last:mb-0"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.15 }}
            >
              <CommentCard
                comment={c}
                currentUser={currentUser}
                reactions={getReactions(c.id)}
                replies={getReplies(c.id)}
                onToggleEmoji={onToggleEmoji}
                onCopyCommentLink={onCopyCommentLink}
                onResolve={onResolveComment}
                onEditComment={onEditComment}
                onRequestReply={() =>
                  setReplyDraftId((id) => (id === c.id ? null : c.id))
                }
                replyComposerOpen={replyDraftId === c.id}
                onReplySubmit={(text) => {
                  void Promise.resolve(onThreadReply(c, text));
                  setReplyDraftId(null);
                }}
                onCancelReply={() => setReplyDraftId(null)}
                isHighlighted={hoveredCommentId === c.id}
                onMouseEnter={() => onHoverComment(c.id)}
                onMouseLeave={() => onHoverComment(null)}
                cardRef={(el) => registerCardRef(c.id, el)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </aside>
  );
}
