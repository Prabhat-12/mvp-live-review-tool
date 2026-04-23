import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import toast from "react-hot-toast";
import { AppViewer } from "../components/AppViewer";
import { FeedbackSidebar } from "../components/FeedbackSidebar";
import { useMvpReviewShell } from "../MvpReviewShellContext";
import type { User } from "@supabase/supabase-js";
import { useAuth } from "../../../contexts/AuthContext";
import { useComments } from "../hooks/useComments";
import { useReactions } from "../hooks/useReactions";
import type { Project } from "../hooks/useProject";
import type { Comment, CommentCreateInput } from "../types";
import { isSupabaseConfigured, supabase } from "../../../lib/supabase";

const FALLBACK_PROJECT_URL = "https://example.com";

const DEMO_COMMENTS: Comment[] = [
  {
    id: "demo-1",
    author_name: "Prabhat",
    text: "This CTA feels too small on mobile",
    x_percent: 25,
    y_percent: 40,
    page_url: FALLBACK_PROJECT_URL,
    status: "open",
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    author_name: "Reviewer",
    text: "Great colour contrast here",
    x_percent: 70,
    y_percent: 20,
    page_url: FALLBACK_PROJECT_URL,
    status: "resolved",
    created_at: new Date().toISOString(),
  },
];

function deriveCurrentUser(user: User | null) {
  const meta = user?.user_metadata as Record<string, unknown> | undefined;
  const fromMeta =
    (typeof meta?.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta?.name === "string" && meta.name.trim());
  if (fromMeta) return fromMeta;
  const email = user?.email?.split("@")[0]?.trim();
  if (email) return email;
  if (typeof localStorage !== "undefined") {
    const g = localStorage.getItem("reviewer_name")?.trim();
    if (g) return g;
  }
  return "Anonymous";
}

