import { useState, useEffect, useRef } from "react";
import { getPostsByCategory, getPostBySlug } from "../api/posts";
import { normalizeError } from "../api/errors";

/**
 * Fetches posts for one blog section (training | gifting). Follows the
 * same status-machine shape as useLeadForm, adapted for a GET-on-mount
 * fetch instead of a user-triggered submit.
 */
export function usePostsByCategory(categorySlug) {
  const [status, setStatus] = useState("loading");
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const controller = new AbortController();
    setStatus("loading");
    setError(null);

    getPostsByCategory(categorySlug, { signal: controller.signal })
      .then(({ posts: fetched }) => {
        if (!mountedRef.current) return;
        setPosts(fetched);
        setStatus("success");
      })
      .catch((raw) => {
        if (!mountedRef.current) return;
        const err = normalizeError(raw);
        console.error("[usePostsByCategory] fetch failed", { categorySlug, status: err.status, code: err.code });
        setError(err);
        setStatus("error");
      });

    return () => {
      mountedRef.current = false;
      controller.abort();
    };
  }, [categorySlug]);

  return {
    status,
    posts,
    error,
    isLoading: status === "loading",
    isError: status === "error",
    isEmpty: status === "success" && posts.length === 0,
  };
}

export function usePostBySlug(slug) {
  const [status, setStatus] = useState("loading");
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const controller = new AbortController();
    setStatus("loading");
    setError(null);

    getPostBySlug(slug, { signal: controller.signal })
      .then((fetched) => {
        if (!mountedRef.current) return;
        setPost(fetched);
        setStatus("success");
      })
      .catch((raw) => {
        if (!mountedRef.current) return;
        const err = normalizeError(raw);
        console.error("[usePostBySlug] fetch failed", { slug, status: err.status, code: err.code });
        setError(err);
        setStatus("error");
      });

    return () => {
      mountedRef.current = false;
      controller.abort();
    };
  }, [slug]);

  return {
    status,
    post,
    error,
    isLoading: status === "loading",
    isError: status === "error",
    isNotFound: status === "success" && post === null,
  };
}
