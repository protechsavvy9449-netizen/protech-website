import { useEffect, useState } from "react";

/**
 * True only while the observed element is on screen AND the tab is active.
 * Both the mesh/grain shaders and the dot-grid canvas use this to stop
 * animating (and, for the shaders, unmount entirely) rather than burn
 * GPU/CPU on a hero the visitor has already scrolled past or a
 * backgrounded tab.
 */
export function useIsVisible(ref) {
  const [isIntersecting, setIsIntersecting] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible"
  );

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setIsIntersecting(entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const onVisibilityChange = () => setIsTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  return isIntersecting && isTabVisible;
}
