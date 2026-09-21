/**
 * Left-side darkening so headline/body text sits on a guaranteed-dark
 * area regardless of what the shader happens to be doing underneath at
 * any given frame -- the gradients drift, so a static contrast guarantee
 * (rather than trusting the shader's own colors to always be dark enough
 * at the text's position) is what actually keeps WCAG AA holding up.
 * Not used on Training: the dot grid's own fade mask already keeps the
 * text-side dot-free and dark (deep navy fill), so a second scrim there
 * would be redundant.
 */
export function Scrim() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(90deg, rgba(10,20,45,0.5), transparent 55%)",
        pointerEvents: "none",
      }}
    />
  );
}

export default Scrim;
