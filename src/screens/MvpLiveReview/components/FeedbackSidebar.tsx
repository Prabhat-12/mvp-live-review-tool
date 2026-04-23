import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink } from "lucide-react";
import type { Comment, Reaction } from "../types";
import { AISummaryPanel } from "./AISummaryPanel";
import { CommentCard } from "./CommentCard";
import { InviteModal } from "./InviteModal";

export type CommentFilter = "all" | "open" | "resolved";

export interface FeedbackSidebarProps {
  projectId: string;
  currentUser: string;
  projectName: string;
  liveUrl: string;
  inviteToken: string | null;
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
}

export function FeedbackSidebar({
  projectId,
  currentUser,
  projectName,
  liveUrl,
  inviteToken,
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
}: FeedbackSidebarProps) {
  const [filter, setFilter] = useState<CommentFilter>("all");
  const [replyDraftId, setReplyDraftId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const top = comments.filter((c) => !c.parent_comment_id);
    if (filter === "open") return top.filter((c) => c.status === "open");
    if (filter === "resolved")
      return top.filter((c) => c.status === "resolved");
    return top;
  }, [comments, filter]);

  const topLevelCount = comments.filter((c) => !c.parent_comment_id).length;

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
            No comments yet. Use Comment mode on the canvas to add one.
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
