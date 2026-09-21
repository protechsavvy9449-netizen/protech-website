/**
 * Fine film-grain texture layered over the Home and Gifting shader
 * backgrounds so the gradients read as physical/printed rather than flat
 * digital output. SVG feTurbulence tiled via a <pattern> rather than a
 * shipped noise PNG -- zero extra network request, trivially small
 * (inline markup, no asset), and the turbulence is a fixed seed so it
 * doesn't animate/flicker on its own (only the shader beneath it moves).
 *
 * mix-blend-mode: overlay is what makes it read as texture instead of a
 * grey haze -- it darkens light areas and lightens dark areas of
 * whatever's underneath, which is exactly the "grain" look at a low
 * opacity. Purely decorative (aria-hidden), never intercepts pointer
 * events.
 */
export function GrainOverlay({ opacity = 0.08 }) {
  return (
    <svg
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    >
      <filter id="heroGrainFilter">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="noise" />
        <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#heroGrainFilter)" />
    </svg>
  );
}

export default GrainOverlay;
