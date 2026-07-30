import { useEffect, useId, useMemo, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import toast from "react-hot-toast";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../lib/supabase";
import { isLikelyBlockedEmbedHost } from "../lib/embedHosts";

type CreateProjectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (projectId: string) => void;
};

function parseHttpUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    try {
      const u = new URL(`https://${trimmed}`);
      return u.toString();
    } catch {
      return null;
    }
  }
}

function isAcceptableReviewUrl(u: URL): boolean {
  const host = u.hostname.toLowerCase();
  if (host === "localhost") return true;
  return host.includes(".");
}

export function CreateProjectModal({
  isOpen,
  onClose,
  onCreated,
}: CreateProjectModalProps) {
  const { user } = useAuth();
  const titleId = useId();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");
  const [urlError, setUrlError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setUrl("");
      return;
    }
    setName("");
    setUrl("");
    setDescription("");
    setNameError("");
    setUrlError("");
    setSubmitting(false);
  }, [isOpen]);

  const embedWarning = useMemo(() => {
    const normalized = parseHttpUrl(url);
    if (!normalized) return null;
    try {
      const host = new URL(normalized).hostname;
      if (isLikelyBlockedEmbedHost(host)) {
        return "This site typically blocks iframe previews (X-Frame-Options / CSP). Netlify or Vercel preview URLs work best.";
      }
    } catch {
      return null;
    }
    return null;
  }, [url]);

  const fadeTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: [0, 0, 0.2, 1] as const };

  const panelTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: [0, 0, 0.2, 1] as const };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameError("");
    setUrlError("");

    const n = name.trim();
    if (!n) {
      setNameError("Project name is required.");
      return;
    }

    const normalizedUrl = parseHttpUrl(url);
    if (!normalizedUrl) {
      setUrlError("Please enter a valid URL including https://");
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(normalizedUrl);
    } catch {
      setUrlError("Please enter a valid URL including https://");
      return;
    }

    if (!isAcceptableReviewUrl(parsedUrl)) {
      setUrlError("Please enter a valid URL including https://");
      return;
    }

    setSubmitting(true);
    const invite_token = crypto.randomUUID();
    const descTrim = description.trim();

    const { data, error } = await supabase
      .from("projects")
      .insert({
        name: n,
        url: normalizedUrl,
        description: descTrim.length > 0 ? descTrim : null,
        invite_token,
        status: "active",
        created_by: user?.id ?? null,
      })
      .select("id")
      .single();

    setSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    if (data?.id) {
      if (isLikelyBlockedEmbedHost(parsedUrl.hostname)) {
        toast(
          "Project created. This URL may not load in the preview — try a Netlify or Vercel deploy.",
          { duration: 5000 },
        );
      }
      onClose();
      onCreated(data.id as string);
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="mvp-create-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fadeTransition}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-lg rounded-xl bg-white shadow-xl"
            initial={
              reduceMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.95 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.95 }
            }
            transition={panelTransition}
            onClick={(ev: MouseEvent<HTMLDivElement>) => ev.stopPropagation()}
          >
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 id={titleId} className="text-sm font-semibold text-slate-900">
                New project
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Add a live URL for reviewers to annotate.
              </p>
            </div>
            <form onSubmit={(ev) => void handleSubmit(ev)}>
              <div className="max-h-[60vh] space-y-3 overflow-auto p-5">
                <div>
                  <label
                    htmlFor="mvp-create-name"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Project name
                  </label>
                  <input
                    id="mvp-create-name"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
                    placeholder="e.g. Checkout flow v2"
                    value={name}
                    onChange={(ev) => setName(ev.target.value)}
                    disabled={submitting}
                    autoComplete="off"
                  />
                  {nameError ? (
                    <p className="mt-1 text-xs text-red-800">{nameError}</p>
                  ) : null}
                </div>
                <div>
                  <label
                    htmlFor="mvp-create-url"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Live URL
                  </label>
                  <input
                    id="mvp-create-url"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
                    placeholder="https://your-preview.example.com"
                    value={url}
                    onChange={(ev) => setUrl(ev.target.value)}
                    disabled={submitting}
                    autoComplete="off"
                  />
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                    The site must allow iframe embedding. Preview deployments
                    (Netlify, Vercel) work best. Sites like Google, Anthropic,
                    and most banks block previews.
                  </p>
                  {embedWarning ? (
                    <p className="mt-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-slate-800">
                      {embedWarning}
                    </p>
                  ) : null}
                  {urlError ? (
                    <p className="mt-1 text-xs text-red-800">{urlError}</p>
                  ) : null}
                </div>
                <div>
                  <label
                    htmlFor="mvp-create-desc"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Description{" "}
                    <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    id="mvp-create-desc"
                    rows={3}
                    className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
                    placeholder="What should reviewers focus on?"
                    value={description}
                    onChange={(ev) => setDescription(ev.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-4">
                <button
                  type="button"
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={onClose}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-b-2 border-slate-900" />
                      Creating…
                    </>
                  ) : (
                    "Create project"
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
