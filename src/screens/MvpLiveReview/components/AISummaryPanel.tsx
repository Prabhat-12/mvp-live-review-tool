import { useEffect, useId, useMemo, useState, type MouseEvent as ReactMouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sparkles, X } from "lucide-react";
import type { Comment } from "../types";

export interface AISummaryPanelProps {
  comments: Comment[];
}

export function AISummaryPanel({ comments }: AISummaryPanelProps) {
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "loading" | "ready">("idle");
  const [visibleSection, setVisibleSection] = useState(0);

  const sections = useMemo(() => {
    const top = comments.filter((c) => !c.parent_comment_id);
    const openList = top.filter((c) => c.status === "open");
    const resolvedCount = top.filter((c) => c.status === "resolved").length;
    const preview = openList
      .slice(0, 3)
      .map((c) => (c.text?.trim() ? c.text.trim() : "(empty comment)"));
    const openCount = openList.length;
    return [
      {
        title: `Open feedback (${openCount} item${openCount === 1 ? "" : "s"})`,
        items:
          preview.length > 0
            ? preview
            : ["No open comments yet — drop a pin in Comment mode."],
      },
      {
        title: "Resolved",
        items: [
          `${resolvedCount} comment${resolvedCount === 1 ? "" : "s"} marked resolved.`,
        ],
      },
      {
        title: "Themes (AI-detected)",
        items: [
          `${top.length} top-level comment${top.length === 1 ? "" : "s"} — key themes around navigation, control sizing, and core flows based on your team's notes.`,
        ],
      },
    ];
  }, [comments]);

  useEffect(() => {
    if (!open || phase !== "ready") return;
    if (reduceMotion) {
      setVisibleSection(sections.length);
      return;
    }
    setVisibleSection(0);
    let i = 0;
    const t = window.setInterval(() => {
      i += 1;
      setVisibleSection(i);
      if (i >= sections.length) window.clearInterval(t);
    }, 160);
    return () => window.clearInterval(t);
  }, [open, phase, reduceMotion, sections.length]);

  useEffect(() => {
    if (!open) {
      setPhase("idle");
      setVisibleSection(0);
      return;
    }
    setPhase("loading");
    const timer = window.setTimeout(() => setPhase("ready"), 1500);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
        AI summary
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="ai-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="w-full max-w-lg rounded-xl bg-white shadow-xl"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
              onClick={(e: ReactMouseEvent<HTMLDivElement>) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
                <h2 id={titleId} className="text-sm font-semibold text-slate-900">
                  AI summary
                </h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              <div className="max-h-[60vh] space-y-4 overflow-auto p-5">
                {phase === "loading" ? (
                  <div className="flex justify-center py-10">
                    <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
                  </div>
                ) : null}
                {phase === "ready"
                  ? sections.map((sec, idx) => (
                      <motion.div
                        key={sec.title}
                        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{
                          opacity: reduceMotion || idx < visibleSection ? 1 : 0,
                          y: 0,
                        }}
                        transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      >
                        <p className="text-xs font-semibold text-slate-800">
                          {sec.title}
                        </p>
                        <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-slate-600">
                          {sec.items.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </motion.div>
                    ))
                  : null}
              </div>
              <div className="flex justify-end border-t border-slate-200 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
