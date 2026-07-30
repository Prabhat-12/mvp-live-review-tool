import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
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
import { DEMO_PROJECT_URL } from "../lib/demoConfig";

const FALLBACK_PROJECT_URL = DEMO_PROJECT_URL;

const INVALID_PAGE_URLS = new Set([
  "example.com",
  "https://example.com",
  "http://example.com",
  "https://example.com/",
  "http://example.com/",
]);

function isFallbackUrl(url: string | undefined): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  return !trimmed || INVALID_PAGE_URLS.has(trimmed) || trimmed === FALLBACK_PROJECT_URL;
}
const REVIEW_CHECKLIST_STORAGE_KEY = "mvp_review_checklist_v1";
const CHECKLIST_SYNC_DEBOUNCE_MS = 300;
const DEFAULT_CHECKLIST_ITEMS = [
  { id: "loading-state", label: "Loading state is visible and clear" },
  { id: "empty-state", label: "Empty state handles no-data gracefully" },
  { id: "error-state", label: "Error state has actionable guidance" },
  { id: "cta-consistency", label: "Primary actions are visually clear" },
  { id: "navigation-flow", label: "Main user flow is easy to follow" },
  { id: "accessibility-pass", label: "Basic accessibility checks are acceptable" },
];

const DEMO_COMMENTS: Comment[] = [
  {
    id: "demo-1",
    author_name: "Prabhat",
    text: "This CTA feels too small on mobile",
    comment_type: "suggestion",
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
    comment_type: "question",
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

type ChecklistItem = { id: string; label: string; checked: boolean };

function buildChecklistItems(checkedIds: string[] = []): ChecklistItem[] {
  const checkedSet = new Set(checkedIds);
  return DEFAULT_CHECKLIST_ITEMS.map((item) => ({
    ...item,
    checked: checkedSet.has(item.id),
  }));
}

function loadChecklistFromStorage(projectId: string): ChecklistItem[] {
  const fallback = buildChecklistItems();
  if (typeof localStorage === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(REVIEW_CHECKLIST_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    return buildChecklistItems(parsed[projectId] ?? []);
  } catch {
    return fallback;
  }
}

function saveChecklistToStorage(projectId: string, items: ChecklistItem[]) {
  if (typeof localStorage === "undefined") return;
  try {
    const raw = localStorage.getItem(REVIEW_CHECKLIST_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    parsed[projectId] = items.filter((x) => x.checked).map((x) => x.id);
    localStorage.setItem(REVIEW_CHECKLIST_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore localStorage failures in private mode or restricted environments
  }
}

export function ReviewSession() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { setSessionProjectTitle } = useMvpReviewShell();

  const currentUser = useMemo(() => deriveCurrentUser(user), [user]);

  const [project, setProject] = useState<Project | null>(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [projectError, setProjectError] = useState<string | null>(null);

  const [demoComments, setDemoComments] = useState<Comment[]>(DEMO_COMMENTS);
  const [hoveredCommentId, setHoveredCommentId] = useState<string | null>(null);
  const [screenOnlyMode, setScreenOnlyMode] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [requestedActivePinId, setRequestedActivePinId] = useState<string | null>(null);
  const [presenceUsers, setPresenceUsers] = useState<string[]>([]);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const checklistSyncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
  const previousProjectIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const pid = projectId ?? "";
    if (pid !== previousProjectIdRef.current) {
      previousProjectIdRef.current = pid;
      setCurrentPageUrl(viewerUrl);
      return;
    }
    // Replace the fallback placeholder once the real project URL is available.
    setCurrentPageUrl((prev) => (isFallbackUrl(prev) ? viewerUrl : prev));
  }, [projectId, viewerUrl]);

  useEffect(() => {
    if (isSupabaseConfigured || !projectId) {
      setChecklistItems([]);
      return;
    }
    setChecklistItems(loadChecklistFromStorage(projectId));
  }, [projectId]);

  useEffect(
    () => () => {
      if (checklistSyncTimeoutRef.current) {
        clearTimeout(checklistSyncTimeoutRef.current);
        checklistSyncTimeoutRef.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    if (!user) return;
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem("reviewer_name");
  }, [user]);

  useEffect(() => {
    if (!projectId) return;
    if (!supabaseLive) {
      setPresenceUsers([currentUser]);
      return;
    }
    const presenceKey = user?.id
      ? `user:${user.id}`
      : `guest:${currentUser}`;
    const channel = supabase.channel(`mvp-review-presence:${projectId}`, {
      config: { presence: { key: presenceKey } },
    });
    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<{
          name?: string;
          userId?: string;
        }>();
        const byKey = new Map<string, string>();
        Object.entries(state).forEach(([key, entries]) => {
          entries.forEach((entry) => {
            const name =
              typeof entry?.name === "string" && entry.name.trim()
                ? entry.name.trim()
                : currentUser;
            const dedupeKey =
              typeof entry?.userId === "string" && entry.userId
                ? `user:${entry.userId}`
                : key;
            byKey.set(dedupeKey, name);
          });
        });
        setPresenceUsers([...byKey.values()]);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            name: currentUser,
            userId: user?.id ?? null,
            at: new Date().toISOString(),
          });
        }
      });
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [projectId, supabaseLive, currentUser, user?.id]);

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
    const focusCommentId = searchParams.get("c");
    const focusPage = searchParams.get("p");
    if (focusPage) {
      setCurrentPageUrl((prev) => (prev === focusPage ? prev : focusPage));
    }
    if (!focusCommentId) return;
    if (!comments.some((c) => c.id === focusCommentId)) return;
    setHoveredCommentId(focusCommentId);
    requestAnimationFrame(() => {
      cardRefs.current[focusCommentId]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }, [searchParams, comments]);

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
      setChecklistItems(projectId ? loadChecklistFromStorage(projectId) : []);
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
          setChecklistItems([]);
          setSessionProjectTitle(null);
          return;
        }
        if (!data) {
          setProjectError("Project not found");
          setProject(null);
          setChecklistItems([]);
          setSessionProjectTitle(null);
          return;
        }
        const row = data as Project;
        setProject(row);
        setChecklistItems(
          buildChecklistItems(
            Array.isArray(row.checklist_checked_ids)
              ? row.checklist_checked_ids.filter(
                  (value): value is string => typeof value === "string",
                )
              : [],
          ),
        );
        setSessionProjectTitle(row.name);
      });

    return () => {
      cancelled = true;
    };
  }, [projectId, setSessionProjectTitle]);

  useEffect(() => {
    if (!project?.name) return;
    const prev = document.title;
    document.title = `Markd · ${project.name}`;
    return () => {
      document.title = prev;
    };
  }, [project?.name]);

  const handleCommentAdd = useCallback(
    async (data: CommentCreateInput) => {
      const candidate =
        data.page_url?.trim() ||
        currentPageUrl.trim();
      // Never persist the fallback placeholder as a page URL.
      const page = isFallbackUrl(candidate) ? undefined : candidate;
      const payload: CommentCreateInput = {
        ...data,
        author_name: data.author_name?.trim() || currentUser,
        page_url: page,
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
    [supabaseLive, addComment, currentPageUrl, currentUser],
  );

  const handleThreadReply = useCallback(
    async (parent: Comment, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const payload: CommentCreateInput = {
        author_name: currentUser,
        text: trimmed,
        comment_type: parent.comment_type,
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

  const handleProjectNameChange = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed || !projectId) return;
      setProject((prev) => (prev ? { ...prev, name: trimmed } : prev));
      setSessionProjectTitle(trimmed);
      if (!isSupabaseConfigured) return;
      const { error } = await supabase
        .from("projects")
        .update({ name: trimmed })
        .eq("id", projectId);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Project name updated");
    },
    [projectId, setSessionProjectTitle],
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

  const toggleChecklistItem = useCallback(
    (id: string) => {
      let nextItems: ChecklistItem[] = [];
      setChecklistItems((prev) => {
        nextItems = prev.map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item,
        );
        return nextItems;
      });

      if (!projectId || nextItems.length === 0) return;

      if (!supabaseLive) {
        saveChecklistToStorage(projectId, nextItems);
        return;
      }

      const checkedIds = nextItems.filter((item) => item.checked).map((item) => item.id);
      if (checklistSyncTimeoutRef.current) {
        clearTimeout(checklistSyncTimeoutRef.current);
      }
      checklistSyncTimeoutRef.current = setTimeout(() => {
        void supabase
          .from("projects")
          .update({ checklist_checked_ids: checkedIds })
          .eq("id", projectId);
      }, CHECKLIST_SYNC_DEBOUNCE_MS);
    },
    [projectId, supabaseLive],
  );

  const copyCommentLink = useCallback(
    async (comment: Comment) => {
      const params = new URLSearchParams(searchParams);
      params.set("c", comment.id);
      if (comment.page_url?.trim()) params.set("p", comment.page_url.trim());
      const directUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      try {
        await navigator.clipboard.writeText(directUrl);
        toast.success("Comment link copied");
        setSearchParams(params, { replace: true });
        return "success" as const;
      } catch {
        setSearchParams(params, { replace: true });
        window.prompt("Clipboard blocked. Copy this comment link:", directUrl);
        toast("Manual copy prompt opened");
        return "manual" as const;
      }
    },
    [searchParams, setSearchParams],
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
        onClick={() => navigate("/")}
        className="mb-2 inline-flex items-center gap-1 px-4 text-xs text-slate-500 transition hover:text-slate-900 w-[200px]"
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
        <div className="flex min-h-[280px] flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{projectError}</p>
          <p className="text-xs text-red-700">
            The project may have been deleted or you may not have access.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition hover:bg-slate-50"
          >
            Back to projects
          </button>
        </div>
      ) : null}

      {showAppViewer ? (
        <div className="flex h-[calc(100vh-170px)] min-h-[420px]">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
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
                screenOnlyMode={screenOnlyMode}
                onCurrentPageChange={setCurrentPageUrl}
                comments={comments}
                currentUser={currentUser}
                getReplies={getReplies}
                onCommentAdd={handleCommentAdd}
                onThreadReply={handleThreadReply}
                onResolveComment={handleResolve}
                requestedActivePinId={requestedActivePinId}
                onActivePinChange={setRequestedActivePinId}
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
            currentPageUrl={currentPageUrl}
            screenOnlyMode={screenOnlyMode}
            onToggleScreenOnlyMode={() =>
              setScreenOnlyMode((current) => !current)
            }
            inviteToken={project?.invite_token ?? null}
            presenceUsers={presenceUsers}
            checklistItems={checklistItems}
            onToggleChecklistItem={toggleChecklistItem}
            comments={comments}
            loading={sidebarCommentsLoading}
            error={sidebarCommentsError}
            onResolveComment={handleResolve}
            onEditComment={handleEditComment}
            getReplies={getReplies}
            hoveredCommentId={hoveredCommentId}
            onHoverComment={setHoveredCommentId}
            registerCardRef={registerCardRef}
            getReactions={getReactions}
            onToggleEmoji={handleToggleEmoji}
            onActivatePin={setRequestedActivePinId}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
            onCopyCommentLink={copyCommentLink}
            onProjectNameChange={handleProjectNameChange}
          />
        </div>
      ) : null}
    </div>
  );
}
