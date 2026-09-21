import { API_BASE, REQUEST_TIMEOUT_MS } from "./constants";
import { ApiError, normalizeError } from "./errors";
import { stripHtml, decodeEntities } from "../lib/format";

/**
 * Blog posts come from WordPress's own standard REST API (wp/v2), not the
 * custom pts/v1 namespace leads.js uses -- there's no bespoke posts
 * endpoint, and wp/v2/posts already does everything a blog index/detail
 * page needs. Confirmed live at build time: cms.protechsavvy.com exposes
 * wp/v2 and currently has zero posts.
 *
 * Posts are split by WordPress category slug ("training"). That category
 * does not exist yet -- create it in WP admin (Posts -> Categories) with
 * exactly that slug. Until then, every fetch below legitimately returns
 * an empty list (not an error; a nonexistent category slug resolves to
 * zero matching posts, verified against the live API), which is what
 * drives the empty state.
 */

const WP_V2_BASE = `${API_BASE}/wp/v2`;

async function wpGet(path, { signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (signal) signal.addEventListener("abort", () => controller.abort(), { once: true });

  let response;
  try {
    response = await fetch(`${WP_V2_BASE}${path}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
  } catch (err) {
    clearTimeout(timer);
    throw normalizeError(err);
  }
  clearTimeout(timer);

  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new ApiError("The server returned an unexpected response.", {
        status: response.status,
        code: "invalid_response",
        body: text.slice(0, 500),
        retryable: response.status >= 500,
      });
    }
  }

  if (!response.ok) {
    throw new ApiError(parsed?.message || `Request failed (${response.status}).`, {
      status: response.status,
      code: parsed?.code ?? "http_error",
      body: parsed,
      retryable: response.status >= 500,
    });
  }

  return { data: parsed, totalPages: Number(response.headers.get("X-WP-TotalPages") ?? 1) };
}

const categoryIdCache = new Map();

/** Resolves a category slug ("training") to its numeric WP category id.
 *  Returns null if the category doesn't exist (yet) -- callers treat that
 *  as "no posts", not an error. */
async function resolveCategoryId(slug, options) {
  if (categoryIdCache.has(slug)) return categoryIdCache.get(slug);
  const { data } = await wpGet(`/categories?slug=${encodeURIComponent(slug)}`, options);
  const id = data?.[0]?.id ?? null;
  categoryIdCache.set(slug, id);
  return id;
}

const WORDS_PER_MINUTE = 200;

/** Rough reading time from plain-text word count. Never zero -- a stub/short
 *  post still shows "1 min read" rather than "0 min read". */
function estimateReadTime(contentHtml) {
  const words = stripHtml(contentHtml ?? "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

function mapPost(raw) {
  const featured = raw._embedded?.["wp:featuredmedia"]?.[0];
  const authorRaw = raw._embedded?.author?.[0];
  const content = raw.content?.rendered ?? "";
  return {
    id: raw.id,
    slug: raw.slug,
    title: decodeEntities(stripHtml(raw.title?.rendered ?? "")),
    excerpt: decodeEntities(stripHtml(raw.excerpt?.rendered ?? "")),
    /** Full content HTML -- rendered via dangerouslySetInnerHTML on the
     *  post page only, deliberately not stripped/decoded like the fields
     *  above (those are for plain-text contexts: cards, <title>, meta). */
    content,
    date: raw.date,
    image: featured?.source_url ?? null,
    imageAlt: featured?.alt_text ?? "",
    author: authorRaw ? { name: authorRaw.name, avatar: authorRaw.avatar_urls?.["48"] ?? null } : null,
    readTimeMinutes: estimateReadTime(content),
  };
}

/**
 * mapPost's output is category-agnostic (WP slugs/posts don't carry a
 * single-category field this app can trust) -- callers in src/lib/posts.ts
 * tag `category` from the route/param before handing posts to the UI.
 * @typedef {Omit<import("../types/posts").PostSummary, "category">} UntaggedPostSummary
 * @typedef {Omit<import("../types/posts").Post, "category">} UntaggedPost
 */

/**
 * @param {import("../types/posts").PostCategory} categorySlug
 * @param {{ page?: number, perPage?: number, signal?: AbortSignal }} [options]
 * @returns {Promise<{posts: UntaggedPostSummary[], totalPages: number}>}
 */
export async function getPostsByCategory(categorySlug, { page = 1, perPage = 12, signal } = {}) {
  const categoryId = await resolveCategoryId(categorySlug, { signal });
  if (categoryId === null) return { posts: [], totalPages: 0 };

  const { data, totalPages } = await wpGet(
    `/posts?categories=${categoryId}&per_page=${perPage}&page=${page}&_embed=author,wp:featuredmedia`,
    { signal }
  );
  return { posts: (data ?? []).map(mapPost), totalPages };
}

/**
 * @param {string} slug
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<UntaggedPost | null>}
 */
export async function getPostBySlug(slug, { signal } = {}) {
  const { data } = await wpGet(
    `/posts?slug=${encodeURIComponent(slug)}&_embed=author,wp:featuredmedia`,
    { signal }
  );
  return data?.[0] ? mapPost(data[0]) : null;
}
