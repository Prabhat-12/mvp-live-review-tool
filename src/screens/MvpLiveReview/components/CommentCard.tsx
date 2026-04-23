import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check, Link2, Pencil, Plus, RotateCcw } from "lucide-react";
import type { Comment, Reaction } from "../types";

const EMOJI_PICKER_SET = [
  "👍",
  "👎",
  "❤️",
  "🔥",
  "✨",
  "🎉",
  "😀",
  "😕",
  "😮",
  "🤔",
  "💡",
  "❓",
  "❌",
  "✅",
  "⚠️",
  "🐛",
  "📝",
  "🚀",
  "👀",
  "💯",
  "🙏",
  "⏱️",
  "🧭",
  "📱",
  "🖥️",
  "♿",
  "🎨",
  "📐",
  "🔒",
  "🔓",
] as const;

function formatTime(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export interface CommentCardProps {
  comment: Comment;
  currentUser: string;
  reactions: Reaction[];
  replies: Comment[];
  onToggleEmoji: (commentId: string, emoji: string) => void;
  onCopyCommentLink?: (
    comment: Comment,
  ) => "success" | "manual" | "error" | Promise<"success" | "manual" | "error">;
  onResolve: (id: string) => void;
  onEditComment?: (id: string, text: string) => void | Promise<void>;
  onRequestReply?: () => void;
  replyComposerOpen?: boolean;
  onReplySubmit?: (text: string) => void | Promise<void>;
  onCancelReply?: () => void;
  isHighlighted: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  cardRef: (el: HTMLDivElement | null) => void;
}

export function CommentCard({
  comment,
  currentUser,
  reactions,
  replies,
  onToggleEmoji,
  onCopyCommentLink,
  onResolve,
  onEditComment,
  onRequestReply,
  replyComposerOpen = false,
  onReplySubmit,
  onCancelReply,
  isHighlighted,
  onMouseEnter,
  onMouseLeave,
  cardRef,
}: CommentCardProps) {
  const reduceMotion = useReducedMotion();
  const resolved = comment.status === "resolved";
  const [host, setHost] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(comment.text);
  const [replyText, setReplyText] = useState("");
  const [copyState, setCopyState] = useState<
    "idle" | "success" | "manual" | "error"
  >("idle");
  const pickerWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!comment.page_url) {
      setHost(null);
      return;
    }
    try {
      setHost(new URL(comment.page_url).hostname);
    } catch {
      setHost(comment.page_url.slice(0, 48));
    }
  }, [comment.page_url]);

  useEffect(() => {
    if (!editing) setDraftText(comment.text);
  }, [comment.text, editing]);

  useEffect(() => {
    if (!pickerOpen) return;
    const onDoc = (e: MouseEvent) => {
      const el = pickerWrapRef.current;
      if (el && !el.contains(e.target as Node)) setPickerOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [pickerOpen]);

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 1400);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const grouped = useMemo(() => {
    const m = new Map<string, { count: number; mine: boolean }>();
    for (const r of reactions) {
      const prev = m.get(r.emoji);
      const mine = r.author_name === currentUser;
      if (prev) {
        m.set(r.emoji, {
          count: prev.count + 1,
          mine: prev.mine || mine,
        });
      } else {
        m.set(r.emoji, { count: 1, mine });
      }
    }
    return [...m.entries()].sort((a, b) => b[1].count - a[1].count);
  }, [reactions, currentUser]);

  const saveEdit = () => {
    const t = draftText.trim();
    if (!t || !onEditComment) return;
    void Promise.resolve(onEditComment(comment.id, t));
    setEditing(false);
  };

  const onDraftKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setDraftText(comment.text);
      setEditing(false);
    }
  };

  const submitReply = () => {
    const t = replyText.trim();
    if (!t || !onReplySubmit) return;
    void Promise.resolve(onReplySubmit(t));
    setReplyText("");
  };

  const handleCopyLink = async () => {
    if (!onCopyCommentLink) return;
    const result = await Promise.resolve(onCopyCommentLink(comment));
    setCopyState(result);
  };

  return (
    <motion.div
      layout
      ref={cardRef}
      initial={reduceMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, x: 24 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 420, damping: 32 }
      }
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={[
        "rounded-xl border bg-white p-3 transition",
        isHighlighted
          ? "border-amber-400 shadow-sm"
          : "border-slate-200 hover:border-slate-300",
        resolved ? "opacity-50" : "",
      ].join(" ")}
    >
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900">
            {comment.author_name}
          </p>
          <p className="text-[11px] text-slate-400">
            {formatTime(comment.created_at)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onCopyCommentLink ? (
            <button
              type="button"
              aria-label={
                copyState === "success"
                  ? "Comment link copied"
                  : copyState === "manual"
                    ? "Comment link ready for manual copy"
                  : copyState === "error"
                    ? "Comment link copy failed"
                    : "Copy direct comment link"
              }
              onClick={() => void handleCopyLink()}
              className={[
                "rounded-lg border bg-white p-1.5 transition",
                copyState === "success"
                  ? "border-emerald-300 text-emerald-700"
                  : copyState === "manual"
                    ? "border-amber-300 text-amber-700"
                  : copyState === "error"
                    ? "border-red-300 text-red-700"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800",
              ].join(" ")}
            >
              <Link2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ) : null}
          {onEditComment ? (
            <button
              type="button"
              aria-label="Edit comment"
              onClick={() => {
                setEditing((v) => !v);
                setDraftText(comment.text);
              }}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ) : null}
          <button
            type="button"
            aria-label={resolved ? "Mark open" : "Mark resolved"}
            onClick={() => onResolve(comment.id)}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            {resolved ? (
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Check className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>
      {editing ? (
        <div className="mb-2 flex flex-col gap-2">
          <textarea
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onKeyDown={onDraftKeyDown}
            rows={3}
            className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none focus:border-slate-300"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDraftText(comment.text);
                setEditing(false);
              }}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              aria-label="Save edit"
              disabled={!draftText.trim()}
              onClick={saveEdit}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-slate-900 transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      ) : (
        <p
          className={[
            "mb-2 text-sm text-slate-700",
            resolved ? "line-through" : "",
          ].join(" ")}
        >
          {comment.text}
        </p>
      )}
      {comment.comment_type ? (
        <span className="mb-2 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-700">
          {comment.comment_type}
        </span>
      ) : null}
      {copyState === "success" ? (
        <p className="mb-2 text-[11px] font-medium text-emerald-700">
          Link copied
        </p>
      ) : null}
      {copyState === "manual" ? (
        <p className="mb-2 text-[11px] font-medium text-amber-700">
          Copy from prompt
        </p>
      ) : null}
      {copyState === "error" ? (
        <p className="mb-2 text-[11px] font-medium text-red-700">
          Copy failed
        </p>
      ) : null}
      {host ? (
        <p
          className="mb-2 truncate text-[11px] text-slate-500"
          title={comment.page_url}
        >
          {host}
        </p>
      ) : null}

      <div className="relative flex flex-wrap items-center gap-1" ref={pickerWrapRef}>
        {grouped.map(([emoji, { count, mine }]) => (
          <button
            key={emoji}
            type="button"
            aria-label={`${emoji} reaction, ${count}`}
            aria-pressed={mine}
            onClick={() => onToggleEmoji(comment.id, emoji)}
            className={[
              "inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-xs transition",
              mine
                ? "border-amber-400 bg-amber-100 text-slate-900"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
            ].join(" ")}
          >
            <span>{emoji}</span>
            <span className="font-medium text-slate-700">{count}</span>
          </button>
        ))}
        <button
          type="button"
          aria-label="Add emoji reaction"
          onClick={() => setPickerOpen((o) => !o)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-500 transition hover:border-slate-400 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
        </button>
        {pickerOpen ? (
          <div className="absolute left-0 top-full z-10 mt-1 w-[200px] rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
            <div className="grid grid-cols-6 gap-1">
              {EMOJI_PICKER_SET.map((em) => (
                <button
                  key={em}
                  type="button"
                  className="flex h-8 items-center justify-center rounded-md text-lg transition hover:bg-slate-50"
                  onClick={() => {
                    onToggleEmoji(comment.id, em);
                    setPickerOpen(false);
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {replies.length > 0 ? (
        <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2">
          {replies.map((r) => (
            <li key={r.id} className="text-xs text-slate-600">
              <span className="font-medium text-slate-800">{r.author_name}</span>
              {": "}
              {r.text}
            </li>
          ))}
        </ul>
      ) : null}

      {onRequestReply ? (
        <div className="mt-2 border-t border-slate-100 pt-2">
          <button
            type="button"
            onClick={onRequestReply}
            className="text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            {replies.length > 0
              ? `${replies.length} repl${replies.length === 1 ? "y" : "ies"}`
              : "Reply"}
          </button>
          {replyComposerOpen && onReplySubmit ? (
            <div className="mt-2 flex items-end gap-2">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submitReply();
                  }
                  if (e.key === "Escape") {
                    e.preventDefault();
                    setReplyText("");
                    onCancelReply?.();
                  }
                }}
                rows={2}
                placeholder="Write a reply…"
                className="min-h-[48px] w-0 min-w-0 flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
              />
              <button
                type="button"
                aria-label="Send reply"
                disabled={!replyText.trim()}
                onClick={submitReply}
                className={[
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition",
                  replyText.trim()
                    ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
                    : "cursor-not-allowed bg-slate-200 text-slate-400",
                ].join(" ")}
              >
                <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </motion.div>
  );
}
