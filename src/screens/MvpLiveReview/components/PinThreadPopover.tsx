import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check, RotateCcw, X } from "lucide-react";
import type { Comment } from "../types";
import { formatRelative } from "../lib/formatRelative";

const CARD_W = 288;
const CARD_H = 220;


function initials(name: string) {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return "?";
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
  return (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

export interface PinThreadPopoverProps {
  comment: Comment;
  replies: Comment[];
  anchorXPx: number;
  anchorYPx: number;
  xPercent: number;
  yPercent: number;
  onReply: (text: string) => void | Promise<void>;
  onResolve: () => void | Promise<void>;
  onClose: () => void;
}

export function PinThreadPopover({
  comment,
  replies,
  anchorXPx,
  anchorYPx,
  xPercent,
  yPercent,
  onReply,
  onResolve,
  onClose,
}: PinThreadPopoverProps) {
  const [replyText, setReplyText] = useState("");
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const reduceMotion = useReducedMotion();
  const resolved = comment.status === "resolved";

  const shiftLeft = xPercent > 60 ? CARD_W + 8 : 0;
  const shiftUp = yPercent > 55 ? CARD_H + 12 : 0;
  const left = Math.max(8, anchorXPx - shiftLeft);
  const top = Math.max(8, anchorYPx - shiftUp);

  useEffect(() => {
    replyRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const submitReply = () => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    void Promise.resolve(onReply(trimmed));
    setReplyText("");
  };

  const onReplyKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitReply();
    }
  };

  return (
    <motion.div
      className="pointer-events-auto absolute z-40 w-72 max-w-[calc(100%-16px)] rounded-xl border border-slate-200 bg-white shadow-sm"
      style={{ left, top }}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.15, ease: "easeOut" }
      }
      onClick={(e: ReactMouseEvent) => e.stopPropagation()}
      onPointerDown={(e: ReactPointerEvent) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 px-3 py-2">
        <div className="flex min-w-0 gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[10px] font-semibold text-white">
            {initials(comment.author_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">
              {comment.author_name}
            </p>
            <p
              className="text-[11px] text-slate-400"
              title={formatRelative(comment.created_at).full}
            >
              {formatRelative(comment.created_at).label}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={resolved ? "Mark open" : "Mark resolved"}
            onClick={() => void Promise.resolve(onResolve())}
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
            aria-label="Close thread"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
      <div className="max-h-[140px] overflow-y-auto px-3 py-2">
        <p
          className={[
            "text-sm text-slate-700",
            resolved ? "line-through opacity-60" : "",
          ].join(" ")}
        >
          {comment.text}
        </p>
        {replies.length > 0 ? (
          <ul className="mt-2 space-y-2 border-t border-slate-100 pt-2">
            {replies.map((r) => (
              <li key={r.id} className="text-xs text-slate-600">
                <span className="font-medium text-slate-800">
                  {r.author_name}
                </span>
                {": "}
                {r.text}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="border-t border-slate-100 px-3 py-2">
        <div className="flex items-end gap-2">
          <textarea
            ref={replyRef}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={onReplyKeyDown}
            rows={1}
            placeholder="Reply…"
            className="min-h-[36px] max-h-[80px] w-0 min-w-0 flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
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
      </div>
    </motion.div>
  );
}
