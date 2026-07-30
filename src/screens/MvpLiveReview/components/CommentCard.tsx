import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  Check,
  Link2,
  MoreHorizontal,
  Pencil,
  RotateCcw,
} from "lucide-react";
import type { Comment, Reaction } from "../types";
import { formatRelative } from "../lib/formatRelative";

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
] as const;

export interface CommentCardProps {
  comment: Comment;
  currentUser: string;
  reactions: Reaction[];
  repliesCount: number;
  onToggleEmoji: (commentId: string, emoji: string) => void;
  onCopyCommentLink?: (
    comment: Comment,
  ) => "success" | "manual" | "error" | Promise<"success" | "manual" | "error">;
  onResolve: (id: string) => void;
  onEditComment?: (id: string, text: string) => void | Promise<void>;
  onActivatePin?: () => void;
  isHighlighted: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  cardRef: (el: HTMLDivElement | null) => void;
}

export function CommentCard({
  comment,
  currentUser,
  reactions,
  repliesCount,
  onToggleEmoji,
  onCopyCommentLink,
  onResolve,
  onEditComment,
  onActivatePin,
  isHighlighted,
  onMouseEnter,
  onMouseLeave,
  cardRef,
}: CommentCardProps) {
  const reduceMotion = useReducedMotion();
  const resolved = comment.status === "resolved";
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(comment.text ?? "");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editing) setDraftText(comment.text ?? "");
  }, [comment.text, editing]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e: MouseEvent) => {
      const el = menuRef.current;
      if (el && !el.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  const grouped = useMemo(() => {
    const map = new Map<string, { count: number; mine: boolean }>();
    for (const reaction of reactions) {
      const mine = reaction.author_name === currentUser;
      const prev = map.get(reaction.emoji);
      if (prev) {
        map.set(reaction.emoji, {
          count: prev.count + 1,
          mine: prev.mine || mine,
        });
      } else {
        map.set(reaction.emoji, { count: 1, mine });
      }
    }
    return map;
  }, [reactions, currentUser]);

  const saveEdit = () => {
    const next = draftText.trim();
    if (!next || !onEditComment) return;
    void Promise.resolve(onEditComment(comment.id, next));
    setEditing(false);
  };

  const onDraftKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setDraftText(comment.text ?? "");
      setEditing(false);
    }
  };

  const handleCopyLink = async () => {
    if (!onCopyCommentLink) return;
    await Promise.resolve(onCopyCommentLink(comment));
  };

  return (
    <motion.div
      layout
      ref={cardRef}
      initial={reduceMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: resolved ? 0.45 : 1, x: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, x: 24 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 420,
              damping: 32,
              opacity: { duration: 0.3, ease: "easeOut" },
            }
      }
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={[
        "border-b border-slate-100 px-3 py-3 transition last:border-b-0",
        isHighlighted
          ? "bg-slate-100"
          : "hover:bg-slate-50",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onActivatePin?.()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onActivatePin?.();
            }
          }}
          className="min-w-0 flex-1 cursor-pointer rounded-lg px-1 py-0.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <p className="text-sm font-semibold text-slate-900">
            {comment.author_name}
          </p>
          <p
            className="text-[11px] text-slate-400"
            title={formatRelative(comment.created_at).full}
          >
            {formatRelative(comment.created_at).label}
          </p>

          {editing ? (
            <div className="mt-2 flex flex-col gap-2">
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
                  onClick={(e) => {
                    e.stopPropagation();
                    setDraftText(comment.text ?? "");
                    setEditing(false);
                  }}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  aria-label="Save edit"
                  disabled={!draftText.trim()}
                  onClick={(e) => {
                    e.stopPropagation();
                    saveEdit();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-slate-900 transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          ) : (
            comment.text ? (
              <p
                className={[
                  "mt-1 text-sm text-slate-700",
                  resolved ? "line-through" : "",
                ].join(" ")}
              >
                {comment.text}
              </p>
            ) : null
          )}
        </div>

        <div className="relative flex shrink-0 items-center gap-1" ref={menuRef}>
          <button
            type="button"
            aria-label={resolved ? "Mark open" : "Mark resolved"}
            onClick={(e) => {
              e.stopPropagation();
              onResolve(comment.id);
            }}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            {resolved ? (
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Check className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            aria-label="More actions"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {menuOpen ? (
            <div className="absolute right-0 top-full z-20 mt-1 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
              {onCopyCommentLink ? (
                <button
                  type="button"
                  onClick={() => {
                    void handleCopyLink();
                    setMenuOpen(false);
                  }}
                  className="mb-1 inline-flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                >
                  <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Copy direct link
                </button>
              ) : null}
              {onEditComment ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                    setDraftText(comment.text ?? "");
                    setMenuOpen(false);
                  }}
                  className="mb-2 inline-flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Edit comment
                </button>
              ) : null}
              <div className="rounded-md border border-slate-100 bg-slate-50 p-2">
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  Reactions
                </p>
                <div className="flex flex-wrap gap-1">
                  {EMOJI_PICKER_SET.map((emoji) => {
                    const group = grouped.get(emoji);
                    return (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => onToggleEmoji(comment.id, emoji)}
                        className={[
                          "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs transition",
                          group?.mine
                            ? "border-amber-300 bg-amber-100 text-slate-900"
                            : "border-slate-200 bg-white hover:bg-slate-50",
                        ].join(" ")}
                      >
                        <span>{emoji}</span>
                        {group?.count ? (
                          <span className="text-[10px] text-slate-500">
                            {group.count}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-2 border-t border-slate-100 pt-2">
        <button
          type="button"
          onClick={() => onActivatePin?.()}
          className="text-xs font-medium text-amber-600 transition hover:text-amber-700"
        >
          {repliesCount > 0
            ? `${repliesCount} repl${repliesCount === 1 ? "y" : "ies"}`
            : "Reply"}
        </button>
      </div>
    </motion.div>
  );
}
