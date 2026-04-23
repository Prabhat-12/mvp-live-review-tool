export interface Comment {
  id: string;
  author_name: string;
  text: string;
  x_percent: number;
  y_percent: number;
  page_url?: string;
  status: "open" | "resolved";
  created_at: string;
  parent_comment_id?: string | null;
}

export interface PendingPin {
  x: number;
  y: number;
  xPercent: number;
  yPercent: number;
}

export type CommentCreateInput = Omit<Comment, "id" | "created_at">;

export interface Reaction {
  id: string;
  comment_id: string;
  author_name: string;
  emoji: string;
  created_at: string;
}

export const REACTION_EMOJIS = ["👍", "❌", "❓", "💡"] as const;
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number];
