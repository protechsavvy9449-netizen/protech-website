/**
 * Shared blog post types. `Post` is the full record (post detail pages,
 * includes `content`); `PostSummary` is everything a card/grid needs
 * without the body HTML. Every post fetch (mock or live WP) resolves to
 * these shapes — see src/lib/posts.ts.
 */

export type PostCategory = "training" | "gifting";

export interface PostAuthor {
  name: string;
  avatar: string | null;
}

export interface PostSummary {
  id: number | string;
  slug: string;
  category: PostCategory;
  title: string;
  excerpt: string;
  date: string;
  image: string | null;
  imageAlt: string;
  author: PostAuthor | null;
  readTimeMinutes: number;
}

export interface Post extends PostSummary {
  /** Full content HTML — rendered via dangerouslySetInnerHTML on the post
   *  page only, deliberately not stripped/decoded like the fields above. */
  content: string;
}

export type FetchStatus = "loading" | "success" | "error";

export interface GetPostsResult {
  posts: PostSummary[];
  totalPages: number;
  /** True when this result came from the last-good-response cache after a
   *  live fetch failed, rather than a fresh network response. */
  fromCache: boolean;
}
