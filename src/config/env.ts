/**
 * The ONLY module permitted to read import.meta.env.
 *
 * Next.js migration: swap the two reads below for process.env.
 * Nothing else in the codebase changes.
 */

/** Vite base path. "/" in dev, "/subfolder/" for subpath deploys. */
export const BASE_URL: string = import.meta.env.BASE_URL ?? "/";

/** WordPress REST root, no trailing slash. */
export const WP_API_URL: string = (
  import.meta.env.VITE_WP_API ?? "https://cms.protechsavvy.com/wp-json"
).replace(/\/+$/, "");

export const IS_DEV: boolean = import.meta.env.DEV;

/**
 * Resolve a file in /public against the deploy base path.
 *   asset("logo.png") -> "/logo.png"  or  "/subfolder/logo.png"
 *
 * Replaces every inline `${import.meta.env.BASE_URL}logo.png` in App.jsx.
 */
export function asset(fileName: string): string {
  return `${BASE_URL}${fileName.replace(/^\/+/, "")}`;
}
