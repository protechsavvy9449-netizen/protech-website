import { useEffect } from "react";

/**
 * Sets document.title, the meta description, canonical link, and
 * OpenGraph tags for the current page. The app has no meta-management
 * library (no react-helmet) — this is a small direct DOM hook rather than
 * adding a new dependency. All fields are optional; existing call sites
 * that only pass {title, description} are unaffected.
 */
function upsertMeta(selector, create) {
  let el = document.querySelector(selector);
  const existed = !!el;
  const prevValue = el?.getAttribute(el.tagName === "LINK" ? "href" : "content") ?? null;
  if (!el) el = create();
  return { el, existed, prevValue };
}

export function useDocumentMeta({ title, description, canonical, ogTitle, ogDescription, ogImage }) {
  useEffect(() => {
    const prevTitle = document.title;
    if (title) document.title = title;

    const cleanups = [];

    if (description) {
      const { el, existed, prevValue } = upsertMeta('meta[name="description"]', () => {
        const m = document.createElement("meta");
        m.setAttribute("name", "description");
        document.head.appendChild(m);
        return m;
      });
      el.setAttribute("content", description);
      cleanups.push(() => {
        if (existed && prevValue !== null) el.setAttribute("content", prevValue);
        else el.remove();
      });
    }

    if (canonical) {
      const { el, existed, prevValue } = upsertMeta('link[rel="canonical"]', () => {
        const l = document.createElement("link");
        l.setAttribute("rel", "canonical");
        document.head.appendChild(l);
        return l;
      });
      el.setAttribute("href", canonical);
      cleanups.push(() => {
        if (existed && prevValue !== null) el.setAttribute("href", prevValue);
        else el.remove();
      });
    }

    const ogTags = [
      ["og:title", ogTitle ?? title],
      ["og:description", ogDescription ?? description],
      ["og:image", ogImage],
    ];
    for (const [property, content] of ogTags) {
      if (!content) continue;
      const { el, existed, prevValue } = upsertMeta(`meta[property="${property}"]`, () => {
        const m = document.createElement("meta");
        m.setAttribute("property", property);
        document.head.appendChild(m);
        return m;
      });
      el.setAttribute("content", content);
      cleanups.push(() => {
        if (existed && prevValue !== null) el.setAttribute("content", prevValue);
        else el.remove();
      });
    }

    return () => {
      document.title = prevTitle;
      cleanups.forEach((fn) => fn());
    };
  }, [title, description, canonical, ogTitle, ogDescription, ogImage]);
}

export default useDocumentMeta;
