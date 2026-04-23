import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MessageSquarePlus } from "lucide-react";
import type { Comment, CommentCreateInput, PendingPin } from "../types";
import { CommentPopover } from "./CommentPopover";
import { PinMarker } from "./PinMarker";
import { PinThreadPopover } from "./PinThreadPopover";

function normalizePageUrl(u: string) {
  return u.trim().replace(/\/$/, "") || "";
}

/** Pins match only when comment page_url equals current bar (normalized). Untagged legacy comments match iframe root only. */
function matchesCurrentPage(
  comment: Comment,
  current: string,
  iframeUrl: string,
) {
  const cur = normalizePageUrl(current);
  const base = normalizePageUrl(iframeUrl);
  const raw = comment.page_url?.trim();
  if (!raw) {
    return cur === base;
  }
  return normalizePageUrl(raw) === cur;
}

export interface AppViewerProps {
  projectUrl: string;
  currentPageUrl: string;
  onCurrentPageChange: (url: string) => void;
  comments: Comment[];
  getReplies: (parentId: string) => Comment[];
  onCommentAdd: (data: CommentCreateInput) => void | Promise<void>;
  onThreadReply: (parent: Comment, text: string) => void | Promise<void>;
  onResolveComment: (id: string) => void | Promise<void>;
  hoveredCommentId?: string | null;
  onPinHover?: (commentId: string) => void;
  onPinLeave?: () => void;
}

export function AppViewer({
  projectUrl,
  currentPageUrl,
  onCurrentPageChange,
  comments,
  getReplies,
  onCommentAdd,
  onThreadReply,
  onResolveComment,
  hoveredCommentId = null,
  onPinHover,
  onPinLeave,
}: AppViewerProps) {
  const [mode, setMode] = useState<"navigate" | "comment">("navigate");
  const [pendingPin, setPendingPin] = useState<PendingPin | null>(null);
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [threadAnchorPx, setThreadAnchorPx] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleCommentMode = useCallback(() => {
    setMode((m) => (m === "comment" ? "navigate" : "comment"));
    setPendingPin(null);
    setActivePinId(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("textarea, input, select, [contenteditable=true]")) {
        return;
      }
      if (e.key !== "c" && e.key !== "C") return;
      e.preventDefault();
      setMode((m) => (m === "comment" ? "navigate" : "comment"));
      setPendingPin(null);
      setActivePinId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setActivePinId(null);
  }, [currentPageUrl]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pendingPin) return;
      if (activePinId) {
        setActivePinId(null);
        return;
      }
      if (mode === "comment") setMode("navigate");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, pendingPin, activePinId]);

  const pinComments = useMemo(
    () =>
      comments.filter(
        (c) =>
          !c.parent_comment_id &&
          c.status === "open" &&
          matchesCurrentPage(c, currentPageUrl, projectUrl),
      ),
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

  const handlePopoverSubmit = (data: CommentCreateInput) => {
    void Promise.resolve(onCommentAdd(data));
  };

  const commentOn = mode === "comment";

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="flex flex-shrink-0 flex-col gap-1.5 border-b border-slate-200 px-2 py-2">
        <p className="text-[11px] leading-snug text-slate-500">
          Set this to the URL of the screen inside the iframe (iframes cannot read it
          automatically). Pins and new comments are tagged to this URL only.
        </p>
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={currentPageUrl}
            onChange={(e) => onCurrentPageChange(e.target.value)}
            onBlur={() => onCurrentPageChange(currentPageUrl.trim())}
            aria-label="Current page URL for pins and comments"
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
            placeholder={projectUrl}
          />
          <button
            type="button"
            aria-label="Toggle comment mode"
            aria-pressed={commentOn}
            onClick={toggleCommentMode}
            className={[
              "inline-flex flex-shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition",
              commentOn
                ? "bg-amber-400 text-slate-900"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            ].join(" ")}
          >
            <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} />
            Comment
            {!commentOn ? (
              <kbd className="ml-1.5 rounded bg-slate-100 px-1 font-mono text-[10px] font-normal text-slate-500">
                C
              </kbd>
            ) : null}
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative min-h-0 flex-1 overflow-hidden rounded-b-xl border border-t-0 border-slate-200 bg-slate-50"
      >
        <iframe
          title="Review target"
          src={projectUrl}
          className={[
            "h-full w-full border-0",
            commentOn ? "pointer-events-none" : "pointer-events-auto",
          ].join(" ")}
        />

        <div
          role="presentation"
          className={[
            "absolute inset-0 z-10",
            commentOn
              ? "pointer-events-auto cursor-crosshair"
              : "pointer-events-none cursor-default",
          ].join(" ")}
          onClick={handleOverlayClick}
        />

        {commentOn ? (
          <div className="pointer-events-none absolute inset-0 z-20">
            {pinComments.map((comment) => (
              <PinMarker
                key={comment.id}
                comment={comment}
                index={pinOrder.get(comment.id) ?? 0}
                isHighlighted={hoveredCommentId === comment.id}
                onMouseEnter={() => onPinHover?.(comment.id)}
                onMouseLeave={() => onPinLeave?.()}
                onClick={() => {
                  setActivePinId(comment.id);
                  setPendingPin(null);
                }}
              />
            ))}
          </div>
        ) : null}

        {pendingPin && (
          <CommentPopover
            x={pendingPin.x}
            y={pendingPin.y}
            xPercent={pendingPin.xPercent}
            yPercent={pendingPin.yPercent}
            pageUrl={currentPageUrl}
            onSubmit={handlePopoverSubmit}
            onClose={() => setPendingPin(null)}
          />
        )}

        {activeThreadComment &&
        threadAnchorPx &&
        matchesCurrentPage(activeThreadComment, currentPageUrl, projectUrl) ? (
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
