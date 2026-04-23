import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Reaction } from "../types";
import { isSupabaseConfigured, supabase } from "../../../lib/supabase";

function mapReaction(row: Record<string, unknown>): Reaction {
  return {
    id: String(row.id),
    comment_id: String(row.comment_id ?? ""),
    author_name: String(row.author_name ?? ""),
    emoji: String(row.emoji ?? ""),
    created_at: String(row.created_at ?? ""),
  };
}

type UseReactionsOptions = {
  enabled?: boolean;
};

export function useReactions(
  commentIds: string[],
  currentUserName: string,
  options: UseReactionsOptions = {},
) {
  const { enabled = true } = options;
  const active =
    Boolean(enabled && isSupabaseConfigured) && commentIds.length > 0;

  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [loading, setLoading] = useState(active);
  const [error, setError] = useState<string | null>(null);
  const commentIdSetRef = useRef<Set<string>>(new Set());
  const channelId = useMemo(() => `reactions-${crypto.randomUUID()}`, []);

  const commentIdsKey = useMemo(
    () => [...commentIds].sort().join(","),
    [commentIds],
  );

  useEffect(() => {
    commentIdSetRef.current = new Set(commentIds);
  }, [commentIds]);

  useEffect(() => {
    if (!active) {
      setReactions([]);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void supabase
      .from("reactions")
      .select("*")
      .in("comment_id", commentIds)
      .then(({ data, error: qErr }) => {
        if (cancelled) return;
        setLoading(false);
        if (qErr) {
          setError(qErr.message);
          setReactions([]);
          return;
        }
        setReactions(((data as Record<string, unknown>[]) ?? []).map(mapReaction));
      });

    const channel = supabase
      .channel(channelId)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reactions" },
        (payload) => {
          const cid =
            (payload.new as { comment_id?: string } | null)?.comment_id ??
            (payload.old as { comment_id?: string } | null)?.comment_id;
          if (!cid || !commentIdSetRef.current.has(cid)) return;

          if (payload.eventType === "INSERT" && payload.new) {
            const r = mapReaction(payload.new as Record<string, unknown>);
            setReactions((prev) => {
              if (prev.some((x) => x.id === r.id)) return prev;
              return [...prev, r];
            });
          } else if (payload.eventType === "DELETE" && payload.old) {
            const id = (payload.old as { id?: string }).id;
            if (id) {
              setReactions((prev) => prev.filter((x) => x.id !== id));
            }
          }
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [active, commentIdsKey, channelId]);

  const getReactions = useCallback(
    (commentId: string) => reactions.filter((r) => r.comment_id === commentId),
    [reactions],
  );

  const addReaction = useCallback(
    async (commentId: string, emoji: string) => {
      if (!isSupabaseConfigured) return;
      const tempId = `temp-${crypto.randomUUID()}`;
      const optimistic: Reaction = {
        id: tempId,
        comment_id: commentId,
        author_name: currentUserName,
        emoji,
        created_at: new Date().toISOString(),
      };
      setReactions((prev) => [...prev, optimistic]);

      const { data, error: insErr } = await supabase
        .from("reactions")
        .insert({
          comment_id: commentId,
          author_name: currentUserName,
          emoji,
        })
        .select("*")
        .single();

      if (insErr || !data) {
        setReactions((prev) => prev.filter((r) => r.id !== tempId));
        return;
      }
      const row = mapReaction(data as Record<string, unknown>);
      setReactions((prev) =>
        prev.map((r) => (r.id === tempId ? row : r)),
      );
    },
    [currentUserName],
  );

  const removeReaction = useCallback(async (id: string) => {
    if (!isSupabaseConfigured) return;
    let removed: Reaction | undefined;
    setReactions((prev) => {
      removed = prev.find((r) => r.id === id);
      return prev.filter((r) => r.id !== id);
    });

    const { error: delErr } = await supabase.from("reactions").delete().eq("id", id);

    if (delErr && removed !== undefined) {
      const snapshot = removed;
      setReactions((prev) => [...prev, snapshot]);
    }
  }, []);

  return {
    reactions,
    loading,
    error,
    addReaction,
    removeReaction,
    getReactions,
  };
}
