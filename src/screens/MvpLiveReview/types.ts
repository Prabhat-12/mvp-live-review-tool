export interface AnnotationPath {
  d: string;
  color: string;
  strokeWidth: number;
}

export interface Comment {
  id: string;
  author_name: string;
  text?: string;
  comment_type?: CommentType;
  x_percent: number;
  y_percent: number;
  page_url?: string;
  status: "open" | "resolved";
  created_at: string;
  parent_comment_id?: string | null;
  annotation_data?: AnnotationPath[] | null;
}

export interface PendingPin {
  x: number;
  y: number;
  xPercent: number;
  yPercent: number;
}

export type CommentCreateInput = Omit<Comment, "id" | "created_at">;

export const COMMENT_TYPES = [
  "bug",
  "suggestion",
  "question",
  "blocker",
] as const;

export type CommentType = (typeof COMMENT_TYPES)[number];

export interface Reaction {
  id: string;
  comment_id: string;
  author_name: string;
  emoji: string;
  created_at: string;
}

export const REACTION_EMOJIS = ["👍", "❌", "❓", "💡"] as const;
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number];
