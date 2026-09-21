import { useState, useEffect, useCallback } from "react";
import { getPosts, getPost } from "../lib/posts";
import { normalizeError } from "../api/errors";

/**
 * Fetches posts for one blog category (training). Follows the
 * same status-machine shape as useLeadForm, adapted for a GET-on-mount
 * fetch instead of a user-triggered submit. Goes through src/lib/posts.ts
 * (mock/live switch + last-good-response cache), not the WP API directly.
 *
 * Uses a `cancelled` flag local to each effect invocation, not a shared
 * ref -- under StrictMode's mount/cleanup/remount, a shared ref gets set
 * back to "mounted" by the second invocation before the first invocation's
 * aborted fetch has rejected, so its rejection is wrongly treated as
 * belonging to the live instance (a spurious "fetch failed" log even
 * though the real request goes on to succeed).
 * @param {import("../types/posts").PostCategory} category
 * @param {{ limit?: number }} [options]
 */
export function usePostsByCategory(category, { limit } = {}) {
  /** @type {[import("../types/posts").FetchStatus, (s: import("../types/posts").FetchStatus) => void]} */
  const [status, setStatus] = useState("loading");
  /** @type {[import("../types/posts").PostSummary[], (p: import("../types/posts").PostSummary[]) => void]} */
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [fromCache, setFromCache] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setStatus("loading");
    setError(null);

    getPosts({ category, limit, signal: controller.signal })
      .then(({ posts: fetched, fromCache: cached }) => {
        if (cancelled) return;
        setPosts(fetched);
        setFromCache(cached);
        setStatus("success");
      })
      .catch((raw) => {
        if (cancelled) return;
        const err = normalizeError(raw);
        console.error("[usePostsByCategory] fetch failed", { category, status: err.status, code: err.code });
        setError(err);
        setStatus("error");
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [category, limit, reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    status,
    posts,
    error,
    fromCache,
    retry,
    isLoading: status === "loading",
    isError: status === "error",
    isEmpty: status === "success" && posts.length === 0,
  };
}

export function usePostBySlug(category, slug) {
  const [status, setStatus] = useState("loading");
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setStatus("loading");
    setError(null);

    getPost({ category, slug, signal: controller.signal })
      .then((fetched) => {
        if (cancelled) return;
        setPost(fetched);
        setStatus("success");
      })
      .catch((raw) => {
        if (cancelled) return;
        const err = normalizeError(raw);
        console.error("[usePostBySlug] fetch failed", { category, slug, status: err.status, code: err.code });
        setError(err);
        setStatus("error");
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [category, slug]);

  return {
    status,
    post,
    error,
    isLoading: status === "loading",
    isError: status === "error",
    isNotFound: status === "success" && post === null,
  };
}
