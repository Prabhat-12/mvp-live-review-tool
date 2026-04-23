import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { COMMENT_TYPES, type CommentCreateInput, type CommentType } from "../types";

const REVIEWER_STORAGE_KEY = "reviewer_name";

export interface CommentPopoverProps {
  x: number;
  y: number;
  xPercent: number;
  yPercent: number;
  pageUrl: string;
  onSubmit: (data: CommentCreateInput) => void;
  onClose: () => void;
}

const CARD_W = 288;
const CARD_H = 56;

export function CommentPopover({
  x,
  y,
  xPercent,
  yPercent,
  pageUrl,
  onSubmit,
  onClose,
}: CommentPopoverProps) {
  const [text, setText] = useState("");
  const [commentType, setCommentType] = useState<CommentType>("suggestion");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const reduceMotion = useReducedMotion();

  const shiftLeft = xPercent > 65 ? CARD_W + 8 : 0;
  const shiftUp = yPercent > 75 ? CARD_H + 12 : 0;
  const left = Math.max(8, x - shiftLeft);
  const top = Math.max(8, y - shiftUp);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const author_name =
      typeof localStorage !== "undefined"
        ? localStorage.getItem(REVIEWER_STORAGE_KEY) ?? "Anonymous"
        : "Anonymous";
    onSubmit({
      author_name,
      text: trimmed,
      comment_type: commentType,
      x_percent: xPercent,
      y_percent: yPercent,
      page_url: pageUrl.trim() || undefined,
      status: "open",
    });
    onClose();
  };

  const onTextareaKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = Boolean(text.trim());

  return (
    <motion.div
      className="pointer-events-auto absolute z-30 w-72 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
      style={{ left, top }}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.15, ease: "easeOut" }
      }
      onClick={(e: ReactMouseEvent) => e.stopPropagation()}
      onPointerDown={(e: ReactPointerEvent) => e.stopPropagation()}
    >
      <div className="mb-2 flex flex-wrap gap-1">
        {COMMENT_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setCommentType(type)}
            className={[
              "rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize transition",
              commentType === type
                ? "border-amber-400 bg-amber-100 text-slate-900"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            ].join(" ")}
          >
            {type}
          </button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onTextareaKeyDown}
          rows={1}
          placeholder="Add a comment…"
          className="min-h-[36px] max-h-[120px] w-0 min-w-0 flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
        />
        <button
          type="button"
          aria-label="Post comment"
          disabled={!canSend}
          onClick={submit}
          className={[
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition",
            canSend
              ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
              : "cursor-not-allowed bg-slate-200 text-slate-400",
          ].join(" ")}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </motion.div>
  );
}
