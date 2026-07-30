import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, MessageSquarePlus, Pencil, Pen, Radio, X } from "lucide-react";
import toast from "react-hot-toast";
import type { AnnotationPath, Comment, CommentCreateInput, PendingPin } from "../types";
import { CommentPopover } from "./CommentPopover";
import { PinMarker } from "./PinMarker";
import { PinThreadPopover } from "./PinThreadPopover";
import { AnnotationCanvas } from "./AnnotationCanvas.tsx";
import { isLikelyBlockedEmbedUrl } from "../lib/embedHosts";
import {
  createParentReadyMessage,
  getTrustedOrigin,
  parseRouteMessage,
} from "../lib/reviewIframeMessages";

const DRAW_COLORS: { hex: string; label: string }[] = [
  { hex: "#EF4444", label: "Red" },
  { hex: "#F59E0B", label: "Yellow" },
  { hex: "#3B82F6", label: "Blue" },
];

const FALLBACK_HOSTS = new Set(["example.com", "www.example.com"]);
const EMBED_PROBE_MS = 2500;

function isFallbackPageUrl(u: string | undefined): boolean {
  if (!u) return true;
  const trimmed = u.trim();
  if (!trimmed) return true;
  try {
    const host = new URL(trimmed).hostname;
    return FALLBACK_HOSTS.has(host);
  } catch {
    return false;
  }
}

function normalizePageUrl(u: string) {
  return u.trim().replace(/\/$/, "") || "";
}

/**
 * Pins show only when the comment's stored page_url matches the URL in the toolbar.
 * Untagged comments (or those saved with the fallback placeholder) are treated as
 * tagged at the iframe root.
 * Comments stored only as the project root are hidden once the toolbar is set to a
 * deeper path (e.g. /dashboard) so login-at-root pins do not appear on inner routes.
 */
function matchesCurrentPage(
  comment: Comment,
  current: string,
  iframeUrl: string,
) {
  const cur = normalizePageUrl(current);
  const base = normalizePageUrl(iframeUrl);
  const raw = comment.page_url?.trim();
  // Treat legacy example.com URLs the same as untagged.
  const tagged = raw && !isFallbackPageUrl(raw) ? normalizePageUrl(raw) : base;

  if (tagged === cur) return true;

  if (tagged === base && cur !== base) return false;

  return false;
}

export interface AppViewerProps {
  projectUrl: string;
  currentPageUrl: string;
  screenOnlyMode: boolean;
  onCurrentPageChange: (url: string) => void;
  comments: Comment[];
  currentUser: string;
  getReplies: (parentId: string) => Comment[];
  onCommentAdd: (data: CommentCreateInput) => void | Promise<void>;
  onThreadReply: (parent: Comment, text: string) => void | Promise<void>;
  onResolveComment: (id: string) => void | Promise<void>;
  requestedActivePinId?: string | null;
  onActivePinChange?: (id: string | null) => void;
  hoveredCommentId?: string | null;
  onPinHover?: (commentId: string) => void;
  onPinLeave?: () => void;
}