export function ReviewSession() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setSessionProjectTitle } = useMvpReviewShell();

  const currentUser = useMemo(() => deriveCurrentUser(user), [user]);

  const [project, setProject] = useState<Project | null>(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [projectError, setProjectError] = useState<string | null>(null);

  const [demoComments, setDemoComments] = useState<Comment[]>(DEMO_COMMENTS);
  const [hoveredCommentId, setHoveredCommentId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const supabaseLive =
    isSupabaseConfigured && Boolean(projectId && project);

  const {
    comments: remoteComments,
    loading: commentsLoading,
    error: commentsError,
    addComment,
    resolveComment,
    getReplies: getRemoteReplies,
    updateCommentText,
  } = useComments(projectId, { enabled: supabaseLive });

  const commentIds = useMemo(
    () => remoteComments.map((c) => c.id),
    [remoteComments],
  );

  const { getReactions, addReaction, removeReaction } = useReactions(
    commentIds,
    currentUser,
    { enabled: supabaseLive },
  );

  const comments = supabaseLive ? remoteComments : demoComments;

  const viewerUrl = useMemo(() => {
    if (project?.url?.trim()) return project.url.trim();
    if (!isSupabaseConfigured) return FALLBACK_PROJECT_URL;
    return FALLBACK_PROJECT_URL;
  }, [project]);

  const [currentPageUrl, setCurrentPageUrl] = useState(viewerUrl);

  useEffect(() => {
    setCurrentPageUrl(viewerUrl);
  }, [viewerUrl]);

  const getReplies = useCallback(
    (parentId: string) => {
      if (supabaseLive) return getRemoteReplies(parentId);
      return demoComments
        .filter((c) => c.parent_comment_id === parentId)
        .sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );
    },
    [supabaseLive, getRemoteReplies, demoComments],
  );

  const registerCardRef = useCallback(
    (id: string, el: HTMLDivElement | null) => {
      if (el) cardRefs.current[id] = el;
      else delete cardRefs.current[id];
    },
    [],
  );

  const handlePinHover = useCallback((id: string) => {
    setHoveredCommentId(id);
    requestAnimationFrame(() => {
      cardRefs.current[id]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }, []);

  const handlePinLeave = useCallback(() => {
    setHoveredCommentId(null);
  }, []);

  useEffect(() => {
    return () => {
      setSessionProjectTitle(null);
    };
  }, [setSessionProjectTitle]);

  useEffect(() => {
    if (!projectId) {
      setProject(null);
      setProjectError("Missing project id");
      setProjectLoading(false);
      setSessionProjectTitle(null);
      return;
    }

    if (!isSupabaseConfigured) {
      setProject(null);
      setProjectError(null);
      setProjectLoading(false);
      setSessionProjectTitle("Project");
      return;
    }

    let cancelled = false;
    setProjectLoading(true);
    setProjectError(null);

    void supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setProjectLoading(false);
        if (error) {
          setProjectError(error.message);
          setProject(null);
          setSessionProjectTitle(null);
          return;
        }
        if (!data) {
          setProjectError("Project not found");
          setProject(null);
          setSessionProjectTitle(null);
          return;
        }
        const row = data as Project;
        setProject(row);
        setSessionProjectTitle(row.name);
      });

    return () => {
      cancelled = true;
    };
  }, [projectId, setSessionProjectTitle]);

  const handleCommentAdd = useCallback(
    async (data: CommentCreateInput) => {
      const page =
        (data.page_url && data.page_url.trim()) || currentPageUrl.trim() || undefined;
      if (supabaseLive) {
        const { error } = await addComment({ ...data, page_url: page });
        if (error) toast.error(error.message);
        return;
      }
      setDemoComments((prev) => [
        {
          ...data,
          page_url: page,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [supabaseLive, addComment, currentPageUrl],
  );

  const handleThreadReply = useCallback(
    async (parent: Comment, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const payload: CommentCreateInput = {
        author_name: currentUser,
        text: trimmed,
        x_percent: parent.x_percent,
        y_percent: parent.y_percent,
        page_url: parent.page_url,
        status: "open",
        parent_comment_id: parent.id,
      };
      if (supabaseLive) {
        const { error } = await addComment(payload);
        if (error) toast.error(error.message);
        return;
      }
      setDemoComments((prev) => [
        {
          ...payload,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [supabaseLive, addComment, currentUser],
  );

  const handleEditComment = useCallback(
    async (id: string, text: string) => {
      if (supabaseLive) {
        const { error } = await updateCommentText(id, text);
        if (error) toast.error(error.message);
        return;
      }
      setDemoComments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, text: text.trim() } : c)),
      );
    },
    [supabaseLive, updateCommentText],
  );

  const handleResolve = useCallback(
    async (id: string) => {
      if (supabaseLive) {
        await resolveComment(id);
        return;
      }
      setDemoComments((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                status: c.status === "resolved" ? "open" : "resolved",
              }
            : c,
        ),
      );
    },
    [supabaseLive, resolveComment],
  );

  const handleToggleEmoji = useCallback(
    async (commentId: string, emoji: string) => {
      if (!supabaseLive) return;
      const mine = getReactions(commentId).find(
        (r) => r.author_name === currentUser && r.emoji === emoji,
      );
      if (mine) await removeReaction(mine.id);
      else await addReaction(commentId, emoji);
    },
    [supabaseLive, getReactions, currentUser, removeReaction, addReaction],
  );

  const showAppViewer =
    !projectLoading &&
    !projectError &&
    (project !== null || !isSupabaseConfigured);

  const sidebarCommentsLoading = supabaseLive && commentsLoading;
  const sidebarCommentsError = supabaseLive ? commentsError : null;

  return (
    <div className="flex min-h-0 flex-col">
      <button
        type="button"
        aria-label="Back to projects"
        onClick={() => navigate("/mvp-review")}
        className="mb-2 inline-flex items-center gap-1 px-4 text-xs text-slate-500 transition hover:text-slate-900"
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Projects
      </button>

      {projectLoading ? (
        <div className="flex min-h-[420px] flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
        </div>
      ) : null}

      {!projectLoading && projectError ? (
        <div className="flex min-h-[280px] flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{projectError}</p>
        </div>
      ) : null}

      {showAppViewer ? (
        <div className="flex h-[calc(100vh-170px)] min-h-[420px]">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border-t border-slate-200 bg-white shadow-sm">
            {!isSupabaseConfigured ? (
              <div className="flex-shrink-0 border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs text-slate-700">
                Demo preview — configure Supabase to sync comments and
                reactions.
              </div>
            ) : null}
            <div className="min-h-0 flex-1">
              <AppViewer
                projectUrl={viewerUrl}
                currentPageUrl={currentPageUrl}
                onCurrentPageChange={setCurrentPageUrl}
                comments={comments}
                getReplies={getReplies}
                onCommentAdd={handleCommentAdd}
                onThreadReply={handleThreadReply}
                onResolveComment={handleResolve}
                hoveredCommentId={hoveredCommentId}
                onPinHover={handlePinHover}
                onPinLeave={handlePinLeave}
              />
            </div>
          </div>
          <FeedbackSidebar
            projectId={projectId ?? ""}
            currentUser={currentUser}
            projectName={
              project?.name ??
              (!isSupabaseConfigured ? "Demo project" : "Project")
            }
            liveUrl={viewerUrl}
            inviteToken={project?.invite_token ?? null}
            comments={comments}
            loading={sidebarCommentsLoading}
            error={sidebarCommentsError}
            onResolveComment={handleResolve}
            onEditComment={handleEditComment}
            onThreadReply={handleThreadReply}
            getReplies={getReplies}
            hoveredCommentId={hoveredCommentId}
            onHoverComment={setHoveredCommentId}
            registerCardRef={registerCardRef}
            getReactions={getReactions}
            onToggleEmoji={handleToggleEmoji}
          />
        </div>
      ) : null}
    </div>
  );
}
