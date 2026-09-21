import { useState } from "react";

/**
 * Resolves a list of CSS custom-property names (e.g. "--hero-navy-base")
 * to their actual computed color strings, read live from :root in
 * tokens.css.
 *
 * Why this exists: the shader components' `colors` prop is parsed by
 * @paper-design/shaders' getShaderColorFromString, which only understands
 * literal #hex / rgb() / hsl() strings -- it does not resolve var(...)
 * (confirmed by reading get-shader-color-from-string.js: unrecognised
 * formats hit its console.error + mid-grey fallback path). Passing
 * "var(--hero-navy-base)" straight into a shader's `colors` array would
 * silently render grey.
 *
 * Rather than hardcode the resolved hex values in each variant component
 * (which is exactly what the task's token requirement rules out), this
 * hook reads the values from getComputedStyle, so tokens.css stays the
 * single source of truth.
 *
 * Resolved directly in useState's lazy initializer (not a useEffect +
 * setState) -- this app is client-rendered only (Vite SPA, no SSR), so
 * `document` is always available by the time this hook first runs, and
 * computing it as part of the initial render (rather than a post-mount
 * effect) avoids both an extra render pass and eslint-plugin-react-hooks'
 * set-state-in-effect rule.
 */
export function useCssColors(varNames) {
  const [colors] = useState(() => {
    const styles = getComputedStyle(document.documentElement);
    return varNames.map((name) => styles.getPropertyValue(name).trim() || "#0C1838");
  });

  return colors;
}
