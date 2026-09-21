import { useEffect, useState } from "react";

/**
 * Plain matchMedia listener rather than motion/react's useReducedMotion --
 * HeroBackground is meant to be a small, independently lazy-loadable unit
 * (see index.jsx), and pulling in the animation library just for this one
 * boolean would be a heavier dependency than the check itself.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}
