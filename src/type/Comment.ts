// One comment, as GET /api/trails/comments/{type}/{key} returns it
export type Comment = {
  id: number;
  body: string; // plain text: always shown as text, never as HTML
  created_at: string; // ISO date-time
  edited_at: string | null; // null = never edited
  author: { name: string; picture_url: string | null };
  mine: boolean; // written by the signed-in user: they may edit or delete it
};

// Newest first. The next page: ?before=<the last comment's id>
export type CommentPage = {
  comments: Comment[];
  has_more: boolean;
};

// The same limit as the backend (and the database)
export const COMMENT_MAX_LENGTH = 1000;
