import { lazy, Suspense, useRef } from "react";
import { usePrefersReducedMotion } from "./useReducedMotion";
import { useIsVisible } from "./useIsVisible";

/**
 * Each variant is its own chunk -- lazy-loaded so the shader library
 * (@paper-design/shaders-react, used by Home/Gifting) and the canvas
 * dot-grid code (Training) never load on a page that doesn't render
 * them, and neither blocks that page's first paint. The flat navy
 * fallback below covers the gap between the hero rendering and the
 * variant chunk arriving, so nothing flashes unstyled.
 */
const VARIANTS = {
  home: lazy(() => import("./HeroBackgroundHome")),
  training: lazy(() => import("./HeroBackgroundTraining")),
  gifting: lazy(() => import("./HeroBackgroundGifting")),
};

/**
 * Mounts behind a hero's content. The hero section itself must have
 * position: relative and overflow: hidden -- this component only sets
 * its own inset:0 positioning, not its parent's.
 *
 * Usage: <HeroBackground variant="home" /> as the first child of the
 * hero section, before the content wrapper.
 */
export function HeroBackground({ variant }) {
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const isVisible = useIsVisible(containerRef);
  const Variant = VARIANTS[variant];

  if (!Variant) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        overflow: "hidden",
        background: "var(--hero-navy-base)", // flat fallback while the variant chunk loads
        // Training's canvas listens for pointermove/pointerleave on its own
        // container for the cursor-follow effect; Home/Gifting are purely
        // decorative and must never intercept clicks meant for hero
        // buttons/links sitting in front of them.
        pointerEvents: variant === "training" ? "auto" : "none",
      }}
    >
      <Suspense fallback={null}>
        {/* Nothing renders (nor animates) while offscreen/backgrounded --
            isVisible gates the variants' own rAF loops / shader mounting,
            not just this Suspense boundary, which only covers the initial
            chunk-load gap. */}
        <Variant reducedMotion={reducedMotion} isVisible={isVisible} />
      </Suspense>
    </div>
  );
}

export default HeroBackground;
