import { motion, useReducedMotion } from "motion/react";
import type { Comment } from "../types";

const PREVIEW_MAX = 80;

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface PinMarkerProps {
  comment: Comment;
  index: number;
  isHighlighted?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
}

export function PinMarker({
  comment,
  index,
  isHighlighted = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: PinMarkerProps) {
  const reduceMotion = useReducedMotion();
  const isResolved = comment.status === "resolved";
  const authorInitials = initialsFromName(comment.author_name);

  const springTransition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 400, damping: 17 };

  return (
    <motion.div
      className="pointer-events-auto absolute z-20"
      style={{
        left: `${comment.x_percent}%`,
        top: `${comment.y_percent}%`,
        transform: "translate(-50%, -50%)",
      }}
      initial={reduceMotion ? false : { scale: 0 }}
      animate={{ scale: 1 }}
      transition={springTransition}
      whileHover={reduceMotion ? undefined : { scale: 1.2 }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="group relative flex flex-col items-center">
        <button
          type="button"
          aria-label={`Comment ${index + 1} from ${comment.author_name}`}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          className={[
            "flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-[10px] font-semibold shadow-sm transition",
            isResolved
              ? "bg-slate-300 text-slate-500 opacity-60"
              : "bg-amber-400 text-slate-900",
            isHighlighted ? "ring-2 ring-amber-500 ring-offset-1 ring-offset-white" : "",
          ].join(" ")}
        >
          {authorInitials}
        </button>
        <div
          className="pointer-events-none absolute bottom-full mb-1 hidden max-w-[220px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-left text-xs text-slate-700 shadow-sm group-hover:block"
          role="tooltip"
        >
          <p className="mb-0.5 font-medium text-slate-800">{comment.author_name}</p>
          <p>{truncate(comment.text ?? "No details added", PREVIEW_MAX)}</p>
        </div>
      </div>
    </motion.div>
  );
}
