import { motion, useReducedMotion } from "motion/react";
import type { Comment } from "../types";

const PREVIEW_MAX = 80;

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

export interface PinMarkerProps {
  comment: Comment;
  index: number;
  isHighlighted?: boolean;
  showSonarRing?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
}

export function PinMarker({
  comment,
  index,
  isHighlighted = false,
  showSonarRing = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: PinMarkerProps) {
  const reduceMotion = useReducedMotion();
  const isResolved = comment.status === "resolved";
  const displayNumber = index + 1;

  const entryTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] as const };

  const colorTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: "easeOut" as const };

  return (
    <motion.div
      className="pointer-events-auto absolute z-20"
      style={{
        left: `${comment.x_percent}%`,
        top: `${comment.y_percent}%`,
        transform: "translate(-50%, -100%)",
      }}
      initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
      animate={
        reduceMotion
          ? { scale: 1, opacity: isResolved ? 0.5 : 1 }
          : { scale: [0, 1.3, 1], opacity: isResolved ? 0.5 : 1 }
      }
      transition={entryTransition}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="group relative flex flex-col items-center">
        {showSonarRing && !reduceMotion ? (
          <motion.span
            className="pointer-events-none absolute left-1/2 top-3.5 z-0 -translate-x-1/2 rounded-full border-2 border-amber-400"
            initial={{ width: 28, height: 28, opacity: 0.6 }}
            animate={{ width: 52, height: 52, opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            aria-hidden
          />
        ) : null}

        <motion.button
          type="button"
          aria-label={`Comment ${displayNumber} from ${comment.author_name}`}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          className={[
            "relative z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow-sm",
            isHighlighted ? "ring-2 ring-amber-500 ring-offset-1 ring-offset-white" : "",
          ].join(" ")}
          style={{
            backgroundColor: isResolved ? "#9CA3AF" : "#F59E0B",
            color: "#ffffff",
          }}
          animate={{
            backgroundColor: isResolved ? "#9CA3AF" : "#F59E0B",
            scale: 1,
          }}
          whileHover={reduceMotion ? undefined : { scale: 1.15 }}
          transition={colorTransition}
        >
          <span className={isResolved ? "line-through" : ""}>{displayNumber}</span>
        </motion.button>

        <span
          className="relative z-10 -mt-px block h-0 w-0 border-x-[6px] border-t-[6px] border-x-transparent"
          style={{
            borderTopColor: isResolved ? "#9CA3AF" : "#F59E0B",
            opacity: isResolved ? 0.5 : 1,
          }}
          aria-hidden
        />

        <div
          className="pointer-events-none absolute bottom-full mb-2 hidden max-w-[220px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-left text-xs text-slate-700 shadow-sm group-hover:block"
          role="tooltip"
        >
          <p className="mb-0.5 font-medium text-slate-800">{comment.author_name}</p>
          <p>{truncate(comment.text ?? "No details added", PREVIEW_MAX)}</p>
        </div>
      </div>
    </motion.div>
  );
}
