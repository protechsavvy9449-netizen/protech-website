import { GrainGradient } from "@paper-design/shaders-react";
import { useCssColors } from "./useCssColors";
import { GrainOverlay } from "./GrainOverlay";
import { Scrim } from "./Scrim";

const COLOR_VARS = ["--hero-navy-base", "--hero-navy-deep", "--hero-blue-mid", "--hero-gold", "--hero-gold-soft"];
const BACK_VAR = ["--hero-navy-base"];

/**
 * Gifting hero: warmer than Home but still navy-led -- gold/light-gold
 * are two of five color stops (navy base/deep and mid blue take the
 * other three), and `shape: "wave"` reads as soft flowing bands rather
 * than the more literal "blob"/"sphere" shapes GrainGradient also offers,
 * which would look closer to the glowing-orb look the brief explicitly
 * rules out.
 *
 * speed a little below Home's (slightly slower per the brief); `noise`
 * (the shader's own built-in grain, distinct from the CSS GrainOverlay
 * layered on top) at 0.10 vs Home's ~0.08 overlay opacity, matching
 * "grain a little stronger than Home." speed drops to 0 (not unmounted)
 * when offscreen/reduced-motion -- see HeroBackgroundHome for why.
 */
export function HeroBackgroundGifting({ reducedMotion, isVisible }) {
  const [navyBase, navyDeep, blueMid, gold, goldSoft] = useCssColors(COLOR_VARS);
  const [colorBack] = useCssColors(BACK_VAR);
  const speed = reducedMotion || !isVisible ? 0 : 0.045;

  return (
    <>
      <GrainGradient
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        colorBack={colorBack}
        colors={[navyBase, navyDeep, blueMid, navyDeep, gold, goldSoft, navyDeep, navyBase]}
        softness={0.9}
        intensity={0.16}
        noise={0.1}
        shape="wave"
        speed={speed}
        fit="cover"
      />
      <GrainOverlay opacity={0.1} />
      <Scrim />
    </>
  );
}

export default HeroBackgroundGifting;
