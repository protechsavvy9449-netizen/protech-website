import { isBrowser } from "./dom";
import { USE_MOCK_POSTS } from "../config/env";
import { getPostsByCategory, getPostBySlug as fetchPostBySlug } from "../api/posts";
import { normalizeError } from "../api/errors";
import { getMockPostsByCategory, getMockPostBySlug } from "../data/mockPosts";
import type { Post, PostCategory, PostSummary, GetPostsResult } from "../types/posts";

/**
 * Single entry point for every blog post read in the app. Pages/hooks call
 * getPosts()/getPost() and never import src/api/posts.js or
 * src/data/mockPosts.ts directly, so switching from mock to live WP data
 * (see README) touches only this file.
 */

const CACHE_PREFIX = "pts:posts:";
const CACHE_VERSION = 1;

type CacheEntry = { v: number; savedAt: string; posts: PostSummary[] };

function cacheKey(category: PostCategory): string {
  return `${CACHE_PREFIX}${category}`;
}

/** Never throws — a private window, blocked storage, or quota error must
 *  never take down the page. */
function readCache(category: PostCategory): PostSummary[] | null {
  if (!isBrowser) return null;
  try {
    const raw = window.localStorage.getItem(cacheKey(category));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry;
    if (parsed.v !== CACHE_VERSION || !Array.isArray(parsed.posts)) return null;
    return parsed.posts;
  } catch {
    return null;
  }
}

function writeCache(category: PostCategory, posts: PostSummary[]): void {
  if (!isBrowser) return;
  try {
    const entry: CacheEntry = { v: CACHE_VERSION, savedAt: new Date().toISOString(), posts };
    window.localStorage.setItem(cacheKey(category), JSON.stringify(entry));
  } catch {
    /* storage full or blocked — caching is a nice-to-have, not a requirement */
  }
}

export interface GetPostsOptions {
  category: PostCategory;
  limit?: number;
  page?: number;
  signal?: AbortSignal;
}

export async function getPosts({ category, limit, page = 1, signal }: GetPostsOptions): Promise<GetPostsResult> {
  if (USE_MOCK_POSTS) {
    const all = getMockPostsByCategory(category);
    const posts = typeof limit === "number" ? all.slice(0, limit) : all;
    return { posts, totalPages: 1, fromCache: false };
  }

  const perPage = limit ?? 12;
  try {
    const { posts, totalPages } = await getPostsByCategory(category, { page, perPage, signal });
    const tagged: PostSummary[] = posts.map((p) => ({ ...p, category }));
    if (page === 1) writeCache(category, tagged);
    return { posts: tagged, totalPages, fromCache: false };
  } catch (err) {
    const cached = page === 1 ? readCache(category) : null;
    if (cached) {
      console.error(`[lib/posts] live fetch failed for "${category}", serving cached posts`, normalizeError(err));
      return { posts: cached, totalPages: 1, fromCache: true };
    }
    throw normalizeError(err);
  }
}

export interface GetPostOptions {
  category: PostCategory;
  slug: string;
  signal?: AbortSignal;
}

export async function getPost({ category, slug, signal }: GetPostOptions): Promise<Post | null> {
  if (USE_MOCK_POSTS) {
    return getMockPostBySlug(category, slug);
  }
  // getPostBySlug is category-agnostic (WP slugs are unique site-wide), so
  // tag the category from the route ourselves rather than trusting WP data.
  const post = await fetchPostBySlug(slug, { signal });
  if (!post) return null;
  return { ...post, category } as Post;
}
