import { useCallback, useEffect, useState } from "react";
import type {
  Comment,
  CommentCreateInput,
  CommentType,
} from "../types";
import { isSupabaseConfigured, supabase } from "../../../lib/supabase";

const KNOWN_COMMENT_TYPES = new Set<CommentType>(
  ["bug", "suggestion", "question", "blocker"],
);

function normalizeCommentType(value: unknown): CommentType | undefined {
  if (typeof value !== "string") return undefined;
  const next = value.toLowerCase() as CommentType;
  return KNOWN_COMMENT_TYPES.has(next) ? next : undefined;
}

function mapRow(row: Record<string, unknown>): Comment {
  const pid = row.parent_comment_id;
  return {
    id: String(row.id),
    author_name: String(row.author_name ?? ""),
    text: String(row.text ?? ""),
    comment_type: normalizeCommentType(row.comment_type),
    x_percent: typeof row.x_percent === "number" ? row.x_percent : 0,
    y_percent: typeof row.y_percent === "number" ? row.y_percent : 0,
    page_url:
      typeof row.page_url === "string" && row.page_url
        ? row.page_url
        : undefined,
    status: row.status === "resolved" ? "resolved" : "open",
    created_at: String(row.created_at ?? ""),
    parent_comment_id:
      typeof pid === "string" && pid ? pid : undefined,
    annotation_data: Array.isArray(row.annotation_data)
      ? (row.annotation_data as import("../types").AnnotationPath[])
      : null,
  };
}

type UseCommentsOptions = {
  enabled?: boolean;
};

export function useComments(
  projectId: string | undefined,
  options: UseCommentsOptions = {},
) {
  const { enabled = true } = options;
  const active = Boolean(enabled && projectId && isSupabaseConfigured);

  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(active);
  const [error, setError] = useState<string | null>(null);

  const mergeComment = useCallback((row: Record<string, unknown>) => {
    const c = mapRow(row);
    setComments((prev) => {
      const i = prev.findIndex((x) => x.id === c.id);
      if (i === -1) {
        return [c, ...prev];
      }
      const next = [...prev];
      next[i] = c;
      return next;
    });
  }, []);

  const removeComment = useCallback((id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const getReplies = useCallback(
    (parentId: string) =>
      comments
        .filter((c) => c.parent_comment_id === parentId)
        .sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        ),
    [comments],
  );

  useEffect(() => {
    if (!active || !projectId) {
      setComments([]);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void supabase
      .from("comments")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false })
      .then(({ data, error: qErr }) => {
        if (cancelled) return;
        setLoading(false);
        if (qErr) {
          setError(qErr.message);
          setComments([]);
          return;
        }
        setComments(((data as Record<string, unknown>[]) ?? []).map(mapRow));
      });

    const channel = supabase
      .channel(`comments:${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const row = payload.new as Record<string, unknown>;
            setComments((prev) => {
              if (prev.some((c) => c.id === row.id)) return prev;
              return [mapRow(row), ...prev];
            });
          } else if (payload.eventType === "UPDATE" && payload.new) {
            mergeComment(payload.new as Record<string, unknown>);
          } else if (payload.eventType === "DELETE" && payload.old) {
            const id = (payload.old as { id?: string }).id;
            if (id) removeComment(id);
          }
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [active, projectId, mergeComment, removeComment]);

  const addComment = useCallback(
    async (data: CommentCreateInput) => {
      if (!projectId || !isSupabaseConfigured) {
        return {
          error: new Error("Supabase not configured or missing project"),
        };
      }
      const insertRow: Record<string, unknown> = {
        project_id: projectId,
        author_name: data.author_name,
        text: data.text,
        comment_type: data.comment_type ?? null,
        x_percent: data.x_percent,
        y_percent: data.y_percent,
        page_url: data.page_url ?? null,
        status: data.status,
        annotation_data: data.annotation_data ?? null,
      };
      if (data.parent_comment_id) {
        insertRow.parent_comment_id = data.parent_comment_id;
      }

      const runInsert = async (rowToInsert: Record<string, unknown>) =>
        supabase.from("comments").insert(rowToInsert).select("*").single();

      let { data: row, error: insErr } = await runInsert(insertRow);

      if (insErr || !row) {
        const msg = insErr?.message ?? "Insert failed";
        if (/comment_type|schema cache/i.test(msg)) {
          const fallbackRow = { ...insertRow };
          delete fallbackRow.comment_type;
          const fallbackResult = await runInsert(fallbackRow);
          row = fallbackResult.data;
          insErr = fallbackResult.error;
          if (insErr || !row) {
            return {
              error: new Error(
                "Database is missing the comment_type column. In Supabase SQL editor, run: alter table public.comments add column if not exists comment_type text;",
              ),
            };
          }
        }
        if (insErr || !row) {
          const nextMsg = insErr?.message ?? "Insert failed";
          if (/parent_comment_id|schema cache/i.test(nextMsg)) {
            return {
              error: new Error(
                data.parent_comment_id
                  ? "Thread replies need the parent_comment_id column. In Supabase → SQL editor, run supabase/migrations/20260423200000_add_parent_comment.sql (or supabase db push), then try again."
                  : "Database is missing the parent_comment_id column. In Supabase → SQL editor, run supabase/migrations/20260423200000_add_parent_comment.sql (or supabase db push).",
              ),
            };
          }
          return {
            error: new Error(nextMsg),
          };
        }
      }
      setComments((prev) => {
        const r = mapRow(row as Record<string, unknown>);
        if (prev.some((c) => c.id === r.id)) return prev;
        return [r, ...prev];
      });
      return { error: null };
    },
    [projectId],
  );

  const updateCommentText = useCallback(async (id: string, text: string) => {
    if (!isSupabaseConfigured) return { error: new Error("Not configured") };
    const trimmed = text.trim();
    if (!trimmed) return { error: new Error("Empty text") };

    let before: Comment | undefined;
    setComments((prev) => {
      const i = prev.findIndex((c) => c.id === id);
      if (i === -1) return prev;
      before = prev[i];
      const next = [...prev];
      next[i] = { ...next[i], text: trimmed };
      return next;
    });

    const { error: upErr } = await supabase
      .from("comments")
      .update({ text: trimmed })
      .eq("id", id);

    if (upErr && before) {
      setComments((prev) => prev.map((c) => (c.id === id ? before! : c)));
      return { error: new Error(upErr.message) };
    }
    return { error: null };
  }, []);

  const resolveComment = useCallback(async (id: string) => {
    if (!isSupabaseConfigured) return;

    let before: Comment | undefined;
    let afterStatus: "open" | "resolved" = "open";

    setComments((prev) => {
      const i = prev.findIndex((c) => c.id === id);
      if (i === -1) return prev;
      before = prev[i];
      afterStatus = prev[i].status === "resolved" ? "open" : "resolved";
      const next = [...prev];
      next[i] = { ...next[i], status: afterStatus };
      return next;
    });

    if (!before) return;

    const { error: upErr } = await supabase
      .from("comments")
      .update({ status: afterStatus })
      .eq("id", id);

    if (upErr) {
      setComments((prev) => prev.map((c) => (c.id === id ? before! : c)));
    }
  }, []);

  return {
    comments,
    loading,
    error,
    addComment,
    updateCommentText,
    resolveComment,
    getReplies,
  };
}
