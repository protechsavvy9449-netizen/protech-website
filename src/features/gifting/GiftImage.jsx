import { useState, useEffect } from "react";

/**
 * Renders an image that degrades to the caller's existing "ADD IMAGE"
 * placeholder markup if the file 404s — most images won't exist yet, so
 * this fallback is the default state, not an edge case.
 *
 * Sizing is intentionally left to the parent: every card that uses this
 * component already constrains its image slot with `aspect-ratio` or a fixed
 * width/height, and the existing CSS (`.pcat-img img`, `.pgrid-img img`, …)
 * already applies `width:100%;height:100%;object-fit:cover`. Duplicating
 * that here would fight those rules instead of relying on them.
 *
 * `fallback` is the placeholder node each call site already renders today
 * (e.g. `<ImgSlot />` in App.jsx, or the inline `<div className="imgslot">…`
 * in the gifting pages) — passed through unchanged so there's exactly one
 * definition of that markup per file, matching what existed before this
 * component was introduced.
 *
 * Pass either `src` (single URL) or `srcList` (ordered candidates, e.g. the
 * same slug tried as .jpg/.png/.webp/.avif). Each candidate is tried in turn
 * on error; the placeholder only shows once every candidate has failed.
 */
export default function GiftImage({ src, srcList, alt, fallback }) {
  const candidates = srcList?.length ? srcList : src ? [src] : [];
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setIndex(0);
    setLoaded(false);
  }, [candidates.join("|")]);

  if (index >= candidates.length) return fallback;

  return (
    <>
      {!loaded && <div className="gift-img-skeleton" aria-hidden="true" />}
      <img
        src={candidates[index]}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{ objectFit: "cover", opacity: loaded ? 1 : 0 }}
        onLoad={() => setLoaded(true)}
        onError={() => setIndex((i) => i + 1)}
      />
    </>
  );
}
