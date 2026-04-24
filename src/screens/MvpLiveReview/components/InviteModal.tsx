import { useCallback, useEffect, useId, useState, type MouseEvent as ReactMouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Copy, Link2, X } from "lucide-react";
import toast from "react-hot-toast";

export interface InviteModalProps {
  projectId: string;
  inviteToken: string | null;
}

export function InviteModal({ projectId, inviteToken }: InviteModalProps) {
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const inviteUrl =
    inviteToken && projectId
      ? `${window.location.origin}/mvp-review/join/${projectId}/${inviteToken}`
      : "";

  const copy = useCallback(async () => {
    if (!inviteUrl) {
      toast.error("This project has no invite link yet.");
      return;
    }
    setBusy(true);
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy link");
    } finally {
      setBusy(false);
    }
  }, [inviteUrl]);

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
        disabled={!inviteToken}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Link2 className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
        Invite reviewers
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="invite-backdrop"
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
                  Invite reviewers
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
              <div className="space-y-3 p-5">
                <p className="text-xs text-slate-600">
                  Share this link to give access:
                </p>
                <div className="flex items-stretch gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <p className="min-w-0 flex-1 break-all font-mono text-xs text-slate-700">
                    {inviteUrl || "—"}
                  </p>
                  <button
                    type="button"
                    aria-label="Copy link"
                    disabled={!inviteUrl || busy}
                    onClick={() => void copy()}
                    className="flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Copy className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  Reviewer enters a name, then joins directly into this project.
                </p>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-4">
                <button
                  type="button"
                  onClick={() => void copy()}
                  disabled={!inviteUrl || busy}
                  className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Copy link
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-50"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
