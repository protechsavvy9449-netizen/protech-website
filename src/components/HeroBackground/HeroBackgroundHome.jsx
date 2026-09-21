import { MeshGradient } from "@paper-design/shaders-react";
import { useCssColors } from "./useCssColors";
import { GrainOverlay } from "./GrainOverlay";
import { Scrim } from "./Scrim";

const COLOR_VARS = [
  "--hero-navy-base",
  "--hero-navy-deep",
  "--hero-blue-mid",
  "--hero-blue-bright",
  "--hero-gold",
];

/**
 * Home hero: a slow mesh gradient, navy-dominant with blue and gold read
 * as soft drifting light rather than distinct blobs -- MeshGradient's
 * `distortion`/`swirl` are kept low specifically so the color spots blend
 * into each other instead of resolving into separate shapes. Navy
 * base/deep appear twice in the color list (weighting) so the
 * composition stays navy-dominant even though every spot gets roughly
 * equal shader-internal blend weight.
 *
 * speed is intentionally far below MeshGradient's own default (1): at
 * 0.05-0.06 a full visible shift in the composition takes on the order of
 * 20-40s, checked by eye against a stopwatch rather than derived from a
 * documented time unit (the shader's `speed` isn't specified in seconds
 * per cycle anywhere in its own types/docs).
 *
 * speed drops to 0 (rather than unmounting the shader) whenever
 * !isVisible or reducedMotion -- 0 freezes u_time so the WebGL context
 * stays warm and the composition holds its current frame instead of
 * losing the canvas and popping back to frame 1 when scrolled back into
 * view.
 */
export function HeroBackgroundHome({ reducedMotion, isVisible }) {
  const [navyBase, navyDeep, blueMid, blueBright, gold] = useCssColors(COLOR_VARS);
  const speed = reducedMotion || !isVisible ? 0 : 0.055;

  return (
    <>
      <MeshGradient
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        colors={[navyBase, navyDeep, navyBase, navyDeep, blueMid, navyBase, blueBright, gold]}
        distortion={0.4}
        swirl={0.15}
        grainMixer={0}
        grainOverlay={0}
        speed={speed}
        fit="cover"
      />
      <GrainOverlay opacity={0.08} />
      <Scrim />
    </>
  );
}

export default HeroBackgroundHome;