export function AppViewer({
  projectUrl,
  currentPageUrl,
  screenOnlyMode,
  onCurrentPageChange,
  comments,
  currentUser,
  getReplies,
  onCommentAdd,
  onThreadReply,
  onResolveComment,
  requestedActivePinId = null,
  onActivePinChange,
  hoveredCommentId = null,
  onPinHover,
  onPinLeave,
}: AppViewerProps) {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<"navigate" | "comment" | "draw">("navigate");
  const commentOn = mode === "comment";
  const drawOn = mode === "draw";
  const [drawColor, setDrawColor] = useState(DRAW_COLORS[0].hex);
  const [drawLivePath, setDrawLivePath] = useState<string | null>(null);
  const [pendingAnnotation, setPendingAnnotation] = useState<{
    d: string;
    x: number;
    y: number;
    xPercent: number;
    yPercent: number;
  } | null>(null);
  const [pendingPin, setPendingPin] = useState<PendingPin | null>(null);
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [threadAnchorPx, setThreadAnchorPx] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [routeSyncSource, setRouteSyncSource] = useState<
    "idle" | "live" | "manual"
  >("idle");
  const [editingUrl, setEditingUrl] = useState(false);
  const [draftUrl, setDraftUrl] = useState("");
  const [commentCursor, setCommentCursor] = useState<{ x: number; y: number } | null>(
    null,
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const drawIsDrawingRef = useRef(false);
  const drawPathRef = useRef<string | null>(null);
  const previousModeRef = useRef<"navigate" | "comment" | "draw">("navigate");
  const prevPinIdsRef = useRef<Set<string>>(new Set());
  const blockedToastShownRef = useRef(false);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeBlocked, setIframeBlocked] = useState(false);
  const [sonarPinIds, setSonarPinIds] = useState<Set<string>>(() => new Set());

  const trustedOrigin = useMemo(
    () => getTrustedOrigin(projectUrl),
    [projectUrl],
  );

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const url = parseRouteMessage(event, trustedOrigin);
      if (!url) return;

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onCurrentPageChange(url);
        setRouteSyncSource("live");
      }, 50);
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [trustedOrigin, onCurrentPageChange]);

  useEffect(() => {
    setIframeLoading(true);
    const knownBlocked = isLikelyBlockedEmbedUrl(projectUrl);
    setIframeBlocked(knownBlocked);
    blockedToastShownRef.current = false;
    if (knownBlocked && !blockedToastShownRef.current) {
      blockedToastShownRef.current = true;
      toast.error(
        "This site blocks iframe previews. Try a Netlify or Vercel deploy URL.",
        { duration: 5000 },
      );
    }
  }, [projectUrl]);

  useEffect(() => {
    if (iframeBlocked || !projectUrl) return;
    const timer = window.setTimeout(() => {
      const frame = iframeRef.current;
      if (!frame) return;
      try {
        // Same-origin: if we can read the document, treat as loaded successfully.
        const doc = frame.contentDocument;
        if (doc && doc.location.href === "about:blank") {
          setIframeBlocked(true);
          if (!blockedToastShownRef.current) {
            blockedToastShownRef.current = true;
            toast.error(
              "This site blocked embedding. Try a preview URL that allows iframes.",
              { duration: 5000 },
            );
          }
        }
      } catch {
        // Cross-origin after load usually means content rendered — leave alone.
        // If still showing the browser chrome "refused to connect", onLoad may
        // still fire; we only mark known hosts + about:blank as blocked.
      }
    }, EMBED_PROBE_MS);
    return () => window.clearTimeout(timer);
  }, [projectUrl, iframeBlocked]);

  const handleIframeLoad = useCallback(() => {
    setIframeLoading(false);
    if (!trustedOrigin || !iframeRef.current?.contentWindow) return;
    try {
      iframeRef.current.contentWindow.postMessage(
        createParentReadyMessage(),
        trustedOrigin,
      );
    } catch {
      /* cross-origin postMessage may fail silently; ignored */
    }
  }, [trustedOrigin]);

  const handleManualUrlChange = useCallback(
    (value: string) => {
      setRouteSyncSource("manual");
      onCurrentPageChange(value);
    },
    [onCurrentPageChange],
  );

  const openUrlEdit = useCallback(() => {
    setDraftUrl(currentPageUrl);
    setEditingUrl(true);
    setTimeout(() => {
      urlInputRef.current?.select();
    }, 0);
  }, [currentPageUrl]);

  const commitUrlEdit = useCallback(() => {
    const trimmed = draftUrl.trim();
    if (trimmed) handleManualUrlChange(trimmed);
    setEditingUrl(false);
  }, [draftUrl, handleManualUrlChange]);

  const cancelUrlEdit = useCallback(() => {
    setEditingUrl(false);
  }, []);

  const displayPath = useMemo(() => {
    try {
      const u = new URL(currentPageUrl);
      const path = (u.pathname + u.search + u.hash).replace(/\/$/, "") || "/";
      return path;
    } catch {
      return currentPageUrl || "/";
    }
  }, [currentPageUrl]);
  const isAtProjectRoot = useMemo(
    () => normalizePageUrl(currentPageUrl) === normalizePageUrl(projectUrl),
    [currentPageUrl, projectUrl],
  );

  const toggleCommentMode = useCallback(() => {
    setMode((m) => (m === "comment" ? "navigate" : "comment"));
    setPendingPin(null);
    setPendingAnnotation(null);
    setDrawLivePath(null);
    drawIsDrawingRef.current = false;
    drawPathRef.current = null;
    setActivePinId(null);
  }, []);

  const toggleDrawMode = useCallback(() => {
    setMode((m) => (m === "draw" ? "navigate" : "draw"));
    setPendingPin(null);
    setPendingAnnotation(null);
    setDrawLivePath(null);
    drawIsDrawingRef.current = false;
    drawPathRef.current = null;
    setActivePinId(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("textarea, input, select, [contenteditable=true]")) {
        return;
      }
      if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        setMode((m) => (m === "comment" ? "navigate" : "comment"));
        setPendingPin(null);
        setPendingAnnotation(null);
        setDrawLivePath(null);
        drawIsDrawingRef.current = false;
        drawPathRef.current = null;
        setActivePinId(null);
      } else if (e.key === "d" || e.key === "D") {
        e.preventDefault();
        setMode((m) => (m === "draw" ? "navigate" : "draw"));
        setPendingPin(null);
        setPendingAnnotation(null);
        setDrawLivePath(null);
        drawIsDrawingRef.current = false;
        drawPathRef.current = null;
        setActivePinId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setActivePinId(null);
  }, [currentPageUrl]);

  useEffect(() => {
    if (requestedActivePinId === undefined) return;
    setActivePinId(requestedActivePinId);
    if (requestedActivePinId) {
      setMode("comment");
      setPendingPin(null);
      setPendingAnnotation(null);
    }
  }, [requestedActivePinId]);

  useEffect(() => {
    onActivePinChange?.(activePinId);
  }, [activePinId, onActivePinChange]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pendingPin || pendingAnnotation) return;
      if (activePinId) {
        setActivePinId(null);
        return;
      }
      if (mode === "comment" || mode === "draw") setMode("navigate");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, pendingPin, pendingAnnotation, activePinId]);

  const pinComments = useMemo(
    () =>
      comments.filter(
        (c) =>
          !c.parent_comment_id &&
          !(Array.isArray(c.annotation_data) && c.annotation_data.length > 0) &&
          (!screenOnlyMode || matchesCurrentPage(c, currentPageUrl, projectUrl)),
      ),
    [comments, currentPageUrl, projectUrl, screenOnlyMode],
  );

  useEffect(() => {
    const currentIds = new Set(pinComments.map((c) => c.id));
    const newIds = [...currentIds].filter((id) => !prevPinIdsRef.current.has(id));
    if (newIds.length > 0) {
      setSonarPinIds((prev) => {
        const next = new Set(prev);
        newIds.forEach((id) => next.add(id));
        return next;
      });
      const timer = window.setTimeout(() => {
        setSonarPinIds((prev) => {
          const next = new Set(prev);
          newIds.forEach((id) => next.delete(id));
          return next;
        });
      }, 650);
      prevPinIdsRef.current = currentIds;
      return () => window.clearTimeout(timer);
    }
    prevPinIdsRef.current = currentIds;
  }, [pinComments]);

  // Annotations are always page-scoped regardless of the screenOnlyMode toggle —
  // a stroke drawn on the login page has no meaning on a different route.
  const annotationPaths = useMemo<AnnotationPath[][]>(
    () =>
      comments
        .filter(
          (c) =>
            !c.parent_comment_id &&
            c.status === "open" &&
            Array.isArray(c.annotation_data) &&
            (c.annotation_data?.length ?? 0) > 0 &&
            matchesCurrentPage(c, currentPageUrl, projectUrl),
        )
        .map((c) => c.annotation_data as AnnotationPath[]),
    [comments, currentPageUrl, projectUrl],
  );

  const pinOrder = useMemo(() => {
    const sorted = [...pinComments].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    return new Map(sorted.map((c, i) => [c.id, i]));
  }, [pinComments]);

  const activeThreadComment = useMemo(
    () => (activePinId ? comments.find((c) => c.id === activePinId) ?? null : null),
    [activePinId, comments],
  );

  const updateThreadAnchor = useCallback(() => {
    const el = containerRef.current;
    const c = activeThreadComment;
    if (!el || !c) {
      setThreadAnchorPx(null);
      return;
    }
    const w = el.clientWidth;
    const h = el.clientHeight;
    setThreadAnchorPx({
      x: (c.x_percent / 100) * w,
      y: (c.y_percent / 100) * h,
    });
  }, [activeThreadComment]);

  useLayoutEffect(() => {
    updateThreadAnchor();
  }, [updateThreadAnchor]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !activeThreadComment) return;
    const ro = new ResizeObserver(() => updateThreadAnchor());
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeThreadComment, updateThreadAnchor]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "comment") return;
    setActivePinId(null);
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setPendingPin({
      x,
      y,
      xPercent: (x / rect.width) * 100,
      yPercent: (y / rect.height) * 100,
    });
  };

  const getOverlayPoint = useCallback((clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    return {
      x,
      y,
      xPercent: (x / rect.width) * 100,
      yPercent: (y / rect.height) * 100,
    };
  }, []);

  const handleOverlayPointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!commentOn) return;
      const point = getOverlayPoint(e.clientX, e.clientY);
      if (!point) return;
      setCommentCursor({ x: point.x, y: point.y });
    },
    [commentOn, getOverlayPoint],
  );

  const handleOverlayPointerLeave = useCallback(() => {
    setCommentCursor(null);
  }, []);

  const handleOverlayPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (mode === "draw" && drawIsDrawingRef.current && drawPathRef.current) {
        const drawPoint = getOverlayPoint(e.clientX, e.clientY);
        if (drawPoint) {
          e.preventDefault();
          const next = `${drawPathRef.current} L ${drawPoint.xPercent.toFixed(2)} ${drawPoint.yPercent.toFixed(2)}`;
          drawPathRef.current = next;
          setDrawLivePath(next);
        }
      }
      if (!commentOn) return;
      const point = getOverlayPoint(e.clientX, e.clientY);
      if (!point) return;
      setCommentCursor({ x: point.x, y: point.y });
    },
    [mode, commentOn, getOverlayPoint],
  );

  const handleDrawPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (mode !== "draw") return;
      const point = getOverlayPoint(e.clientX, e.clientY);
      if (!point) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setActivePinId(null);
      setPendingPin(null);
      setPendingAnnotation(null);
      const start = `M ${point.xPercent.toFixed(2)} ${point.yPercent.toFixed(2)}`;
      drawIsDrawingRef.current = true;
      drawPathRef.current = start;
      setDrawLivePath(start);
    },
    [mode, getOverlayPoint],
  );

  const handleDrawPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (mode !== "draw") return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      if (!drawIsDrawingRef.current || !drawPathRef.current) return;
      const point = getOverlayPoint(e.clientX, e.clientY);
      const d = drawPathRef.current;
      drawIsDrawingRef.current = false;
      drawPathRef.current = null;
      setDrawLivePath(null);
      if (!point) return;
      if (!d.includes(" L ")) return;
      setPendingAnnotation({
        d,
        x: point.x,
        y: point.y,
        xPercent: point.xPercent,
        yPercent: point.yPercent,
      });
    },
    [mode, getOverlayPoint],
  );

  const handleDrawPointerCancel = useCallback(() => {
    if (mode !== "draw") return;
    drawIsDrawingRef.current = false;
    drawPathRef.current = null;
    setDrawLivePath(null);
  }, [mode]);

  const handlePopoverSubmit = (data: CommentCreateInput) => {
    void Promise.resolve(onCommentAdd(data));
  };

  const handleAnnotationPopoverSubmit = useCallback(
    (data: CommentCreateInput) => {
      if (!pendingAnnotation) return;
      void Promise.resolve(
        onCommentAdd({
          ...data,
          annotation_data: [{ d: pendingAnnotation.d, color: drawColor, strokeWidth: 3 }],
        }),
      );
      setPendingAnnotation(null);
    },
    [pendingAnnotation, onCommentAdd, drawColor],
  );

  const showScopeHint = commentOn || drawOn;

  useEffect(() => {
    const prevMode = previousModeRef.current;
    previousModeRef.current = mode;
    const enteredMarkingMode =
      (mode === "comment" || mode === "draw") &&
      prevMode !== "comment" &&
      prevMode !== "draw";
    if (!enteredMarkingMode || !isAtProjectRoot) return;
    openUrlEdit();
  }, [mode, isAtProjectRoot, openUrlEdit]);

  useEffect(() => {
    if (!commentOn) setCommentCursor(null);
  }, [commentOn]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="flex flex-shrink-0 flex-col border-b border-slate-200">
        <div className="flex h-10 items-center gap-2 px-2">
          {editingUrl ? (
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <input
                ref={urlInputRef}
                type="url"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitUrlEdit();
                  if (e.key === "Escape") cancelUrlEdit();
                }}
                onBlur={commitUrlEdit}
                aria-label="Set current screen URL"
                className="min-w-0 flex-1 rounded-lg border border-amber-400 bg-white px-2 py-1 text-xs text-slate-700 outline-none"
                placeholder={projectUrl}
              />
              <button
                type="button"
                aria-label="Cancel"
                onMouseDown={(e) => {
                  e.preventDefault();
                  cancelUrlEdit();
                }}
                className="shrink-0 rounded-md p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openUrlEdit}
              title={currentPageUrl || projectUrl}
              aria-label="Edit current screen URL"
              className={[
                "group flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border px-2 py-1 text-left transition",
                routeSyncSource === "live"
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-slate-200 bg-slate-50 hover:border-slate-300",
              ].join(" ")}
            >
              {routeSyncSource === "live" ? (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">
                  <Radio className="h-2.5 w-2.5" strokeWidth={2.5} />
                  Live
                </span>
              ) : (
                <Pencil
                  className="h-3 w-3 shrink-0 text-slate-400 transition group-hover:text-slate-600"
                  strokeWidth={1.75}
                />
              )}
              <span
                className={[
                  "min-w-0 flex-1 truncate font-mono text-xs",
                  routeSyncSource === "live"
                    ? "text-emerald-800"
                    : "text-slate-600",
                ].join(" ")}
              >
                {displayPath}
              </span>
              {routeSyncSource !== "live" ? (
                <Pencil
                  className="h-3 w-3 shrink-0 text-transparent transition group-hover:text-slate-400"
                  strokeWidth={1.75}
                />
              ) : null}
            </button>
          )}

          <div className="flex flex-shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Toggle comment mode"
              aria-pressed={commentOn}
              onClick={toggleCommentMode}
              className={[
                "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition",
                commentOn
                  ? "bg-amber-400 text-slate-900"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              ].join(" ")}
            >
              <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} />
              Comment
              {!commentOn ? (
                <kbd className="ml-1 rounded bg-slate-100 px-1 font-mono text-[10px] font-normal text-slate-500">
                  C
                </kbd>
              ) : null}
            </button>

            <button
              type="button"
              aria-label="Toggle draw mode"
              aria-pressed={drawOn}
              onClick={toggleDrawMode}
              className={[
                "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition",
                drawOn
                  ? "bg-amber-400 text-slate-900"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              ].join(" ")}
            >
              <Pen className="h-4 w-4" strokeWidth={1.75} />
              Draw
              {!drawOn ? (
                <kbd className="ml-1 rounded bg-slate-100 px-1 font-mono text-[10px] font-normal text-slate-500">
                  D
                </kbd>
              ) : null}
            </button>

            {drawOn ? (
              <div className="ml-1 flex items-center gap-1">
                {DRAW_COLORS.map(({ hex, label }) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Draw color: ${label}`}
                    onClick={() => setDrawColor(hex)}
                    className="h-5 w-5 rounded-full transition"
                    style={{
                      backgroundColor: hex,
                      outline:
                        drawColor === hex
                          ? `2px solid ${hex}`
                          : "2px solid transparent",
                      outlineOffset: "2px",
                      opacity: drawColor === hex ? 1 : 0.5,
                    }}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
        {showScopeHint ? (
          <div className="mx-2 mb-2 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-slate-700">
            Tagging to: {displayPath}. Update the URL above to scope to a different
            screen.
          </div>
        ) : null}
      </div>

      <div
        ref={containerRef}
        className="relative min-h-0 flex-1 overflow-hidden bg-slate-50"
      >
        <iframe
          ref={iframeRef}
          title="Review target"
          src={projectUrl}
          onLoad={handleIframeLoad}
          className={[
            "h-full w-full border-0",
            mode === "navigate" ? "pointer-events-auto" : "pointer-events-none",
          ].join(" ")}
        />

        <div
          role="presentation"
          className={[
            "absolute inset-0 z-10",
            commentOn
              ? "pointer-events-auto cursor-none"
              : drawOn
                ? "pointer-events-auto cursor-crosshair"
              : "pointer-events-none cursor-default",
          ].join(" ")}
          onClick={handleOverlayClick}
          onPointerDown={handleDrawPointerDown}
          onPointerMove={handleOverlayPointerMove}
          onPointerUp={handleDrawPointerUp}
          onPointerCancel={handleDrawPointerCancel}
          onPointerEnter={handleOverlayPointerEnter}
          onPointerLeave={handleOverlayPointerLeave}
        />

        {iframeLoading && !iframeBlocked ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1 overflow-hidden bg-amber-100">
            <div className="h-full w-1/3 animate-pulse bg-amber-400" />
          </div>
        ) : null}

        {iframeBlocked ? (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-50/95 p-6">
            <div className="max-w-sm rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
              <AlertTriangle
                className="mx-auto mb-3 h-8 w-8 text-amber-500"
                strokeWidth={1.75}
              />
              <p className="text-sm font-medium text-slate-900">
                This site blocked embedding
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Many sites (Anthropic, Google, banks) set X-Frame-Options or CSP
                so they can&apos;t open inside Markd. Use a Netlify or Vercel
                preview URL, or your own localhost app.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={openUrlEdit}
                  className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 transition hover:bg-amber-500"
                >
                  Try another URL
                </button>
                <a
                  href={projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-50"
                >
                  Open in new tab
                </a>
              </div>
            </div>
          </div>
        ) : null}

        {commentOn && commentCursor ? (
          <div
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
            style={{ left: commentCursor.x, top: commentCursor.y }}
          >
            <span className="block h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white shadow-sm" />
          </div>
        ) : null}

        {drawOn && (
          <AnnotationCanvas
            livePath={pendingAnnotation?.d ?? drawLivePath}
            color={drawColor}
            savedAnnotations={annotationPaths}
          />
        )}

        {mode !== "draw" ? (
          <div className="pointer-events-none absolute inset-0 z-20">
            {pinComments.map((comment) => (
              <PinMarker
                key={comment.id}
                comment={comment}
                index={pinOrder.get(comment.id) ?? 0}
                isHighlighted={hoveredCommentId === comment.id}
                showSonarRing={sonarPinIds.has(comment.id)}
                onMouseEnter={() => onPinHover?.(comment.id)}
                onMouseLeave={() => onPinLeave?.()}
                onClick={() => {
                  setActivePinId(comment.id);
                  setPendingPin(null);
                  if (mode === "navigate") setMode("comment");
                }}
              />
            ))}
          </div>
        ) : null}

        <AnimatePresence>
          {commentOn && pinComments.length === 0 ? (
            <motion.div
              key="hint"
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            >
              <p className="rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-xs text-slate-500 shadow-sm backdrop-blur-sm">
                Click anywhere on the app to leave a comment
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {pendingPin && (
          <CommentPopover
            x={pendingPin.x}
            y={pendingPin.y}
            xPercent={pendingPin.xPercent}
            yPercent={pendingPin.yPercent}
            pageUrl={currentPageUrl}
            authorName={currentUser}
            onSubmit={handlePopoverSubmit}
            onClose={() => setPendingPin(null)}
          />
        )}

        {pendingAnnotation && (
          <CommentPopover
            x={pendingAnnotation.x}
            y={pendingAnnotation.y}
            xPercent={pendingAnnotation.xPercent}
            yPercent={pendingAnnotation.yPercent}
            pageUrl={currentPageUrl}
            authorName={currentUser}
            onSubmit={handleAnnotationPopoverSubmit}
            onClose={() => setPendingAnnotation(null)}
          />
        )}

        {activeThreadComment &&
        threadAnchorPx &&
        (!screenOnlyMode ||
          matchesCurrentPage(activeThreadComment, currentPageUrl, projectUrl)) ? (
          <PinThreadPopover
            comment={activeThreadComment}
            replies={getReplies(activeThreadComment.id)}
            anchorXPx={threadAnchorPx.x}
            anchorYPx={threadAnchorPx.y}
            xPercent={activeThreadComment.x_percent}
            yPercent={activeThreadComment.y_percent}
            onReply={(text) =>
              void Promise.resolve(onThreadReply(activeThreadComment, text))
            }
            onResolve={() =>
              void Promise.resolve(onResolveComment(activeThreadComment.id))
            }
            onClose={() => setActivePinId(null)}
          />
        ) : null}
      </div>
    </div>
  );
}
